// ============================================================================
// Đăng nhập/đăng xuất, đổi quyền, điều hướng, pill active & hiệu ứng cuộn header
// ============================================================================

function toggleLoginPw() {
  const inp = document.getElementById('loginPassword');
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  document.getElementById('loginEye').setAttribute('data-lucide', show ? 'eye-off' : 'eye');
  if (window.lucide) lucide.createIcons();
}
function handleLoginSubmit(e) {
  e.preventDefault();
  const u = document.getElementById('loginUsername').value.trim().toLowerCase();
  const p = document.getElementById('loginPassword').value;
  const err = document.getElementById('loginError');
  const acc = state.accounts.find(a => a.username.toLowerCase() === u && a.password === p);
  if (!acc) { err.textContent = 'Tên tài khoản hoặc mật khẩu không đúng.'; err.classList.remove('hidden'); return; }
  if (acc.status === 'Tạm khóa') { err.textContent = 'Tài khoản này đang bị tạm khóa.'; err.classList.remove('hidden'); return; }
  err.classList.add('hidden');
  state.currentUser = acc;
  state.role = acc.role;
  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  document.getElementById('roleSwitcher').value = acc.role;
  updateHeaderProfileChip();
  updateNavVisibility();
  navigate('dashboard');
  setTimeout(() => { positionNavPill(true); if (state.tab === 'dashboard') { updateNewsTrack(true); startNewsAuto(); } }, 60);
  if (typeof sbSyncAllFromCloud === 'function') sbSyncAllFromCloud(false);
  if (typeof sbStartLiveSync === 'function') sbStartLiveSync();
  showToast(`Chào ${acc.displayName} (${ROLE_META[acc.role].label})`, 'success');
}
function handleLogout() {
  state.currentUser = null;
  document.getElementById('appShell').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('loginPassword').value = '';
}
function switchRole(r) {
  state.role = r;
  showToast(`Đang xem theo quyền: ${ROLE_META[r].label}`, 'info');
  renderView();
}
function navigate(tab, resetArticle = false) {
  if (resetArticle) state.activeArticleId = null;
  state.tab = tab;
  updateNavVisibility();
  const _navKey = state.tab === 'newsEditor' ? 'news' : state.tab;
  document.querySelectorAll('#topNavLinks .top-nav-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-nav') === _navKey));
  renderView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function positionNavPill(instant = false) {
  const nav = document.getElementById('topNavLinks');
  const pill = document.getElementById('navActivePill');
  if (!nav || !pill) return;
  const activeBtn = nav.querySelector('.top-nav-btn.active:not(.hidden)');
  if (!activeBtn) { pill.style.opacity = '0'; return; }
  pill.style.opacity = '1';
  if (instant) pill.style.transition = 'none';
  pill.style.width = activeBtn.offsetWidth + 'px';
  pill.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
  if (instant) {
    void pill.offsetWidth;
    pill.style.transition = '';
  }
}

let _hdrRaf = false;
function lerp(a, b, t) { return a + (b - a) * t; }
function applyHeaderScrollMix() {
  _hdrRaf = false;
  const hdr = document.getElementById('appHeader');
  const main = document.getElementById('mainContent');
  if (!hdr || !main) return;
  main.style.paddingTop = state.tab === 'dashboard' ? '0px' : '68px';

  let raw = 1;
  if (state.tab === 'dashboard') {
    raw = Math.min(1, Math.max(0, window.scrollY / 220));
  }
  // Smoothstep curve for ultra-fluid Apple-style easing
  const t = raw * raw * (3 - 2 * raw);

  // Header surface: translucent dark-blue glass (t=0) -> frosted white glass (t=1)
  const bgR = Math.round(lerp(0, 255, t));
  const bgG = Math.round(lerp(42, 255, t));
  const bgB = Math.round(lerp(92, 255, t));
  const bgA = lerp(0.20, 0.80, t).toFixed(3);
  const blur = lerp(14, 24, t).toFixed(1) + 'px';

  // Ink color: white (t=0) -> deep Youth Union blue (t=1)
  const inkR = Math.round(lerp(255, 0, t));
  const inkG = Math.round(lerp(255, 61, t));
  const inkB = Math.round(lerp(255, 130, t));

  // Subtitle color: pale blue (t=0) -> slate (t=1)
  const subR = Math.round(lerp(219, 100, t));
  const subG = Math.round(lerp(234, 116, t));
  const subB = Math.round(lerp(254, 139, t));

  // Pill tint: translucent white glass (t=0) -> soft blue glass (t=1)
  const pR = Math.round(lerp(255, 11, t));
  const pG = Math.round(lerp(255, 94, t));
  const pB = Math.round(lerp(255, 215, t));
  const pA = lerp(0.15, 0.06, t).toFixed(3);
  const pbA = lerp(0.32, 0.22, t).toFixed(3);
  const phA = lerp(0.25, 0.13, t).toFixed(3);

  // Active sliding pill: bright frosted glass (t=0) -> vibrant Youth Union blue (t=1)
  const aR = Math.round(lerp(255, 11, t));
  const aG = Math.round(lerp(255, 94, t));
  const aB = Math.round(lerp(255, 215, t));
  const aA = lerp(0.28, 0.94, t).toFixed(3);

  const s = hdr.style;
  s.setProperty('--hdr-bg', `rgba(${bgR}, ${bgG}, ${bgB}, ${bgA})`);
  s.setProperty('--hdr-blur', blur);
  s.setProperty('--hdr-border', `rgba(${pR}, ${pG}, ${pB}, ${lerp(0.16, 0.12, t).toFixed(3)})`);
  s.setProperty('--hdr-shadow', `rgba(0, 61, 130, ${lerp(0, 0.08, t).toFixed(3)})`);
  s.setProperty('--hdr-ink', `rgb(${inkR}, ${inkG}, ${inkB})`);
  s.setProperty('--hdr-sub', `rgb(${subR}, ${subG}, ${subB})`);
  s.setProperty('--hdr-pill-bg', `rgba(${pR}, ${pG}, ${pB}, ${pA})`);
  s.setProperty('--hdr-pill-border', `rgba(${pR}, ${pG}, ${pB}, ${pbA})`);
  s.setProperty('--hdr-pill-hover-bg', `rgba(${pR}, ${pG}, ${pB}, ${phA})`);
  s.setProperty('--hdr-active-bg', `rgba(${aR}, ${aG}, ${aB}, ${aA})`);
  s.setProperty('--hdr-active-border', `rgba(255, 255, 255, ${lerp(0.55, 0.35, t).toFixed(3)})`);
}
function syncHeaderGlassMode() {
  if (!_hdrRaf) {
    _hdrRaf = true;
    requestAnimationFrame(applyHeaderScrollMix);
  }
}

function updateNavVisibility() {
  const showBackend = state.role === 'SYS_ADMIN' || state.role === 'BTV';
  const showAccounts = state.role === 'SYS_ADMIN';
  document.querySelectorAll('[data-nav="backend"], [data-mnav="backend"]').forEach(el => {
    el.classList.toggle('hidden', !showBackend);
  });
  document.querySelectorAll('[data-nav="accounts"], [data-mnav="accounts"]').forEach(el => {
    el.classList.toggle('hidden', !showAccounts);
  });
  if (state.tab === 'backend' && !showBackend) state.tab = 'dashboard';
  if (state.tab === 'accounts' && !showAccounts) state.tab = 'dashboard';
}

function renderView() {
  updateNavVisibility();
  destroyCharts();
  const _navKey = state.tab === 'newsEditor' ? 'news' : state.tab;
  document.querySelectorAll('#topNavLinks .top-nav-btn').forEach(b => b.classList.toggle('active', b.getAttribute('data-nav') === _navKey));
  syncHeaderGlassMode();
  requestAnimationFrame(() => positionNavPill(false));
  document.getElementById('notifBadge').textContent = String(state.notifications.length);
  const el = document.getElementById('mainContent');
  const map = { dashboard: renderDashboard, news: renderNewsPage, newsEditor: renderNewsEditor, tasks: renderTasks, schedule: renderSchedule, cttn: renderCttn, org: renderOrg, accounts: renderAccounts, backend: renderBackend, profile: renderProfilePage };
  (map[state.tab] || renderDashboard)(el);
  el.classList.remove('page-enter'); void el.offsetWidth; el.classList.add('page-enter');
  if (window.lucide) lucide.createIcons();
}

// -------------------------------------------------------------------------
// TRANG CHỦ (Scrollable + Seamless Infinite Loop News Carousel 4s)
// + TRANG TIN TỨC & BÀI BÁO CHI TIẾT
// -------------------------------------------------------------------------
let newsAutoTimer = null;
