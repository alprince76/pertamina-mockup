'use strict';

/* ─────────────────────────────────────────────
   SPA ROUTER
───────────────────────────────────────────── */
const ROUTES = {
  dashboard:    { title: 'Operations Overview',    crumb: 'Dashboard',    topbarTitle: 'Operations Overview' },
  stock:        { title: 'Stock Opname',            crumb: 'Stock Opname', topbarTitle: 'Stock Opname' },
  branch:       { title: 'Branch Control',          crumb: 'Branch Control', topbarTitle: 'Branch Control' },
  distribution: { title: 'Distribution Tracking',  crumb: 'Distribution', topbarTitle: 'Distribution Tracking' },
  reports:      { title: 'Reports & Analytics',    crumb: 'Reports',      topbarTitle: 'Reports & Analytics' },
  settings:     { title: 'Pengaturan',              crumb: 'Settings',     topbarTitle: 'Pengaturan Sistem' },
};

let currentPage = 'dashboard';
const pageInitialized = {};

function navigate(pageId) {
  if (!ROUTES[pageId]) return;
  if (currentPage === pageId) return;

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => {
    p.classList.remove('active');
    p.style.display = 'none';
  });

  // Show target page
  const pageEl = document.getElementById('page-' + pageId);
  if (!pageEl) return;
  pageEl.style.display = 'flex';
  // Trigger reflow then add active class for transition
  void pageEl.offsetWidth;
  pageEl.classList.add('active');

  // Update topbar
  const route = ROUTES[pageId];
  const titleEl = document.querySelector('.topbar-title');
  const crumbEl = document.querySelector('.topbar-breadcrumb');
  if (titleEl) titleEl.textContent = route.topbarTitle;
  if (crumbEl) crumbEl.innerHTML = `Pertamina / <span>${route.crumb}</span>`;

  // Update nav active state
  document.querySelectorAll('.nav-item[data-page]').forEach(n => n.classList.remove('active'));
  const activeNav = document.querySelector(`.nav-item[data-page="${pageId}"]`);
  if (activeNav) activeNav.classList.add('active');

  currentPage = pageId;

  // Per-page init (only once or always for live data)
  if (pageId === 'distribution') {
    initDistributionMap();
  } else if (pageId === 'stock' && !pageInitialized.stock) {
    pageInitialized.stock = true;
    initStockPage();
  } else if (pageId === 'branch' && !pageInitialized.branch) {
    pageInitialized.branch = true;
    initBranchPage();
  } else if (pageId === 'reports' && !pageInitialized.reports) {
    pageInitialized.reports = true;
    initReportsPage();
  } else if (pageId === 'dashboard') {
    // Re-run entrance animations on return
    runCounters();
  }
}

// Wire nav clicks
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.nav-item[data-page]').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(item.dataset.page);
    });
  });
});
