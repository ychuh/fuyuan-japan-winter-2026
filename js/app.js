/**
 * 富元旅行社 (Fuyuan Travel · Since 1998) — Mobile-First Travel Itinerary PWA Controller
 */

import { BRAND_CONFIG } from './brand-config.js';

import {
  TRIP_META,
  DAYS,
  PLACES,
  HOTEL_GROUPS,
  BIEI_VARIANTS,
  BUDGET_BASE,
  GUIDE_DATA,
  computeBudget,
} from './data-curated.js';

import {
  DEFAULT_LIST_URL,
  loadLiveGmapsData,
  importGmapsJson,
  mergePlacesWithGmaps,
  getSavedProxyUrl,
  setSavedProxyUrl,
} from './sync-engine.js';

import { initMapView } from './map-view.js';

/* ==========================================================================
   1. Offline Pure-JS QR Code SVG Generator (ISO/IEC 18004, Byte Mode, ECC L)
      Supports Versions 1–8 (up to 192 UTF-8 bytes) with zero external APIs.
   ========================================================================== */

const QR_VER_TABLE = [
  null,
  { size: 21, dataCw: 19, ecCw: 7, blocks: 1, align: [] },
  { size: 25, dataCw: 34, ecCw: 10, blocks: 1, align: [6, 18] },
  { size: 29, dataCw: 55, ecCw: 15, blocks: 1, align: [6, 22] },
  { size: 33, dataCw: 80, ecCw: 20, blocks: 1, align: [6, 26] },
  { size: 37, dataCw: 108, ecCw: 26, blocks: 1, align: [6, 30] },
  { size: 41, dataCw: 136, ecCw: 18, blocks: 2, align: [6, 34] },
  { size: 45, dataCw: 156, ecCw: 20, blocks: 2, align: [6, 22, 38] },
  { size: 49, dataCw: 194, ecCw: 24, blocks: 2, align: [6, 24, 42] },
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data, ecLen) {
  const gen = rsGeneratorPoly(ecLen);
  const rem = new Array(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let i = 0; i < ecLen; i += 1) {
      rem[i] ^= gfMul(gen[i + 1], factor);
    }
  }
  return rem;
}

function buildQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  let ver = 1;
  for (let v = 1; v < QR_VER_TABLE.length; v += 1) {
    // 4-bit mode + 8-bit count + bytes*8 + 4-bit terminator
    if (bytes.length + 2 <= QR_VER_TABLE[v].dataCw) {
      ver = v;
      break;
    }
    if (v === QR_VER_TABLE.length - 1) ver = v;
  }

  const spec = QR_VER_TABLE[ver];
  const maxBytes = spec.dataCw - 2;
  const payload = bytes.length > maxBytes ? bytes.slice(0, maxBytes) : bytes;

  // Bit stream: mode 0100 (Byte), 8-bit length, payload bytes, terminator, pad
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  const totalDataBits = spec.dataCw * 8;
  const termLen = Math.min(4, totalDataBits - bits.length);
  pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j += 1) v = (v << 1) | bits[i + j];
    dataCw.push(v);
  }
  let padToggle = 0;
  while (dataCw.length < spec.dataCw) {
    dataCw.push(padToggle % 2 === 0 ? 0xec : 0x11);
    padToggle += 1;
  }

  // Split into blocks and interleave data + RS ECC codewords
  const blocks = [];
  const ecBlocks = [];
  const blockSize = Math.floor(spec.dataCw / spec.blocks);
  let offset = 0;
  for (let b = 0; b < spec.blocks; b += 1) {
    const slice = dataCw.slice(offset, offset + blockSize);
    offset += blockSize;
    blocks.push(slice);
    ecBlocks.push(rsRemainder(slice, spec.ecCw));
  }

  const finalCw = [];
  for (let i = 0; i < blockSize; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) finalCw.push(blocks[b][i]);
  }
  for (let i = 0; i < spec.ecCw; i += 1) {
    for (let b = 0; b < spec.blocks; b += 1) finalCw.push(ecBlocks[b][i]);
  }

  const size = spec.size;
  const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

  const setFunc = (r, c, val) => {
    if (r >= 0 && r < size && c >= 0 && c < size) {
      mat[r][c] = val ? 1 : 0;
      isFunc[r][c] = 1;
    }
  };

  // Finder patterns + separators
  const drawFinder = (tr, tc) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = tr + dr;
        const c = tc + dc;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const border = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const core = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFunc(r, c, inOuter && (border || core));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const align = spec.align;
  for (const r of align) {
    for (const c of align) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFunc(r + dr, c + dc, dark);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Reserve format info + dark module
  for (let i = 0; i <= 8; i += 1) {
    if (i !== 6) {
      setFunc(8, i, 0);
      setFunc(i, 8, 0);
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    setFunc(8, i, 0);
    setFunc(i, 8, 0);
  }
  setFunc(size - 8, 8, 1);

  // Version info for v >= 7
  if (ver >= 7) {
    let rem = ver;
    for (let i = 0; i < 12; i += 1) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    const vBits = (ver << 12) | rem;
    for (let i = 0; i < 18; i += 1) {
      const bit = (vBits >>> i) & 1;
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFunc(a, b, bit);
      setFunc(b, a, bit);
    }
  }

  // Place data bits in zigzag with Mask 0 ((r + c) % 2 === 0)
  const allBits = [];
  for (const cw of finalCw) {
    for (let i = 7; i >= 0; i -= 1) allBits.push((cw >>> i) & 1);
  }
  let bitIdx = 0;
  let upward = true;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let j = 0; j < 2; j += 1) {
        const c = right - j;
        if (!isFunc[r][c]) {
          const bit = bitIdx < allBits.length ? allBits[bitIdx] : 0;
          bitIdx += 1;
          const masked = ((r + c) % 2 === 0) ? (bit ^ 1) : bit;
          mat[r][c] = masked;
        }
      }
    }
    upward = !upward;
  }

  // Format information for ECC Level L (01) + Mask 0 (000) => 0b111011111000100
  const fmt = 0b111011111000100;
  const fmtBit = (i) => (fmt >>> i) & 1;
  for (let i = 0; i <= 5; i += 1) mat[8][i] = fmtBit(14 - i);
  mat[8][7] = fmtBit(8);
  mat[8][8] = fmtBit(7);
  mat[7][8] = fmtBit(6);
  for (let i = 9; i < 15; i += 1) mat[14 - i][8] = fmtBit(14 - i);
  for (let i = 0; i < 8; i += 1) mat[8][size - 1 - i] = fmtBit(i);
  for (let i = 8; i < 15; i += 1) mat[size - 15 + i][8] = fmtBit(i);

  return mat;
}

function renderQrSvg(text, darkColor = '#163A59') {
  const mat = buildQrMatrix(text);
  const n = mat.length;
  const quiet = 3;
  const dim = n + quiet * 2;
  let d = '';
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (mat[r][c] === 1) {
        d += `M${c + quiet},${r + quiet}h1v1h-1z`;
      }
    }
  }
  return `<svg viewBox="0 0 ${dim} ${dim}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="行程連結 QR Code"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${d}" fill="${darkColor}"/></svg>`;
}

/* ==========================================================================
   2. Utility & Data Normalization Helpers
   ========================================================================== */

const STORAGE_KEYS = {
  biei: 'dec21-biei',
  snow: 'jwt2026_snow_fallback',
  checklist: 'jwt2026_checklist_v1',
  hotelsPrefix: 'japan-stay-',
  riverHotel: 'japan-river-stay',
};

const SEGMENT_LABELS = {
  all: '全部',
  central: '中部・關東',
  tohoku: '東北',
  hokkaido: '北海道',
};

const CATEGORY_LABELS = {
  stay: '住宿',
  sight: '景點',
  food: '美食',
  transport: '交通',
};

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtTwd(num) {
  return `NT$${new Intl.NumberFormat('zh-TW').format(Math.round(Number(num) || 0))}`;
}

function formatSyncTime(iso) {
  if (!iso) return '尚未同步';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString('zh-TW', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function normalizeHotelGroups() {
  if (Array.isArray(HOTEL_GROUPS)) {
    return HOTEL_GROUPS.map((g) => ({
      ...g,
      id: g.id || g.key,
      label: g.label || g.area || g.title || g.id,
      options: Array.isArray(g.options)
        ? g.options
        : Object.entries(g.options || {}).map(([k, v]) => ({ id: k, ...v })),
    }));
  }
  return Object.entries(HOTEL_GROUPS || {}).map(([key, g]) => ({
    ...g,
    id: g.id || key,
    label: g.label || g.area || g.title || key,
    options: Array.isArray(g.options)
      ? g.options
      : Object.entries(g.options || {}).map(([ok, ov]) => ({ id: ok, ...ov })),
  }));
}

const NORMALIZED_HOTEL_GROUPS = normalizeHotelGroups();

function getHotelStorageKey(groupId) {
  return groupId === 'river' ? STORAGE_KEYS.riverHotel : `${STORAGE_KEYS.hotelsPrefix}${groupId}`;
}

function loadSavedHotelPicks() {
  const picks = {};
  for (const group of NORMALIZED_HOTEL_GROUPS) {
    const defaultOpt = group.options[0]?.id || 'main';
    let saved = null;
    try {
      saved = localStorage.getItem(getHotelStorageKey(group.id));
    } catch {
      saved = null;
    }
    const valid = group.options.some((o) => o.id === saved);
    picks[group.id] = valid ? saved : defaultOpt;
  }
  return picks;
}

function loadSavedChecklist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.checklist);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getSelectedHotelOption(groupId) {
  const group = NORMALIZED_HOTEL_GROUPS.find((g) => g.id === groupId);
  if (!group) return null;
  const pickId = state.hotelPicks[groupId];
  return group.options.find((o) => o.id === pickId) || group.options[0] || null;
}

function getDayDate(day) {
  if (!day) return '';
  return day.date || `12/${day.day}`;
}

// Resolve a day using Japan's local date, not the device's timezone.
function getJapanTripDay(now = new Date()) {
  const date = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  const startYear = Number(TRIP_META.dateRange?.match(/^\d{4}/)?.[0]);
  if (!startYear) return '';
  let year = startYear;
  let previousMonth = 0;
  for (const day of DAYS) {
    const key = getDayDate(day);
    const [month, dayOfMonth] = key.split('/').map(Number);
    if (month < previousMonth) year += 1;
    if (year === Number(date.year) && month === Number(date.month) && dayOfMonth === Number(date.day)) {
      return key;
    }
    previousMonth = month;
  }
  return '';
}

function getDaySegment(day) {
  return day.segment || day.area || 'central';
}

function getEffectiveDay(day) {
  if (!day) return day;
  if (state.bieiVariant === 'extended' && day.bieiExtended) {
    return {
      ...day,
      title: day.bieiExtended.title || day.title,
      summary: day.bieiExtended.summary || day.summary,
      warning: day.bieiExtended.warning ?? day.warning,
    };
  }
  return day;
}

function getPlaceGmapsUrl(place) {
  if (place?.gmaps?.url) return place.gmaps.url;
  if (place?.gmapsUrl) return place.gmapsUrl;
  const q = place?.name ? `${place.name} ${place.lat || ''},${place.lng || ''}` : `${place.lat},${place.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q.trim())}`;
}

function getPlaceDirUrl(place) {
  if (place?.gmaps?.dirUrl) return place.gmaps.dirUrl;
  if (place?.dirUrl) return place.dirUrl;
  if (Number.isFinite(Number(place?.lat)) && Number.isFinite(Number(place?.lng))) {
    return `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place?.name || '')}`;
}

/* ==========================================================================
   3. Application State
   ========================================================================== */

const state = {
  activeTab: 'itinerary',
  activeSegment: 'all',
  activeDayDate: getDayDate(DAYS[0]) || '12/7',
  mapDayDate: 'all',
  dailyCategory: 'all',
  bieiVariant: (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.biei) === 'extended' ? 'extended' : 'basic';
    } catch {
      return 'basic';
    }
  })(),
  snowFallback: (() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.snow) === '1';
    } catch {
      return false;
    }
  })(),
  hotelPicks: loadSavedHotelPicks(),
  checklist: loadSavedChecklist(),
  gmapsFilter: 'new',
  shareScope: 'all',
  gmapsData: null,
  mergedPlaces: PLACES.map((p) => ({ ...p })),
  addedPlaces: [],
  matchedCount: 0,
  addedCount: 0,
  syncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'offline'
  deferredInstallPrompt: null,
};

let mapCtrl = null;
let mapInitialized = false;

/* ==========================================================================
   4. Active Places & Budget Computation
   ========================================================================== */

function getActivePlaces() {
  const selectedPlaceIdsByGroup = new Set();
  const allManagedGroupIds = new Set(NORMALIZED_HOTEL_GROUPS.map((g) => g.id));

  for (const g of NORMALIZED_HOTEL_GROUPS) {
    const opt = getSelectedHotelOption(g.id);
    if (opt?.placeId) selectedPlaceIdsByGroup.add(opt.placeId);
  }

  return state.mergedPlaces.filter((p) => {
    // Always include newly added places from Google Maps list
    if (p.gmaps?.isNewFromList) return true;

    // Filter Biei extended-only spots when basic variant is active
    if (p.isBieiAlt && state.bieiVariant !== 'extended') return false;

    // Filter switchable hotel groups to show only the selected hotel
    if (p.stayGroupId && allManagedGroupIds.has(p.stayGroupId)) {
      const opt = getSelectedHotelOption(p.stayGroupId);
      if (opt) {
        if (opt.placeId) return p.id === opt.placeId;
        if (p.stayOptionId) return p.stayOptionId === opt.id;
        // Fallback name match
        if (p.isAlternateStay) {
          return opt.id !== 'main' && p.name.includes(opt.name.slice(0, 4));
        }
        return opt.id === 'main';
      }
    }

    return true;
  });
}

function getPlacesForDay(dayDate) {
  const active = getActivePlaces();
  return active.filter((p) => {
    const dates = new Set([
      ...(Array.isArray(p.dayDates) ? p.dayDates : []),
      ...(Array.isArray(p.gmaps?.parsedDates) ? p.gmaps.parsedDates : []),
    ]);
    return dates.has(dayDate);
  });
}

function getSafeBudget() {
  return computeBudget({
    lodgingPick: state.hotelPicks,
    bieiVariant: state.bieiVariant,
  });
}

/* ==========================================================================
   5. Toast & Modal Helpers
   ========================================================================== */

function showToast(message, { actionText, onAction, duration = 3200 } = {}) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>`;
  if (actionText && typeof onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action';
    btn.textContent = actionText;
    btn.addEventListener('click', () => {
      onAction();
      el.remove();
    });
    el.appendChild(btn);
  }
  container.appendChild(el);
  if (duration > 0) {
    window.setTimeout(() => {
      el.remove();
    }, duration);
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  if (id === 'modal-share') renderShareModal();
  if (id === 'modal-sync') renderSyncModal();
  if (id === 'modal-install') renderInstallModal();
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = true;
  const anyOpen = document.querySelector('.modal-backdrop:not([hidden])');
  if (!anyOpen) document.body.style.overflow = '';
}

/* ==========================================================================
   6. Tab Switching & URL Deep-Link Handling
   ========================================================================== */

function switchTab(tabName) {
  const valid = ['itinerary', 'map', 'budget', 'guide'];
  if (!valid.includes(tabName)) return;
  state.activeTab = tabName;

  document.querySelectorAll('.tab-panel').forEach((panel) => {
    const isMatch = panel.id === `tab-${tabName}`;
    panel.hidden = !isMatch;
    panel.classList.toggle('is-active', isMatch);
  });

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    const isMatch = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', isMatch);
    btn.setAttribute('aria-selected', String(isMatch));
  });

  if (tabName === 'map') {
    ensureMapMounted();
    syncMapView();
    requestAnimationFrame(() => {
      mapCtrl?.invalidateSize();
      setTimeout(() => mapCtrl?.invalidateSize(), 160);
    });
  } else if (tabName === 'budget') {
    renderBudgetTab();
  } else if (tabName === 'guide') {
    renderGuideTab();
  }
}

function selectDay(dayDate, { scrollScrubber = true } = {}) {
  const exists = DAYS.some((d) => getDayDate(d) === dayDate);
  if (!exists) return;
  if (state.activeDayDate !== dayDate) state.dailyCategory = 'all';
  state.activeDayDate = dayDate;

  // Ensure segment filter doesn't hide the chosen day
  const dayObj = DAYS.find((d) => getDayDate(d) === dayDate);
  if (state.activeSegment !== 'all' && getDaySegment(dayObj) !== state.activeSegment) {
    state.activeSegment = 'all';
    renderSegmentChips();
  }

  renderDayScrubber(scrollScrubber);
  renderActiveDay();

  // Keep URL query cleanly in sync without adding noisy history entries
  try {
    const url = new URL(window.location.href);
    url.searchParams.set('day', dayDate);
    window.history.replaceState({}, '', url.toString());
  } catch {
    // Ignore history API issues in restricted contexts
  }
}

function openPlaceOnMap(placeId, dayDate) {
  if (dayDate) {
    state.mapDayDate = dayDate;
  } else {
    state.mapDayDate = 'all';
  }
  switchTab('map');
  renderMapDayBar();
  syncMapView(placeId);
  requestAnimationFrame(() => {
    mapCtrl?.invalidateSize();
    mapCtrl?.focusPlace(placeId);
  });
}

function openDayOnMap(dayDate) {
  state.mapDayDate = dayDate || 'all';
  switchTab('map');
  renderMapDayBar();
  syncMapView();
  requestAnimationFrame(() => {
    mapCtrl?.invalidateSize();
    if (dayDate && dayDate !== 'all') {
      mapCtrl?.focusDay(dayDate);
    }
  });
}

/* ==========================================================================
   7. Render: Banner, Itinerary, Active Day, Place Cards, Live Gmaps Section
   ========================================================================== */

function applyBrandChrome() {
  const logoImg = document.getElementById('brand-logo-img');
  const brandNameEl = document.getElementById('header-brand-name');
  const sinceEl = document.getElementById('header-since-pill');
  const tripSubEl = document.getElementById('header-trip-sub');
  const printAgencyEl = document.getElementById('print-agency-name');
  const printSubEl = document.getElementById('print-agency-sub');
  const printCodeEl = document.getElementById('print-trip-code');

  if (logoImg && BRAND_CONFIG?.logoSrc) logoImg.src = BRAND_CONFIG.logoSrc;
  if (brandNameEl && BRAND_CONFIG?.brandName) brandNameEl.textContent = BRAND_CONFIG.brandName;
  if (sinceEl && BRAND_CONFIG?.since) sinceEl.textContent = `SINCE ${BRAND_CONFIG.since}`;
  if (tripSubEl) {
    tripSubEl.textContent = `${TRIP_META?.shortTitle || '2026 日本冬旅'} · ${TRIP_META?.dateRange || '12/7–12/23'}`;
  }
  if (printAgencyEl) {
    printAgencyEl.textContent = `${BRAND_CONFIG?.agencyName || '富元旅行社'} · ${BRAND_CONFIG?.brandName || '富元旅遊'}`;
  }
  if (printSubEl) {
    printSubEl.textContent = `${BRAND_CONFIG?.brandEn || 'FUYUAN TRAVEL'} · SINCE ${BRAND_CONFIG?.since || '1998'}`;
  }
  if (printCodeEl && BRAND_CONFIG?.tripCode) {
    printCodeEl.textContent = `行程編號 ${BRAND_CONFIG.tripCode}`;
  }
}

function renderBanner() {
  const badgeEl = document.getElementById('banner-template-badge');
  const codeEl = document.getElementById('banner-trip-code');
  const titleEl = document.getElementById('trip-banner-title');
  const routeEl = document.getElementById('trip-banner-route');
  const metaEl = document.getElementById('trip-banner-meta');
  const statsEl = document.getElementById('trip-banner-stats');
  const budget = getSafeBudget();

  if (badgeEl && BRAND_CONFIG?.templateBadge) {
    badgeEl.textContent = BRAND_CONFIG.templateBadge;
  }
  if (codeEl && BRAND_CONFIG?.tripCode) {
    codeEl.textContent = `行程編號 ${BRAND_CONFIG.tripCode}`;
  }
  if (titleEl) {
    titleEl.textContent = `${TRIP_META?.title || '2026 日本冬季行程'}｜17 天深度之旅`;
  }
  if (routeEl) {
    routeEl.textContent = `${TRIP_META?.dateRange || '2026/12/7–12/23'} · ${TRIP_META?.routeSummary || '名古屋進・新千歲出'}`;
  }
  if (metaEl) {
    metaEl.textContent = BRAND_CONFIG?.tagline || TRIP_META?.tagline || '';
  }
  if (statsEl) {
    const totalPlaces = getActivePlaces().length;
    statsEl.innerHTML = `
      <span class="stat-pill">行程天數 <strong>${esc(TRIP_META?.duration || '17 天 16 晚')}</strong></span>
      <span class="stat-pill">每人預估 <strong>${esc(budget.formattedTotal || `${fmtTwd(budget.totalMinTwd)}–${fmtTwd(budget.totalMaxTwd)}`)}</strong></span>
      <span class="stat-pill">精選地點 <strong>${totalPlaces} 處</strong></span>
      <span class="stat-pill">Google Maps 同步 <strong>${state.gmapsData?.items?.length || 0} 處</strong></span>
    `;
  }
}

function renderSegmentChips() {
  document.querySelectorAll('#segment-chips [data-segment]').forEach((btn) => {
    const active = btn.dataset.segment === state.activeSegment;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderOptionToggles() {
  document.querySelectorAll('[data-biei]').forEach((btn) => {
    const active = btn.dataset.biei === state.bieiVariant;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  const snowToggle = document.getElementById('toggle-snow-fallback');
  if (snowToggle) snowToggle.checked = state.snowFallback;
}

function renderDayPager() {
  const idx = DAYS.findIndex((d) => getDayDate(d) === state.activeDayDate);
  const day = DAYS[idx];
  if (!day) return;
  for (const [id, neighbor] of [['day-prev', DAYS[idx - 1]], ['day-next', DAYS[idx + 1]]]) {
    const button = document.getElementById(id);
    button.disabled = !neighbor;
    button.dataset.stepDate = getDayDate(neighbor);
    button.setAttribute('aria-label', id === 'day-prev'
      ? `前一天${neighbor ? ' ' + getDayDate(neighbor) : ''}`
      : `後一天${neighbor ? ' ' + getDayDate(neighbor) : ''}`);
  }
  const today = getJapanTripDay();
  document.getElementById('day-position').textContent =
    `${getDayDate(day)} · 第 ${idx + 1}／${DAYS.length} 天${today === state.activeDayDate ? ' · 今天' : ''}`;
  const jump = document.getElementById('day-today');
  jump.hidden = !today;
  jump.disabled = today === state.activeDayDate;
  jump.dataset.stepDate = today;
}

function renderDayScrubber(scrollToActive = false) {
  const container = document.getElementById('day-scrubber');
  if (!container) return;
  renderDayPager();

  const filtered = DAYS.filter(
    (d) => state.activeSegment === 'all' || getDaySegment(d) === state.activeSegment
  );

  container.innerHTML = filtered
    .map((raw) => {
      const d = getEffectiveDay(raw);
      const dateStr = getDayDate(d);
      const isActive = dateStr === state.activeDayDate;
      const shortCity = (d.shortTitle || d.title || '').split(/[・→＋\s]/)[0].slice(0, 5);
      return `
        <button type="button" class="day-chip ${isActive ? 'is-active' : ''}" data-day-date="${esc(dateStr)}" aria-pressed="${isActive}">
          <span class="day-chip-date">${esc(dateStr)}</span>
          <span class="day-chip-wk">週${esc(d.weekday || '')}</span>
          <span class="day-chip-city">${esc(shortCity)}</span>
        </button>
      `;
    })
    .join('');

  if (scrollToActive) {
    const activeBtn = container.querySelector('.day-chip.is-active');
    if (activeBtn) {
      const offset = activeBtn.getBoundingClientRect().left - container.getBoundingClientRect().left;
      container.scrollTo({ left: container.scrollLeft + offset - (container.clientWidth - activeBtn.offsetWidth) / 2 });
    }
  }
}

function renderPlaceCard(place, { showDates = false } = {}) {
  const cat = place.category || 'sight';
  const catLabel = CATEGORY_LABELS[cat] || '地點';
  const isNew = Boolean(place.gmaps?.isNewFromList);
  const isFromList = Boolean(place.gmaps?.isFromList);
  const isBackup = Boolean(place.gmaps?.isBackup);
  const liveNote = place.gmaps?.note || '';
  const gmapsUrl = getPlaceGmapsUrl(place);
  const dirUrl = getPlaceDirUrl(place);
  const dates = Array.from(
    new Set([...(place.dayDates || []), ...(place.gmaps?.parsedDates || [])])
  );

  const thumbHtml = place.photo?.src
    ? `<img class="place-thumb" src="${esc(place.photo.src)}" alt="${esc(place.name)}" loading="lazy" decoding="async">`
    : `<div class="place-thumb-placeholder" aria-hidden="true">${esc(catLabel.slice(0, 1))}</div>`;

  return `
    <article class="place-card ${isNew ? 'is-gmaps-new' : ''}" data-place-id="${esc(place.id)}">
      <div class="place-card-top">
        <div class="place-thumb-wrap">${thumbHtml}</div>
        <div class="place-card-body">
          <div class="place-badges">
            <span class="badge badge-${esc(cat)}">${esc(catLabel)}</span>
            ${isNew ? '<span class="badge badge-new">清單新加入</span>' : ''}
            ${isFromList && !isNew ? '<span class="badge badge-gmaps">Google Maps 同步</span>' : ''}
            ${isBackup ? '<span class="badge badge-backup">備選</span>' : ''}
            ${showDates && dates.length ? `<span class="badge badge-backup">${esc(dates.join('・'))}</span>` : ''}
          </div>
          <h4 class="place-name">${esc(place.name)}</h4>
          ${place.summary ? `<p class="place-summary">${esc(place.summary)}</p>` : ''}
          ${place.tips ? `<p class="place-tips">💡 ${esc(place.tips)}</p>` : ''}
          ${
            liveNote
              ? `<div class="place-gmaps-note"><strong>Google Maps 即時備註</strong>${esc(liveNote)}</div>`
              : ''
          }
        </div>
      </div>
      <div class="place-card-actions">
        <a class="btn btn-gmaps btn-sm" href="${esc(gmapsUrl)}" target="_blank" rel="noopener">Google Maps</a>
        <a class="btn btn-outline btn-sm" href="${esc(dirUrl)}" target="_blank" rel="noopener">導航</a>
        <button type="button" class="btn btn-ghost btn-sm" data-focus-map="${esc(place.id)}" data-focus-day="${esc(dates[0] || '')}">在地圖看</button>
      </div>
    </article>
  `;
}

function renderActiveDay() {
  const host = document.getElementById('active-day-view');
  if (!host) return;

  const rawDay = DAYS.find((d) => getDayDate(d) === state.activeDayDate) || DAYS[0];
  const day = getEffectiveDay(rawDay);
  const dateStr = getDayDate(day);
  const segLabel = day.segmentLabel || SEGMENT_LABELS[getDaySegment(day)] || '';
  const budget = getSafeBudget();
  const dayBudget = budget.dayCosts?.[dateStr];

  // Resolve stay info (supports switchable hotel groups + fixed hotels)
  let stayName = '不住宿';
  let stayNote = '';
  let stayBookingUrl = '';
  let stayGmapsUrl = '';
  let stayPlaceId = '';
  const stayGroupId = day.stayGroupId || null;

  if (dayBudget?.hotel) {
    const h = dayBudget.hotel;
    stayName = h.name;
    stayNote = h.note || '';
    stayBookingUrl = h.bookingUrl || '';
    stayPlaceId = h.placeId || '';
  } else if (stayGroupId) {
    const opt = getSelectedHotelOption(stayGroupId);
    if (opt) {
      stayName = opt.name;
      stayNote = opt.note || '';
      stayBookingUrl = opt.bookingUrl || '';
      stayPlaceId = opt.placeId || '';
    }
  } else if (day.fixedHotelId) {
    const fixed = BUDGET_BASE?.fixedHotels?.find((f) => f.id === day.fixedHotelId);
    if (fixed) {
      stayName = fixed.name;
      stayNote = fixed.note || '';
      stayBookingUrl = fixed.bookingUrl || '';
      stayPlaceId = fixed.placeId || '';
    }
  }

  // Match stay place in PLACES for Google Maps link
  if (stayName !== '不住宿') {
    const matchedStay = getActivePlaces().find(
      (p) => p.category === 'stay' && (p.id === stayPlaceId || p.name.includes(stayName.slice(0, 5)))
    );
    if (matchedStay) {
      stayGmapsUrl = getPlaceGmapsUrl(matchedStay);
      stayPlaceId = stayPlaceId || matchedStay.id;
      stayBookingUrl = stayBookingUrl || matchedStay.bookingUrl || '';
    }
  }

  const dayPlaces = getPlacesForDay(dateStr);
  const categoryOptions = [['all', '全部', dayPlaces.length], ...Object.entries(CATEGORY_LABELS)
    .map(([key, label]) => [key, label, dayPlaces.filter((p) => p.category === key).length])
    .filter(([, , count]) => count)];
  if (!categoryOptions.some(([key]) => key === state.dailyCategory)) state.dailyCategory = 'all';
  const visiblePlaces = state.dailyCategory === 'all'
    ? dayPlaces : dayPlaces.filter((place) => place.category === state.dailyCategory);
  const transit = day.transit || {};
  let transportText = transit.defaultText || '依當日路線移動';
  if (state.snowFallback && transit.snowFallbackText) {
    transportText = transit.snowFallbackText;
  } else if (state.bieiVariant === 'extended' && transit.bieiExtendedText) {
    transportText = transit.bieiExtendedText;
  } else if (day.day === 9 && state.hotelPicks.river === 'villa' && transit.villaText) {
    transportText = transit.villaText;
  } else if (day.day === 23 && state.hotelPicks.sapporoLast === 'other' && transit.grandText) {
    transportText = transit.grandText;
  }

  const officialLink = day.officialLink;
  const officialLinkHtml =
    officialLink && officialLink.url
      ? officialLink.url.startsWith('#')
        ? `<button type="button" class="btn btn-ghost btn-sm" data-tab="guide">${esc(officialLink.label || '查看手冊')}</button>`
        : `<a class="btn btn-ghost btn-sm" href="${esc(officialLink.url)}" target="_blank" rel="noopener">${esc(officialLink.label || '官方資訊')} ↗</a>`
      : '';

  const costBadge = dayBudget?.formattedRange
    ? `當日預估 ${dayBudget.formattedRange}／人`
    : day.foodCost
      ? `餐食約 NT$${day.foodCost.minTwd}–${day.foodCost.maxTwd}`
      : '';

  const gmapsRouteSegs = buildDayGmapsRouteUrls(dateStr, dayPlaces);
  const gmapsRouteHtml = gmapsRouteSegs.length
    ? gmapsRouteSegs
        .map((seg, idx) => {
          const label =
            gmapsRouteSegs.length === 1
              ? `Google Maps 當日全點路線（${seg.count}點）↗`
              : `Google Maps 路線 ${idx + 1}（第${seg.startIdx}–${seg.endIdx}點）↗`;
          return `<a class="btn btn-gmaps btn-sm" href="${esc(seg.url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
        })
        .join('')
    : '';

  host.innerHTML = `
    <article class="day-card">
      <div class="day-card-head">
        <div>
          <div class="day-date-badge">
            <span>${esc(dateStr)}（週${esc(day.weekday || '')}）</span>
            <span>·</span>
            <span>${esc(segLabel)}</span>
          </div>
          <h2 class="day-title">${esc(day.title || '')}</h2>
        </div>
        <div class="day-head-actions">
          ${officialLinkHtml}
          ${gmapsRouteHtml}
          <button type="button" class="btn btn-outline btn-sm" data-open-day-map="${esc(dateStr)}">在地圖看這天</button>
          <button type="button" class="btn btn-ghost btn-sm" data-share-day="${esc(dateStr)}">分享這天</button>
        </div>
      </div>

      <p class="day-summary">${esc(day.summary || '')}</p>
      ${day.opsNote ? `<p class="section-desc" style="margin-top:6px">📌 ${esc(day.opsNote)}</p>` : ''}

      ${
        day.warning
          ? `<div class="day-alert"><strong>行程提醒</strong>${esc(day.warning)}</div>`
          : ''
      }

      ${
        state.snowFallback
          ? `<div class="day-alert is-snow"><strong>雪天／大眾運輸備案模式已開啟</strong>${esc(
              transit.snowFallbackText || '此日以鐵路、市區大眾運輸或室內備案為主，請留意 JR／巴士當日運行公告。'
            )}</div>`
          : ''
      }

      <div class="day-meta-grid">
        <div class="info-box">
          <div class="info-box-label">
            <span>交通與移動</span>
            ${costBadge ? `<span>${esc(costBadge)}</span>` : ''}
          </div>
          <p class="info-box-text">${esc(transportText)}</p>
        </div>
        <div class="info-box">
          <div class="info-box-label"><span>餐食建議</span></div>
          <p class="info-box-text">${esc(day.mealSummary || '依現場時間彈性安排')}</p>
        </div>
      </div>

      ${
        stayName && stayName !== '不住宿'
          ? `
        <div class="stay-highlight-card">
          <div class="stay-highlight-copy">
            <span class="eyebrow">今晚住宿${stayGroupId ? ' · 可切換方案' : ''}</span>
            <strong>${esc(stayName)}</strong>
            ${stayNote ? `<p>${esc(stayNote)}</p>` : ''}
          </div>
          <div class="stay-highlight-actions">
            ${stayBookingUrl ? `<a class="btn btn-outline btn-sm" href="${esc(stayBookingUrl)}" target="_blank" rel="noopener">Booking ↗</a>` : ''}
            ${stayGmapsUrl ? `<a class="btn btn-gmaps btn-sm" href="${esc(stayGmapsUrl)}" target="_blank" rel="noopener">Google Maps</a>` : ''}
            ${stayPlaceId ? `<button type="button" class="btn btn-ghost btn-sm" data-focus-map="${esc(stayPlaceId)}" data-focus-day="${esc(dateStr)}">地圖位置</button>` : ''}
            ${stayGroupId ? `<button type="button" class="btn btn-wine btn-sm" data-jump-stay="${esc(stayGroupId)}">切換飯店</button>` : ''}
          </div>
        </div>
      `
          : ''
      }

      <div class="timeline-section">
        <div class="timeline-head">
          <h3>當日地點與即時同步備註</h3>
          <span class="timeline-count" role="status">${visiblePlaces.length}／${dayPlaces.length} 處</span>
        </div>
        ${categoryOptions.length > 2 ? `<div class="daily-place-filters" role="group" aria-label="這一天的地點分類">
          ${categoryOptions.map(([key, label, count]) => `<button type="button" class="chip ${state.dailyCategory === key ? 'is-active' : ''}" data-daily-category="${key}" aria-pressed="${state.dailyCategory === key}">${label} <span class="daily-filter-count">${count}</span></button>`).join('')}
        </div>` : ''}
        ${
          visiblePlaces.length
            ? `<div class="place-timeline">${visiblePlaces.map((p) => renderPlaceCard(p)).join('')}</div>`
            : `<div class="empty-state">本日暫無標記地點，可查看下方 Google Maps 清單。</div>`
        }
      </div>
    </article>
  `;
}

function renderGmapsLiveSection() {
  const subtitleEl = document.getElementById('gmaps-live-subtitle');
  const gridEl = document.getElementById('gmaps-live-grid');
  const countNewEl = document.getElementById('count-gmaps-new');
  const countNotesEl = document.getElementById('count-gmaps-notes');
  const countAllEl = document.getElementById('count-gmaps-all');

  const listPlaces = state.mergedPlaces.filter((p) => p.gmaps?.isFromList);
  const newPlaces = listPlaces.filter((p) => p.gmaps?.isNewFromList);
  const notePlaces = listPlaces.filter((p) => Boolean(p.gmaps?.note));

  if (countNewEl) countNewEl.textContent = String(newPlaces.length);
  if (countNotesEl) countNotesEl.textContent = String(notePlaces.length);
  if (countAllEl) countAllEl.textContent = String(listPlaces.length);

  if (subtitleEl) {
    if (state.gmapsData?.ok) {
      subtitleEl.textContent = `清單「${state.gmapsData.listMeta?.title || 'Google Maps 清單'}」共 ${listPlaces.length} 處（新加入 ${newPlaces.length} 處、含即時備註 ${notePlaces.length} 處）· 更新：${formatSyncTime(state.gmapsData.syncedAt)}`;
    } else {
      subtitleEl.textContent = '目前使用離線精選資料，連線後點擊「立即同步」即可讀取 Google Maps 清單更新。';
    }
  }

  document.querySelectorAll('#gmaps-filter-row [data-gmaps-filter]').forEach((btn) => {
    const active = btn.dataset.gmapsFilter === state.gmapsFilter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  if (!gridEl) return;

  let displayList = listPlaces;
  if (state.gmapsFilter === 'new') displayList = newPlaces;
  else if (state.gmapsFilter === 'notes') displayList = notePlaces;

  if (!displayList.length) {
    gridEl.innerHTML = `<div class="empty-state">${
      state.gmapsFilter === 'new'
        ? '目前清單中的所有地點都已對應至行程，尚無未歸類的新加入地點。'
        : '尚無符合條件的 Google Maps 清單地點。'
    }</div>`;
    return;
  }

  gridEl.innerHTML = displayList
    .map((p) => renderPlaceCard(p, { showDates: true }))
    .join('');
}

/* ==========================================================================
   8. Render: Interactive Map Tab
   ========================================================================== */

function ensureMapMounted() {
  if (mapInitialized) return;
  const container = document.getElementById('map-container');
  if (!container) return;
  mapCtrl = initMapView(container, {
    onSelectDay: (dayDate) => {
      if (dayDate && dayDate !== 'all') {
        selectDay(dayDate);
        switchTab('itinerary');
      }
    },
    onSelectPlace: () => {
      // Map view handles its own bottom-sheet drawer
    },
  });
  mapInitialized = true;
}

function buildDayGmapsRouteUrls(dateStr, places) {
  const valid = (places || []).filter(
    (p) => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng))
  );
  // Deduplicate very close coordinates (~30m) while preserving order
  const unique = [];
  for (const p of valid) {
    const lat = Number(p.lat);
    const lng = Number(p.lng);
    const dup = unique.some(
      (u) => Math.abs(u.lat - lat) < 0.0003 && Math.abs(u.lng - lng) < 0.0003
    );
    if (!dup) unique.push({ lat, lng, name: p.name });
  }
  if (unique.length < 2) return [];

  // Google Maps /dir/ handles up to 10 stops cleanly per URL; chunk overlapping by 1 stop if >10
  const maxStops = 10;
  const segments = [];
  for (let i = 0; i < unique.length; i += maxStops - 1) {
    const slice = unique.slice(i, i + maxStops);
    if (slice.length < 2) break;
    const coordsPath = slice.map((s) => `${s.lat.toFixed(6)},${s.lng.toFixed(6)}`).join('/');
    segments.push({
      url: `https://www.google.com/maps/dir/${coordsPath}`,
      count: slice.length,
      startIdx: i + 1,
      endIdx: i + slice.length,
    });
    if (i + maxStops >= unique.length) break;
  }
  return segments;
}

function renderMapGmapsBar() {
  const bar = document.getElementById('map-gmaps-bar');
  if (!bar) return;

  const listCount = state.mergedPlaces.filter((p) => p.gmaps?.isFromList).length;
  const activeDate = state.mapDayDate === 'all' ? state.activeDayDate : state.mapDayDate;
  const dayObj = DAYS.find((d) => getDayDate(d) === activeDate);
  const dayPlaces = dayObj ? getPlacesForDay(dayObj) : [];
  const segs = buildDayGmapsRouteUrls(activeDate, dayPlaces);

  const routeBtnsHtml = segs.length
    ? segs
        .map((seg, idx) => {
          const label =
            segs.length === 1
              ? `Google Maps ${activeDate} 全點路線（${seg.count}點）↗`
              : `${activeDate} 路線 ${idx + 1}（${seg.startIdx}–${seg.endIdx}）↗`;
          return `<a class="map-gmaps-btn map-gmaps-btn--primary" href="${esc(seg.url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
        })
        .join('')
    : '';

  bar.innerHTML = `
    <a class="map-gmaps-btn map-gmaps-btn--list" href="${esc(DEFAULT_LIST_URL)}" target="_blank" rel="noopener">
      在 Google Maps 開啟本趟清單${listCount ? `（${listCount}）` : ''} ↗
    </a>
    ${routeBtnsHtml}
    <button type="button" class="map-gmaps-btn map-gmaps-btn--catalog" data-jump-catalog>
      富元各縣市攻略庫
    </button>
  `;
}

function renderMapDayBar() {
  const bar = document.getElementById('map-day-bar');
  if (!bar) return;
  const items = [
    `<button type="button" class="chip ${state.mapDayDate === 'all' ? 'is-active' : ''}" data-map-day="all">全程 17 天</button>`,
    ...DAYS.map((d) => {
      const dateStr = getDayDate(d);
      const isActive = state.mapDayDate === dateStr;
      return `<button type="button" class="chip ${isActive ? 'is-active' : ''}" data-map-day="${esc(dateStr)}">${esc(dateStr)}</button>`;
    }),
  ];
  bar.innerHTML = items.join('');
  renderMapGmapsBar();
}

function syncMapView(selectedPlaceId) {
  if (!mapCtrl) return;
  mapCtrl.update({
    places: getActivePlaces(),
    days: DAYS.map(getEffectiveDay),
    activeDayDate: state.mapDayDate,
    showRoute: true,
    selectedPlaceId,
  });
}

/* ==========================================================================
   9. Render: Stays & Budget Tab
   ========================================================================== */

function renderBudgetTab() {
  const host = document.getElementById('budget-view');
  if (!host) return;
  const b = getSafeBudget();
  const bieiInfo = BIEI_VARIANTS?.[state.bieiVariant] || {};
  const fixedNights = BUDGET_BASE?.fixedHotels || [];

  host.innerHTML = `
    <div class="budget-hero">
      <p class="eyebrow">PER TRAVELER BUDGET · 含來回機票與 16 晚住宿</p>
      <div class="budget-total-figure">${esc(b.formattedTotal || `${fmtTwd(b.totalMinTwd)}–${fmtTwd(b.totalMaxTwd)}`)}</div>
      <p class="budget-sub">以下皆以每人新台幣估算（匯率基準 ${TRIP_META?.yenRateNote || '0.2072'}）。切換下方任一飯店或美瑛方案將即時重新試算。</p>
      <div class="budget-breakdown">
        <div class="budget-metric">
          <span>16 晚住宿合計</span>
          <strong>${fmtTwd(b.lodgingTwd)}</strong>
        </div>
        <div class="budget-metric">
          <span>來回機票估計</span>
          <strong>${fmtTwd(b.airfareTwd)}</strong>
        </div>
        <div class="budget-metric">
          <span>交通租車鐵路</span>
          <strong>${fmtTwd(b.transitMinTwd)}–${fmtTwd(b.transitMaxTwd)}</strong>
        </div>
        <div class="budget-metric">
          <span>餐食門票雜支</span>
          <strong>${fmtTwd(b.foodMinTwd + b.visitMinTwd)}–${fmtTwd(b.foodMaxTwd + b.visitMaxTwd)}</strong>
        </div>
      </div>
    </div>

    <section class="section-card">
      <div class="section-card-head">
        <p class="eyebrow">DEC 21 OPTION</p>
        <h2>12/21 美瑛行程方案</h2>
      </div>
      <div class="segmented-control" role="group" aria-label="美瑛方案切換">
        <button type="button" class="seg-btn ${state.bieiVariant === 'basic' ? 'is-active' : ''}" data-biei="basic" aria-pressed="${state.bieiVariant === 'basic'}">${esc(BIEI_VARIANTS?.basic?.shortLabel || 'A 專車回旭川')}</button>
        <button type="button" class="seg-btn ${state.bieiVariant === 'extended' ? 'is-active' : ''}" data-biei="extended" aria-pressed="${state.bieiVariant === 'extended'}">${esc(BIEI_VARIANTS?.extended?.shortLabel || 'B 延伸青池點燈')} (+NT$${BIEI_VARIANTS?.extended?.addTwd || 375})</button>
      </div>
      <p class="section-desc" style="margin-top:10px">${esc(bieiInfo.description || '')}</p>
      ${
        Array.isArray(bieiInfo.links) && bieiInfo.links.length
          ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">${bieiInfo.links
              .map((l) => `<a class="btn btn-ghost btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`)
              .join('')}</div>`
          : ''
      }
    </section>

    <section class="section-card">
      <div class="section-card-head">
        <p class="eyebrow">SWITCHABLE STAYS · 6 GROUPS</p>
        <h2>6 組可切換住宿方案（即時連動行程、地圖與預算）</h2>
        <p class="section-desc">選擇後自動儲存於本機，並同步更新每日行程、互動地圖與行李備註。</p>
      </div>
      <div class="hotel-groups-grid">
        ${NORMALIZED_HOTEL_GROUPS.map((group) => {
          const picked = state.hotelPicks[group.id];
          return `
            <div class="hotel-group-card" id="stay-group-${esc(group.id)}">
              <div class="hotel-group-head">
                <h3>${esc(group.area || group.label)}</h3>
                <span class="hotel-group-dates">${esc(group.stayDates || group.dateLabel || '')}</span>
              </div>
              <div class="hotel-options-list">
                ${group.options
                  .map((opt) => {
                    const isSel = opt.id === picked;
                    const price = opt.totalTwd ?? opt.priceTwd ?? 0;
                    const bUrl = opt.bookingUrl || '';
                    const matchedPlace = PLACES.find((p) => p.id === opt.placeId);
                    const gUrl = matchedPlace ? getPlaceGmapsUrl(matchedPlace) : '';
                    return `
                      <label class="hotel-option ${isSel ? 'is-selected' : ''}">
                        <div class="hotel-option-top">
                          <div class="hotel-radio-wrap">
                            <input type="radio" name="hotel-${esc(group.id)}" value="${esc(opt.id)}" data-hotel-group="${esc(group.id)}" ${isSel ? 'checked' : ''}>
                            <span class="hotel-option-name">${esc(opt.name)}</span>
                          </div>
                          <span class="hotel-option-price">${fmtTwd(price)}／人</span>
                        </div>
                        ${opt.note ? `<p class="hotel-option-note">${esc(opt.note)}</p>` : ''}
                        <div class="hotel-option-links">
                          ${bUrl ? `<a href="${esc(bUrl)}" target="_blank" rel="noopener">Booking 查詢 ↗</a>` : ''}
                          ${gUrl ? `<a href="${esc(gUrl)}" target="_blank" rel="noopener">Google Maps ↗</a>` : ''}
                          ${opt.placeId ? `<button type="button" data-focus-map="${esc(opt.placeId)}">在地圖查看</button>` : ''}
                        </div>
                      </label>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </section>

    ${
      fixedNights.length
        ? `
      <section class="section-card">
        <div class="section-card-head">
          <p class="eyebrow">FIXED NIGHTS</p>
          <h2>固定住宿晚次</h2>
        </div>
        <div class="fixed-nights-list">
          ${fixedNights
            .map((f) => {
              const matchedPlace = PLACES.find((p) => p.id === f.placeId);
              const gUrl = matchedPlace ? getPlaceGmapsUrl(matchedPlace) : '';
              return `
                <div class="fixed-night-row">
                  <div>
                    <strong>${esc(f.dateLabel || '')} · ${esc(f.name)}</strong>
                    ${f.note ? `<small>${esc(f.note)}</small>` : ''}
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
                    <strong>${fmtTwd(f.totalTwd ?? 0)}／人</strong>
                    ${f.bookingUrl ? `<a href="${esc(f.bookingUrl)}" target="_blank" rel="noopener">Booking ↗</a>` : ''}
                    ${gUrl ? `<a href="${esc(gUrl)}" target="_blank" rel="noopener">Google Maps ↗</a>` : ''}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    `
        : ''
    }
  `;
}

/* ==========================================================================
   10. Render: Guide & Persistent Checklist Tab
   ========================================================================== */

function getChecklistItems() {
  const raw = GUIDE_DATA?.checklist || [];
  return raw.map((item, idx) => ({
    id: item.id || `chk-${idx}`,
    category: item.category || '',
    title: item.title || item.text || String(item),
    detail: item.detail || '',
    dayDate: item.dayDate || '',
    link: item.link || null,
  }));
}

function renderGuideTab() {
  const host = document.getElementById('guide-view');
  if (!host) return;

  const items = getChecklistItems();
  const doneCount = items.filter((it) => Boolean(state.checklist[it.id])).length;
  const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
  const budget = getSafeBudget();

  const flightItems = GUIDE_DATA?.flights?.items || [];
  const flightNote = GUIDE_DATA?.flights?.note || '';
  const rental = GUIDE_DATA?.rental || {};
  const luggage = GUIDE_DATA?.luggage || {};
  const consultant = BRAND_CONFIG?.consultant || {};

  host.innerHTML = `
    <section class="consultant-card" aria-label="專屬旅遊規劃師資訊">
      <div class="consultant-top">
        <img class="consultant-logo" src="${esc(BRAND_CONFIG?.logoSrc || './icons/fuyuan-logo.svg')}" alt="${esc(BRAND_CONFIG?.brandName || '富元旅遊')}" width="44" height="44">
        <div>
          <p class="consultant-sub">${esc(BRAND_CONFIG?.agencyName || '富元旅行社')} · SINCE ${esc(BRAND_CONFIG?.since || '1998')} · ${esc(BRAND_CONFIG?.tripCode || '')}</p>
          <h2>${esc(consultant.title || '富元專屬旅遊規劃師')}</h2>
        </div>
      </div>
      <div class="consultant-grid">
        <div class="consultant-row"><span>策劃團隊</span><strong>${esc(consultant.name || '富元行程策劃團隊')}</strong></div>
        <div class="consultant-row"><span>聯絡電話</span><strong>${esc(consultant.phone || '待填入聯絡電話')}</strong></div>
        <div class="consultant-row"><span>官方 LINE</span><strong>${esc(consultant.lineId || '待填入官方 LINE')}</strong></div>
        <div class="consultant-row"><span>服務時間</span><strong>${esc(consultant.hours || '週一至週五 09:00–18:00')}</strong></div>
      </div>
      ${consultant.note ? `<p class="consultant-note">${esc(consultant.note)}</p>` : ''}
    </section>

    <section class="section-card">
      <div class="section-card-head" style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
        <div>
          <p class="eyebrow">PRE-TRIP CHECKLIST</p>
          <h2>行前待辦清單（自動儲存進度）</h2>
          <p class="section-desc">已完成 ${doneCount} / ${items.length} 項（${pct}%）</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-reset-checklist">重設勾選</button>
      </div>
      <div class="checklist-progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
        <div class="checklist-progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="checklist-items">
        ${items
          .map((it) => {
            const checked = Boolean(state.checklist[it.id]);
            return `
              <label class="checklist-item ${checked ? 'is-done' : ''}">
                <input type="checkbox" data-check-id="${esc(it.id)}" ${checked ? 'checked' : ''}>
                <div>
                  <div><strong>${it.dayDate ? `[${esc(it.dayDate)}] ` : ''}${esc(it.title)}</strong></div>
                  ${it.detail ? `<p class="section-desc" style="margin-top:2px">${esc(it.detail)}</p>` : ''}
                  ${it.link ? `<a href="${esc(it.link.url)}" target="_blank" rel="noopener" style="font-size:12px;font-weight:600;text-decoration:underline">${esc(it.link.label)} ↗</a>` : ''}
                </div>
              </label>
            `;
          })
          .join('')}
      </div>
    </section>

    <div class="guide-grid">
      <section class="section-card">
        <div class="section-card-head">
          <p class="eyebrow">FLIGHTS</p>
          <h3>進出機場與航班節點</h3>
        </div>
        <ul class="guide-list">
          ${flightItems.map((f) => `<li><strong>${esc(f.date)} ${esc(f.label)}：</strong>${esc(f.detail)}</li>`).join('')}
        </ul>
        ${flightNote ? `<p class="section-desc" style="margin-top:8px">${esc(flightNote)}</p>` : ''}
      </section>

      <section class="section-card">
        <div class="section-card-head">
          <p class="eyebrow">CAR &amp; LUGGAGE</p>
          <h3>${esc(rental.title || '雪胎自駕與行李策略')}</h3>
        </div>
        <p class="section-desc" style="margin-bottom:8px"><strong>${esc(rental.status || '')}</strong> ${esc(rental.summary || '')}</p>
        <ul class="guide-list">
          ${(rental.providers || [])
            .map(
              (pr) => `<li><strong>${esc(pr.name)}：</strong>${esc(pr.detail)}${
                pr.links?.length
                  ? ' ' + pr.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join(' · ')
                  : ''
              }</li>`
            )
            .join('')}
          ${rental.fallback ? `<li><strong>大眾交通備案：</strong>${esc(rental.fallback)}</li>` : ''}
        </ul>
      </section>

      <section class="section-card">
        <div class="section-card-head">
          <p class="eyebrow">LUGGAGE STRATEGY</p>
          <h3>大行李寄放與札幌動態策略</h3>
        </div>
        <ul class="guide-list">
          ${luggage.summary ? `<li>${esc(luggage.summary)}</li>` : ''}
          ${budget.sapporoBagNote ? `<li><strong>依目前札幌末晚選擇：</strong>${esc(budget.sapporoBagNote)}</li>` : ''}
        </ul>
      </section>

      <section class="section-card">
        <div class="section-card-head">
          <p class="eyebrow">GOOGLE MAPS LIVE SYNC &amp; OFFLINE GUIDE</p>
          <h3>Google Maps 離線地圖下載 3 步驟與即時同步</h3>
        </div>
        <ul class="guide-list">
          <li><strong>步驟 1（台灣 Wi-Fi 下載離線區）</strong>：打開手機 Google Maps App → 點右上角大頭貼 → <strong>「離線地圖」→「選取自己的地圖」</strong>，框選「中部・富士山」「東北」「北海道」並下載，開車導航進山區 0 流量也能順暢導航。</li>
          <li><strong>步驟 2（一鍵收藏整份清單）</strong>：點擊下方「開啟 Google Maps 清單」，在 Google Maps 內點「追蹤／儲存」，以後打開地圖就能直接看到全部 51 處標記。</li>
          <li><strong>步驟 3（App 雙軌省流量）</strong>：本 App 已離線快取全部文字、53 張景點照片，以及您滑過的街道圖磚；地圖頁也可隨時切換「省流量」零圖磚模式。</li>
        </ul>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button type="button" class="btn btn-wine btn-sm" data-open-modal="modal-sync">開啟同步設定</button>
          <button type="button" class="btn btn-outline btn-sm" data-open-modal="modal-install">手機安裝教學</button>
          <a class="btn btn-gmaps btn-sm" href="${esc(DEFAULT_LIST_URL)}" target="_blank" rel="noopener">開啟 Google Maps 清單 ↗</a>
        </div>
      </section>
    </div>

    ${(() => {
      const catalog = BRAND_CONFIG?.gmapsCatalog;
      if (!catalog || !Array.isArray(catalog.lists)) return '';
      const listCount = state.mergedPlaces.filter((p) => p.gmaps?.isFromList).length;
      return `
        <section class="section-card catalog-section" id="fuyuan-maps-catalog" aria-label="富元日本縣市攻略地圖庫">
          <div class="section-card-head">
            <p class="eyebrow">FUYUAN CURATED MAPS CATALOG · 縣市攻略地圖庫</p>
            <h2>${esc(catalog.heading || '富元日本縣市攻略地圖庫')}</h2>
            <p class="section-desc">${esc(catalog.subheading || '')}</p>
          </div>
          <div class="catalog-grid">
            ${catalog.lists
              .map((item) => {
                const hasUrl = Boolean(item.url);
                const isCurrent = Boolean(item.isCurrent);
                return `
                  <article class="catalog-card ${isCurrent ? 'is-current' : ''}">
                    <div class="catalog-card-top">
                      <span class="catalog-pref">${esc(item.prefecture)}</span>
                      <span class="catalog-access ${isCurrent ? 'is-custom' : ''}">${esc(item.access || '唯讀公開攻略')}</span>
                    </div>
                    <h3 class="catalog-title">${esc(item.title)}</h3>
                    <p class="catalog-summary">${esc(item.summary)}</p>
                    <div class="catalog-tags">
                      ${(item.tags || []).map((t) => `<span class="catalog-tag">${esc(t)}</span>`).join('')}
                      ${isCurrent && listCount ? `<span class="catalog-tag is-count">已同步 ${listCount} 處</span>` : ''}
                    </div>
                    <div class="catalog-actions">
                      ${
                        hasUrl
                          ? `<a class="btn ${isCurrent ? 'btn-gmaps' : 'btn-outline'} btn-sm" href="${esc(item.url)}" target="_blank" rel="noopener">${isCurrent ? '開啟本趟 Google Maps 清單 ↗' : '收藏唯讀攻略清單 ↗'}</a>`
                          : `<span class="catalog-soon">公開唯讀攻略整理中・可向規劃師索取</span>`
                      }
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
          ${
            catalog.customCta
              ? `
                <div class="catalog-cta">
                  <div>
                    <span class="catalog-cta-badge">${esc(catalog.customCta.badge || '專屬客製服務')}</span>
                    <h3>${esc(catalog.customCta.title || '')}</h3>
                    <p>${esc(catalog.customCta.desc || '')}</p>
                  </div>
                </div>
              `
              : ''
          }
        </section>
      `;
    })()}

    ${GUIDE_DATA?.disclaimer ? `<p class="section-desc" style="margin-top:8px;text-align:center">${esc(GUIDE_DATA.disclaimer)}</p>` : ''}
    <footer class="agency-footer">
      <strong>${esc(BRAND_CONFIG?.brandName || '富元旅遊')}</strong> · ${esc(BRAND_CONFIG?.footerLegal || '富元旅行社股份有限公司・Since 1998・專屬行程樣板')}
    </footer>
  `;
}

/* ==========================================================================
   11. Modals: Share (with Offline SVG QR), Install, Google Maps Sync
   ========================================================================== */

function getShareUrl() {
  const url = new URL(window.location.href);
  url.hash = '';
  if (state.shareScope === 'day') {
    url.searchParams.set('day', state.activeDayDate);
  } else {
    url.searchParams.delete('day');
  }
  return url.toString();
}

function renderShareModal() {
  const url = getShareUrl();
  const input = document.getElementById('share-url-input');
  const qrBox = document.getElementById('share-qr-box');
  const dayBtn = document.getElementById('share-scope-day');
  const allBtn = document.getElementById('share-scope-all');
  const nativeBtn = document.getElementById('btn-native-share');

  if (dayBtn) {
    dayBtn.textContent = `這一天 (${state.activeDayDate})`;
    dayBtn.classList.toggle('is-active', state.shareScope === 'day');
  }
  if (allBtn) {
    allBtn.classList.toggle('is-active', state.shareScope === 'all');
  }
  if (input) input.value = url;
  if (qrBox) qrBox.innerHTML = renderQrSvg(url, BRAND_CONFIG?.theme?.primary || '#163A59');
  if (nativeBtn) nativeBtn.hidden = typeof navigator.share !== 'function';

  const brandFoot = document.getElementById('share-brand-foot');
  if (brandFoot) {
    brandFoot.innerHTML = `
      <span><strong>${esc(BRAND_CONFIG?.brandName || '富元旅遊')}</strong> · ${esc(BRAND_CONFIG?.tripCode || '')}</span>
      <span>${esc(BRAND_CONFIG?.consultant?.title || '富元專屬旅遊規劃師')}</span>
    `;
  }
}

function renderInstallModal() {
  const nativeBox = document.getElementById('install-native-box');
  const installedBox = document.getElementById('install-installed-box');
  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;

  if (installedBox) installedBox.hidden = !isStandalone;
  if (nativeBox) nativeBox.hidden = isStandalone || !state.deferredInstallPrompt;
}

function updateHeaderSyncPill() {
  const pill = document.getElementById('btn-open-sync');
  const label = document.getElementById('sync-status-text');
  if (!pill || !label) return;

  pill.classList.remove('is-synced', 'is-syncing', 'is-offline');
  if (state.syncStatus === 'syncing') {
    pill.classList.add('is-syncing');
    label.textContent = '同步中…';
  } else if (state.syncStatus === 'synced') {
    pill.classList.add('is-synced');
    const count = state.gmapsData?.items?.length || 0;
    label.textContent = `已同步 ${count}`;
  } else {
    pill.classList.add('is-offline');
    label.textContent = '離線模式';
  }
}

function renderSyncModal() {
  const titleEl = document.getElementById('sync-list-title');
  const totalEl = document.getElementById('sync-total-count');
  const matchedEl = document.getElementById('sync-matched-count');
  const addedEl = document.getElementById('sync-added-count');
  const timeEl = document.getElementById('sync-last-time');
  const proxyInput = document.getElementById('input-proxy-url');
  const editLink = document.getElementById('link-edit-gmaps-list');

  if (titleEl) titleEl.textContent = state.gmapsData?.listMeta?.title || '12/7–23 日本旅行清單';
  if (totalEl) totalEl.textContent = String(state.gmapsData?.items?.length || 0);
  if (matchedEl) matchedEl.textContent = String(state.matchedCount);
  if (addedEl) addedEl.textContent = String(state.addedCount);
  if (timeEl) {
    const srcLabel =
      state.gmapsData?.source === 'proxy'
        ? 'Cloudflare Worker 即時同步'
        : state.gmapsData?.source === 'cache'
          ? '本機離線快取'
          : state.gmapsData?.source === 'import'
            ? '手動匯入'
            : '靜態同步檔';
    timeEl.textContent = state.gmapsData?.syncedAt
      ? `最後同步：${formatSyncTime(state.gmapsData.syncedAt)}（${srcLabel}）`
      : '尚未同步';
  }
  if (proxyInput) proxyInput.value = getSavedProxyUrl();
  if (editLink) editLink.href = state.gmapsData?.listMeta?.url || DEFAULT_LIST_URL;
}

/* ==========================================================================
   12. Live Google Maps Sync Orchestration
   ========================================================================== */

function applyGmapsData(gmapsData) {
  state.gmapsData = gmapsData;
  if (gmapsData && Array.isArray(gmapsData.items)) {
    const merged = mergePlacesWithGmaps(PLACES, gmapsData);
    state.mergedPlaces = merged.places;
    state.addedPlaces = merged.addedPlaces;
    state.matchedCount = merged.matchedCount;
    state.addedCount = merged.addedCount;
    state.syncStatus = gmapsData.ok ? 'synced' : 'offline';
  } else {
    state.mergedPlaces = PLACES.map((p) => ({ ...p }));
    state.addedPlaces = [];
    state.matchedCount = 0;
    state.addedCount = 0;
    state.syncStatus = 'offline';
  }

  updateHeaderSyncPill();
  renderBanner();
  renderActiveDay();
  renderGmapsLiveSection();
  renderMapGmapsBar();
  if (state.activeTab === 'guide') renderGuideTab();
  if (mapInitialized) syncMapView();
  if (!document.getElementById('modal-sync')?.hidden) renderSyncModal();
}

async function runSync({ forceRefresh = false, silent = false } = {}) {
  state.syncStatus = 'syncing';
  updateHeaderSyncPill();
  try {
    const data = await loadLiveGmapsData({ forceRefresh });
    applyGmapsData(data);
    if (!silent) {
      if (data.ok) {
        showToast(`同步完成：共 ${data.items.length} 處清單地點（新加入 ${state.addedCount} 處）`);
      } else {
        showToast('目前無法連線取得清單，已使用本機離線資料');
      }
    }
  } catch (err) {
    console.warn('Sync failed:', err);
    state.syncStatus = 'offline';
    updateHeaderSyncPill();
    if (!silent) showToast('同步失敗，請稍後再試或改用手動匯入');
  }
}

/* ==========================================================================
   13. Service Worker Registration & Update Toast
   ========================================================================== */

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  let refreshing = false;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      const promptUpdate = (worker) => {
        if (!worker) return;
        showToast('已有新版行程與快取可更新', {
          actionText: '立即更新',
          duration: 0,
          onAction: () => {
            worker.postMessage({ type: 'SKIP_WAITING' });
          },
        });
      };

      if (reg.waiting && navigator.serviceWorker.controller) {
        promptUpdate(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            promptUpdate(newWorker);
          }
        });
      });
    } catch (err) {
      console.warn('SW registration skipped:', err);
    }
  });
}

/* ==========================================================================
   14. Event Wiring & Bootstrap
   ========================================================================== */

function bindEvents() {
  // Tab navigation (desktop + mobile bottom bar)
  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      switchTab(tabBtn.dataset.tab);
      return;
    }

    const segBtn = e.target.closest('#segment-chips [data-segment]');
    if (segBtn) {
      state.activeSegment = segBtn.dataset.segment;
      renderSegmentChips();
      const firstInSeg = DAYS.find(
        (d) => state.activeSegment === 'all' || getDaySegment(d) === state.activeSegment
      );
      const current = DAYS.find((d) => getDayDate(d) === state.activeDayDate);
      const staysVisible = state.activeSegment === 'all' || getDaySegment(current) === state.activeSegment;
      if (firstInSeg) selectDay(staysVisible ? state.activeDayDate : getDayDate(firstInSeg));
      return;
    }

    const pager = e.target.closest('#day-pager [data-step-date]');
    if (pager && !pager.disabled && pager.dataset.stepDate) {
      selectDay(pager.dataset.stepDate);
      if (pager.disabled) document.querySelector('#day-scrubber .day-chip.is-active')?.focus({ preventScroll: true });
      return;
    }

    const dayChip = e.target.closest('#day-scrubber [data-day-date]');
    if (dayChip) {
      selectDay(dayChip.dataset.dayDate);
      document.querySelector('#day-scrubber .day-chip.is-active')?.focus({ preventScroll: true });
      return;
    }

    const dailyFilter = e.target.closest('[data-daily-category]');
    if (dailyFilter) {
      state.dailyCategory = dailyFilter.dataset.dailyCategory;
      renderActiveDay();
      document.querySelector('.daily-place-filters .is-active')?.focus({ preventScroll: true });
      return;
    }

    const bieiBtn = e.target.closest('[data-biei]');
    if (bieiBtn) {
      state.bieiVariant = bieiBtn.dataset.biei === 'extended' ? 'extended' : 'basic';
      try {
        localStorage.setItem(STORAGE_KEYS.biei, state.bieiVariant);
      } catch {
        // Ignore storage error
      }
      renderOptionToggles();
      renderBanner();
      renderDayScrubber(false);
      renderActiveDay();
      if (state.activeTab === 'budget') renderBudgetTab();
      if (mapInitialized) syncMapView();
      return;
    }

    const gmapsFilterBtn = e.target.closest('#gmaps-filter-row [data-gmaps-filter]');
    if (gmapsFilterBtn) {
      state.gmapsFilter = gmapsFilterBtn.dataset.gmapsFilter;
      renderGmapsLiveSection();
      return;
    }

    const mapDayBtn = e.target.closest('#map-day-bar [data-map-day]');
    if (mapDayBtn) {
      state.mapDayDate = mapDayBtn.dataset.mapDay;
      renderMapDayBar();
      syncMapView();
      if (state.mapDayDate !== 'all') mapCtrl?.focusDay(state.mapDayDate);
      return;
    }

    const focusMapBtn = e.target.closest('[data-focus-map]');
    if (focusMapBtn) {
      openPlaceOnMap(focusMapBtn.dataset.focusMap, focusMapBtn.dataset.focusDay || 'all');
      return;
    }

    const openDayMapBtn = e.target.closest('[data-open-day-map]');
    if (openDayMapBtn) {
      openDayOnMap(openDayMapBtn.dataset.openDayMap);
      return;
    }

    const shareDayBtn = e.target.closest('[data-share-day]');
    if (shareDayBtn) {
      state.shareScope = 'day';
      openModal('modal-share');
      return;
    }

    const jumpStayBtn = e.target.closest('[data-jump-stay]');
    if (jumpStayBtn) {
      const gid = jumpStayBtn.dataset.jumpStay;
      switchTab('budget');
      requestAnimationFrame(() => {
        document.getElementById(`stay-group-${gid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      return;
    }

    const jumpCatalogBtn = e.target.closest('[data-jump-catalog]');
    if (jumpCatalogBtn) {
      switchTab('guide');
      requestAnimationFrame(() => {
        document.getElementById('fuyuan-maps-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    const openModalBtn = e.target.closest('[data-open-modal]');
    if (openModalBtn) {
      openModal(openModalBtn.dataset.openModal);
      return;
    }

    const closeModalBtn = e.target.closest('[data-close-modal]');
    if (closeModalBtn) {
      closeModal(closeModalBtn.dataset.closeModal);
      return;
    }

    if (e.target.classList.contains('modal-backdrop')) {
      closeModal(e.target.id);
      return;
    }

    const shareScopeBtn = e.target.closest('[data-share-scope]');
    if (shareScopeBtn) {
      state.shareScope = shareScopeBtn.dataset.shareScope;
      renderShareModal();
      return;
    }

    if (e.target.closest('#btn-reset-checklist')) {
      state.checklist = {};
      try {
        localStorage.removeItem(STORAGE_KEYS.checklist);
      } catch {
        // Ignore
      }
      renderGuideTab();
      showToast('已重設待辦清單勾選狀態');
    }
  });

  // Change events: snow toggle, hotel radio, checklist checkbox
  document.addEventListener('change', (e) => {
    const target = e.target;
    if (target.id === 'toggle-snow-fallback') {
      state.snowFallback = Boolean(target.checked);
      try {
        localStorage.setItem(STORAGE_KEYS.snow, state.snowFallback ? '1' : '0');
      } catch {
        // Ignore
      }
      renderActiveDay();
      return;
    }

    if (target.matches('[data-hotel-group]')) {
      const groupId = target.dataset.hotelGroup;
      state.hotelPicks[groupId] = target.value;
      try {
        localStorage.setItem(getHotelStorageKey(groupId), target.value);
      } catch {
        // Ignore
      }
      renderBanner();
      renderActiveDay();
      renderBudgetTab();
      if (mapInitialized) syncMapView();
      showToast('已更新住宿選擇並同步預算與地圖');
      return;
    }

    if (target.matches('[data-check-id]')) {
      const id = target.dataset.checkId;
      state.checklist[id] = Boolean(target.checked);
      try {
        localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(state.checklist));
      } catch {
        // Ignore
      }
      renderGuideTab();
    }
  });

  // Header & modal buttons
  document.getElementById('brand-home')?.addEventListener('click', () => switchTab('itinerary'));
  document.getElementById('btn-open-sync')?.addEventListener('click', () => openModal('modal-sync'));
  document.getElementById('btn-open-share')?.addEventListener('click', () => {
    state.shareScope = 'all';
    openModal('modal-share');
  });
  document.getElementById('btn-open-install')?.addEventListener('click', () => openModal('modal-install'));
  document.getElementById('btn-quick-sync')?.addEventListener('click', () => runSync({ forceRefresh: true }));
  document.getElementById('btn-sync-now')?.addEventListener('click', () => runSync({ forceRefresh: true }));

  document.getElementById('btn-copy-share-url')?.addEventListener('click', async () => {
    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast('已複製行程連結');
    } catch {
      const input = document.getElementById('share-url-input');
      input?.select();
      document.execCommand('copy');
      showToast('已複製行程連結');
    }
  });

  document.getElementById('btn-native-share')?.addEventListener('click', async () => {
    const url = getShareUrl();
    const title =
      state.shareScope === 'day'
        ? `${BRAND_CONFIG?.brandName || '富元旅遊'}｜${state.activeDayDate} 專屬行程`
        : `${BRAND_CONFIG?.brandName || '富元旅遊'}｜${TRIP_META?.title || '2026 日本冬季行程'}`;
    try {
      await navigator.share({
        title,
        text: `${BRAND_CONFIG?.agencyName || '富元旅行社'}（Since ${BRAND_CONFIG?.since || '1998'}）專屬客製行程手冊`,
        url,
      });
    } catch {
      // User dismissed share sheet
    }
  });

  document.getElementById('btn-save-proxy')?.addEventListener('click', () => {
    const input = document.getElementById('input-proxy-url');
    const saved = setSavedProxyUrl(input?.value || '');
    showToast(saved ? '已儲存即時同步 Proxy，開始同步…' : '已清除 Proxy，改回靜態同步模式');
    runSync({ forceRefresh: true });
  });

  document.getElementById('btn-import-json')?.addEventListener('click', () => {
    const ta = document.getElementById('input-import-json');
    const raw = ta?.value?.trim();
    if (!raw) {
      showToast('請先貼上 JSON 內容');
      return;
    }
    try {
      const imported = importGmapsJson(raw);
      applyGmapsData(imported);
      if (ta) ta.value = '';
      showToast(`匯入成功：共 ${imported.items.length} 處地點`);
    } catch (err) {
      showToast(`匯入失敗：${err?.message || 'JSON 格式不正確'}`);
    }
  });

  document.getElementById('btn-trigger-install')?.addEventListener('click', async () => {
    const promptEvt = state.deferredInstallPrompt;
    if (!promptEvt) return;
    promptEvt.prompt();
    const choice = await promptEvt.userChoice;
    state.deferredInstallPrompt = null;
    renderInstallModal();
    if (choice?.outcome === 'accepted') {
      showToast('已加入主畫面！');
      closeModal('modal-install');
    }
  });

  // Escape closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop:not([hidden])').forEach((m) => closeModal(m.id));
    }
  });

  // Capture Android/Chrome beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
    renderInstallModal();
  });

  window.addEventListener('appinstalled', () => {
    state.deferredInstallPrompt = null;
    renderInstallModal();
  });
}

function init() {
  // Check URL deep link (?day=12/x or ?tab=map)
  try {
    const params = new URLSearchParams(window.location.search);
    const dayParam = params.get('day');
    if (dayParam && DAYS.some((d) => getDayDate(d) === dayParam)) {
      state.activeDayDate = dayParam;
    } else {
      state.activeDayDate = getJapanTripDay() || state.activeDayDate;
    }
    const tabParam = params.get('tab');
    if (tabParam && ['itinerary', 'map', 'budget', 'guide'].includes(tabParam)) {
      state.activeTab = tabParam;
    }
  } catch {
    // Ignore URL parsing issues
  }

  bindEvents();
  applyBrandChrome();
  renderBanner();
  renderSegmentChips();
  renderOptionToggles();
  renderDayScrubber(true);
  renderActiveDay();
  renderGmapsLiveSection();
  renderMapDayBar();
  updateHeaderSyncPill();

  if (state.activeTab !== 'itinerary') {
    switchTab(state.activeTab);
  }

  // Trigger initial Google Maps live sync
  runSync({ forceRefresh: false, silent: true });

  // Register offline-first Service Worker
  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
