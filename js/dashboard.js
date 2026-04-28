'use strict';

/* ─────────────────────────────────────────────
   LIVE CLOCK
───────────────────────────────────────────── */
function updateClock() {
  const now = new Date();
  const timeEl = document.getElementById('live-time');
  const dateEl = document.getElementById('live-date');
  if (!timeEl) return;

  const pad = (n) => String(n).padStart(2, '0');
  timeEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agt','Sep','Okt','Nov','Des'];
  dateEl.textContent = `${days[now.getDay()]}, ${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

setInterval(updateClock, 1000);
updateClock();


/* ─────────────────────────────────────────────
   STAGGERED CARD ENTRANCE
───────────────────────────────────────────── */
function animateEntrance() {
  const animatables = document.querySelectorAll('.kpi-card, .chart-card, .map-card, .alerts-card, .table-card');
  animatables.forEach((el) => {
    const delay = parseInt(el.dataset.delay || 0, 10);
    setTimeout(() => el.classList.add('visible'), delay + 100);
  });

  // Alert items staggered
  const alertItems = document.querySelectorAll('.alert-item');
  alertItems.forEach((el, i) => {
    setTimeout(() => el.classList.add('visible'), 400 + i * 90);
  });
}


/* ─────────────────────────────────────────────
   NUMBER COUNTER ANIMATION
───────────────────────────────────────────── */
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function animateCounter(el) {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const decimals = parseInt(el.dataset.decimals || 0, 10);
  const duration = 1600;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOut(progress);
    const value = target * eased;

    if (decimals > 0) {
      el.textContent = value.toFixed(decimals) + suffix;
    } else {
      el.textContent = Math.floor(value).toLocaleString('id-ID') + suffix;
    }

    if (progress < 1) requestAnimationFrame(tick);
    else el.textContent = (decimals > 0 ? target.toFixed(decimals) : target.toLocaleString('id-ID')) + suffix;
  }

  requestAnimationFrame(tick);
}

function runCounters() {
  const counterEls = document.querySelectorAll('.kpi-value[data-target]');
  counterEls.forEach((el, i) => {
    setTimeout(() => animateCounter(el), 300 + i * 120);
  });
}


/* ─────────────────────────────────────────────
   DONUT RING ANIMATION
───────────────────────────────────────────── */
function animateDonut() {
  const fill = document.querySelector('.donut-fill');
  if (!fill) return;
  const full = parseFloat(fill.dataset.full);
  const pct  = parseFloat(fill.dataset.pct) / 100;
  const target = full * pct;

  setTimeout(() => {
    fill.style.transition = 'stroke-dasharray 1.4s cubic-bezier(0.25, 1, 0.5, 1)';
    fill.setAttribute('stroke-dasharray', `${target} ${full}`);
  }, 500);
}


/* ─────────────────────────────────────────────
   STOCK BAR FILL ANIMATION
───────────────────────────────────────────── */
function animateStockBars() {
  const bars = document.querySelectorAll('.stock-bar-fill[data-width]');
  bars.forEach((bar, i) => {
    setTimeout(() => {
      bar.style.width = bar.dataset.width + '%';
    }, 600 + i * 80);
  });
}


/* ─────────────────────────────────────────────
   TREND CHART GENERATION
───────────────────────────────────────────── */
const CHART_DATA = {
  labels: generateDateLabels(30),
  pertalite: [42.0, 43.5, 41.0, 44.0, 46.2, 47.5, 45.0, 48.0, 49.3, 47.2,
              50.1, 51.4, 49.2, 48.8, 50.5, 52.0, 51.0, 49.5, 50.8, 52.3,
              51.5, 53.0, 52.1, 51.3, 52.5, 51.0, 50.2, 52.0, 51.5, 52.8],
  pertamax: [21.0, 22.0, 20.5, 22.5, 24.1, 23.5, 22.0, 25.0, 26.2, 24.5,
             25.3, 26.5, 25.1, 24.2, 25.8, 27.2, 26.0, 25.2, 26.8, 27.5,
             26.2, 28.1, 27.2, 26.3, 27.5, 26.5, 25.3, 27.0, 26.5, 27.2],
  solar:    [28.0, 29.0, 27.5, 30.2, 31.0, 29.5, 28.5, 32.0, 31.5, 29.2,
             30.8, 32.2, 31.0, 29.8, 31.2, 33.2, 32.0, 30.5, 31.8, 33.5,
             32.2, 34.1, 33.0, 32.2, 33.5, 32.5, 31.0, 33.2, 32.5, 33.8]
};

function generateDateLabels(count) {
  const labels = [];
  const now = new Date(2026, 3, 28); // April 28, 2026
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    labels.push(`${d.getDate()}/${d.getMonth() + 1}`);
  }
  return labels;
}

function buildTrendChart() {
  const container = document.getElementById('trend-chart-container');
  if (!container) return;

  const W = 860, H = 190;
  const PAD = { top: 12, right: 24, bottom: 32, left: 52 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const maxVal = 58; // kL (thousands)
  const minVal = 18;
  const range  = maxVal - minVal;
  const n = CHART_DATA.pertalite.length;

  const toX = (i) => PAD.left + (i / (n - 1)) * plotW;
  const toY = (v) => PAD.top + plotH - ((v - minVal) / range) * plotH;

  const pts = (arr) => arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const area = (arr) => {
    const line = arr.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
    return `${PAD.left},${(PAD.top + plotH).toFixed(1)} ${line} ${(PAD.left + plotW).toFixed(1)},${(PAD.top + plotH).toFixed(1)}`;
  };

  // Y-axis grid lines and labels
  const yTicks = [20, 28, 36, 44, 52];
  const gridLines = yTicks.map(v => {
    const y = toY(v).toFixed(1);
    return `
      <line class="chart-grid-line" x1="${PAD.left}" y1="${y}" x2="${PAD.left + plotW}" y2="${y}" stroke-dasharray="3 4"/>
      <text class="chart-axis-label" x="${PAD.left - 8}" y="${parseFloat(y) + 4}" text-anchor="end">${v}k</text>`;
  }).join('');

  // X-axis labels (every 5 days)
  const xLabels = [];
  for (let i = 0; i < n; i += 5) {
    const x = toX(i).toFixed(1);
    const y = (PAD.top + plotH + 14).toFixed(1);
    xLabels.push(`<text class="chart-axis-label" x="${x}" y="${y}" text-anchor="middle">${CHART_DATA.labels[i]}</text>`);
  }

  // Compute total path length approximation for draw-on animation
  const pathLength = (arr) => arr.reduce((acc, v, i) => {
    if (i === 0) return 0;
    const dx = toX(i) - toX(i - 1);
    const dy = toY(v) - toY(arr[i - 1]);
    return acc + Math.sqrt(dx * dx + dy * dy);
  }, 0).toFixed(0);

  const lenP = pathLength(CHART_DATA.pertalite);
  const lenX = pathLength(CHART_DATA.pertamax);
  const lenS = pathLength(CHART_DATA.solar);

  const svg = `
<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;">
  <!-- Grid -->
  ${gridLines}
  ${xLabels.join('')}

  <!-- Axis lines -->
  <line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${PAD.top + plotH}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
  <line x1="${PAD.left}" y1="${PAD.top + plotH}" x2="${PAD.left + plotW}" y2="${PAD.top + plotH}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>

  <!-- Area fills -->
  <polygon class="chart-area" points="${area(CHART_DATA.pertalite)}" fill="#10D9A0"/>
  <polygon class="chart-area" points="${area(CHART_DATA.pertamax)}" fill="#4DAAFF"/>
  <polygon class="chart-area" points="${area(CHART_DATA.solar)}" fill="#F5A623"/>

  <!-- Lines (animated draw-on) -->
  <polyline id="line-solar" class="chart-line"
    points="${pts(CHART_DATA.solar)}"
    stroke="#F5A623"
    stroke-dasharray="${lenS}"
    stroke-dashoffset="${lenS}"
    style="--dash-total:${lenS}"/>

  <polyline id="line-pertamax" class="chart-line"
    points="${pts(CHART_DATA.pertamax)}"
    stroke="#4DAAFF"
    stroke-dasharray="${lenX}"
    stroke-dashoffset="${lenX}"
    style="--dash-total:${lenX}"/>

  <polyline id="line-pertalite" class="chart-line"
    points="${pts(CHART_DATA.pertalite)}"
    stroke="#10D9A0"
    stroke-dasharray="${lenP}"
    stroke-dashoffset="${lenP}"
    style="--dash-total:${lenP}"/>

  <!-- Last-point dots -->
  <circle cx="${toX(n-1).toFixed(1)}" cy="${toY(CHART_DATA.pertalite[n-1]).toFixed(1)}" r="4" fill="#10D9A0" opacity="0" id="dot-pertalite"/>
  <circle cx="${toX(n-1).toFixed(1)}" cy="${toY(CHART_DATA.pertamax[n-1]).toFixed(1)}" r="4" fill="#4DAAFF" opacity="0" id="dot-pertamax"/>
  <circle cx="${toX(n-1).toFixed(1)}" cy="${toY(CHART_DATA.solar[n-1]).toFixed(1)}" r="4" fill="#F5A623" opacity="0" id="dot-solar"/>
</svg>`;

  container.innerHTML = svg;
}

function animateTrendChart() {
  const duration = 1600;
  const lines = [
    { id: 'line-solar',     delay: 200 },
    { id: 'line-pertamax',  delay: 350 },
    { id: 'line-pertalite', delay: 500 },
  ];
  const dots = ['dot-pertalite', 'dot-pertamax', 'dot-solar'];

  lines.forEach(({ id, delay }) => {
    const el = document.getElementById(id);
    if (!el) return;
    setTimeout(() => {
      el.style.transition = `stroke-dashoffset ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
      el.style.strokeDashoffset = '0';
    }, delay);
  });

  setTimeout(() => {
    dots.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.transition = 'opacity 0.3s';
      if (el) el.style.opacity = '1';
    });
  }, duration + 500);
}


/* ─────────────────────────────────────────────
   MAP TOOLTIP
───────────────────────────────────────────── */
function initMapTooltip() {
  const tooltip = document.getElementById('map-tooltip');
  const mapContainer = tooltip ? tooltip.closest('.map-container') : null;
  if (!tooltip || !mapContainer) return;

  const markers = document.querySelectorAll('.city-marker-group');

  const STATUS_LABELS = {
    active:   'Aktif',
    warning:  'Peringatan',
    critical: 'Kritis'
  };

  markers.forEach((marker) => {
    marker.addEventListener('mouseenter', (e) => {
      const rect = mapContainer.getBoundingClientRect();
      const svgEl = mapContainer.querySelector('svg');
      const svgRect = svgEl.getBoundingClientRect();

      const dot = marker.querySelector('.city-dot');
      const cx = parseFloat(dot.getAttribute('cx'));
      const cy = parseFloat(dot.getAttribute('cy'));

      // Convert SVG coords to container-relative pixels
      const scaleX = svgRect.width / 700;
      const scaleY = svgRect.height / 290;
      const px = cx * scaleX;
      const py = cy * scaleY;

      const tipW = 168;
      const tipH = 92;
      let left = px + 12;
      let top  = py - tipH / 2;

      if (left + tipW > rect.width - 10) left = px - tipW - 12;
      if (top < 4) top = 4;
      if (top + tipH > rect.height - 4) top = rect.height - tipH - 4;

      document.getElementById('tt-name').textContent       = marker.dataset.name;
      document.getElementById('tt-region').textContent     = marker.dataset.region;
      document.getElementById('tt-status').textContent     = STATUS_LABELS[marker.dataset.status] || marker.dataset.status;
      document.getElementById('tt-stock').textContent      = marker.dataset.stock;
      document.getElementById('tt-deliveries').textContent = marker.dataset.deliveries + ' aktif';

      tooltip.style.left = left + 'px';
      tooltip.style.top  = top + 'px';
      tooltip.classList.add('visible');
    });

    marker.addEventListener('mouseleave', () => {
      tooltip.classList.remove('visible');
    });
  });
}


/* ─────────────────────────────────────────────
   LIVE MAP MARKER UPDATES
───────────────────────────────────────────── */
const MARKER_STATES = ['active', 'warning', 'critical'];
const MARKER_CLASSES = {
  active:   { dot: 'marker-active',   ripple: 'ripple-active' },
  warning:  { dot: 'marker-warning',  ripple: 'ripple-warning' },
  critical: { dot: 'marker-critical', ripple: 'ripple-critical' },
};

function updateMarker(markerGroup) {
  const dot     = markerGroup.querySelector('.city-dot');
  const ripples = markerGroup.querySelectorAll('.city-ripple');

  const current = MARKER_STATES.find(s => dot.classList.contains(`marker-${s}`));
  let next;
  do { next = MARKER_STATES[Math.floor(Math.random() * MARKER_STATES.length)]; }
  while (next === current);

  // Remove old classes
  if (current) {
    dot.classList.remove(`marker-${current}`);
    ripples.forEach(r => r.classList.remove(`ripple-${current}`));
  }

  // Add new classes
  dot.classList.add(`marker-${next}`);
  ripples.forEach(r => r.classList.add(`ripple-${next}`));

  // Update dataset
  markerGroup.dataset.status = next;
}

function startLiveMarkers() {
  const markers = Array.from(document.querySelectorAll('.city-marker-group'));
  setInterval(() => {
    const pick = markers[Math.floor(Math.random() * markers.length)];
    updateMarker(pick);
  }, 4000);
}


/* ─────────────────────────────────────────────
   INTERSECTION OBSERVER — trigger on scroll
───────────────────────────────────────────── */
function observeAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        if (el.classList.contains('table-card')) {
          animateStockBars();
          observer.unobserve(el);
        }
      }
    });
  }, { threshold: 0.1 });

  const tableCard = document.querySelector('.table-card');
  if (tableCard) observer.observe(tableCard);
}


/* ─────────────────────────────────────────────
   DASHBOARD MINI-MAP (Leaflet)
───────────────────────────────────────────── */
const DASH_MAP_POINTS = [
  { name: 'Jakarta Pusat',   region: 'DKI Jakarta',        lat: -6.2088,  lng: 106.8456, status: 'critical', stock: 35,  deliveries: 8  },
  { name: 'Surabaya Timur',  region: 'Jawa Timur',         lat: -7.2575,  lng: 112.7521, status: 'active',   stock: 89,  deliveries: 15 },
  { name: 'Bandung Selatan', region: 'Jawa Barat',         lat: -6.9175,  lng: 107.6191, status: 'active',   stock: 72,  deliveries: 12 },
  { name: 'Medan Utara',     region: 'Sumatera Utara',     lat: 3.5952,   lng: 98.6722,  status: 'warning',  stock: 65,  deliveries: 9  },
  { name: 'Makassar',        region: 'Sulawesi Selatan',   lat: -5.1477,  lng: 119.4327, status: 'active',   stock: 85,  deliveries: 11 },
  { name: 'Denpasar',        region: 'Bali',               lat: -8.6705,  lng: 115.2126, status: 'active',   stock: 58,  deliveries: 7  },
  { name: 'Palembang',       region: 'Sumatera Selatan',   lat: -2.9761,  lng: 104.7754, status: 'active',   stock: 78,  deliveries: 6  },
  { name: 'Balikpapan',      region: 'Kalimantan Timur',   lat: -1.2379,  lng: 116.8529, status: 'warning',  stock: 61,  deliveries: 10 },
  { name: 'Semarang',        region: 'Jawa Tengah',        lat: -6.9932,  lng: 110.4203, status: 'active',   stock: 77,  deliveries: 13 },
  { name: 'Manado',          region: 'Sulawesi Utara',     lat: 1.4748,   lng: 124.8421, status: 'warning',  stock: 54,  deliveries: 5  },
  { name: 'Jayapura',        region: 'Papua',              lat: -2.5916,  lng: 140.6690, status: 'active',   stock: 48,  deliveries: 4  },
  { name: 'Pontianak',       region: 'Kalimantan Barat',   lat: -0.0263,  lng: 109.3425, status: 'active',   stock: 73,  deliveries: 8  },
];

const DASH_ROUTES = [
  [[-6.2088, 106.8456], [-6.9175, 107.6191]],   // Jakarta → Bandung
  [[-6.2088, 106.8456], [-2.9761, 104.7754]],   // Jakarta → Palembang
  [[-6.2088, 106.8456], [-7.2575, 112.7521]],   // Jakarta → Surabaya
  [[-7.2575, 112.7521], [-6.9932, 110.4203]],   // Surabaya → Semarang
  [[-7.2575, 112.7521], [-8.6705, 115.2126]],   // Surabaya → Denpasar
  [[-2.9761, 104.7754], [3.5952,   98.6722]],   // Palembang → Medan
  [[-1.2379, 116.8529], [-5.1477, 119.4327]],   // Balikpapan → Makassar
  [[-0.0263, 109.3425], [-1.2379, 116.8529]],   // Pontianak → Balikpapan
  [[-5.1477, 119.4327], [1.4748,  124.8421]],   // Makassar → Manado
  [[-5.1477, 119.4327], [-8.6705, 115.2126]],   // Makassar → Denpasar
  [[-2.5916, 140.6690], [-1.2379, 116.8529]],   // Jayapura → Balikpapan
];

const DASH_STATUS_COLORS = { active: '#10D9A0', warning: '#F5A623', critical: '#FF4D55' };

function makeDashMarkerIcon(status) {
  const color = DASH_STATUS_COLORS[status] || DASH_STATUS_COLORS.active;
  return L.divIcon({
    className: '',
    html: `<div style="
      width:13px; height:13px; border-radius:50%;
      background:${color};
      box-shadow: 0 0 8px ${color}90, 0 0 16px ${color}40;
      border: 2px solid rgba(255,255,255,0.45);
      cursor:pointer;
    "></div>`,
    iconSize: [13, 13],
    iconAnchor: [6, 6],
    popupAnchor: [0, -12],
  });
}

let dashboardMap = null;
let dashboardMarkersLive = [];

function initDashboardMap() {
  const el = document.getElementById('dashboard-map');
  if (!el || dashboardMap) {
    if (dashboardMap) dashboardMap.invalidateSize();
    return;
  }

  dashboardMap = L.map('dashboard-map', {
    center: [-2.5, 118],
    zoom: 4.6,
    zoomControl: false,
    attributionControl: false,
    scrollWheelZoom: false,
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 18,
  }).addTo(dashboardMap);

  // Draw distribution routes
  DASH_ROUTES.forEach(coords => {
    L.polyline(coords, {
      color: 'rgba(229, 25, 43, 0.35)',
      weight: 1.8,
      dashArray: '5 5',
      lineCap: 'round',
    }).addTo(dashboardMap);
  });

  // Place markers
  DASH_MAP_POINTS.forEach(point => {
    const marker = L.marker([point.lat, point.lng], { icon: makeDashMarkerIcon(point.status) });
    const color     = DASH_STATUS_COLORS[point.status];
    const stockColor = point.stock < 40 ? '#FF4D55' : point.stock < 70 ? '#F5A623' : '#10D9A0';
    const statusLabel = { active: 'Aktif', warning: 'Peringatan', critical: 'Kritis' };

    marker.bindPopup(`
      <div class="map-popup-inner">
        <div class="map-popup-name">${point.name}</div>
        <div class="map-popup-region">${point.region}</div>
        <div class="map-popup-divider"></div>
        <div class="map-popup-row">
          <span class="map-popup-key">Status</span>
          <span class="map-popup-val" style="color:${color};">● ${statusLabel[point.status]}</span>
        </div>
        <div class="map-popup-row">
          <span class="map-popup-key">Pengiriman</span>
          <span class="map-popup-val">${point.deliveries} aktif</span>
        </div>
        <div class="map-popup-stock-bar-wrap">
          <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
            <span style="font-size:10px;color:#7E94AB;">Tingkat Stok</span>
            <span style="font-size:10px;font-weight:700;color:${stockColor};">${point.stock}%</span>
          </div>
          <div style="height:4px;background:rgba(255,255,255,0.08);border-radius:2px;overflow:hidden;">
            <div style="height:100%;width:${point.stock}%;background:${stockColor};border-radius:2px;"></div>
          </div>
        </div>
      </div>`, {
      className: 'dark-popup',
      maxWidth: 210,
    });

    marker.addTo(dashboardMap);
    dashboardMarkersLive.push({ marker, point });
  });

  // Live status pulse — update a random marker every 4s
  setInterval(() => {
    if (!dashboardMarkersLive.length) return;
    const pick = dashboardMarkersLive[Math.floor(Math.random() * dashboardMarkersLive.length)];
    const statuses = ['active', 'active', 'active', 'warning', 'critical'];
    pick.point.status = statuses[Math.floor(Math.random() * statuses.length)];
    pick.marker.setIcon(makeDashMarkerIcon(pick.point.status));
  }, 4000);

  dashboardMap.invalidateSize();
}


/* ─────────────────────────────────────────────
   STOCK OPNAME PAGE
───────────────────────────────────────────── */
const FUEL_INVENTORY = [
  { name: 'Pertalite',       color: '#10D9A0', volume: '285,400 kL', pct: 67, cap: '426 kL' },
  { name: 'Solar',           color: '#F5A623', volume: '198,200 kL', pct: 54, cap: '367 kL' },
  { name: 'Pertamax',        color: '#4DAAFF', volume: '142,800 kL', pct: 58, cap: '246 kL' },
  { name: 'LPG 3 Kg',        color: '#E5192B', volume: '1,245,800 tabung', pct: 81, cap: '1.54 jt' },
  { name: 'LPG 12 Kg',       color: '#A78BFA', volume: '342,600 tabung', pct: 63, cap: '544 rb' },
  { name: 'Pertamax Turbo',  color: '#F472B6', volume: '48,600 kL', pct: 72, cap: '67.5 kL' },
];

const TRANSACTIONS = [
  { time: '08:14', sku: 'SKU-001', product: 'Pertalite',      branch: 'Jakarta Pusat',    type: 'in',  volume: 12400, operator: 'Budi S.' },
  { time: '08:22', sku: 'SKU-003', product: 'Solar',          branch: 'Surabaya Timur',   type: 'out', volume: 8200,  operator: 'Ahmad R.' },
  { time: '09:05', sku: 'SKU-002', product: 'Pertamax',       branch: 'Bandung Selatan',  type: 'in',  volume: 9800,  operator: 'Dewi K.' },
  { time: '09:31', sku: 'SKU-004', product: 'LPG 3 Kg',       branch: 'Medan Utara',      type: 'out', volume: 24500, operator: 'Rizky A.' },
  { time: '10:15', sku: 'SKU-001', product: 'Pertalite',      branch: 'Makassar',         type: 'in',  volume: 18600, operator: 'Andi M.' },
  { time: '10:48', sku: 'SKU-003', product: 'Solar',          branch: 'Denpasar',         type: 'out', volume: 6400,  operator: 'I Made S.' },
  { time: '11:02', sku: 'SKU-002', product: 'Pertamax',       branch: 'Palembang',        type: 'in',  volume: 11200, operator: 'Sari W.' },
  { time: '11:33', sku: 'SKU-005', product: 'Pertamax Turbo', branch: 'Balikpapan',       type: 'out', volume: 3800,  operator: 'Hendra P.' },
  { time: '12:10', sku: 'SKU-001', product: 'Pertalite',      branch: 'Semarang',         type: 'in',  volume: 15400, operator: 'Rini H.' },
  { time: '12:45', sku: 'SKU-004', product: 'LPG 3 Kg',       branch: 'Yogyakarta',       type: 'out', volume: 18900, operator: 'Joko P.' },
];

function renderFuelBars() {
  const list = document.getElementById('fuel-bar-list');
  if (!list) return;
  list.innerHTML = FUEL_INVENTORY.map((f, i) => {
    const barClass = f.pct >= 70 ? 'high' : f.pct >= 50 ? 'medium' : 'low';
    const pctColor = f.pct >= 70 ? 'var(--green)' : f.pct >= 50 ? 'var(--amber)' : 'var(--red-alert)';
    return `
      <div class="fuel-bar-item">
        <div class="fuel-bar-top">
          <div class="fuel-bar-name">${f.name}</div>
          <div class="fuel-bar-stats">
            <span class="fuel-volume">${f.volume}</span>
            <span class="fuel-pct" style="color:${pctColor};">${f.pct}%</span>
          </div>
        </div>
        <div class="fuel-bar-track">
          <div class="fuel-bar-fill ${barClass}" data-w="${f.pct}" style="background:${f.color};"></div>
        </div>
      </div>`;
  }).join('');

  setTimeout(() => {
    list.querySelectorAll('.fuel-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
  }, 200);
}

function renderTransactions(filter) {
  const tbody = document.getElementById('tx-tbody');
  if (!tbody) return;
  const rows = filter
    ? TRANSACTIONS.filter(t => t.product.toLowerCase().includes(filter) || t.branch.toLowerCase().includes(filter))
    : TRANSACTIONS;

  tbody.innerHTML = rows.map(t => {
    const sign = t.type === 'in' ? '+' : '-';
    const vol  = `${sign}${t.volume.toLocaleString('id-ID')} kL`;
    return `
      <tr>
        <td class="tx-time">${t.time}</td>
        <td class="tx-sku">${t.sku}</td>
        <td class="tx-product">${t.product}</td>
        <td class="tx-branch">${t.branch}</td>
        <td><span class="tx-type ${t.type}">${t.type === 'in' ? 'Masuk' : 'Keluar'}</span></td>
        <td class="tx-volume ${t.type}">${vol}</td>
        <td class="tx-operator">${t.operator}</td>
      </tr>`;
  }).join('');
}

function initStockPage() {
  renderFuelBars();
  renderTransactions();

  const search = document.getElementById('stock-search');
  if (search) {
    search.addEventListener('input', (e) => renderTransactions(e.target.value.toLowerCase().trim()));
  }
}


/* ─────────────────────────────────────────────
   BRANCH CONTROL PAGE
───────────────────────────────────────────── */
const BRANCHES = [
  { name: 'Jakarta Pusat',   region: 'DKI Jakarta',       status: 'issue',   stock: 35, deliveries: 8,  score: 72.4, trend: '-' },
  { name: 'Surabaya Timur',  region: 'Jawa Timur',        status: 'active',  stock: 89, deliveries: 15, score: 97.1, trend: '+' },
  { name: 'Bandung Selatan', region: 'Jawa Barat',        status: 'active',  stock: 72, deliveries: 12, score: 93.8, trend: '+' },
  { name: 'Medan Utara',     region: 'Sumatera Utara',    status: 'delayed', stock: 65, deliveries: 9,  score: 85.2, trend: '-' },
  { name: 'Makassar',        region: 'Sulawesi Selatan',  status: 'active',  stock: 85, deliveries: 11, score: 96.3, trend: '+' },
  { name: 'Denpasar',        region: 'Bali',              status: 'active',  stock: 58, deliveries: 7,  score: 88.7, trend: '+' },
  { name: 'Palembang',       region: 'Sumatera Selatan',  status: 'active',  stock: 78, deliveries: 6,  score: 91.2, trend: '+' },
  { name: 'Balikpapan',      region: 'Kalimantan Timur',  status: 'delayed', stock: 61, deliveries: 10, score: 83.5, trend: '-' },
  { name: 'Semarang',        region: 'Jawa Tengah',       status: 'active',  stock: 77, deliveries: 13, score: 94.0, trend: '+' },
];

function renderBranchCards() {
  const grid = document.getElementById('branch-cards-grid');
  if (!grid) return;

  const statusLabel = { active: 'Aktif', delayed: 'Terlambat', issue: 'Stok Rendah' };
  const stockClass  = s => s < 40 ? 'low' : s < 70 ? 'medium' : 'high';
  const stockColor  = s => s < 40 ? 'var(--red-alert)' : s < 70 ? 'var(--amber)' : 'var(--green)';
  const barColor    = s => s < 40 ? 'var(--red-alert)' : s < 70 ? 'var(--amber)' : 'var(--green)';

  grid.innerHTML = BRANCHES.map(b => `
    <div class="branch-card">
      <div class="branch-card-header">
        <div>
          <div class="branch-card-name">${b.name}</div>
          <div class="branch-card-region">${b.region}</div>
        </div>
        <span class="badge ${b.status}">${statusLabel[b.status] || b.status}</span>
      </div>
      <div class="branch-card-stats">
        <div class="branch-stat">
          <div class="branch-stat-label">Skor Performa</div>
          <div class="branch-stat-value" style="color:${b.score >= 90 ? 'var(--green)' : b.score >= 80 ? 'var(--amber)' : 'var(--red-alert)'};">${b.score}</div>
        </div>
        <div class="branch-stat">
          <div class="branch-stat-label">Pengiriman Aktif</div>
          <div class="branch-stat-value">${b.deliveries}</div>
        </div>
      </div>
      <div class="branch-card-bar-wrap">
        <div class="branch-card-bar">
          <div class="branch-card-bar-fill" data-w="${b.stock}" style="background:${barColor(b.stock)};"></div>
        </div>
        <span class="branch-card-pct" style="color:${stockColor(b.stock)};">${b.stock}%</span>
      </div>
    </div>`).join('');

  setTimeout(() => {
    grid.querySelectorAll('.branch-card-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
  }, 200);
}

function renderPerfChart() {
  const chart = document.getElementById('perf-chart');
  if (!chart) return;

  const sorted = [...BRANCHES].sort((a, b) => b.score - a.score);
  const barColor = s => s >= 90 ? 'var(--green)' : s >= 80 ? 'var(--amber)' : 'var(--red-alert)';

  chart.innerHTML = sorted.map(b => `
    <div class="perf-bar-row">
      <div class="perf-bar-label">${b.name}</div>
      <div class="perf-bar-track">
        <div class="perf-bar-fill-animated" data-w="${b.score}" style="background:${barColor(b.score)}40; border-right: 2px solid ${barColor(b.score)};">
          ${b.name}
        </div>
      </div>
      <div class="perf-bar-score" style="color:${barColor(b.score)};">${b.score}</div>
    </div>`).join('');

  setTimeout(() => {
    chart.querySelectorAll('.perf-bar-fill-animated').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
  }, 200);
}

function initBranchPage() {
  renderBranchCards();
  renderPerfChart();
}


/* ─────────────────────────────────────────────
   REPORTS PAGE
───────────────────────────────────────────── */
const MONTHLY_DATA = {
  labels:    ['Jan', 'Feb', 'Mar', 'Apr*'],
  pertalite: [1240, 1180, 1320, 820],
  pertamax:  [620,  590,  680,  420],
  solar:     [890,  840,  920,  590],
};

function buildReportsChart() {
  const container = document.getElementById('reports-chart-container');
  if (!container) return;

  const W = 640, H = 180;
  const PAD = { top: 10, right: 20, bottom: 32, left: 50 };
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const months = MONTHLY_DATA.labels.length;
  const groupW = plotW / months;
  const barW   = groupW * 0.2;
  const gap    = barW * 0.3;
  const maxVal = 1400;

  const toY = (v) => PAD.top + plotH - (v / maxVal) * plotH;
  const toX = (mi, bi) => PAD.left + mi * groupW + groupW * 0.12 + bi * (barW + gap);

  const datasets = [
    { key: 'pertalite', color: '#10D9A0', label: 'Pertalite' },
    { key: 'pertamax',  color: '#4DAAFF', label: 'Pertamax' },
    { key: 'solar',     color: '#F5A623', label: 'Solar' },
  ];

  // Grid lines
  const gridLines = [0, 400, 800, 1200].map(v => {
    const y = toY(v).toFixed(1);
    return `
      <line x1="${PAD.left}" y1="${y}" x2="${PAD.left + plotW}" y2="${y}" stroke="rgba(255,255,255,0.05)" stroke-width="1" stroke-dasharray="3 4"/>
      <text x="${PAD.left - 8}" y="${parseFloat(y) + 4}" text-anchor="end" fill="#3F5163" font-size="10" font-family="JetBrains Mono">${v > 0 ? v : ''}</text>`;
  }).join('');

  // X labels
  const xLabels = MONTHLY_DATA.labels.map((l, i) => {
    const x = PAD.left + i * groupW + groupW / 2;
    return `<text x="${x}" y="${PAD.top + plotH + 18}" text-anchor="middle" fill="#3F5163" font-size="11" font-family="Inter">${l}</text>`;
  }).join('');

  // Bars
  let bars = '';
  datasets.forEach((ds, bi) => {
    MONTHLY_DATA[ds.key].forEach((v, mi) => {
      const x = toX(mi, bi).toFixed(1);
      const yBottom = (PAD.top + plotH).toFixed(1);
      const h = ((v / maxVal) * plotH).toFixed(1);
      bars += `<rect class="report-bar" x="${x}" y="${yBottom}" width="${barW.toFixed(1)}" height="0"
        data-target-y="${toY(v).toFixed(1)}" data-target-h="${h}"
        fill="${ds.color}" opacity="0.85" rx="3"
        style="transition: all 1s cubic-bezier(0.25,1,0.5,1);"/>`;
    });
  });

  container.innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible;">
      ${gridLines}
      <line x1="${PAD.left}" y1="${PAD.top}" x2="${PAD.left}" y2="${PAD.top + plotH}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
      <line x1="${PAD.left}" y1="${PAD.top + plotH}" x2="${PAD.left + plotW}" y2="${PAD.top + plotH}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>
      ${xLabels}
      ${bars}
    </svg>`;

  setTimeout(() => {
    container.querySelectorAll('.report-bar').forEach(bar => {
      bar.setAttribute('y',      bar.dataset.targetY);
      bar.setAttribute('height', bar.dataset.targetH);
    });
  }, 200);
}

function renderBreakdown() {
  const list = document.getElementById('breakdown-list');
  if (!list) return;

  const items = [
    { name: 'Pertalite',      pct: 48, volume: '3,740 rb kL', color: '#10D9A0' },
    { name: 'Solar',          pct: 32, volume: '2,650 rb kL', color: '#F5A623' },
    { name: 'Pertamax',       pct: 16, volume: '1,890 rb kL', color: '#4DAAFF' },
    { name: 'LPG & Lainnya',  pct: 4,  volume: '440 rb kL',   color: '#E5192B' },
  ];

  list.innerHTML = items.map(item => `
    <div class="breakdown-item">
      <div class="breakdown-item-top">
        <span class="breakdown-item-name">${item.name}</span>
        <div class="breakdown-item-stats">
          <span style="color:var(--text-3);">${item.volume}</span>
          <span class="breakdown-item-pct" style="color:${item.color};">${item.pct}%</span>
        </div>
      </div>
      <div class="breakdown-bar-track">
        <div class="breakdown-bar-fill" data-w="${item.pct}" style="background:${item.color};"></div>
      </div>
    </div>`).join('');

  setTimeout(() => {
    list.querySelectorAll('.breakdown-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.w + '%';
    });
  }, 200);
}

function initReportsPage() {
  buildReportsChart();
  renderBreakdown();
}


/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  // Build dynamic chart first
  buildTrendChart();

  // Trigger entrance animations
  animateEntrance();

  // Start counters shortly after entrance
  setTimeout(runCounters, 200);

  // Donut animation
  setTimeout(animateDonut, 300);

  // Stock bars
  setTimeout(animateStockBars, 700);

  // Chart draw-on
  setTimeout(animateTrendChart, 400);

  // Real Leaflet mini-map on dashboard
  initDashboardMap();

  // Intersection observer for table
  observeAnimations();
});
