'use strict';

// ─── STATE ───────────────────────────────────────────────
const state = {
  currentPage: 'dashboard',
  calendarDate: new Date(),
  charts: {},
  contentData: [],
  refreshInterval: null
};

// ─── INIT ─────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setCurrentDate();
  initContentData();
  renderContentTable();
  renderPreviewGrid();
  renderAdsGrid();
  renderStrategyItems();
  renderCalendar();
  initCharts();
  startAutoRefresh();
  showToast('Dashboard berhasil dimuat', 'success');
});

// ─── DATE ─────────────────────────────────────────────────
function setCurrentDate() {
  const el = document.getElementById('current-date');
  if (!el) return;
  const d = new Date();
  const opts = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  el.textContent = d.toLocaleDateString('id-ID', opts);
}

// ─── NAVIGATION ───────────────────────────────────────────
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));

  const target = document.getElementById('page-' + page);
  if (target) target.classList.add('active');

  const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navItem) navItem.classList.add('active');

  const titles = {
    dashboard: 'Dashboard',
    content: 'Content Progress',
    preview: 'Preview & Revision',
    strategy: 'Strategy',
    insights: 'Social Insights',
    ads: 'Ads Performance',
    reports: 'Reports',
    contentplan: 'Content Plan'
  };
  const titleEl = document.getElementById('page-title');
  if (titleEl) titleEl.textContent = titles[page] || 'Dashboard';

  state.currentPage = page;

  if (page === 'insights' && !state.charts.followers) {
    setTimeout(initFollowersChart, 100);
  }
  if (page === 'ads' && !state.charts.ads) {
    setTimeout(initAdsChart, 100);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ─── SIDEBAR TOGGLE ───────────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ─── TABS ─────────────────────────────────────────────────
function switchTab(btn, section, tab) {
  const parent = btn.closest('.submenu-tabs');
  parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  showToast(`Menampilkan: ${btn.textContent}`, 'info');
}

// ─── CHARTS ───────────────────────────────────────────────
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const chartDefaults = {
  color: '#fff',
  font: { family: "'DM Sans', sans-serif" }
};
if (typeof Chart !== 'undefined') {
  Chart.defaults.color = chartDefaults.color;
  Chart.defaults.font.family = chartDefaults.font.family;
}

function initCharts() {
  initInsightChart();
  animateCounters();
}

function initInsightChart() {
  const ctx = document.getElementById('insightChart');
  if (!ctx) return;
  if (state.charts.insight) { state.charts.insight.destroy(); }

  const reachData = [42000, 58000, 51000, 74000, 88000, 96000, 82000, 105000, 118000, 142000, 128000, 155000];
  const engagData = [3200, 4100, 3800, 5500, 6200, 7100, 6400, 8200, 9100, 10800, 9600, 12200];

  state.charts.insight = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Reach',
          data: reachData,
          borderColor: '#a78bfa',
          backgroundColor: 'rgba(167,139,250,0.08)',
          borderWidth: 2,
          pointBackgroundColor: '#a78bfa',
          pointRadius: 3,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Engagement',
          data: engagData,
          borderColor: '#60a5fa',
          backgroundColor: 'rgba(96,165,250,0.06)',
          borderWidth: 2,
          pointBackgroundColor: '#60a5fa',
          pointRadius: 3,
          pointHoverRadius: 6,
          tension: 0.4,
          fill: true,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,17,32,0.95)',
          borderColor: 'rgba(167,139,250,0.3)',
          borderWidth: 1,
          titleColor: '#fff',
          bodyColor: '#94a3b8',
          padding: 12,
          callbacks: {
            label: ctx => {
              const v = ctx.raw;
              return ` ${ctx.dataset.label}: ${v >= 1000 ? (v / 1000).toFixed(1) + 'K' : v}`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: { color: '#64748b', font: { size: 11 } },
          border: { display: false }
        },
        y: {
          type: 'linear', position: 'left',
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#64748b', font: { size: 11 },
            callback: v => v >= 1000 ? (v / 1000) + 'K' : v
          },
          border: { display: false }
        },
        y1: {
          type: 'linear', position: 'right',
          grid: { drawOnChartArea: false },
          ticks: {
            color: '#64748b', font: { size: 11 },
            callback: v => v >= 1000 ? (v / 1000) + 'K' : v
          },
          border: { display: false }
        }
      }
    }
  });
}

function initFollowersChart() {
  const ctx = document.getElementById('followersChart');
  if (!ctx) return;
  if (state.charts.followers) { state.charts.followers.destroy(); }

  state.charts.followers = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Instagram',
          data: [1200, 1450, 1380, 1700, 1900, 2100, 1850, 2300, 2500, 2800, 2600, 3100],
          backgroundColor: 'rgba(167,139,250,0.6)',
          borderColor: '#a78bfa',
          borderWidth: 1,
          borderRadius: 4
        },
        {
          label: 'TikTok',
          data: [800, 1100, 950, 1400, 1600, 1900, 1500, 2000, 2200, 2600, 2400, 2900],
          backgroundColor: 'rgba(96,165,250,0.6)',
          borderColor: '#60a5fa',
          borderWidth: 1,
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,17,32,0.95)',
          borderColor: 'rgba(167,139,250,0.3)',
          borderWidth: 1
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } }, border: { display: false } },
        y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b', font: { size: 11 } }, border: { display: false } }
      }
    }
  });
}

function initAdsChart() {
  const ctx = document.getElementById('adsChart');
  if (!ctx) return;
  if (state.charts.ads) { state.charts.ads.destroy(); }

  state.charts.ads = new Chart(ctx, {
    type: 'line',
    data: {
      labels: months.slice(0, 6),
      datasets: [
        {
          label: 'ROAS',
          data: [2.1, 2.8, 3.2, 3.8, 4.1, 4.2],
          borderColor: '#34d399',
          backgroundColor: 'rgba(52,211,153,0.08)',
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Budget Spent (Juta)',
          data: [5.2, 6.1, 7.4, 8.2, 9.5, 10.1],
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245,158,11,0.06)',
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(13,17,32,0.95)',
          borderColor: 'rgba(167,139,250,0.3)',
          borderWidth: 1
        }
      },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' }, border: { display: false } },
        y: { type: 'linear', position: 'left', grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#64748b' }, border: { display: false } },
        y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false }, ticks: { color: '#64748b' }, border: { display: false } }
      }
    }
  });
}

// ─── COUNTER ANIMATION ────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.card-value[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();
    function step(ts) {
      const pct = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - pct, 3);
      const val = Math.round(ease * target);
      el.textContent = (val >= 1000 ? val.toLocaleString('id-ID') : val) + suffix;
      if (pct < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

// ─── CONTENT DATA ─────────────────────────────────────────
function initContentData() {
  state.contentData = [
    { id: 1, title: 'Feed Koleksi Batik Mega Mendung', type: 'Design Feed', platform: 'Instagram', date: '14 Apr 2025', progress: 90, status: 'completed' },
    { id: 2, title: 'Reel: Behind the Scene Tenun', type: 'Video Reels', platform: 'Instagram & TikTok', date: '15 Apr 2025', progress: 65, status: 'inprogress' },
    { id: 3, title: 'Story: Flash Sale Weekend', type: 'Design Story', platform: 'Instagram', date: '19 Apr 2025', progress: 100, status: 'completed' },
    { id: 4, title: 'Carousel: Tips Merawat Batik', type: 'Design Feed', platform: 'Instagram', date: '20 Apr 2025', progress: 40, status: 'inprogress' },
    { id: 5, title: 'Reel: Koleksi Lebaran Eksklusif', type: 'Video Reels', platform: 'TikTok', date: '22 Apr 2025', progress: 0, status: 'scheduled' },
    { id: 6, title: 'Feed: Product Spotlight Batik Solo', type: 'Design Feed', platform: 'Instagram', date: '24 Apr 2025', progress: 0, status: 'scheduled' },
    { id: 7, title: 'Story: Testimoni Pelanggan', type: 'Design Story', platform: 'Instagram', date: '26 Apr 2025', progress: 75, status: 'inprogress' },
    { id: 8, title: 'Reel: Tutorial Padu Padan Batik', type: 'Video Reels', platform: 'TikTok', date: '28 Apr 2025', progress: 20, status: 'inprogress' },
    { id: 9, title: 'Feed: Anniversary Promo Post', type: 'Design Feed', platform: 'Instagram', date: '30 Apr 2025', progress: 0, status: 'scheduled' },
    { id: 10, title: 'Story: Countdown Koleksi Baru', type: 'Design Story', platform: 'Instagram', date: '1 Mei 2025', progress: 10, status: 'inprogress' },
    { id: 11, title: 'Feed: Infografis Sejarah Batik', type: 'Design Feed', platform: 'Instagram', date: '3 Mei 2025', progress: 100, status: 'completed' },
    { id: 12, title: 'Reel: Unboxing Limited Edition', type: 'Video Reels', platform: 'TikTok', date: '5 Mei 2025', progress: 0, status: 'scheduled' },
  ];
}

function renderContentTable(data) {
  const rows = data || state.contentData;
  const tbody = document.getElementById('content-tbody');
  if (!tbody) return;

  const statusMap = { scheduled: 'Scheduled', inprogress: 'In Progress', completed: 'Completed', revision: 'Revision' };
  const colMap = { scheduled: '#60a5fa', inprogress: '#f59e0b', completed: '#34d399', revision: '#f87171' };

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><span style="font-weight:500">${r.title}</span></td>
      <td><span style="color:var(--text-muted);font-size:.8rem">${r.type}</span></td>
      <td><span style="color:var(--text-muted);font-size:.8rem">${r.platform}</span></td>
      <td><span style="color:var(--text-muted);font-size:.8rem">${r.date}</span></td>
      <td>
        <div class="inline-progress">
          <div class="inline-track">
            <div class="inline-fill" style="width:${r.progress}%;background:${colMap[r.status]}"></div>
          </div>
          <span class="inline-label">${r.progress}%</span>
        </div>
      </td>
      <td><span class="status-pill status-${r.status}">${statusMap[r.status]}</span></td>
    </tr>
  `).join('');
}

function filterTable(q) {
  const filtered = state.contentData.filter(r =>
    r.title.toLowerCase().includes(q.toLowerCase()) ||
    r.type.toLowerCase().includes(q.toLowerCase()) ||
    r.platform.toLowerCase().includes(q.toLowerCase())
  );
  renderContentTable(filtered);
}

function filterStatus(val) {
  const filtered = val === 'all' ? state.contentData : state.contentData.filter(r => r.status === val);
  renderContentTable(filtered);
}

// ─── PREVIEW ──────────────────────────────────────────────
function renderPreviewGrid() {
  const items = [
    { emoji: '🎨', bg: 'linear-gradient(135deg,#4c1d95,#1e3a8a)', title: 'Feed Koleksi Mega Mendung', meta: 'Instagram Feed • 14 Apr', label: 'Menunggu Approval', status: 'waiting' },
    { emoji: '🎬', bg: 'linear-gradient(135deg,#064e3b,#1e3a8a)', title: 'Reel Behind the Scene', meta: 'Instagram Reels • 15 Apr', label: 'Menunggu Approval', status: 'waiting' },
    { emoji: '📱', bg: 'linear-gradient(135deg,#78350f,#4c1d95)', title: 'Story Flash Sale', meta: 'Instagram Story • 19 Apr', label: 'Revisi Diminta', status: 'revision' },
    { emoji: '✨', bg: 'linear-gradient(135deg,#1e3a8a,#064e3b)', title: 'Carousel Tips Batik', meta: 'Instagram Feed • 20 Apr', label: 'Approved', status: 'approved' },
    { emoji: '🌟', bg: 'linear-gradient(135deg,#4c1d95,#7c2d12)', title: 'Feed Product Spotlight', meta: 'Instagram Feed • 24 Apr', label: 'Menunggu Approval', status: 'waiting' },
    { emoji: '📸', bg: 'linear-gradient(135deg,#065f46,#1e3a8a)', title: 'Story Testimoni', meta: 'Instagram Story • 26 Apr', label: 'Approved', status: 'approved' },
  ];

  const colMap = { waiting: ['#f59e0b', 'rgba(245,158,11,.2)'], revision: ['#f87171', 'rgba(248,113,113,.2)'], approved: ['#34d399', 'rgba(52,211,153,.2)'] };

  const grid = document.getElementById('preview-grid');
  if (!grid) return;

  grid.innerHTML = items.map(item => {
    const [col, bg] = colMap[item.status];
    return `
    <div class="preview-card">
      <div class="preview-thumb" style="background:${item.bg}">
        <span style="font-size:3rem">${item.emoji}</span>
        <div class="preview-overlay">${item.meta.split(' • ')[0]}</div>
      </div>
      <div class="preview-body">
        <div class="preview-title">${item.title}</div>
        <div class="preview-meta">${item.meta}</div>
        <div style="margin-bottom:12px">
          <span style="padding:3px 10px;border-radius:20px;font-size:.7rem;font-weight:600;background:${bg};color:${col};border:1px solid ${bg}">${item.label}</span>
        </div>
        <div class="preview-actions">
          <button class="btn-approve" onclick="showToast('Konten disetujui!','success')">✓ Approve</button>
          <button class="btn-revise" onclick="showToast('Revisi dikirim ke tim','info')">↩ Revisi</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ─── ADS ──────────────────────────────────────────────────
function renderAdsGrid() {
  const campaigns = [
    { name: 'Lebaran Collection 2025', platform: 'Meta Ads', status: 'active', budget: 15000000, spent: 9800000, roas: 4.2, cpr: 3200, conv: 42 },
    { name: 'Brand Awareness Batik', platform: 'Meta Ads', status: 'active', budget: 8000000, spent: 5600000, roas: 2.8, cpr: 4100, conv: 18 },
    { name: 'TikTok Spark Ads', platform: 'TikTok Ads', status: 'active', budget: 6000000, spent: 4200000, roas: 3.5, cpr: 2800, conv: 25 },
    { name: 'Retargeting Q2', platform: 'Meta Ads', status: 'pause', budget: 5000000, spent: 2100000, roas: 1.9, cpr: 5800, conv: 7 },
  ];

  const grid = document.getElementById('ads-grid');
  if (!grid) return;

  grid.innerHTML = campaigns.map(c => {
    const pct = Math.round((c.spent / c.budget) * 100);
    const roasColor = c.roas >= 3 ? '#34d399' : c.roas >= 2 ? '#f59e0b' : '#f87171';
    return `
    <div class="ad-card">
      <div class="ad-card-header">
        <div>
          <div class="ad-name">${c.name}</div>
          <div class="ad-platform">${c.platform}</div>
        </div>
        <span class="ad-status ${c.status === 'active' ? 'ad-active' : 'ad-pause'}">${c.status === 'active' ? '● Active' : '⏸ Pause'}</span>
      </div>
      <div class="ad-metrics">
        <div class="ad-metric">
          <span class="ad-metric-val" style="color:${roasColor}">${c.roas}x</span>
          <span class="ad-metric-label">ROAS</span>
        </div>
        <div class="ad-metric">
          <span class="ad-metric-val">Rp${(c.cpr/1000).toFixed(1)}K</span>
          <span class="ad-metric-label">Cost/Result</span>
        </div>
        <div class="ad-metric">
          <span class="ad-metric-val">${c.conv}</span>
          <span class="ad-metric-label">Konversi</span>
        </div>
        <div class="ad-metric">
          <span class="ad-metric-val">Rp${(c.spent/1000000).toFixed(1)}M</span>
          <span class="ad-metric-label">Spent</span>
        </div>
      </div>
      <div class="ad-budget-bar">
        <div class="ad-budget-label">
          <span>Budget Terpakai</span>
          <span>${pct}% dari Rp${(c.budget/1000000).toFixed(0)}M</span>
        </div>
        <div class="ad-budget-track">
          <div class="ad-budget-fill" style="width:${pct}%;background:${roasColor}"></div>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ─── STRATEGY ─────────────────────────────────────────────
const strategyItems = [
  'Tingkatkan frekuensi posting ke 5x/minggu di Instagram',
  'Fokus video reels untuk jangkauan organik TikTok',
  'Gunakan UGC (User Generated Content) 1x/minggu',
  'Kolaborasi dengan micro-influencer niche fashion batik',
  'Aktifkan Instagram Shopping untuk konversi langsung',
];

function renderStrategyItems() {
  const list = document.getElementById('strategy-list');
  if (!list) return;
  list.innerHTML = strategyItems.map((item, i) => `
    <div class="strategy-item">
      <div class="strategy-bullet" style="background:${i % 2 === 0 ? '#a78bfa' : '#60a5fa'}"></div>
      <span class="strategy-text">${item}</span>
    </div>
  `).join('');
}

function addStrategyItem() {
  const text = prompt('Masukkan poin strategi baru:');
  if (text && text.trim()) {
    strategyItems.push(text.trim());
    renderStrategyItems();
    showToast('Strategi ditambahkan!', 'success');
  }
}

// ─── CALENDAR ─────────────────────────────────────────────
const scheduledDays = {
  3: 'content', 7: 'reel', 10: 'content', 14: 'content',
  17: 'reel', 20: 'content', 21: 'story', 24: 'story',
  27: 'content', 28: 'reel'
};

function renderCalendar() {
  const d = state.calendarDate;
  const y = d.getFullYear();
  const m = d.getMonth();

  const months = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const titleEl = document.getElementById('cal-title');
  if (titleEl) titleEl.textContent = `${months[m]} ${y}`;

  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date();

  const grid = document.getElementById('calendar-grid');
  if (!grid) return;

  let html = '';
  for (let i = 0; i < firstDay; i++) {
    html += '<div class="cal-day empty"></div>';
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = today.getFullYear() === y && today.getMonth() === m && today.getDate() === day;
    const scheduled = scheduledDays[day];
    let cls = 'cal-day';
    if (isToday) cls += ' today';
    if (scheduled) cls += ` has-${scheduled === 'reel' ? 'reel' : scheduled === 'story' ? 'story' : 'content'}`;

    html += `<div class="${cls}" onclick="calDayClick(${day})"">
      <span class="cal-day-num">${day}</span>
    </div>`;
  }
  grid.innerHTML = html;
}

function changeMonth(dir) {
  const d = state.calendarDate;
  state.calendarDate = new Date(d.getFullYear(), d.getMonth() + dir, 1);
  renderCalendar();
}

function calDayClick(day) {
  const d = state.calendarDate;
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const scheduled = scheduledDays[day];
  if (scheduled) {
    showToast(`${day} ${months[d.getMonth()]}: Ada konten terjadwal`, 'info');
  }
}

// ─── REPORT GENERATE ──────────────────────────────────────
function generateReport() {
  const overlay = document.getElementById('loading-overlay');
  overlay.classList.add('active');
  setTimeout(() => {
    overlay.classList.remove('active');
    showToast('Laporan April 2025 berhasil digenerate!', 'success');
  }, 2200);
}

// ─── REFRESH ──────────────────────────────────────────────
function triggerRefresh() {
  const btn = document.getElementById('refresh-btn');
  btn.classList.add('spinning');
  showToast('Memperbarui data...', 'info');
  setTimeout(() => {
    btn.classList.remove('spinning');
    showToast('Data berhasil diperbarui', 'success');
    if (state.charts.insight) {
      const ds = state.charts.insight.data.datasets;
      ds[0].data = ds[0].data.map(v => Math.round(v * (0.95 + Math.random() * 0.1)));
      ds[1].data = ds[1].data.map(v => Math.round(v * (0.95 + Math.random() * 0.1)));
      state.charts.insight.update('active');
    }
  }, 1400);
}

function startAutoRefresh() {
  state.refreshInterval = setInterval(() => {
    if (state.charts.insight) {
      const ds = state.charts.insight.data.datasets;
      ds[0].data = ds[0].data.map(v => Math.round(v * (0.99 + Math.random() * 0.02)));
      state.charts.insight.update('none');
    }
  }, 30000);
}

// ─── TOAST ────────────────────────────────────────────────
const toastIcons = { success: '✅', error: '❌', info: 'ℹ️' };

function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${toastIcons[type]}</span><span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 200);
  }, 3500);
}

// ─── EXPOSE GLOBALS ───────────────────────────────────────
window.navigateTo = navigateTo;
window.toggleSidebar = toggleSidebar;
window.switchTab = switchTab;
window.filterTable = filterTable;
window.filterStatus = filterStatus;
window.changeMonth = changeMonth;
window.calDayClick = calDayClick;
window.generateReport = generateReport;
window.triggerRefresh = triggerRefresh;
window.showToast = showToast;
window.addStrategyItem = addStrategyItem;
