/**
 * Client-side Google Maps Saved List sync, parser, offline cache, and merge engine.
 * Works seamlessly with:
 *   1. Static GitHub Actions synced JSON (`./data/gmaps-list.json`)
 *   2. Optional Cloudflare Worker CORS proxy for sub-second phone live sync
 *   3. Manual JSON / raw Google entitylist XSSI paste import
 */

export const DEFAULT_LIST_ID = '1wgTf_b6xifPFz2_o8vpu5dRLdVTpwsU';
export const DEFAULT_LIST_URL = `https://www.google.com/maps/d/viewer?mid=${DEFAULT_LIST_ID}`;
export const DEFAULT_EDIT_URL = `https://www.google.com/maps/d/edit?mid=${DEFAULT_LIST_ID}`;

const CACHE_KEY = 'jwt2026_gmaps_cache';
const PROXY_KEY = 'jwt2026_gmaps_proxy_url';

const FOOD_HINTS = [
  '🍴', '☕', '🍜', '🍣', '🍰', '餐廳', '海鮮', '市場', '朝市',
  '咖啡', '點心', '烏龍麵', '餺飥', '牛舌', '燒肉', '鰻魚', '早餐', '午餐', '晚餐',
];
const STAY_HINTS = ['🏨', '🛏', '住宿', '飯店', '旅館', '酒店', '住一晚'];

export function getSavedProxyUrl() {
  try {
    return (localStorage.getItem(PROXY_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setSavedProxyUrl(url) {
  const clean = String(url || '').trim();
  try {
    if (clean) {
      localStorage.setItem(PROXY_KEY, clean);
    } else {
      localStorage.removeItem(PROXY_KEY);
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
  return clean;
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.items)) return parsed;
  } catch {
    // Ignore corrupted cache
  }
  return null;
}

function writeCache(payload) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

function toUint64(signedStr) {
  return BigInt.asUintN(64, BigInt(String(signedStr)));
}

function epochPairToIso(pair) {
  if (!Array.isArray(pair) || typeof pair[0] !== 'number') return null;
  return new Date(pair[0] * 1000).toISOString().replace('.000Z', 'Z');
}

function parseDatesFromNote(note) {
  if (!note) return [];
  const found = [];
  const re = /(\d{1,2})\/(\d{1,2})(?:\s*[–\-~〜]\s*(?:(\d{1,2})\/)?(\d{1,2}))?/g;
  let m;
  while ((m = re.exec(note)) !== null) {
    const m1 = Number(m[1]);
    const d1 = Number(m[2]);
    if (m[4]) {
      const m2 = m[3] ? Number(m[3]) : m1;
      const d2 = Number(m[4]);
      if (m1 === m2 && d1 <= d2 && d2 <= d1 + 10) {
        for (let d = d1; d <= d2; d += 1) {
          const label = `${m1}/${d}`;
          if (!found.includes(label)) found.push(label);
        }
      } else {
        for (const label of [`${m1}/${d1}`, `${m2}/${d2}`]) {
          if (!found.includes(label)) found.push(label);
        }
      }
    } else {
      const label = `${m1}/${d1}`;
      if (!found.includes(label)) found.push(label);
    }
  }
  return found;
}

function parseCategoryFromNote(note = '', name = '') {
  const combined = `${note} ${name}`;
  if (FOOD_HINTS.some((h) => combined.includes(h))) return 'food';
  if (STAY_HINTS.some((h) => combined.includes(h))) return 'stay';
  return 'sight';
}

function parseRawEntityList(rawText) {
  const start = rawText.indexOf('[');
  if (start === -1) {
    throw new Error('無法辨識 Google Maps 清單格式（找不到 JSON 陣列）');
  }
  const data = JSON.parse(rawText.slice(start));
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error('Google Maps 清單結構無效');
  }
  const root = data[0];
  const listId = root[0]?.[0] || DEFAULT_LIST_ID;
  const canonicalUrl = root[2]?.[2] || `https://www.google.com/maps/placelists/list/${listId}`;
  const author = root[3]?.[0] || '';
  const title = typeof root[4] === 'string' ? root[4] : '';
  const description = typeof root[5] === 'string' ? root[5] : '';
  const createdAt = epochPairToIso(root[10]);
  const updatedAt = epochPairToIso(root[11]);
  const rawItems = Array.isArray(root[8]) ? root[8] : [];

  const items = [];
  for (const it of rawItems) {
    if (!Array.isArray(it) || it.length < 3) continue;
    const geo = Array.isArray(it[1]) ? it[1] : [];
    const name = typeof it[2] === 'string' ? it[2].trim() : '';
    const note = typeof it[3] === 'string' ? it[3].trim() : '';
    const address = typeof geo[4] === 'string' ? geo[4].trim() : '';
    const coords = Array.isArray(geo[5]) ? geo[5] : [];
    const lat = typeof coords[2] === 'number' ? Number(coords[2].toFixed(7)) : null;
    const lng = typeof coords[3] === 'number' ? Number(coords[3].toFixed(7)) : null;
    if (lat === null || lng === null) continue;

    let ftid = null;
    let cid = null;
    const pair = Array.isArray(geo[6]) && geo[6].length >= 2 ? geo[6] : null;
    if (pair && pair[0] != null && pair[1] != null) {
      const u1 = toUint64(pair[0]);
      const u2 = toUint64(pair[1]);
      ftid = `0x${u1.toString(16)}:0x${u2.toString(16)}`;
      cid = u2.toString(10);
    }

    const mid = typeof geo[7] === 'string' ? geo[7] : null;
    const url = cid
      ? `https://www.google.com/maps?cid=${cid}`
      : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    const dirUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

    items.push({
      name,
      note,
      address,
      lat,
      lng,
      cid,
      ftid,
      mid,
      url,
      dirUrl,
      createdAt: epochPairToIso(it[9]),
      updatedAt: epochPairToIso(it[10]),
      parsedDates: parseDatesFromNote(note),
      parsedCategory: parseCategoryFromNote(note, name),
      isBackup: note.includes('備選'),
    });
  }

  return {
    listMeta: {
      id: listId,
      title,
      description,
      author,
      count: items.length,
      createdAt,
      updatedAt,
      url: canonicalUrl,
    },
    items,
  };
}

function normalizeParsedPayload(parsed) {
  if (!parsed || !Array.isArray(parsed.items)) {
    throw new Error('JSON 缺少 items 陣列');
  }
  const items = parsed.items
    .filter((it) => it && typeof it.lat === 'number' && typeof it.lng === 'number')
    .map((it) => {
      const cid = it.cid ? String(it.cid) : null;
      const note = String(it.note || '').trim();
      const name = String(it.name || '').trim();
      return {
        name,
        note,
        address: String(it.address || '').trim(),
        lat: Number(it.lat),
        lng: Number(it.lng),
        cid,
        ftid: it.ftid || null,
        mid: it.mid || null,
        url: it.url || (cid
          ? `https://www.google.com/maps?cid=${cid}`
          : `https://www.google.com/maps/search/?api=1&query=${it.lat},${it.lng}`),
        dirUrl: it.dirUrl || `https://www.google.com/maps/dir/?api=1&destination=${it.lat},${it.lng}`,
        createdAt: it.createdAt || null,
        updatedAt: it.updatedAt || null,
        parsedDates: Array.isArray(it.parsedDates) ? it.parsedDates : parseDatesFromNote(note),
        parsedCategory: it.parsedCategory || parseCategoryFromNote(note, name),
        isBackup: typeof it.isBackup === 'boolean' ? it.isBackup : note.includes('備選'),
      };
    });

  const meta = parsed.listMeta || {};
  return {
    listMeta: {
      id: meta.id || DEFAULT_LIST_ID,
      title: meta.title || 'Google Maps 儲存清單',
      description: meta.description || '',
      author: meta.author || '',
      count: items.length,
      createdAt: meta.createdAt || null,
      updatedAt: meta.updatedAt || null,
      url: meta.url || DEFAULT_LIST_URL,
    },
    items,
  };
}

function parseKmlText(kmlText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(kmlText, 'text/xml');
  const title = doc.querySelector('Document > name')?.textContent?.trim() || '20261207_Japan_Winter_Trip';
  const description = doc.querySelector('Document > description')?.textContent?.trim() || '';
  const placemarks = Array.from(doc.querySelectorAll('Placemark'));
  const items = [];

  for (const pm of placemarks) {
    const name = pm.querySelector('name')?.textContent?.trim() || '';
    const rawDesc = pm.querySelector('description')?.textContent || '';
    const coordsText = pm.querySelector('Point > coordinates')?.textContent?.trim() || '';
    const parts = coordsText.split(',');
    if (parts.length < 2) continue;
    const lng = Number(parts[0]);
    const lat = Number(parts[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const cleanText = rawDesc.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim();
    const cidMatch = cleanText.match(/[?&]cid=(\d+)/);
    const cid = cidMatch ? cidMatch[1] : null;
    let address = '';
    const noteLines = [];
    for (const line of cleanText.split('\n')) {
      const s = line.trim();
      if (!s) continue;
      if (s.startsWith('地址：')) {
        address = s.slice(3).trim();
      } else if (!s.startsWith('Google Maps：') && !s.startsWith('https://www.google.com/maps')) {
        noteLines.push(s);
      }
    }
    const note = noteLines.join('\n').trim();
    const folder = pm.closest('Folder');
    const layer = folder?.querySelector(':scope > name')?.textContent?.trim() || '';

    items.push({
      name,
      note,
      address,
      layer,
      lat: Number(lat.toFixed(7)),
      lng: Number(lng.toFixed(7)),
      cid,
      ftid: null,
      mid: DEFAULT_LIST_ID,
      url: cid
        ? `https://www.google.com/maps?cid=${cid}`
        : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
      dirUrl: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
      createdAt: null,
      updatedAt: null,
      parsedDates: parseDatesFromNote(note),
      parsedCategory: parseCategoryFromNote(note, name),
      isBackup: note.includes('備選'),
    });
  }

  return {
    listMeta: {
      id: DEFAULT_LIST_ID,
      title,
      description,
      author: '富元旅遊',
      count: items.length,
      createdAt: null,
      updatedAt: new Date().toISOString(),
      url: DEFAULT_LIST_URL,
      editUrl: DEFAULT_EDIT_URL,
    },
    items,
  };
}

function parseAnyGmapsText(rawText) {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('輸入內容為空');
  if (trimmed.startsWith('<?xml') || trimmed.includes('<kml')) {
    return parseKmlText(trimmed);
  }
  if (trimmed.startsWith(")]}'") || trimmed.startsWith('[')) {
    return parseRawEntityList(trimmed);
  }
  const obj = JSON.parse(trimmed);
  return normalizeParsedPayload(obj);
}

/**
 * Load live Google Maps Saved List data.
 * Priority:
 *  1. Optional Cloudflare Worker proxy (when configured)
 *  2. Static synced `./data/gmaps-list.json` (cache-busted on forceRefresh)
 *  3. Offline `localStorage` cache fallback
 */
export async function loadLiveGmapsData({ forceRefresh = false, proxyUrl } = {}) {
  const effectiveProxy = (proxyUrl !== undefined ? String(proxyUrl || '').trim() : getSavedProxyUrl());
  const errors = [];

  if (effectiveProxy) {
    try {
      const target = new URL(effectiveProxy);
      if (!target.searchParams.has('id')) {
        target.searchParams.set('id', DEFAULT_LIST_ID);
      }
      if (forceRefresh) {
        target.searchParams.set('_t', String(Date.now()));
      }
      const res = await fetch(target.toString(), { cache: 'no-store' });
      if (!res.ok) throw new Error(`Proxy HTTP ${res.status}`);
      const text = await res.text();
      const parsed = parseAnyGmapsText(text);
      const result = {
        ok: true,
        source: 'proxy',
        syncedAt: new Date().toISOString(),
        listMeta: parsed.listMeta,
        items: parsed.items,
      };
      writeCache(result);
      return result;
    } catch (err) {
      errors.push(`即時代理失敗：${err?.message || err}`);
    }
  }

  try {
    const url = forceRefresh
      ? `./data/gmaps-list.json?t=${Date.now()}`
      : './data/gmaps-list.json';
    const res = await fetch(url, { cache: forceRefresh ? 'no-store' : 'default' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const obj = await res.json();
    const parsed = normalizeParsedPayload(obj);
    const result = {
      ok: true,
      source: 'static-json',
      syncedAt: parsed.listMeta.updatedAt || new Date().toISOString(),
      listMeta: parsed.listMeta,
      items: parsed.items,
    };
    writeCache(result);
    return result;
  } catch (err) {
    errors.push(`讀取同步檔失敗：${err?.message || err}`);
  }

  const cached = readCache();
  if (cached) {
    return {
      ok: true,
      source: 'cache',
      syncedAt: cached.syncedAt || cached.listMeta?.updatedAt || null,
      listMeta: cached.listMeta || { id: DEFAULT_LIST_ID, url: DEFAULT_LIST_URL, count: cached.items.length },
      items: cached.items,
      error: errors.join('；'),
    };
  }

  return {
    ok: false,
    source: 'none',
    syncedAt: null,
    listMeta: { id: DEFAULT_LIST_ID, url: DEFAULT_LIST_URL, count: 0 },
    items: [],
    error: errors.join('；') || '無法載入 Google Maps 清單',
  };
}

/**
 * Manually import either `data/gmaps-list.json` or raw Google `entitylist/getlist` XSSI text.
 */
export function importGmapsJson(rawText) {
  try {
    const parsed = parseAnyGmapsText(rawText);
    const result = {
      ok: true,
      source: 'manual-import',
      syncedAt: new Date().toISOString(),
      listMeta: parsed.listMeta,
      items: parsed.items,
    };
    writeCache(result);
    return result;
  } catch (err) {
    return {
      ok: false,
      source: 'manual-import',
      syncedAt: null,
      listMeta: { id: DEFAULT_LIST_ID, url: DEFAULT_LIST_URL, count: 0 },
      items: [],
      error: `匯入失敗：${err?.message || err}`,
    };
  }
}

function extractCidFromUrl(url) {
  if (!url) return null;
  const m = String(url).match(/[?&]cid=(\d+)/);
  return m ? m[1] : null;
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function normalizeName(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[\s・·\-–—_()（）「」『』.,。、!！?？/／]+/g, '');
}

/**
 * Non-destructively merge curated trip places with live Google Maps Saved List items.
 * Match order: CID -> haversine distance < 150m -> normalized name.
 */
export function mergePlacesWithGmaps(curatedPlaces = [], gmapsData = null) {
  const liveItems = Array.isArray(gmapsData?.items) ? gmapsData.items : [];
  const syncedAt = gmapsData?.syncedAt || gmapsData?.listMeta?.updatedAt || null;

  const usedItemIndices = new Set();
  let matchedCount = 0;

  const mergedCurated = curatedPlaces.map((place) => {
    const baseDirUrl =
      place.dirUrl ||
      (typeof place.lat === 'number' && typeof place.lng === 'number'
        ? `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`
        : '');
    const baseGmapsUrl =
      place.gmapsUrl ||
      (typeof place.lat === 'number' && typeof place.lng === 'number'
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name || `${place.lat},${place.lng}`)}`
        : DEFAULT_LIST_URL);

    if (!liveItems.length) {
      return { ...place, gmapsUrl: baseGmapsUrl, dirUrl: baseDirUrl };
    }

    let matchIdx = -1;
    const curatedCid = place.cid || extractCidFromUrl(place.gmapsUrl);

    // 1. Match by CID
    if (curatedCid) {
      matchIdx = liveItems.findIndex(
        (it, idx) => !usedItemIndices.has(idx) && it.cid && String(it.cid) === String(curatedCid)
      );
    }

    // 2. Match by haversine distance < 150m (closest first)
    if (matchIdx === -1 && typeof place.lat === 'number' && typeof place.lng === 'number') {
      let bestDist = 150;
      liveItems.forEach((it, idx) => {
        if (usedItemIndices.has(idx)) return;
        const d = haversineMeters(place.lat, place.lng, it.lat, it.lng);
        if (d < bestDist) {
          bestDist = d;
          matchIdx = idx;
        }
      });
    }

    // 3. Match by normalized name (exact or substring >= 3 chars)
    if (matchIdx === -1) {
      const targetNorm = normalizeName(place.name);
      if (targetNorm.length >= 2) {
        matchIdx = liveItems.findIndex((it, idx) => {
          if (usedItemIndices.has(idx)) return false;
          const liveNorm = normalizeName(it.name);
          if (!liveNorm) return false;
          if (liveNorm === targetNorm) return true;
          if (targetNorm.length >= 3 && liveNorm.length >= 3) {
            return liveNorm.includes(targetNorm) || targetNorm.includes(liveNorm);
          }
          return false;
        });
      }
    }

    if (matchIdx === -1) {
      return { ...place, gmapsUrl: baseGmapsUrl, dirUrl: baseDirUrl };
    }

    usedItemIndices.add(matchIdx);
    matchedCount += 1;
    const item = liveItems[matchIdx];

    return {
      ...place,
      gmapsUrl: item.url || baseGmapsUrl,
      dirUrl: item.dirUrl || baseDirUrl,
      gmaps: {
        cid: item.cid,
        ftid: item.ftid,
        url: item.url,
        dirUrl: item.dirUrl,
        note: item.note,
        address: item.address,
        updatedAt: item.updatedAt,
        isFromList: true,
        isNewFromList: false,
        parsedDates: item.parsedDates || [],
        isBackup: Boolean(item.isBackup),
      },
    };
  });

  const addedPlaces = [];
  liveItems.forEach((item, idx) => {
    if (usedItemIndices.has(idx)) return;
    const safeId = item.cid || `${item.lat}_${item.lng}`.replace(/[^0-9_]/g, '');
    addedPlaces.push({
      id: `gmaps-${safeId}`,
      name: item.name || '未命名地點',
      category: item.parsedCategory || 'sight',
      region: 'Google Maps 清單',
      dayDates: Array.isArray(item.parsedDates) ? item.parsedDates : [],
      lat: item.lat,
      lng: item.lng,
      summary: item.note || item.address || '從 Google Maps 清單即時同步',
      tips: item.address && item.note ? `地址：${item.address}` : '',
      photo: null,
      bookingUrl: '',
      gmapsUrl: item.url,
      dirUrl: item.dirUrl,
      stayGroupId: null,
      isAlternateStay: false,
      isBieiAlt: false,
      gmaps: {
        cid: item.cid,
        ftid: item.ftid,
        url: item.url,
        dirUrl: item.dirUrl,
        note: item.note,
        address: item.address,
        updatedAt: item.updatedAt,
        isFromList: true,
        isNewFromList: true,
        parsedDates: item.parsedDates || [],
        isBackup: Boolean(item.isBackup),
      },
    });
  });

  return {
    places: [...mergedCurated, ...addedPlaces],
    addedPlaces,
    matchedCount,
    addedCount: addedPlaces.length,
    syncedAt,
  };
}
