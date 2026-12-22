// Interactive map of the average speed sections: Leaflet map, side panel / bottom sheet with list, search and details.
// Uses only the cached coordinates in roads-data-cached.js. Texts come from locales/, colours from the CSS variables in site.css.
(function () {
const { t, currentLanguage } = window.AppI18n;

if (!window.RoadData) {
  const message = document.createElement('p');
  message.className = 'empty';
  message.textContent = t('errors.missingRoadData');
  document.getElementById('rows').append(message);
  return;
}

// ===== DISPLAY NAMES =====
const CYRILLIC_TO_LATIN = {
    'А': 'A', 'а': 'a',
    'Б': 'B', 'б': 'b',
    'В': 'V', 'в': 'v',
    'Г': 'G', 'г': 'g',
    'Д': 'D', 'д': 'd',
    'Е': 'E', 'е': 'e',
    'Ж': 'Zh', 'ж': 'zh',
    'З': 'Z', 'з': 'z',
    'И': 'I', 'и': 'i',
    'Й': 'Y', 'й': 'y',
    'К': 'K', 'к': 'k',
    'Л': 'L', 'л': 'l',
    'М': 'M', 'м': 'm',
    'Н': 'N', 'н': 'n',
    'О': 'O', 'о': 'o',
    'П': 'P', 'п': 'p',
    'Р': 'R', 'р': 'r',
    'С': 'S', 'с': 's',
    'Т': 'T', 'т': 't',
    'У': 'U', 'у': 'u',
    'Ф': 'F', 'ф': 'f',
    'Х': 'H', 'х': 'h',
    'Ц': 'Ts', 'ц': 'ts',
    'Ч': 'Ch', 'ч': 'ch',
    'Ш': 'Sh', 'ш': 'sh',
    'Щ': 'Sht', 'щ': 'sht',
    'Ъ': 'a', 'ъ': 'a',
    'Ь': 'y', 'ь': 'y',
    'Ю': 'Yu', 'ю': 'yu',
    'Я': 'Ya', 'я': 'ya'
};

const DESCRIPTION_TRANSLATIONS = {
    'Камерите са на метална конструкция над пътя': 'The cameras are mounted on a metal gantry above the road',
    'Камерите са на мост, към който няма отбивка': 'The cameras are mounted on a bridge with no pull-off nearby',
    'Камерите са на метална конструкция над пътя след/преди тунела': 'The cameras are mounted on a metal gantry before/after the tunnel',
    'Камерите са на мост, намиращ се до бензиностанция ЕКО': 'The cameras are mounted on a bridge near an EKO petrol station',
    'Камерите са на метална конструкция над пътя, до Маркет \'Мустафа\'': 'The cameras are mounted on a metal gantry near Mustafa Market',
    'Камерите са на метална конструкция над пътя на входа на Кочериново': 'The cameras are mounted on a metal gantry at the entrance to Kocherinovo',
    'Камерите са на метална конструкция над пътя на входа на Струйно': 'The cameras are mounted on a metal gantry at the entrance to Struyno',
    'Камерите са на метална конструкция над пътя преди кръгово движение': 'The cameras are mounted on a metal gantry before the roundabout',
    'Камерите са на метална конструкция над пътя - на входа/изхода на Български извор. След бензиностанцията.': 'The cameras are mounted on a metal gantry at the entrance/exit of Balgarski Izvor, after the petrol station',
    'Камерите са на метална конструкция над пътя - на разклона за Славщица': 'The cameras are mounted on a metal gantry at the turn-off for Slavshtitsa',
    'Камерите са на метална конструкция над пътя преди/след бензиностанцията': 'The cameras are mounted on a metal gantry before/after the petrol station',
    'Камерите са на метална конструкция над пътя близо до заведение на пътя': 'The cameras are mounted on a metal gantry near a roadside restaurant',
    'Камерите са на метална конструкция над пътя до бензиностанции Лукоил': 'The cameras are mounted on a metal gantry near the Lukoil petrol stations',
    'Камерите са на моста при бенз. Шел, Еко, р. Хепи и р. Макдоналдс': 'The cameras are mounted on the bridge near the Shell and Eko petrol stations and the Happy and McDonald\'s restaurants'
};

function shouldUseEnglishDisplayNames() {
    return currentLanguage === 'en';
}

function transliterateBulgarian(text) {
    return text.split('').map((char) => CYRILLIC_TO_LATIN[char] || char).join('')
        .replace(/yaz\. (\S+)/, '$1 Reservoir');
}

function getPointDisplayName(point) {
    return shouldUseEnglishDisplayNames() ? transliterateBulgarian(point.name) : point.name;
}

function getPointDisplayDescription(point) {
    if (!point.description || !shouldUseEnglishDisplayNames()) {
        return point.description;
    }

    return DESCRIPTION_TRANSLATIONS[point.description] || transliterateBulgarian(point.description);
}

function getRoadDisplayName(road) {
    if (!shouldUseEnglishDisplayNames()) {
        return road.name;
    }

    return transliterateBulgarian(road.name)
        .replace(/^AM Trakiya/, 'A1 Trakia Motorway')
        .replace(/^AM Hemus/, 'A2 Hemus Motorway')
        .replace(/^AM Struma/, 'A3 Struma Motorway')
        .replace(/^AM Maritsa/, 'A4 Maritsa Motorway')
        .replace(/^AM Evropa, Severna skorostna tangenta/, 'A6 Europe Motorway, Sofia Northern Bypass')
        .replace(/\btunel\b/g, 'tunnel');
}

const ASSET_BASE = window.location.pathname.startsWith('/en/') ? '../' : '';

// ===== DATA =====
const { ROAD_TRACKS } = window.RoadData;
// The object keys double as translation keys (detail.roadTypes.*, panel.*Group)
const roads = [
  ...(ROAD_TRACKS.highways || []).map(r => ({ ...r, kind: 'highway' })),
  ...(ROAD_TRACKS.mainRoads || []).map(r => ({ ...r, kind: 'main' })),
  ...(ROAD_TRACKS.secondaryRoads || []).map(r => ({ ...r, kind: 'secondary' })),
];
const roadById = new Map(roads.map(r => [r.id, r]));

// "New" is the latest batch: by the date a section was added to the map, or became active if that is not recorded
const newnessDate = r => r.added_on || r.active_since;
const time = date => { const [y, m, d] = date.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
// Pending sections are not enforced until they pass a metrological check, so they are left out of the totals
const activeRoads = roads.filter(r => r.status !== 'pending');
const newestDate = activeRoads.map(newnessDate).filter(Boolean).reduce((a, b) => (a && time(a) >= time(b) ? a : b), null);

roads.forEach(r => {
  r.pending = r.status === 'pending';
  r.isNew = !r.pending && Boolean(newestDate) && newnessDate(r) === newestDate;
  r.color = r.pending ? '--c-pending' : r.isNew ? '--c-new' : r.kind === 'highway' ? '--c-highway' : '--c-main';
  // "АМ Тракия (Вакарел - Ихтиман)" or "I-5 Шипка - Крън" -> road and span
  const name = getRoadDisplayName(r);
  const m = name.match(/^(.*?)\s*\((.*)\)\s*$/) || name.match(/^(I{1,3}-\d+)\s+(.*)$/);
  r.road = m ? m[1] : name;
  r.span = m ? m[2].replace(/\s+-\s+/, ' → ') : '';
  r.search = [r.name, name, r.startPoint.name, r.endPoint.name].join(' ').toLowerCase();
  r.coords = r.coordinates && r.coordinates.length ? r.coordinates : [r.startPoint.coordinates, r.endPoint.coordinates];
});

const fmtKm = n => n.toLocaleString(currentLanguage === 'en' ? 'en-GB' : 'bg-BG', { maximumFractionDigits: 1 });
function minTime(road) {
  const secs = Math.round(road.distance / road.speedLimit * 3600);
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}
function fmtDate(date) {
  const [y, m, d] = date.split('-');
  return `${d.padStart(2, '0')}.${m.padStart(2, '0')}.${y}`;
}
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const badge = r => (r.pending ? `<span class="badge badge-pending">${t('panel.pendingBadge')}</span>` : r.isNew ? `<span class="badge">${t('panel.newBadge')}</span>` : '');

// ===== LAYOUT MODES (same breakpoints as site.css and map.css) =====
const mqSide = matchMedia('(max-height: 500px) and (orientation: landscape) and (max-width: 1000px)');
const mqNarrow = matchMedia('(max-width: 760px)');
const canHover = matchMedia('(hover: hover)').matches;
const isSide = () => mqSide.matches;
const isSheet = () => mqNarrow.matches && !mqSide.matches;
const isMobile = () => isSide() || isSheet();

// ===== MAP =====
const BOUNDS = L.latLngBounds([41.0, 22.0], [44.4, 28.9]);
const map = L.map('map', {
  zoomControl: false, minZoom: isMobile() ? 5.75 : 6.5, maxZoom: 18, zoomSnap: 0.25,
  maxBounds: BOUNDS.pad(isMobile() ? 2 : 0.7), maxBoundsViscosity: 1, // wide enough to move Bulgaria clear of the panel
}).setView([42.7, 25.4], 7);
L.control.zoom({ position: 'topright', zoomInTitle: t('map.zoomIn'), zoomOutTitle: t('map.zoomOut') }).addTo(map);
if (isMobile()) map.attributionControl.setPrefix(false); // only the required credits, so they fit on one line

// Vector basemap without an API key: OpenFreeMap styles drawn by MapLibre inside Leaflet.
// MapLibre is about 800 KB, so it loads after the panel and the sections are already usable.
// Both themes use the Positron style with its layers recoloured, so names and roads stay the same.
const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const MAP_COLORS = {
  light: { land: '#eef1ea', water: '#a3c4dc', abroad: '#cfd7de', green: '#c5d9ba', town: '#d5d9d6', building: '#cdd2d0', road: '#ffffff', mainRoad: '#a3aebb', casing: '#b3bcc7', rail: '#bcc4cd', border: '#8290a3', label: '#1e293b', halo: 'rgba(255,255,255,.85)', waterLabel: '#264b68', shield: 1 },
  dark: { land: '#354259', water: '#1c2c47', abroad: '#222c3c', green: '#32494d', town: '#3a485f', building: '#404e65', road: '#53647f', mainRoad: '#64758f', casing: '#404e65', rail: '#495871', border: '#7f91ad', label: '#ccd6e4', halo: 'rgba(24,32,46,.85)', waterLabel: '#8fb0d4', shield: .65 },
};
const MAPLIBRE = [
  ['link', 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.css', 'sha384-MinO0mNliZ3vwppuPOUnGa+iq619pfMhLVUXfC4LHwSCvF9H+6P/KO4Q7qBOYV5V'],
  ['script', 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.js', 'sha384-SYKAG6cglRMN0RVvhNeBY0r3FYKNOJtznwA0v7B5Vp9tr31xAHsZC0DqkQ/pZDmj'],
  ['script', 'https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1.2/leaflet-maplibre-gl.js', 'sha384-ZKxYl00xGmiHEkJHDvj3R0VrT/0hEGlK7NgYMhDPLUuVREQxpqWuKMCysEH1vgNM'],
];
const loadAsset = ([tag, url, integrity]) => new Promise((resolve, reject) => {
  const element = document.createElement(tag);
  if (tag === 'link') { element.rel = 'stylesheet'; element.href = url; } else element.src = url;
  element.integrity = integrity; element.crossOrigin = 'anonymous';
  element.onload = resolve; element.onerror = reject;
  document.head.append(element);
});
const currentTheme = () => document.documentElement.dataset.theme;
let basemap = null;
let baseStyle = null;

// Zoomed out, only the country, the main roads and the big cities are drawn; the rest returns close to the cameras
const DETAIL_ZOOM = 11;
const HIDDEN_WHEN_ZOOMED_OUT = /^(park|landcover_wood|landuse_residential|building|waterway$|highway_minor|highway_path|railway|boundary_3|label_village|label_other)/;
const OUTLINE = { type: 'Polygon', coordinates: [window.BULGARIA_OUTLINE] };
const ABROAD = { type: 'Polygon', coordinates: [[[10, 30], [40, 30], [40, 55], [10, 55], [10, 30]], window.BULGARIA_OUTLINE] };
// The tiles have names in many languages; one language instead of two keeps the labels short
const PLACE_NAME = currentLanguage === 'en'
  ? ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']]
  : ['coalesce', ['get', 'name:bg'], ['get', 'name:nonlatin'], ['get', 'name']];

const NAME_BELOW = ['Sofia', 'Plovdiv', 'Pazardzhik', 'Shumen', 'Yambol', 'Pernik', 'Burgas'];
const NAME_RIGHT = ['Veliko Tarnovo', 'Dupnitsa', 'Blagoevgrad', 'Vidin'];

function simplify(style, c) {
  const layers = [];
  for (const layer of style.layers) {
    const { id } = layer;
    if (id === 'label_state') continue;
    if (HIDDEN_WHEN_ZOOMED_OUT.test(id)) layer.minzoom = Math.max(layer.minzoom || 0, DETAIL_ZOOM);
    if (id === 'highway_major_subtle') { // up to zoom 11: only first-class roads
      layer.filter = ['all', layer.filter, ['match', ['get', 'class'], ['trunk', 'primary'], true, false]];
      layer.paint['line-color'] = c.mainRoad;
      layer.paint['line-width'] = ['interpolate', ['linear'], ['zoom'], 6, .8, 10, 2];
    }
    if (/^label_(city|town)/.test(id)) {
      layer.filter = ['any', ['all', layer.filter, ['within', OUTLINE]], ['all', ['>=', ['zoom'], DETAIL_ZOOM], layer.filter]];
      if (id === 'label_town') layer.minzoom = 9;
      // the sections are drawn over the names, so each name stands on the side its sections leave free
      const side = (below, right, above) => ['match', ['get', 'name:en'], NAME_BELOW, below, NAME_RIGHT, right, above];
      Object.assign(layer.layout, {
        'text-anchor': side('top', 'left', 'bottom'),
        'text-justify': side('center', 'left', 'center'),
        'text-offset': side(['literal', [0, .6]], ['literal', [.8, .3]], ['literal', [0, -.5]]),
      });
    }
    if (/^label_country/.test(id)) {
      layer.filter = ['all', layer.filter, ['!=', ['get', 'iso_a2'], 'BG']];
      layer.paint['text-color'] = c.border;
    }
    if (/^label/.test(id)) layer.layout['text-field'] = PLACE_NAME;
    if (id === 'boundary_3') { // above the roads, below the borders and the names
      const water = style.layers.find(l => l.id === 'water');
      layers.push(
        { id: 'abroad', type: 'fill', source: 'abroad', maxzoom: DETAIL_ZOOM, paint: { 'fill-color': c.abroad, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9, 1, DETAIL_ZOOM, 0] } },
        { ...water, id: 'water_top', maxzoom: DETAIL_ZOOM },
      );
    }
    layers.push(layer);
  }
  style.layers = layers;
  style.sources.abroad = { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: ABROAD } };
}

function themedStyle() {
  const c = MAP_COLORS[currentTheme()];
  const style = structuredClone(baseStyle);
  for (const { id, type, paint = {} } of style.layers) {
    if (type === 'symbol') {
      paint['text-color'] = /water/.test(id) ? c.waterLabel : c.label;
      paint['text-halo-color'] = c.halo;
      if (/shield/.test(id)) { paint['text-color'] = '#1e293b'; paint['icon-opacity'] = c.shield; } // the shield image is white
      continue;
    }
    const color = /^(park|landcover_wood)/.test(id) ? c.green
      : /^water/.test(id) ? c.water
      : /residential/.test(id) ? c.town
      : /^building/.test(id) ? c.building
      : /^boundary/.test(id) ? c.border
      : /^railway/.test(id) ? (/dashline/.test(id) ? c.land : c.rail)
      : /casing|subtle/.test(id) ? c.casing
      : /^(highway|tunnel|aeroway)/.test(id) ? c.road
      : c.land;
    if (type === 'background') paint['background-color'] = color;
    if (type === 'line') paint['line-color'] = color;
    if (type === 'fill') { paint['fill-color'] = color; delete paint['fill-outline-color']; }
    if (id === 'landcover_wood') paint['fill-opacity'] = .75; // Positron hides forests when zoomed out
  }
  simplify(style, c);
  return style;
}

function useRasterBasemap() {
  if (basemap) { try { map.removeLayer(basemap); } catch (error) { /* it failed while being added */ } }
  basemap = null;
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    className: 'raster-tiles', maxZoom: 18, zIndex: 0,
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  }).addTo(map);
}
function hasWebGL() {
  const canvas = document.createElement('canvas');
  return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
}
async function loadBasemap() {
  if (!hasWebGL()) { useRasterBasemap(); return; }
  try {
    const [response] = await Promise.all([
      fetch(STYLE_URL),
      (async () => { for (const asset of MAPLIBRE) await loadAsset(asset); })(),
    ]);
    if (!response.ok) throw new Error(`Map style: ${response.status}`);
    baseStyle = await response.json();
    basemap = L.maplibreGL({
      style: themedStyle(),
      attribution: '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    });
    basemap.addTo(map);
    const gl = basemap.getMaplibreMap();
    let styleLoaded = false;
    gl.once('style.load', () => { styleLoaded = true; });
    gl.on('error', () => { if (!styleLoaded && basemap) useRasterBasemap(); });
  } catch (error) { // the CDN or the style server is unreachable
    useRasterBasemap();
  }
}

// ===== SECTIONS ON THE MAP =====
const layers = new Map(); // id -> { casing, line, pulse, hit, nodes }
const nodeIndex = new Map(); // endpoints shared by neighbouring sections are drawn once
const nodeKey = p => p.coordinates.map(n => n.toFixed(3)).join(',');
let selectedId = null;
// Leaflet's tooltips make every line a Tab stop; keyboard users have the list instead
const skipTab = layer => layer.on('add', () => layer.getElement().setAttribute('tabindex', '-1'));

function buildLayers() {
  layers.forEach(l => [l.casing, l.line, l.pulse, l.hit, ...l.nodes].forEach(x => x && map.removeLayer(x)));
  layers.clear(); nodeIndex.clear();

  // all casings first, so that none covers a neighbouring line
  roads.forEach(r => {
    const casing = L.polyline(r.coords, { color: cssVar('--casing'), weight: 9, opacity: .95, className: 'road-path', interactive: false }).addTo(map);
    layers.set(r.id, { casing, nodes: [] });
  });
  roads.forEach(r => {
    const l = layers.get(r.id), color = cssVar(r.color);
    if (r.isNew) l.pulse = L.polyline(r.coords, { color, weight: 6, className: 'road-pulse', interactive: false }).addTo(map);
    l.line = L.polyline(r.coords, {
      color, weight: 4.5, opacity: 1, className: 'road-path',
      lineCap: r.pending ? 'butt' : 'round', dashArray: r.pending ? '10 7' : null,
    }).addTo(map);
    l.hit = skipTab(L.polyline(r.coords, { weight: 22, opacity: 0, color: '#000' })).addTo(map); // generous invisible hit area
    if (canHover) {
      l.hit.bindTooltip(`${r.road} <small>${r.span} · ${r.speedLimit} ${t('units.speed')} · ${fmtKm(r.distance)} ${t('units.km')}${r.pending ? ` · ${t('legend.pending')}` : ''}</small>`, { sticky: true, className: 'hover-tip', direction: 'top', offset: [0, -8] });
      l.hit.on('mouseover', () => { if (!selectedId) l.line.setStyle({ weight: 7 }); highlightRow(r.id, true); });
      l.hit.on('mouseout', () => { if (selectedId !== r.id) l.line.setStyle({ weight: 4.5 }); highlightRow(r.id, false); });
    }
    l.hit.on('click', () => { if (!isMobile()) selectRoad(r.id); }); // on phones pickRoad() chooses
  });
  roads.forEach(r => {
    [r.startPoint, r.endPoint].forEach(p => {
      const key = nodeKey(p);
      if (!nodeIndex.has(key)) {
        const node = skipTab(L.circleMarker(p.coordinates, {
          radius: 4, weight: 2, color: cssVar(r.color), fillColor: cssVar('--node-fill'), fillOpacity: 1,
        })).addTo(map);
        node.bindTooltip(getPointDisplayName(p), { permanent: true, direction: 'top', offset: [0, -7], className: 'cam-label' });
        node.on('click', () => { if (!isMobile()) selectRoad(r.id); });
        nodeIndex.set(key, node);
      }
      layers.get(r.id).nodes.push(nodeIndex.get(key));
    });
  });
  applySelectionStyles();
}

function applySelectionStyles() {
  layers.forEach((l, id) => {
    const on = !selectedId || id === selectedId;
    l.line.setStyle({ opacity: on ? 1 : .25, weight: id === selectedId ? 7 : 4.5 });
    l.casing.setStyle({ opacity: on ? .95 : .3 });
    if (l.pulse) l.pulse.setStyle({ opacity: on ? 1 : 0 });
    l.nodes.forEach(n => n.setStyle({ opacity: on ? 1 : .25, fillOpacity: on ? 1 : .25 }));
  });
  if (!selectedId) return;
  const l = layers.get(selectedId);
  [l.casing, l.line, l.hit].forEach(x => map.hasLayer(x) && x.bringToFront());
  l.nodes.forEach(n => n.setStyle({ opacity: 1, fillOpacity: 1 })); // may be shared with a dimmed neighbour
}

const updateLabels = () => document.getElementById('map').classList.toggle('labels-on', map.getZoom() >= 10);
map.on('zoomend', updateLabels);

// ===== PANEL =====
const panel = document.getElementById('panel');
const rows = document.getElementById('rows');
const detail = document.getElementById('detail');
const q = document.getElementById('search');
let filter = 'all', query = '';

function renderSummary() {
  const total = activeRoads.reduce((sum, r) => sum + r.distance, 0);
  const locations = new Set(activeRoads.flatMap(r => [nodeKey(r.startPoint), nodeKey(r.endPoint)])).size;
  document.getElementById('summary').innerHTML = `
    <div><b>${activeRoads.length}</b><span>${t('panel.sections')}</span></div>
    <div><b>${fmtKm(total)}</b><span>${t('panel.totalKm')}</span></div>
    <div><b>${locations}</b><span>${t('panel.cameraLocations')}</span></div>`;
}

function renderChips() {
  const chips = document.getElementById('chips');
  chips.innerHTML = [['all'], ['highway', '--c-highway'], ['main', '--c-main'], ['fresh', '--c-new']].map(([key, dot]) =>
    `<button type="button" class="chip" data-filter="${key}">${dot ? `<i class="dot" style="background:var(${dot})"></i>` : ''}${t(`panel.${key}`)}</button>`).join('');
  const update = () => chips.querySelectorAll('.chip').forEach(b => {
    b.classList.toggle('on', b.dataset.filter === filter);
    b.setAttribute('aria-pressed', b.dataset.filter === filter);
  });
  chips.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    filter = chip.dataset.filter; update(); renderList(); applyFilterToMap();
  });
  update();
}

const matches = r => (filter === 'all' || (filter === 'fresh' ? r.isNew : r.kind === filter)) && r.search.includes(query);

function applyFilterToMap() {
  const visibleNodes = new Set();
  roads.forEach(r => {
    const l = layers.get(r.id), show = matches(r);
    [l.casing, l.pulse, l.line, l.hit].forEach(x => x && (show ? x.addTo(map) : map.removeLayer(x)));
    if (show) l.nodes.forEach(n => visibleNodes.add(n));
  });
  nodeIndex.forEach(n => (visibleNodes.has(n) ? n.addTo(map).bringToFront() : map.removeLayer(n)));
  updateSchema();
}

function renderList() {
  const shown = roads.filter(matches);
  const groups = [
    ...['highway', 'main', 'secondary'].map(kind => [t(`panel.${kind}Group`), shown.filter(r => r.kind === kind && !r.pending)]),
    [t('panel.pendingGroup'), shown.filter(r => r.pending)],
  ].filter(([, group]) => group.length);
  document.getElementById('no-results').hidden = groups.length > 0;
  rows.innerHTML = groups.map(([title, group]) => `
    <h2 class="group-title"><span>${title}</span><span>${group.length} · ${fmtKm(group.reduce((sum, r) => sum + r.distance, 0))} ${t('units.km')}</span></h2>
    ${group.map(r => `
      <button type="button" class="row" data-id="${r.id}">
        <i class="row-bar" style="background:var(${r.color})"></i>
        <span><span class="row-title">${r.road}${badge(r)}</span><span class="row-sub">${r.span}</span></span>
        <span class="row-meta"><b>${fmtKm(r.distance)} ${t('units.km')}</b>${r.speedLimit} ${t('units.speed')}</span>
      </button>`).join('')}`).join('');
}
const rowFor = id => rows.querySelector(`.row[data-id="${CSS.escape(id)}"]`);
function highlightRow(id, on) {
  const row = rowFor(id);
  if (row) row.classList.toggle('hl', on);
}
rows.addEventListener('click', e => {
  const row = e.target.closest('.row');
  if (row) selectRoad(row.dataset.id);
});
['mouseover', 'mouseout'].forEach(type => rows.addEventListener(type, e => {
  const row = e.target.closest('.row');
  if (!row) return;
  schema.highlight(row.dataset.id, type === 'mouseover');
  if (!selectedId) layers.get(row.dataset.id).line.setStyle({ weight: type === 'mouseover' ? 7 : 4.5 });
}));
// Tabbing into the list while the sheet is almost closed opens it
document.getElementById('list').addEventListener('focusin', e => {
  if (isSheet() && document.body.dataset.sheet === 'peek' && e.target.matches(':focus-visible')) setSheet('half');
});

function hintFor(r) {
  if (r.pending) {
    return `<div class="hint hint-pending"><b>${t('detail.pending')}</b>${r.statusReason ? ` (${t(`detail.statusReasons.${r.statusReason}`)})` : ''}</div>`;
  }
  const direction = r.pendingDirection
    ? `<div class="hint hint-pending">${t('detail.pendingDirection')} <b>${['from', 'to'].map(k => getPointDisplayName({ name: r.pendingDirection[k] })).join(' → ')}</b></div>` : '';
  return `${direction}<div class="hint">${t('detail.fasterHint', { time: `<b>${minTime(r)}</b>`, limit: `<b>${r.speedLimit}</b>` })}</div>`;
}

function renderDetail(r) {
  const camera = (p, letter) => {
    const name = getPointDisplayName(p), description = getPointDisplayDescription(p);
    const photo = p.image
      ? `<img src="${ASSET_BASE}camera-images/${p.image}" alt="${t('detail.camerasAt')} ${name}" loading="lazy">`
      : `<span class="no-photo">${t('detail.noPhoto')}</span>`;
    return `
    <button type="button" class="cam" data-point="${letter}" title="${name}: ${t('detail.showOnMap')}">
      ${photo}
      <span class="cam-text"><strong><i>${letter}</i>${name}</strong>${description ? `<span>${description}</span>` : ''}<span class="coords">${p.coordinates.map(n => n.toFixed(4)).join(', ')}</span></span>
    </button>`;
  };
  // Sections with added_on carry the date BG Toll published them, not a confirmed start of enforcement
  const dateLabel = t(r.added_on ? 'detail.published' : 'detail.activeSince');
  detail.innerHTML = `
    <div class="detail-head">
      <div class="detail-top"><button type="button" class="back-btn" id="back" aria-label="${t('detail.back')}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>${t('detail.back')}</button></div>
      <div class="detail-hero">
        <div class="sign" role="img" aria-label="${r.speedLimit} ${t('units.speed')}">${r.speedLimit}</div>
        <div>
          <div class="type-pill"><i class="dot" style="background:var(${r.kind === 'highway' ? '--c-highway' : '--c-main'})"></i>${t(`detail.roadTypes.${r.kind}`)}${badge(r)}</div>
          <h2>${r.road}</h2>
          <p>${r.span}</p>
        </div>
      </div>
    </div>
    <div class="facts">
      <div class="fact"><b>${fmtKm(r.distance)}</b><span>${t('units.km')}</span></div>
      <div class="fact"><b>${minTime(r)}</b><span>${t('detail.minTime')}</span></div>
      <div class="fact"><b>${r.active_since && !r.pending ? fmtDate(r.active_since) : '—'}</b><span>${dateLabel}</span></div>
    </div>
    ${hintFor(r)}
    <h3 class="cams-title">${t('detail.cameras')}</h3>
    <div class="cams">${camera(r.startPoint, 'A')}${camera(r.endPoint, 'B')}</div>`;
  document.getElementById('back').addEventListener('click', clearSelection);
  detail.querySelectorAll('.cam').forEach(c => c.addEventListener('click', () => showCamera((c.dataset.point === 'A' ? r.startPoint : r.endPoint).coordinates)));
}

// Final height of the bottom sheet for a state (it may still be animating)
function sheetTarget(state = document.body.dataset.sheet) {
  const css = getComputedStyle(document.documentElement);
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;height:var(--h)';
  probe.style.setProperty('--h', css.getPropertyValue('--sab') || '0px');
  document.body.append(probe); const sab = probe.offsetHeight; probe.remove();
  const H = window.innerHeight, top = document.querySelector('.topbar').offsetHeight;
  return state === 'peek' ? 128 + sab : state === 'full' ? H - top - 8 : Math.max(H * .46, 230);
}
// Insets of the part of the map the panel leaves visible: [left, top, right, bottom]
function mapInsets() {
  if (isSide()) return [panel.getBoundingClientRect().right, 0, 0, 0];
  return [0, 0, 0, sheetTarget()];
}
function fitTo(latlngs, overview = false) {
  const b = L.latLngBounds(latlngs);
  if (!isMobile()) { map.fitBounds(b, { paddingTopLeft: [panel.offsetWidth + 60, 60], paddingBottomRight: [60, 60], maxZoom: 13 }); return; }
  const [l, t, r, bt] = mapInsets();
  // top: room for the camera label, bottom: room for the map credits
  const side = overview ? 20 : 28, top = overview ? 64 : 38; // overview: below the map / diagram switch
  const fit = right => map.fitBounds(b, { paddingTopLeft: [l + side, t + top], paddingBottomRight: [r + right, bt + 26], maxZoom: 13, animate: false });
  fit(side);
  const z = document.querySelector('.leaflet-control-zoom').getBoundingClientRect(), m = document.getElementById('map').getBoundingClientRect();
  const hidden = latlngs.some(c => { const p = map.latLngToContainerPoint(c); return p.x + m.left > z.left - 8 && p.y + m.top < z.bottom + 8; });
  if (hidden) fit(72);
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function showCamera(latlng) {
  if (isSchema()) setView('map');
  let center = latlng;
  if (isMobile()) {
    if (isSheet()) setSheet('half');
    const [l, t, r, b] = mapInsets();
    // centre of the visible part, not of the whole screen
    center = map.unproject(map.project(latlng, 15).add([(r - l) / 2, (b - t) / 2]), 15);
  }
  if (reducedMotion.matches) map.setView(center, 15, { animate: false });
  else map.flyTo(center, 15, { duration: .8 });
}

// ===== MAP / DIAGRAM =====
const schema = window.createRoadSchema({
  root: document.getElementById('schema-roads'), total: document.getElementById('schema-total'), jump: document.getElementById('schema-jump'), roads, t, badge, fmtKm,
  english: currentLanguage === 'en', pointName: getPointDisplayName,
  onSelect: id => selectRoad(id), onHover: highlightRow,
});
const isSchema = () => document.body.dataset.view === 'schema';
function updateSchema() { schema.update({ matches, selectedId }); if (isSchema()) schema.layout(); }

function setView(view) {
  document.body.dataset.view = view;
  document.querySelectorAll('#view-switch button').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  if (view === 'schema') {
    schema.layout();
    if (selectedId) schema.reveal(selectedId);
  } else if (!basemapRequested) {
    basemapRequested = true; // visitors who only use the diagram do not download the map
    loadBasemap();
  }
}
let basemapRequested = false;
document.getElementById('view-switch').addEventListener('click', e => {
  const button = e.target.closest('button');
  if (!button) return;
  setView(button.dataset.view);
  try { localStorage.setItem('view', button.dataset.view); } catch (error) { /* private mode */ }
});
function savedView() {
  if (location.hash === '#schema') return 'schema'; // shareable link to the diagram
  try { return localStorage.getItem('view') === 'schema' ? 'schema' : 'map'; } catch (error) { return 'map'; }
}

let openedFromSchema = false;
function selectRoad(id) {
  openedFromSchema = Boolean(document.activeElement && document.activeElement.closest('#schema-view'));
  selectedId = id;
  renderDetail(roadById.get(id));
  panel.classList.add('show-detail');
  if (isMobile()) { q.blur(); setSheet('half'); }
  detail.scrollTop = 0;
  document.getElementById('back').focus({ preventScroll: true });
  applySelectionStyles();
  updateSchema();
  requestAnimationFrame(() => {
    fitTo(roadById.get(id).coords);
    if (isSchema()) schema.reveal(id);
  });
}
function clearSelection() {
  const id = selectedId, row = id && rowFor(id);
  selectedId = null;
  panel.classList.remove('show-detail');
  applySelectionStyles(); updateSchema();
  if (id && openedFromSchema && isSchema()) schema.focus(id);
  else if (row) row.focus({ preventScroll: true });
}
function showAll() { fitTo(roads.flatMap(r => r.coords), true); }

// Bottom sheet (phones in portrait): peek, half or full height
const handle = document.getElementById('sheet-handle');
function setSheet(state) {
  document.body.style.removeProperty('--sheet-h');
  document.body.dataset.sheet = state;
  handle.setAttribute('aria-label', t(state === 'full' ? 'panel.collapse' : 'panel.expand'));
  handle.setAttribute('aria-expanded', state !== 'peek');
}
let dragged = false;
handle.onclick = () => {
  const s = document.body.dataset.sheet;
  setSheet(s === 'peek' ? 'half' : s === 'full' ? 'peek' : 'full');
};
// The sheet is dragged by its handle and header; the list below scrolls on its own
let drag = null;
panel.addEventListener('pointerdown', e => {
  dragged = false;
  if (!isSheet() || !e.isPrimary || !e.target.closest('.sheet-handle, .panel-head, .detail-head')) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, h: panel.offsetHeight, on: false, lastY: e.clientY, lastT: e.timeStamp, v: 0 };
});
panel.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  const dy = e.clientY - drag.y;
  if (!drag.on) {
    if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(e.clientX - drag.x)) return;
    drag.on = dragged = true; panel.classList.add('dragging'); panel.setPointerCapture(e.pointerId);
    q.blur();
  }
  const dt = e.timeStamp - drag.lastT;
  if (dt > 0) drag.v = .6 * (e.clientY - drag.lastY) / dt + .4 * drag.v;
  drag.lastY = e.clientY; drag.lastT = e.timeStamp;
  const h = Math.min(sheetTarget('full'), Math.max(sheetTarget('peek'), drag.h - dy));
  document.body.style.setProperty('--sheet-h', h + 'px');
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (!d.on) return;
  setTimeout(() => { dragged = false; }, 50); // only the click that ends the drag is ignored
  panel.classList.remove('dragging');
  const states = ['peek', 'half', 'full'], h = panel.offsetHeight;
  const v = e.timeStamp - d.lastT > 80 ? 0 : d.v; // px/ms, positive = downwards
  let next = states.reduce((a, s) => Math.abs(sheetTarget(s) - h) < Math.abs(sheetTarget(a) - h) ? s : a);
  // a slow drag of more than 50px also changes the state instead of snapping back
  const from = states.reduce((a, s) => Math.abs(sheetTarget(s) - d.h) < Math.abs(sheetTarget(a) - d.h) ? s : a);
  const moved = d.h - h;
  if (next === from && Math.abs(moved) > 50) next = states[Math.min(2, Math.max(0, states.indexOf(from) + (moved < 0 ? 1 : -1)))];
  if (v < -.4) next = states.find(s => sheetTarget(s) > h) || 'full';
  if (v > .4) next = [...states].reverse().find(s => sheetTarget(s) < h) || 'peek';
  setSheet(next);
}
panel.addEventListener('pointerup', endDrag);
panel.addEventListener('pointercancel', endDrag);
panel.addEventListener('click', e => { if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation(); } }, true);

// Search: leave as much room as possible for the results above the keyboard
let blurTimer;
q.addEventListener('focus', () => {
  if (!isMobile()) return;
  clearTimeout(blurTimer); document.body.classList.add('searching'); setSheet('full');
});
// delayed so the list does not move under the finger while a result is being tapped
q.addEventListener('blur', () => { blurTimer = setTimeout(() => document.body.classList.remove('searching'), 250); });
q.addEventListener('keydown', e => { if (e.key === 'Enter') q.blur(); });
if (window.visualViewport) {
  const onVV = () => {
    const kb = Math.max(0, window.innerHeight - visualViewport.height * visualViewport.scale);
    document.documentElement.style.setProperty('--kb', (kb > 80 ? Math.round(kb) : 0) + 'px');
  };
  visualViewport.addEventListener('resize', onVV); onVV();
}
q.addEventListener('input', e => {
  query = e.target.value.trim().toLowerCase(); renderList(); applyFilterToMap();
});
// Touch: the nearest visible section within 24px, not whichever hit area happens to be on top
function pickRoad(pt) {
  let best = null, bestD = 24;
  roads.filter(matches).forEach(r => {
    const ps = r.coords.map(c => map.latLngToContainerPoint(c));
    for (let i = 1; i < ps.length; i++) {
      const d = L.LineUtil.pointToSegmentDistance(pt, ps[i - 1], ps[i]);
      if (d < bestD) { bestD = d; best = r.id; }
    }
  });
  return best;
}
map.on('click', e => {
  if (!isMobile()) return;
  const id = pickRoad(e.containerPoint);
  if (id) selectRoad(id); else if (isSheet()) setSheet('peek');
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && selectedId) clearSelection(); });

// The logo resets the view instead of reloading the page
document.getElementById('brand').addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  clearSelection();
  if (isSheet()) setSheet('peek');
  showAll();
  document.getElementById('schema-view').scrollTop = 0;
});

function renderLegend() {
  const item = (color, label, dashed) => `<span><i class="ln${dashed ? ' ln-dashed' : ''}" style="color:var(${color})"></i>${label}</span>`;
  const html = item('--c-highway', t('legend.highway')) + item('--c-main', t('legend.main'))
    + (newestDate ? item('--c-new', `${t('legend.fresh')} (${fmtDate(newestDate)})`) : '')
    + (roads.some(r => r.pending) ? item('--c-pending', t('legend.pending'), true) : '');
  document.getElementById('legend').innerHTML = document.getElementById('schema-legend').innerHTML = html;
}

document.addEventListener('themechange', () => {
  if (basemap) basemap.getMaplibreMap().setStyle(themedStyle());
  buildLayers(); applyFilterToMap();
});

// ===== START =====
buildLayers();
renderSummary(); renderChips(); renderList(); renderLegend(); updateLabels();
setSheet('peek');
updateSchema();
requestAnimationFrame(() => { showAll(); setView(savedView()); });
new ResizeObserver(() => { if (isSchema()) schema.layout(); }).observe(document.getElementById('schema-view'));

// Rotating the phone changes the layout, so frame the map again (but not when the browser bar hides)
const modeKey = () => [isSide(), isSheet(), window.innerWidth].join();
let lastMode = modeKey();
window.addEventListener('resize', () => {
  const previous = lastMode;
  lastMode = modeKey();
  if (previous === lastMode || (!isMobile() && previous.startsWith('false,false'))) return;
  setTimeout(() => {
    map.invalidateSize({ animate: false });
    if (selectedId) fitTo(roadById.get(selectedId).coords); else showAll();
  }, 60);
});
})();
