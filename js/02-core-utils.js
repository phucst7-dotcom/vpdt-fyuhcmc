// ============================================================================
// Lưu trữ localStorage, phân quyền, thông báo toast, modal, GCal/ICS & Email Webhook
// ============================================================================

const NEWS_STORAGE_KEY = 'fyu_news_articles_v1';
function saveNewsArticles() {
  try { localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(state.newsArticles)); } catch (e) {
    showToast('Bộ nhớ trình duyệt gần đầy, hãy dùng ảnh nhẹ hơn.', 'error');
  }
}
try {
  const savedNews = localStorage.getItem(NEWS_STORAGE_KEY);
  if (savedNews) {
    const parsed = JSON.parse(savedNews);
    if (Array.isArray(parsed) && parsed.length) state.newsArticles = parsed;
  }
} catch (e) {}
state.editingNewsId = null;
state.draftCoverImage = '';

const ACCOUNTS_STORAGE_KEY = 'fyu_accounts_v2';
try { localStorage.removeItem('fyu_accounts_v1'); } catch (e) {}
function saveAccounts() {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(state.accounts));
  } catch (e) {
    showToast('Bộ nhớ trình duyệt gần đầy, hãy dùng ảnh avatar nhẹ hơn.', 'error');
  }
}
try {
  const savedAcc = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
  if (savedAcc) {
    const parsedAcc = JSON.parse(savedAcc);
    if (Array.isArray(parsedAcc) && parsedAcc.length) {
      state.accounts = parsedAcc;
    }
  }
} catch (e) {}

try {
  const cfg = localStorage.getItem('fyu_site_config_v1');
  if (cfg) state.siteConfig = Object.assign({}, DEFAULT_SITE_CONFIG, JSON.parse(cfg));
} catch (e) {}

let charts = [];
function destroyCharts() { charts.forEach(c => { try { c.destroy(); } catch (e) {} }); charts = []; }

// Permissions helpers
const isAdminOrBtv = () => state.role === 'SYS_ADMIN' || state.role === 'BTV';
const canAssignTask = () => state.role === 'SYS_ADMIN' || state.role === 'BTV' || state.role === 'BCH';
const canApproveSchedule = () => state.role === 'VAN_PHONG' || state.role === 'BTV' || state.role === 'SYS_ADMIN';
const canManageAccounts = () => state.role === 'SYS_ADMIN';
const canAccessBackend = () => state.role === 'SYS_ADMIN' || state.role === 'BTV';

function showToast(msg, type = 'info') {
  const bg = type === 'success' ? 'bg-emerald-800' : type === 'error' ? 'bg-red-700' : 'bg-slate-900';
  const el = document.createElement('div');
  el.className = `${bg} text-white px-4 py-2.5 rounded-full shadow-xl text-xs font-medium`;
  el.textContent = msg;
  document.getElementById('toastContainer').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}
function openModal(title, html) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = html;
  document.getElementById('modalBackdrop').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}
function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }
function toggleMobileMenu(force) {
  const m = document.getElementById('mobileMenu');
  if (force === false) m.classList.add('hidden'); else m.classList.toggle('hidden');
}
function toggleNotifDrawer(open) {
  const d = document.getElementById('notifDrawer');
  const b = document.getElementById('notifBackdrop');
  if (open) {
    document.getElementById('notifList').innerHTML = state.notifications.map(n => `
      <div class="p-3.5 bg-white border border-slate-200 rounded-2xl text-xs">
        <div class="font-bold text-slate-900">${n.title}</div>
        <p class="text-slate-600 mt-1">${n.body}</p>
        <div class="text-[10.5px] text-slate-400 mt-1.5">${n.time}</div>
      </div>
    `).join('');
    d.classList.remove('translate-x-full'); b.classList.remove('hidden');
  } else { d.classList.add('translate-x-full'); b.classList.add('hidden'); }
}

// Google Calendar 1-click reminder link generator (Zero-cost automatic reminder!)
function buildGCalLink(task) {
  const title = encodeURIComponent(`[FTU ĐTN] ${task.id}: ${task.title}`);
  const details = encodeURIComponent(`Người giao: ${task.assigner}\nNgười thực hiện: ${task.assignee}\nMô tả: ${task.desc}\nNhắc tự động: 1 ngày & 1 giờ trước hạn trên vanphongdientu.fyuhcmc.vn`);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}`;
}


function buildIcsFileContent(task) {
  const uid = `${task.id}@vanphongdientu.fyuhcmc.vn`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Doan FTU HCMC//VPDT//VI',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `SUMMARY:[VPĐT FTU] ${task.id} - ${task.title}`,
    `DESCRIPTION:Người giao: ${task.assigner}\\nHạn hoàn thành: ${task.end}\\n${(task.desc || '').replace(/\n/g, ' ')}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:Nhắc việc T-24h',
    'END:VALARM',
    'BEGIN:VALARM',
    'TRIGGER:-PT1H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Nhắc việc T-1h',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

async function sendTaskEmailWebhook(payload) {
  const cfg = state.siteConfig || {};
  const url = (cfg.emailWebhookUrl || '').trim();
  if (!url || cfg.autoSendEmailOnTask === false) return { skipped: true };
  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

async function testEmailWebhook() {
  const url = (state.siteConfig.emailWebhookUrl || '').trim();
  if (!url) { showToast('Vui lòng dán đường dẫn Webhook Google Apps Script trước.', 'error'); return; }
  const inp = document.getElementById('testEmailTarget');
  const to = inp ? inp.value.trim() : '';
  if (!to) { showToast('Vui lòng nhập email nhận thử.', 'error'); return; }
  const res = await sendTaskEmailWebhook({
    type: 'NEW_TASK',
    taskId: 'TEST-01',
    title: 'Email kiểm tra kết nối VPĐT Đoàn FTU HCMC',
    assignerName: state.currentUser ? state.currentUser.displayName : 'Admin Hệ thống',
    assignerEmail: 'dtn.hcmc@ftu.edu.vn',
    assigneeName: 'Người nhận thử',
    assigneeEmail: to,
    end: '20/12/2026 17:00',
    priority: 'Bình thường',
    desc: 'Nếu bạn nhận được email này, hệ thống tự động gửi email giao việc đã hoạt động!'
  });
  if (res.ok) showToast(`Đã gửi yêu cầu email thử đến ${to}.`, 'success');
  else showToast('Chưa gửi được email. Hãy kiểm tra lại link Webhook.', 'error');
}

// AUTH
