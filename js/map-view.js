/**
 * Japan Winter Trip 2026 — Interactive Map View (ES Module)
 * Leaflet 1.9.4 + CartoDB Voyager tiles with graceful offline interactive SVG fallback.
 */

const GMAPS_LIST_URL =
  'https://www.google.com/maps/d/viewer?mid=1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU';

const TILE_URL =
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

const CATEGORY_META = {
  stay: { label: '住宿', badgeClass: 'map-badge--stay', pinClass: 'map-pin--stay', color: '#163A59' },
  sight: { label: '景點', badgeClass: 'map-badge--sight', pinClass: 'map-pin--sight', color: '#2B6E6B' },
  food: { label: '美食', badgeClass: 'map-badge--food', pinClass: 'map-pin--food', color: '#C4632B' },
};

const ICONS = {
  stay: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6"/><path d="M3 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3"/><path d="M2 18h20"/></svg>`,
  sight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16"/><path d="M6 10h12"/><path d="M8 6v14"/><path d="M16 6v14"/><path d="M3 6c3 1.5 15 1.5 18 0"/></svg>`,
  food: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16a7 7 0 0 1-14 0Z"/><path d="M9 18h6"/><path d="M11 4 9 11"/><path d="M15 4l-1.5 7"/></svg>`,
  gmapsNew: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 15.8l-5.1 2.8 1.1-5.8-4.3-4 5.8-.7L12 2.8z"/></svg>`,
  route: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7.5 18H13a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5.5"/></svg>`,
  gps: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
  reset: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4"/><circle cx="12" cy="12" r="2"/></svg>`,
  gmapsList: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10Z"/><circle cx="12" cy="11" r="2.2"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`,
  external: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 5h5v5"/><path d="M10 14L19 5"/><path d="M19 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h4"/></svg>`,
  nav: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>`,
  note: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  pinSmall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6-5-6-10a6 6 0 1 1 12 0c0 5-6 10-6 10Z"/><circle cx="12" cy="11" r="2"/></svg>`,
};

// Simplified stylized Japan landmass outlines (lat, lng) for offline SVG fallback
const JAPAN_POLYGONS = [
  // Hokkaido
  [
    [45.5, 141.9], [44.3, 143.6], [43.3, 145.6], [42.0, 143.2],
    [42.3, 141.0], [41.4, 140.1], [42.2, 139.8], [43.3, 140.4], [44.5, 141.6],
  ],
  // Honshu (Tohoku -> Kanto -> Chubu -> Kansai)
  [
    [41.4, 140.9], [40.2, 141.9], [38.3, 141.5], [36.9, 140.9],
    [35.7, 140.8], [35.0, 139.8], [34.7, 138.9], [34.6, 137.0],
    [34.2, 135.8], [35.0, 135.0], [35.6, 135.8], [36.9, 136.8],
    [37.9, 139.0], [39.7, 140.0], [41.1, 140.3],
  ],
];

function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeCategory(raw) {
  const key = String(raw || '').toLowerCase().trim();
  if (key === 'stay' || key === 'hotel' || key === 'lodging') return 'stay';
  if (key === 'food' || key === 'restaurant' || key === 'cafe' || key === 'dining') return 'food';
  return 'sight';
}

function hasValidCoords(place) {
  if (!place) return false;
  const lat = Number(place.lat);
  const lng = Number(place.lng);
  return Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
}

function getPlaceDayDates(place) {
  const set = new Set();
  if (Array.isArray(place?.dayDates)) {
    for (const d of place.dayDates) {
      if (d) set.add(String(d));
    }
  }
  if (Array.isArray(place?.gmaps?.parsedDates)) {
    for (const d of place.gmaps.parsedDates) {
      if (d) set.add(String(d));
    }
  }
  return Array.from(set);
}

function getOpenGmapsUrl(place) {
  if (place?.gmaps?.url) return place.gmaps.url;
  if (place?.gmapsUrl) return place.gmapsUrl;
  const q = place?.name
    ? `${place.name} ${place.lat},${place.lng}`
    : `${place.lat},${place.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function getDirectionsUrl(place) {
  if (place?.gmaps?.dirUrl) return place.gmaps.dirUrl;
  if (place?.dirUrl) return place.dirUrl;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.lat},${place.lng}`)}`;
}

function computeBearingDeg(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const toDeg = (r) => (r * 180) / Math.PI;
  const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function approxKm(lat1, lng1, lat2, lng2) {
  const dLat = (lat2 - lat1) * 111;
  const dLng = (lng2 - lng1) * 111 * Math.cos(((lat1 + lat2) / 2) * (Math.PI / 180));
  return Math.hypot(dLat, dLng);
}

/**
 * Mount the interactive map view into `containerEl`.
 *
 * @param {HTMLElement|string} containerEl
 * @param {{ onSelectPlace?: (place: object|null) => void, onSelectDay?: (dayDate: string) => void }} [callbacks]
 */
export function initMapView(containerEl, { onSelectPlace, onSelectDay } = {}) {
  const host =
    typeof containerEl === 'string'
      ? document.querySelector(containerEl)
      : containerEl;

  if (!host) {
    throw new Error('initMapView: containerEl not found');
  }

  const state = {
    places: [],
    days: [],
    activeDayDate: 'all',
    filterCategory: 'all', // 'all' | 'sight' | 'food' | 'stay'
    showGmapsOnly: false,
    showRoute: true,
    dataSaver: (() => {
      try {
        return localStorage.getItem('jwt2026_map_datasaver') === '1';
      } catch {
        return false;
      }
    })(),
    selectedPlaceId: null,
    userLocation: null,
    hasFittedOnce: false,
    needsFitAfterVisible: false,
  };

  // Build DOM shell
  host.innerHTML = '';
  const shell = document.createElement('div');
  shell.className = 'map-shell';
  shell.innerHTML = `
    <div class="map-canvas" data-map-canvas></div>
    <div class="map-svg-fallback" data-svg-fallback hidden></div>

    <div class="map-top-bar" role="toolbar" aria-label="地圖篩選控制">
      <div class="map-filter-scroll" data-filter-bar>
        <button type="button" class="map-chip is-active" data-filter="all">全部</button>
        <button type="button" class="map-chip map-chip--gmaps" data-filter="gmaps">
          <span class="map-chip-dot map-chip-dot--gmaps"></span>Google Maps 清單
        </button>
        <button type="button" class="map-chip" data-filter="sight">
          <span class="map-chip-dot map-chip-dot--sight"></span>景點
        </button>
        <button type="button" class="map-chip" data-filter="food">
          <span class="map-chip-dot map-chip-dot--food"></span>美食
        </button>
        <button type="button" class="map-chip" data-filter="stay">
          <span class="map-chip-dot map-chip-dot--stay"></span>住宿
        </button>
      </div>
      <button type="button" class="map-chip map-chip--route is-active" data-toggle-route aria-pressed="true" title="顯示或隱藏路線">
        ${ICONS.route}<span>路線</span>
      </button>
      <button type="button" class="map-chip map-chip--datasaver" data-toggle-datasaver aria-pressed="false" title="切換省流量離線向量總覽（0 圖磚流量）">
        <span>省流量</span>
      </button>
    </div>

    <div class="map-offline-badge" data-offline-badge hidden>離線向量地圖</div>
    <div class="map-toast" data-toast role="status" aria-live="polite"></div>

    <div class="map-status-pill" data-status-pill></div>

    <div class="map-fab-stack" aria-label="地圖工具">
      <button type="button" class="map-fab" data-btn-gps aria-label="GPS 定位" title="GPS 定位">
        ${ICONS.gps}
      </button>
      <button type="button" class="map-fab" data-btn-reset aria-label="重置視野" title="重置視野">
        ${ICONS.reset}
      </button>
      <a class="map-fab map-fab--gmaps" href="${GMAPS_LIST_URL}" target="_blank" rel="noopener noreferrer" aria-label="開啟 Google Maps 清單" title="開啟 Google Maps 清單">
        ${ICONS.gmapsList}<span>Google 清單</span>
      </a>
    </div>

    <div class="map-sheet-backdrop" data-sheet-backdrop></div>
    <section class="map-sheet" data-sheet role="dialog" aria-modal="false" aria-label="地點詳情" aria-hidden="true">
      <div class="map-sheet__handle-bar" data-sheet-handle>
        <span class="map-sheet__handle"></span>
        <button type="button" class="map-sheet__close" data-sheet-close aria-label="關閉詳情">
          ${ICONS.close}
        </button>
      </div>
      <div class="map-sheet__body" data-sheet-body></div>
    </section>
  `;
  host.appendChild(shell);

  const canvasEl = shell.querySelector('[data-map-canvas]');
  const svgFallbackWrap = shell.querySelector('[data-svg-fallback]');
  const filterBarEl = shell.querySelector('[data-filter-bar]');
  const routeBtnEl = shell.querySelector('[data-toggle-route]');
  const dataSaverBtnEl = shell.querySelector('[data-toggle-datasaver]');
  const offlineBadgeEl = shell.querySelector('[data-offline-badge]');
  const toastEl = shell.querySelector('[data-toast]');
  const statusPillEl = shell.querySelector('[data-status-pill]');
  const gpsBtnEl = shell.querySelector('[data-btn-gps]');
  const resetBtnEl = shell.querySelector('[data-btn-reset]');
  const backdropEl = shell.querySelector('[data-sheet-backdrop]');
  const sheetEl = shell.querySelector('[data-sheet]');
  const sheetHandleEl = shell.querySelector('[data-sheet-handle]');
  const sheetCloseEl = shell.querySelector('[data-sheet-close]');
  const sheetBodyEl = shell.querySelector('[data-sheet-body]');

  // Map engine state (Leaflet OR SVG data-saver/offline fallback)
  const leafletAvailable =
    typeof window !== 'undefined' &&
    window.L &&
    typeof window.L.map === 'function';

  let leafletMap = null;
  let markersLayer = null;
  let routeLayer = null;
  let userLocLayer = null;
  const markerById = new Map();
  let toastTimer = null;

  function isUsingLeaflet() {
    return leafletAvailable && !state.dataSaver;
  }

  function ensureLeafletInit() {
    if (!leafletAvailable || leafletMap) return;
    const L = window.L;
    leafletMap = L.map(canvasEl, {
      center: [38.6, 139.8],
      zoom: 5,
      zoomControl: false,
      attributionControl: true,
      tapTolerance: 18,
    });

    L.tileLayer(TILE_URL, {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(leafletMap);

    routeLayer = L.layerGroup().addTo(leafletMap);
    markersLayer = L.layerGroup().addTo(leafletMap);
    userLocLayer = L.layerGroup().addTo(leafletMap);

    leafletMap.on('click', () => {
      if (state.selectedPlaceId) {
        closeSheet(true);
      }
    });
  }

  function syncEngineVisibility() {
    const activeLeaflet = isUsingLeaflet();
    if (activeLeaflet) {
      ensureLeafletInit();
      canvasEl.hidden = false;
      svgFallbackWrap.hidden = true;
      offlineBadgeEl.hidden = true;
    } else {
      canvasEl.hidden = true;
      svgFallbackWrap.hidden = false;
      offlineBadgeEl.hidden = false;
      offlineBadgeEl.textContent = state.dataSaver ? '省流量離線總覽（0 圖磚）' : '離線向量地圖';
    }
    if (dataSaverBtnEl) {
      dataSaverBtnEl.classList.toggle('is-active', Boolean(state.dataSaver));
      dataSaverBtnEl.setAttribute('aria-pressed', String(Boolean(state.dataSaver)));
    }
  }

  syncEngineVisibility();

  /* ------------------------------------------------------------------------
     Helpers: Toast, Filtering, Route Ordering
     ------------------------------------------------------------------------ */
  function showToast(msg, duration = 2600) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, duration);
  }

  function findDayObj(dayDate) {
    if (!dayDate || dayDate === 'all') return null;
    return state.days.find((d) => String(d.date) === String(dayDate)) || null;
  }

  function getDayPlaceIdOrder(dayObj) {
    if (!dayObj) return [];
    const ids = [];
    if (Array.isArray(dayObj.placeIds)) {
      ids.push(...dayObj.placeIds);
    } else if (Array.isArray(dayObj.places)) {
      for (const p of dayObj.places) {
        ids.push(typeof p === 'string' ? p : p?.id);
      }
    }
    if (dayObj.stayId) ids.push(dayObj.stayId);
    if (dayObj.hotelId) ids.push(dayObj.hotelId);
    return ids.filter(Boolean);
  }

  function getVisiblePlaces() {
    const valid = state.places.filter(hasValidCoords);
    const activeDay = state.activeDayDate || 'all';
    const dayObj = findDayObj(activeDay);
    const dayReferencedIds = new Set(getDayPlaceIdOrder(dayObj));

    return valid.filter((place) => {
      // Day filter
      if (activeDay !== 'all') {
        const dates = getPlaceDayDates(place);
        const matchesDay =
          dates.includes(String(activeDay)) || dayReferencedIds.has(place.id);
        if (!matchesDay) return false;
      }

      // Google Maps list filter
      if (state.showGmapsOnly) {
        if (!place.gmaps?.isFromList && !place.gmaps?.isNewFromList) {
          return false;
        }
      }

      // Category filter
      if (state.filterCategory && state.filterCategory !== 'all') {
        if (normalizeCategory(place.category) !== state.filterCategory) {
          return false;
        }
      }

      return true;
    });
  }

  function getOrderedRoutePlaces(visiblePlaces) {
    if (!state.showRoute || visiblePlaces.length < 2) return [];
    const activeDay = state.activeDayDate || 'all';

    if (activeDay !== 'all') {
      const dayObj = findDayObj(activeDay);
      const orderIds = getDayPlaceIdOrder(dayObj);
      if (orderIds.length > 0) {
        const indexMap = new Map(orderIds.map((id, i) => [id, i]));
        return [...visiblePlaces].sort((a, b) => {
          const ia = indexMap.has(a.id) ? indexMap.get(a.id) : 9999;
          const ib = indexMap.has(b.id) ? indexMap.get(b.id) : 9999;
          return ia - ib;
        });
      }
      return visiblePlaces;
    }

    // Full trip overview ('all'): follow day sequence from state.days
    const dayIndex = new Map(
      state.days.map((d, idx) => [String(d.date), idx])
    );

    const datedPlaces = [];
    for (const p of visiblePlaces) {
      const dates = getPlaceDayDates(p);
      let earliest = Infinity;
      for (const d of dates) {
        if (dayIndex.has(d)) {
          earliest = Math.min(earliest, dayIndex.get(d));
        }
      }
      // Fallback: check if days reference this place
      if (earliest === Infinity && state.days.length > 0) {
        for (let i = 0; i < state.days.length; i++) {
          if (getDayPlaceIdOrder(state.days[i]).includes(p.id)) {
            earliest = i;
            break;
          }
        }
      }
      if (earliest !== Infinity) {
        datedPlaces.push({ place: p, order: earliest });
      }
    }

    if (datedPlaces.length < 2) {
      return visiblePlaces;
    }

    datedPlaces.sort((a, b) => a.order - b.order);
    return datedPlaces.map((item) => item.place);
  }

  /* ------------------------------------------------------------------------
     Sync UI Controls (Top Filter Bar & Status Pill)
     ------------------------------------------------------------------------ */
  function syncControlsUI(visibleCount) {
    const chips = filterBarEl.querySelectorAll('[data-filter]');
    chips.forEach((btn) => {
      const key = btn.getAttribute('data-filter');
      let active = false;
      if (key === 'all') {
        active = state.filterCategory === 'all' && !state.showGmapsOnly;
      } else if (key === 'gmaps') {
        active = state.showGmapsOnly;
      } else {
        active = state.filterCategory === key;
      }
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    routeBtnEl.classList.toggle('is-active', Boolean(state.showRoute));
    routeBtnEl.setAttribute('aria-pressed', String(Boolean(state.showRoute)));

    // Status pill
    const dayLabel =
      state.activeDayDate && state.activeDayDate !== 'all'
        ? state.activeDayDate
        : '全行程';

    const showResetAll =
      visibleCount === 0 &&
      (state.activeDayDate !== 'all' ||
        state.filterCategory !== 'all' ||
        state.showGmapsOnly);

    statusPillEl.innerHTML = `
      <span>${escapeHtml(dayLabel)}</span>
      <span class="map-status-pill__sep">·</span>
      <span>${visibleCount} 個地點</span>
      ${
        showResetAll
          ? `<button type="button" class="map-status-pill__reset" data-show-all>顯示全部</button>`
          : ''
      }
    `;
  }

  /* ------------------------------------------------------------------------
     Render Markers & Route (Leaflet)
     ------------------------------------------------------------------------ */
  function createPinHtml(place, isSelected) {
    const isNew = Boolean(place.gmaps?.isNewFromList);
    const isSynced = Boolean(place.gmaps?.isFromList);
    const cat = normalizeCategory(place.category);
    const pinClass = isNew
      ? 'map-pin--gmaps-new'
      : CATEGORY_META[cat].pinClass;
    const iconSvg = isNew ? ICONS.gmapsNew : ICONS[cat];
    const syncDot = !isNew && isSynced ? '<span class="map-pin__sync-dot"></span>' : '';

    return `
      <div class="map-pin ${pinClass}${isSelected ? ' is-selected' : ''}" data-pin-id="${escapeHtml(place.id)}">
        ${iconSvg}
        ${syncDot}
      </div>
    `;
  }

  function renderLeaflet(visiblePlaces, shouldFitBounds) {
    const L = window.L;
    markersLayer.clearLayers();
    routeLayer.clearLayers();
    markerById.clear();

    // 1. Route polylines
    const routePlaces = getOrderedRoutePlaces(visiblePlaces);
    if (routePlaces.length >= 2) {
      const latlngs = routePlaces.map((p) => [Number(p.lat), Number(p.lng)]);
      const isOverview = !state.activeDayDate || state.activeDayDate === 'all';

      // Soft ivory under-stroke for contrast against tiles
      L.polyline(latlngs, {
        color: '#FAF8F4',
        weight: isOverview ? 5 : 6,
        opacity: 0.78,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);

      // Heritage sky / azure route line (富元旅遊色系)
      L.polyline(latlngs, {
        color: isOverview ? '#49A6DE' : '#1D6FA5',
        weight: isOverview ? 2.8 : 3.6,
        opacity: isOverview ? 0.78 : 0.9,
        dashArray: isOverview ? '6 8' : null,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);

      // Directional arrows at segment midpoints
      const minKm = isOverview ? 35 : 0.4;
      for (let i = 0; i < latlngs.length - 1; i++) {
        const [lat1, lng1] = latlngs[i];
        const [lat2, lng2] = latlngs[i + 1];
        if (approxKm(lat1, lng1, lat2, lng2) < minKm) continue;

        const midLat = (lat1 + lat2) / 2;
        const midLng = (lng1 + lng2) / 2;
        const deg = computeBearingDeg(lat1, lng1, lat2, lng2);

        const arrowIcon = L.divIcon({
          className: 'map-route-arrow-icon',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
          html: `<div class="map-route-arrow" style="transform: rotate(${deg - 90}deg)">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M5 12h11m-4-5 5 5-5 5" stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>`,
        });
        L.marker([midLat, midLng], {
          icon: arrowIcon,
          interactive: false,
          keyboard: false,
        }).addTo(routeLayer);
      }
    }

    // 2. Place markers
    for (const place of visiblePlaces) {
      const isSelected = place.id === state.selectedPlaceId;
      const isNew = Boolean(place.gmaps?.isNewFromList);

      const icon = L.divIcon({
        className: 'map-pin-icon',
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        html: createPinHtml(place, isSelected),
      });

      const marker = L.marker([Number(place.lat), Number(place.lng)], {
        icon,
        zIndexOffset: isSelected ? 1000 : isNew ? 300 : 100,
        title: place.name || '',
      });

      marker.bindTooltip(escapeHtml(place.name || ''), {
        direction: 'top',
        offset: [0, -18],
        className: 'map-pin-tooltip',
      });

      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        selectPlace(place.id, { pan: true, notify: true });
      });

      marker.addTo(markersLayer);
      markerById.set(place.id, { marker, place });
    }

    // 3. Fit bounds if requested
    if (shouldFitBounds) {
      fitLeafletBounds(visiblePlaces);
    }
  }

  function fitLeafletBounds(visiblePlaces) {
    if (!leafletMap) return;
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) {
      state.needsFitAfterVisible = true;
      return;
    }
    state.needsFitAfterVisible = false;

    if (!visiblePlaces || visiblePlaces.length === 0) {
      leafletMap.setView([38.6, 139.8], 5, { animate: true });
      return;
    }

    if (visiblePlaces.length === 1) {
      const p = visiblePlaces[0];
      leafletMap.setView([Number(p.lat), Number(p.lng)], 13, { animate: true });
      return;
    }

    const L = window.L;
    const bounds = L.latLngBounds(
      visiblePlaces.map((p) => [Number(p.lat), Number(p.lng)])
    );
    leafletMap.fitBounds(bounds, {
      paddingTopLeft: [28, 72],
      paddingBottomRight: [28, 92],
      maxZoom: 14,
      animate: true,
    });
    state.hasFittedOnce = true;
  }

  function panLeafletToPlace(place) {
    if (!leafletMap || !hasValidCoords(place)) return;
    const lat = Number(place.lat);
    const lng = Number(place.lng);
    const currentZoom = leafletMap.getZoom();
    const targetZoom = Math.max(currentZoom, 13);

    // Offset slightly downward so pin sits comfortably above the bottom sheet
    const rect = canvasEl.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      const point = leafletMap.project([lat, lng], targetZoom);
      const offsetY = rect.width < 720 ? rect.height * 0.16 : 0;
      const shifted = leafletMap.unproject([point.x, point.y + offsetY], targetZoom);
      leafletMap.flyTo(shifted, targetZoom, { duration: 0.45 });
    } else {
      leafletMap.setView([lat, lng], targetZoom);
    }
  }

  /* ------------------------------------------------------------------------
     Render Offline Interactive SVG Fallback
     ------------------------------------------------------------------------ */
  function renderSvgFallback(visiblePlaces) {
    if (!svgFallbackWrap) return;

    const W = 800;
    const H = 600;
    const padX = 70;
    const padY = 84;

    // Determine projection bounds
    let minLat = 34.4;
    let maxLat = 44.8;
    let minLng = 135.2;
    let maxLng = 145.6;

    if (visiblePlaces.length > 0 && state.activeDayDate !== 'all') {
      const lats = visiblePlaces.map((p) => Number(p.lat));
      const lngs = visiblePlaces.map((p) => Number(p.lng));
      const latSpan = Math.max(0.25, Math.max(...lats) - Math.min(...lats));
      const lngSpan = Math.max(0.35, Math.max(...lngs) - Math.min(...lngs));
      minLat = Math.min(...lats) - latSpan * 0.25;
      maxLat = Math.max(...lats) + latSpan * 0.25;
      minLng = Math.min(...lngs) - lngSpan * 0.25;
      maxLng = Math.max(...lngs) + lngSpan * 0.25;
    }

    const proj = (lat, lng) => {
      const x =
        padX + ((lng - minLng) / Math.max(0.001, maxLng - minLng)) * (W - padX * 2);
      const y =
        padY + ((maxLat - lat) / Math.max(0.001, maxLat - minLat)) * (H - padY * 2);
      return [x, y];
    };

    const landPaths = JAPAN_POLYGONS.map((poly) => {
      const pts = poly.map(([la, ln]) => proj(la, ln).map((v) => v.toFixed(1)).join(',')).join(' ');
      return `<polygon class="map-svg-land" points="${pts}" />`;
    }).join('');

    // Grid lines
    let gridLines = '';
    for (let x = 100; x < W; x += 100) {
      gridLines += `<line class="map-svg-grid" x1="${x}" y1="0" x2="${x}" y2="${H}" />`;
    }
    for (let y = 100; y < H; y += 100) {
      gridLines += `<line class="map-svg-grid" x1="0" y1="${y}" x2="${W}" y2="${y}" />`;
    }

    // Route line
    const routePlaces = getOrderedRoutePlaces(visiblePlaces);
    let routeSvg = '';
    if (routePlaces.length >= 2) {
      const pts = routePlaces
        .map((p) => proj(Number(p.lat), Number(p.lng)).map((v) => v.toFixed(1)).join(','))
        .join(' ');
      const dash = !state.activeDayDate || state.activeDayDate === 'all' ? 'stroke-dasharray="7 7"' : '';
      routeSvg = `
        <polyline points="${pts}" fill="none" stroke="#FAF8F4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>
        <polyline points="${pts}" fill="none" stroke="${!state.activeDayDate || state.activeDayDate === 'all' ? '#49A6DE' : '#1D6FA5'}" stroke-width="3" ${dash} stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
      `;
    }

    // Pins
    const pinsSvg = visiblePlaces
      .map((place) => {
        const [x, y] = proj(Number(place.lat), Number(place.lng));
        const isSelected = place.id === state.selectedPlaceId;
        const isNew = Boolean(place.gmaps?.isNewFromList);
        const cat = normalizeCategory(place.category);
        const fill = isNew ? '#1A73E8' : CATEGORY_META[cat].color;
        const r = isSelected ? 14 : 11;

        return `
          <g class="map-svg-pin-group" data-svg-place-id="${escapeHtml(place.id)}" transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
            ${
              isSelected
                ? `<circle r="21" fill="rgba(197, 160, 89, 0.78)" />`
                : isNew
                  ? `<circle r="16" fill="rgba(73, 166, 222, 0.3)" />`
                  : ''
            }
            <circle r="${r}" fill="${fill}" stroke="#FAF8F4" stroke-width="2.5" />
            <title>${escapeHtml(place.name || '')}</title>
          </g>
        `;
      })
      .join('');

    const [hx, hy] = proj(43.2, 142.5);
    const [tx, ty] = proj(39.4, 140.8);
    const [cx, cy] = proj(35.8, 138.4);

    svgFallbackWrap.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="日本冬季行程離線地圖">
        ${gridLines}
        ${landPaths}
        <text class="map-svg-region-label" x="${hx.toFixed(1)}" y="${hy.toFixed(1)}" text-anchor="middle">北海道</text>
        <text class="map-svg-region-label" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle">東北</text>
        <text class="map-svg-region-label" x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle">中部・關東</text>
        ${routeSvg}
        ${pinsSvg}
      </svg>
    `;
  }

  /* ------------------------------------------------------------------------
     Bottom Sheet Place Detail Drawer
     ------------------------------------------------------------------------ */
  function renderSheet(place) {
    if (!place) {
      closeSheet(false);
      return;
    }

    const cat = normalizeCategory(place.category);
    const catMeta = CATEGORY_META[cat];
    const isSynced = Boolean(place.gmaps?.isFromList);
    const isNew = Boolean(place.gmaps?.isNewFromList);
    const isBackup = Boolean(place.gmaps?.isBackup);
    const dayDates = getPlaceDayDates(place);
    const gmapsUrl = getOpenGmapsUrl(place);
    const dirUrl = getDirectionsUrl(place);
    const photoSrc = place.photo?.src || '';

    const badgesHtml = [
      `<span class="map-badge ${catMeta.badgeClass}">${catMeta.label}</span>`,
      isSynced
        ? `<span class="map-badge map-badge--gmaps-sync">Google Maps 同步</span>`
        : '',
      isNew
        ? `<span class="map-badge map-badge--gmaps-new">新加入</span>`
        : '',
      isBackup
        ? `<span class="map-badge map-badge--backup">備案</span>`
        : '',
    ]
      .filter(Boolean)
      .join('');

    const tagsHtml = [
      place.region ? `<span class="map-sheet__tag">${escapeHtml(place.region)}</span>` : '',
      ...dayDates.map(
        (d) => `<span class="map-sheet__tag">${escapeHtml(d)}</span>`
      ),
    ]
      .filter(Boolean)
      .join('');

    const noteHtml = place.gmaps?.note
      ? `
        <div class="map-sheet__note">
          <span class="map-sheet__note-icon">${ICONS.note}</span>
          <div class="map-sheet__note-body">
            <span class="map-sheet__note-label">Google Maps 即時備註</span>
            <p class="map-sheet__note-text">${escapeHtml(place.gmaps.note)}</p>
          </div>
        </div>
      `
      : '';

    const addressHtml = place.gmaps?.address
      ? `<p class="map-sheet__address">${ICONS.pinSmall}<span>${escapeHtml(place.gmaps.address)}</span></p>`
      : '';

    const dayActionHtml =
      typeof onSelectDay === 'function' && dayDates.length > 0
        ? `<button type="button" class="map-btn map-btn--day" data-select-day="${escapeHtml(dayDates[0])}">
            ${ICONS.calendar}<span>查看當日行程（${escapeHtml(dayDates[0])}）</span>
          </button>`
        : '';

    sheetBodyEl.innerHTML = `
      <div class="map-sheet__head">
        ${
          photoSrc
            ? `<img class="map-sheet__thumb" src="${escapeHtml(photoSrc)}" alt="${escapeHtml(place.name || '')}" loading="lazy" onerror="this.style.display='none'">`
            : ''
        }
        <div class="map-sheet__meta">
          <div class="map-sheet__badges">${badgesHtml}</div>
          <h3 class="map-sheet__title">${escapeHtml(place.name || '未命名地點')}</h3>
          ${tagsHtml ? `<div class="map-sheet__tags">${tagsHtml}</div>` : ''}
        </div>
      </div>

      ${place.summary ? `<p class="map-sheet__summary">${escapeHtml(place.summary)}</p>` : ''}
      ${place.tips ? `<p class="map-sheet__tips">${escapeHtml(place.tips)}</p>` : ''}
      ${noteHtml}
      ${addressHtml}

      <div class="map-sheet__actions">
        <a class="map-btn map-btn--primary" href="${escapeHtml(gmapsUrl)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.external}<span>在 Google Maps 開啟</span>
        </a>
        <a class="map-btn map-btn--secondary" href="${escapeHtml(dirUrl)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.nav}<span>開始導航</span>
        </a>
        ${dayActionHtml}
      </div>
    `;

    sheetBodyEl.scrollTop = 0;
    backdropEl.classList.add('is-open');
    sheetEl.classList.add('is-open');
    sheetEl.setAttribute('aria-hidden', 'false');
    shell.classList.add('has-sheet-open');
  }

  function closeSheet(notify = false) {
    const hadSelection = state.selectedPlaceId !== null;
    state.selectedPlaceId = null;
    backdropEl.classList.remove('is-open');
    sheetEl.classList.remove('is-open');
    sheetEl.setAttribute('aria-hidden', 'true');
    shell.classList.remove('has-sheet-open');

    if (hadSelection) {
      updateSelectedPinVisuals();
      if (notify && typeof onSelectPlace === 'function') {
        onSelectPlace(null);
      }
    }
  }

  function updateSelectedPinVisuals() {
    if (isUsingLeaflet()) {
      for (const [id, entry] of markerById.entries()) {
        const isSelected = id === state.selectedPlaceId;
        const isNew = Boolean(entry.place.gmaps?.isNewFromList);
        entry.marker.setZIndexOffset(isSelected ? 1000 : isNew ? 300 : 100);
        const el = entry.marker.getElement();
        const pin = el?.querySelector('.map-pin');
        if (pin) {
          pin.classList.toggle('is-selected', isSelected);
        }
      }
    } else {
      renderSvgFallback(getVisiblePlaces());
    }
  }

  function selectPlace(placeId, { pan = false, notify = false } = {}) {
    const place = state.places.find((p) => p.id === placeId) || null;
    if (!place) {
      closeSheet(notify);
      return;
    }

    state.selectedPlaceId = place.id;
    updateSelectedPinVisuals();
    renderSheet(place);

    if (pan && isUsingLeaflet()) {
      panLeafletToPlace(place);
    }

    if (notify && typeof onSelectPlace === 'function') {
      onSelectPlace(place);
    }
  }

  function renderAll({ fitBounds = false } = {}) {
    syncEngineVisibility();
    const visiblePlaces = getVisiblePlaces();
    syncControlsUI(visiblePlaces.length);

    if (isUsingLeaflet()) {
      renderLeaflet(visiblePlaces, fitBounds);
    } else {
      renderSvgFallback(visiblePlaces);
    }

    if (state.selectedPlaceId) {
      const selected = state.places.find((p) => p.id === state.selectedPlaceId);
      if (selected) {
        renderSheet(selected);
      } else {
        closeSheet(false);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  // Top filter chips
  filterBarEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    const key = btn.getAttribute('data-filter');

    if (key === 'all') {
      state.filterCategory = 'all';
      state.showGmapsOnly = false;
    } else if (key === 'gmaps') {
      state.showGmapsOnly = !state.showGmapsOnly;
    } else {
      state.filterCategory = state.filterCategory === key ? 'all' : key;
    }
    renderAll({ fitBounds: true });
  });

  // Route polyline toggle
  routeBtnEl.addEventListener('click', () => {
    state.showRoute = !state.showRoute;
    renderAll({ fitBounds: false });
  });

  // Data-saver / offline vector overview toggle
  if (dataSaverBtnEl) {
    dataSaverBtnEl.addEventListener('click', () => {
      state.dataSaver = !state.dataSaver;
      try {
        localStorage.setItem('jwt2026_map_datasaver', state.dataSaver ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      renderAll({ fitBounds: true });
      if (isUsingLeaflet() && leafletMap) {
        requestAnimationFrame(() => {
          leafletMap.invalidateSize({ animate: false });
          fitLeafletBounds(getVisiblePlaces());
        });
      }
      showToast(
        state.dataSaver
          ? '已切換省流量離線總覽（不載入線上圖磚）'
          : '已切換街道互動地圖（滑過區域自動離線快取）',
        2200
      );
    });
  }

  // Status pill "顯示全部" quick reset
  statusPillEl.addEventListener('click', (e) => {
    if (!e.target.closest('[data-show-all]')) return;
    state.activeDayDate = 'all';
    state.filterCategory = 'all';
    state.showGmapsOnly = false;
    renderAll({ fitBounds: true });
  });

  // Reset bounds button
  resetBtnEl.addEventListener('click', () => {
    const visible = getVisiblePlaces();
    if (isUsingLeaflet()) {
      fitLeafletBounds(visible);
    } else {
      renderSvgFallback(visible);
    }
    showToast('已重置地圖視野', 1600);
  });

  // GPS locate button
  gpsBtnEl.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showToast('此瀏覽器不支援 GPS 定位');
      return;
    }
    gpsBtnEl.classList.add('is-loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        gpsBtnEl.classList.remove('is-loading');
        const { latitude, longitude } = pos.coords;
        state.userLocation = { lat: latitude, lng: longitude };

        if (isUsingLeaflet() && leafletMap) {
          const L = window.L;
          userLocLayer.clearLayers();
          const userIcon = L.divIcon({
            className: 'map-user-loc-icon',
            iconSize: [18, 18],
            iconAnchor: [9, 9],
            html: '<div class="map-user-loc"></div>',
          });
          L.marker([latitude, longitude], {
            icon: userIcon,
            zIndexOffset: 900,
          }).addTo(userLocLayer);
          leafletMap.flyTo([latitude, longitude], 14, { duration: 0.7 });
        }
        showToast('已定位到目前位置');
      },
      (err) => {
        gpsBtnEl.classList.remove('is-loading');
        if (err && err.code === 1) {
          showToast('請允許定位權限以使用 GPS');
        } else {
          showToast('無法取得目前位置，請稍後再試');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });

  // Offline SVG pin click
  if (svgFallbackWrap) {
    svgFallbackWrap.addEventListener('click', (e) => {
      const group = e.target.closest('[data-svg-place-id]');
      if (group) {
        const id = group.getAttribute('data-svg-place-id');
        selectPlace(id, { pan: false, notify: true });
      } else if (state.selectedPlaceId) {
        closeSheet(true);
      }
    });
  }

  // Bottom sheet dismiss handlers
  backdropEl.addEventListener('click', () => closeSheet(true));
  sheetCloseEl.addEventListener('click', () => closeSheet(true));

  // Action button: 查看當日行程
  sheetBodyEl.addEventListener('click', (e) => {
    const dayBtn = e.target.closest('[data-select-day]');
    if (!dayBtn) return;
    const dayDate = dayBtn.getAttribute('data-select-day');
    if (dayDate && typeof onSelectDay === 'function') {
      onSelectDay(dayDate);
    }
  });

  // Swipe-down gesture on bottom sheet handle
  let dragStartY = null;
  sheetHandleEl.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        dragStartY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );
  sheetHandleEl.addEventListener(
    'touchend',
    (e) => {
      if (dragStartY !== null && e.changedTouches.length === 1) {
        const deltaY = e.changedTouches[0].clientY - dragStartY;
        if (deltaY > 45) {
          closeSheet(true);
        }
      }
      dragStartY = null;
    },
    { passive: true }
  );

  // Escape key closes sheet
  shell.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.selectedPlaceId) {
      closeSheet(true);
    }
  });

  /* ------------------------------------------------------------------------
     Exported Controller API
     ------------------------------------------------------------------------ */
  return {
    update(opts = {}) {
      const prevDay = state.activeDayDate;
      const hadPlaces = state.places.length > 0;

      if (Array.isArray(opts.places)) state.places = opts.places;
      if (Array.isArray(opts.days)) state.days = opts.days;
      if (opts.activeDayDate !== undefined) {
        state.activeDayDate = opts.activeDayDate || 'all';
      }
      if (opts.filterCategory !== undefined) {
        state.filterCategory = opts.filterCategory || 'all';
      }
      if (opts.showGmapsOnly !== undefined) {
        state.showGmapsOnly = Boolean(opts.showGmapsOnly);
      }
      if (opts.showRoute !== undefined) {
        state.showRoute = Boolean(opts.showRoute);
      }
      if (opts.selectedPlaceId !== undefined) {
        state.selectedPlaceId = opts.selectedPlaceId || null;
      }

      const dayChanged = prevDay !== state.activeDayDate;
      const firstDataLoad = !hadPlaces && state.places.length > 0;
      const shouldFit = dayChanged || firstDataLoad || !state.hasFittedOnce;

      renderAll({ fitBounds: shouldFit });
    },

    focusPlace(placeId) {
      const place = state.places.find((p) => p.id === placeId);
      if (!place || !hasValidCoords(place)) return;

      // Ensure the place is visible even if current filters would hide it
      const visibleIds = new Set(getVisiblePlaces().map((p) => p.id));
      if (!visibleIds.has(placeId)) {
        state.filterCategory = 'all';
        state.showGmapsOnly = false;
        const dates = getPlaceDayDates(place);
        if (
          state.activeDayDate !== 'all' &&
          !dates.includes(String(state.activeDayDate))
        ) {
          state.activeDayDate = 'all';
        }
        renderAll({ fitBounds: false });
      }

      selectPlace(placeId, { pan: true, notify: false });
    },

    focusDay(dayDate) {
      state.activeDayDate = dayDate || 'all';
      closeSheet(false);
      renderAll({ fitBounds: true });
    },

    invalidateSize() {
      if (!isUsingLeaflet() || !leafletMap) return;
      leafletMap.invalidateSize({ animate: false });

      const refitIfNeeded = () => {
        leafletMap.invalidateSize({ animate: false });
        if (state.needsFitAfterVisible || !state.hasFittedOnce) {
          fitLeafletBounds(getVisiblePlaces());
        }
      };

      requestAnimationFrame(refitIfNeeded);
      setTimeout(refitIfNeeded, 140);
    },
  };
}
