'use strict';

/* ─────────────────────────────────────────────
   LEAFLET DISTRIBUTION MAP
───────────────────────────────────────────── */
let leafletMap = null;
let mapMarkersLayer = null;
let mapRoutesLayer = null;
let activeFilter = 'all';

const DISTRIBUTION_POINTS = [
  { id: 'jakarta',     name: 'Jakarta Pusat',    region: 'DKI Jakarta',         lat: -6.2088,  lng: 106.8456, status: 'critical', stock: 35, deliveries: 8,  volume: '45,820 kL' },
  { id: 'surabaya',    name: 'Surabaya',          region: 'Jawa Timur',          lat: -7.2575,  lng: 112.7521, status: 'active',   stock: 89, deliveries: 15, volume: '128,450 kL' },
  { id: 'bandung',     name: 'Bandung',           region: 'Jawa Barat',          lat: -6.9175,  lng: 107.6191, status: 'active',   stock: 72, deliveries: 12, volume: '95,270 kL' },
  { id: 'medan',       name: 'Medan',             region: 'Sumatera Utara',      lat: 3.5952,   lng: 98.6722,  status: 'warning',  stock: 65, deliveries: 9,  volume: '78,940 kL' },
  { id: 'makassar',    name: 'Makassar',          region: 'Sulawesi Selatan',    lat: -5.1477,  lng: 119.4327, status: 'active',   stock: 85, deliveries: 11, volume: '112,680 kL' },
  { id: 'denpasar',    name: 'Denpasar',          region: 'Bali',                lat: -8.6705,  lng: 115.2126, status: 'active',   stock: 58, deliveries: 7,  volume: '67,320 kL' },
  { id: 'palembang',   name: 'Palembang',         region: 'Sumatera Selatan',    lat: -2.9761,  lng: 104.7754, status: 'active',   stock: 78, deliveries: 6,  volume: '88,150 kL' },
  { id: 'balikpapan',  name: 'Balikpapan',        region: 'Kalimantan Timur',    lat: -1.2379,  lng: 116.8529, status: 'warning',  stock: 61, deliveries: 10, volume: '74,620 kL' },
  { id: 'semarang',    name: 'Semarang',          region: 'Jawa Tengah',         lat: -6.9932,  lng: 110.4203, status: 'active',   stock: 77, deliveries: 13, volume: '91,340 kL' },
  { id: 'yogyakarta',  name: 'Yogyakarta',        region: 'DI Yogyakarta',       lat: -7.7956,  lng: 110.3695, status: 'active',   stock: 82, deliveries: 8,  volume: '68,210 kL' },
  { id: 'pekanbaru',   name: 'Pekanbaru',         region: 'Riau',                lat: 0.5071,   lng: 101.4478, status: 'active',   stock: 69, deliveries: 7,  volume: '56,780 kL' },
  { id: 'manado',      name: 'Manado',            region: 'Sulawesi Utara',      lat: 1.4748,   lng: 124.8421, status: 'warning',  stock: 54, deliveries: 5,  volume: '42,390 kL' },
  { id: 'pontianak',   name: 'Pontianak',         region: 'Kalimantan Barat',    lat: -0.0263,  lng: 109.3425, status: 'active',   stock: 73, deliveries: 8,  volume: '62,840 kL' },
  { id: 'jayapura',    name: 'Jayapura',          region: 'Papua',               lat: -2.5916,  lng: 140.6690, status: 'active',   stock: 48, deliveries: 4,  volume: '38,120 kL' },
  { id: 'kupang',      name: 'Kupang',            region: 'Nusa Tenggara Timur', lat: -10.1771, lng: 123.6070, status: 'active',   stock: 55, deliveries: 5,  volume: '44,560 kL' },
  { id: 'banjarmasin', name: 'Banjarmasin',       region: 'Kalimantan Selatan',  lat: -3.3186,  lng: 114.5944, status: 'active',   stock: 70, deliveries: 9,  volume: '59,230 kL' },
  { id: 'samarinda',   name: 'Samarinda',         region: 'Kalimantan Timur',    lat: -0.5022,  lng: 117.1536, status: 'warning',  stock: 58, deliveries: 7,  volume: '51,470 kL' },
  { id: 'ambon',       name: 'Ambon',             region: 'Maluku',              lat: -3.6954,  lng: 128.1814, status: 'active',   stock: 62, deliveries: 4,  volume: '36,890 kL' },
];

// Distribution routes: [from_id, to_id, type]
const ROUTES_DATA = [
  ['surabaya',   'jakarta',    'primary'],
  ['surabaya',   'semarang',   'primary'],
  ['semarang',   'yogyakarta', 'secondary'],
  ['semarang',   'bandung',    'secondary'],
  ['bandung',    'jakarta',    'secondary'],
  ['medan',      'palembang',  'primary'],
  ['palembang',  'jakarta',    'secondary'],
  ['medan',      'pekanbaru',  'secondary'],
  ['balikpapan', 'samarinda',  'secondary'],
  ['balikpapan', 'banjarmasin','primary'],
  ['pontianak',  'banjarmasin','secondary'],
  ['makassar',   'denpasar',   'primary'],
  ['makassar',   'manado',     'secondary'],
  ['denpasar',   'kupang',     'secondary'],
  ['balikpapan', 'makassar',   'primary'],
  ['makassar',   'ambon',      'secondary'],
  ['ambon',      'jayapura',   'secondary'],
];

const STATUS_COLORS = {
  active:   '#10D9A0',
  warning:  '#F5A623',
  critical: '#FF4D55',
};

const STATUS_LABELS_ID = {
  active:   'Aktif',
  warning:  'Peringatan',
  critical: 'Kritis',
};

function createMarkerIcon(status) {
  const color = STATUS_COLORS[status] || STATUS_COLORS.active;
  const shadow = `0 0 10px ${color}80, 0 0 20px ${color}40`;
  return L.divIcon({
    className: 'custom-map-marker',
    html: `<div class="map-marker-pin" data-status="${status}" style="
      width: 14px; height: 14px; border-radius: 50%;
      background: ${color};
      box-shadow: ${shadow};
      border: 2.5px solid rgba(255,255,255,0.5);
      cursor: pointer;
      transition: transform 0.2s;
    "></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
    popupAnchor: [0, -14],
  });
}

function buildPopupHTML(point) {
  const color = STATUS_COLORS[point.status];
  const stockClass = point.stock < 40 ? 'low' : point.stock < 70 ? 'medium' : 'high';
  const stockColor = point.stock < 40 ? '#FF4D55' : point.stock < 70 ? '#F5A623' : '#10D9A0';
  return `
    <div class="map-popup-inner">
      <div class="map-popup-name">${point.name}</div>
      <div class="map-popup-region">${point.region}</div>
      <div class="map-popup-divider"></div>
      <div class="map-popup-row">
        <span class="map-popup-key">Status</span>
        <span class="map-popup-val" style="color:${color};">● ${STATUS_LABELS_ID[point.status]}</span>
      </div>
      <div class="map-popup-row">
        <span class="map-popup-key">Volume Stok</span>
        <span class="map-popup-val">${point.volume}</span>
      </div>
      <div class="map-popup-row">
        <span class="map-popup-key">Pengiriman Aktif</span>
        <span class="map-popup-val">${point.deliveries}</span>
      </div>
      <div class="map-popup-stock-bar-wrap">
        <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
          <span style="font-size:10px; color:#7E94AB;">Tingkat Stok</span>
          <span style="font-size:10px; font-weight:700; color:${stockColor};">${point.stock}%</span>
        </div>
        <div style="height:4px; background:rgba(255,255,255,0.08); border-radius:2px; overflow:hidden;">
          <div style="height:100%; width:${point.stock}%; background:${stockColor}; border-radius:2px; box-shadow:0 0 6px ${stockColor}60;"></div>
        </div>
      </div>
    </div>`;
}

function getPointById(id) {
  return DISTRIBUTION_POINTS.find(p => p.id === id);
}

function renderMarkers(filter) {
  if (!leafletMap) return;
  if (mapMarkersLayer) mapMarkersLayer.clearLayers();

  const points = filter === 'all'
    ? DISTRIBUTION_POINTS
    : DISTRIBUTION_POINTS.filter(p => p.status === filter);

  points.forEach(point => {
    const marker = L.marker([point.lat, point.lng], { icon: createMarkerIcon(point.status) });
    marker.bindPopup(buildPopupHTML(point), {
      className: 'dark-popup',
      maxWidth: 220,
      minWidth: 200,
    });
    mapMarkersLayer.addLayer(marker);
  });
}

function renderRoutes(filter) {
  if (!leafletMap) return;
  if (mapRoutesLayer) mapRoutesLayer.clearLayers();

  ROUTES_DATA.forEach(([fromId, toId, type]) => {
    const from = getPointById(fromId);
    const to   = getPointById(toId);
    if (!from || !to) return;
    if (filter !== 'all' && from.status !== filter && to.status !== filter) return;

    const color  = type === 'primary' ? 'rgba(229, 25, 43, 0.55)' : 'rgba(77, 170, 255, 0.3)';
    const weight = type === 'primary' ? 2.5 : 1.5;
    const dash   = type === 'primary' ? null : '6 6';

    const line = L.polyline([[from.lat, from.lng], [to.lat, to.lng]], {
      color,
      weight,
      dashArray: dash,
      lineCap: 'round',
    });
    mapRoutesLayer.addLayer(line);
  });
}

function updateShipmentList(filter) {
  const list = document.getElementById('shipment-list');
  if (!list) return;

  const points = filter === 'all'
    ? DISTRIBUTION_POINTS
    : DISTRIBUTION_POINTS.filter(p => p.status === filter);

  list.innerHTML = points.map(p => {
    const color = STATUS_COLORS[p.status];
    return `
      <div class="shipment-item" data-id="${p.id}">
        <div class="shipment-dot" style="background:${color}; box-shadow:0 0 6px ${color}80;"></div>
        <div class="shipment-info">
          <div class="shipment-name">${p.name}</div>
          <div class="shipment-region">${p.region}</div>
        </div>
        <div class="shipment-meta">
          <div class="shipment-deliveries">${p.deliveries}</div>
          <div class="shipment-stock" style="color:${color};">${p.stock}%</div>
        </div>
      </div>`;
  }).join('');

  // Click to fly to marker
  list.querySelectorAll('.shipment-item').forEach(item => {
    item.addEventListener('click', () => {
      const point = getPointById(item.dataset.id);
      if (point && leafletMap) {
        leafletMap.flyTo([point.lat, point.lng], 9, { duration: 1.2 });
      }
    });
  });
}

function setFilter(status) {
  activeFilter = status;
  // Update filter buttons
  document.querySelectorAll('.map-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === status);
  });
  renderMarkers(status);
  renderRoutes(status);
  updateShipmentList(status);
}

function updateMapStats() {
  const total    = DISTRIBUTION_POINTS.length;
  const active   = DISTRIBUTION_POINTS.filter(p => p.status === 'active').length;
  const warning  = DISTRIBUTION_POINTS.filter(p => p.status === 'warning').length;
  const critical = DISTRIBUTION_POINTS.filter(p => p.status === 'critical').length;

  const el = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
  el('map-stat-total',    total);
  el('map-stat-active',   active);
  el('map-stat-warning',  warning);
  el('map-stat-critical', critical);
}

function initDistributionMap() {
  if (leafletMap) {
    setTimeout(() => leafletMap.invalidateSize(), 100);
    return;
  }

  setTimeout(() => {
    const mapEl = document.getElementById('leaflet-map');
    if (!mapEl) return;

    leafletMap = L.map('leaflet-map', {
      center: [-2.5, 118],
      zoom: 5,
      zoomControl: false,
      attributionControl: false,
    });

    // Dark CartoDB tiles
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 18,
    }).addTo(leafletMap);

    // Custom zoom control position
    L.control.zoom({ position: 'topright' }).addTo(leafletMap);

    // Attribution
    L.control.attribution({ position: 'bottomright' }).addTo(leafletMap);

    // Layer groups
    mapRoutesLayer  = L.layerGroup().addTo(leafletMap);
    mapMarkersLayer = L.layerGroup().addTo(leafletMap);

    // Render everything
    renderRoutes('all');
    renderMarkers('all');
    updateShipmentList('all');
    updateMapStats();

    // Wire filter buttons
    document.querySelectorAll('.map-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Live status update
    setInterval(() => {
      const statuses = ['active', 'active', 'active', 'warning', 'critical'];
      const pick = DISTRIBUTION_POINTS[Math.floor(Math.random() * DISTRIBUTION_POINTS.length)];
      pick.status = statuses[Math.floor(Math.random() * statuses.length)];
      renderMarkers(activeFilter);
      updateShipmentList(activeFilter);
      updateMapStats();
    }, 5000);

    leafletMap.invalidateSize();
  }, 80);
}
