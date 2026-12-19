// ============================================================================
// Kết nối Supabase Cloud (Database + Storage + Realtime) cho vanphongdientu.fyuhcmc.vn
// ============================================================================

const SUPABASE_URL = 'https://jvnltkrdhoonlrmwehyn.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_IFXEAQrGb0CRAo2tXSS-6A_ciVJtsRc';

window.sbStatus = {
  connected: false,
  realtime: false,
  lastSync: null,
  lastError: '',
  mode: 'local'
};

window.sb = (function () {
  try {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    }
  } catch (e) {
    console.warn('Không khởi tạo được Supabase client:', e);
  }
  return null;
})();

function sbReady() {
  return !!(window.sb && typeof window.sb.from === 'function');
}

function sbSafeFileName(name) {
  const base = String(name || 'file').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_').slice(0, 80);
}

function sbReportWriteError(label, err) {
  const msg = (err && (err.message || err.details || err.hint)) || String(err);
  window.sbStatus.lastError = `${label}: ${msg}`;
  console.warn(`Supabase [${label}] error:`, err);
  if (typeof showToast === 'function') {
    showToast(`Chưa lưu được lên Cloud (${label}): ${msg}`, 'error');
  }
}

// Chuyển đổi Account object (JS <-> DB snake_case)
function sbAccToRow(a) {
  return {
    id: a.id,
    username: a.username,
    password: a.password,
    display_name: a.displayName || a.username,
    role: a.role || 'CHI_DOAN',
    group: a.group || a.role || 'CHI_DOAN',
    unit: a.unit || '',
    status: a.status || 'Hoạt động',
    dob: a.dob || '',
    phone: a.phone || '',
    email: a.email || '',
    mssv: a.mssv || '',
    bio: a.bio || '',
    avatar_url: a.avatar || '',
    updated_at: new Date().toISOString()
  };
}
function sbRowToAcc(r) {
  return {
    id: r.id,
    username: r.username,
    password: r.password,
    displayName: r.display_name || r.username,
    role: r.role || 'CHI_DOAN',
    group: r.group || r.role || 'CHI_DOAN',
    unit: r.unit || '',
    status: r.status || 'Hoạt động',
    dob: r.dob || '',
    phone: r.phone || '',
    email: r.email || '',
    mssv: r.mssv || '',
    bio: r.bio || '',
    avatar: r.avatar_url || ''
  };
}

// Chuyển đổi News object (JS <-> DB snake_case)
function sbNewsToRow(n) {
  return {
    id: n.id,
    title: n.title || '',
    category: n.category || 'Hoạt động',
    source: n.source || 'Đoàn Phân hiệu',
    date: n.date || '',
    time_label: n.time || 'Vừa xong',
    summary: n.summary || '',
    cover_image: n.coverImage || '',
    cover_caption: n.coverCaption || '',
    html_content: n.htmlContent || '',
    content: n.content || '',
    views: Number(n.views || 1),
    likes: Number(n.likes || 0),
    gradient: n.gradient || 'linear-gradient(155deg, #0b5ed7 0%, #003d82 60%, #0c4a6e 100%)'
  };
}
function sbRowToNews(r) {
  return {
    id: r.id,
    title: r.title || '',
    category: r.category || 'Hoạt động',
    source: r.source || 'Đoàn Phân hiệu',
    date: r.date || '',
    time: r.time_label || 'Vừa xong',
    summary: r.summary || '',
    coverImage: r.cover_image || '',
    coverCaption: r.cover_caption || '',
    htmlContent: r.html_content || '',
    content: r.content || '',
    views: Number(r.views || 1),
    likes: Number(r.likes || 0),
    gradient: r.gradient || 'linear-gradient(155deg, #0b5ed7 0%, #003d82 60%, #0c4a6e 100%)'
  };
}

// Upload file thật lên Supabase Storage bucket ('reports' hoặc 'media')
async function sbUploadFile(bucket, prefix, file) {
  if (!sbReady()) throw new Error('Chưa kết nối Supabase.');
  const extName = sbSafeFileName(file.name);
  const path = `${prefix}/${Date.now()}_${extName}`;
  const { error } = await window.sb.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false
  });
  if (error) throw error;
  const { data } = window.sb.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

// Các hàm ghi lên Supabase (hiện thông báo lỗi rõ ràng nếu ghi thất bại)
async function sbUpsertAccount(acc) {
  if (!sbReady() || !acc || !acc.id) return false;
  try {
    const { error } = await window.sb.from('accounts').upsert(sbAccToRow(acc), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Tài khoản', e); return false; }
}
async function sbUpsertNews(n) {
  if (!sbReady() || !n || !n.id) return false;
  try {
    const { error } = await window.sb.from('news_articles').upsert(sbNewsToRow(n), { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Tin tức', e); return false; }
}
async function sbDeleteNews(id) {
  if (!sbReady() || !id) return false;
  try {
    const { error } = await window.sb.from('news_articles').delete().eq('id', id);
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Xóa tin', e); return false; }
}
async function sbUpsertTask(t) {
  if (!sbReady() || !t || !t.id) return false;
  try {
    const { error } = await window.sb.from('tasks').upsert({ id: t.id, data: t, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    window.sbStatus.lastSync = new Date().toLocaleTimeString('vi-VN');
    return true;
  } catch (e) { sbReportWriteError('Công việc', e); return false; }
}
async function sbUpsertSchedule(s) {
  if (!sbReady() || !s || !s.id) return false;
  try {
    const { error } = await window.sb.from('weekly_schedules').upsert({ id: s.id, data: s, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Lịch tuần', e); return false; }
}
async function sbUpsertDirectory(m) {
  if (!sbReady() || !m || !m.id) return false;
  try {
    const { error } = await window.sb.from('directory_members').upsert({ id: m.id, data: m, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Danh bạ', e); return false; }
}
async function sbSaveSiteConfig(cfg) {
  if (!sbReady() || !cfg) return false;
  try {
    const { error } = await window.sb.from('site_config').upsert({ id: 'main', data: cfg, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (error) throw error;
    return true;
  } catch (e) { sbReportWriteError('Cấu hình', e); return false; }
}

// Làm mới giao diện an toàn khi có dữ liệu mới từ thiết bị khác (không phá form đang gõ)
function sbSafeRefreshUi() {
  if (!state.currentUser) return;
  if (state.tab === 'newsEditor' || state.tab === 'profile') return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;
  const modalOpen = !document.getElementById('modalBackdrop')?.classList.contains('hidden');
  if (modalOpen) return;
  if (typeof renderView === 'function') renderView();
  const taskModalOpen = !document.getElementById('taskModalBackdrop')?.classList.contains('hidden');
  if (taskModalOpen && typeof renderTaskModal === 'function') renderTaskModal();
}

// Đẩy toàn bộ dữ liệu hiện tại lên Supabase (dùng cho nút đồng bộ thủ công trong Backend)
async function sbPushAllLocalToCloud() {
  if (!sbReady()) {
    if (typeof showToast === 'function') showToast('Chưa nạp được thư viện Supabase.', 'error');
    return;
  }
  try {
    if (typeof showToast === 'function') showToast('Đang đồng bộ toàn bộ dữ liệu lên Supabase...', 'info');
    if (state.accounts?.length) {
      const { error } = await window.sb.from('accounts').upsert(state.accounts.map(sbAccToRow), { onConflict: 'id' });
      if (error) throw error;
    }
    if (state.newsArticles?.length) {
      const { error } = await window.sb.from('news_articles').upsert(state.newsArticles.map(sbNewsToRow), { onConflict: 'id' });
      if (error) throw error;
    }
    if (state.tasks?.length) {
      const { error } = await window.sb.from('tasks').upsert(state.tasks.map(t => ({ id: t.id, data: t, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      if (error) throw error;
    }
    if (state.schedules?.length) {
      const { error } = await window.sb.from('weekly_schedules').upsert(state.schedules.map(s => ({ id: s.id, data: s, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      if (error) throw error;
    }
    if (state.directory?.length) {
      const { error } = await window.sb.from('directory_members').upsert(state.directory.map(m => ({ id: m.id, data: m, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      if (error) throw error;
    }
    if (state.siteConfig) {
      await sbSaveSiteConfig(state.siteConfig);
    }
    window.sbStatus.connected = true;
    window.sbStatus.mode = 'cloud';
    window.sbStatus.lastSync = new Date().toLocaleTimeString('vi-VN');
    window.sbStatus.lastError = '';
    if (typeof showToast === 'function') showToast('Đã đồng bộ toàn bộ dữ liệu lên Supabase thành công!', 'success');
    if (typeof renderView === 'function' && state.currentUser && state.tab === 'backend') renderView();
  } catch (e) {
    sbReportWriteError('Đồng bộ tất cả', e);
  }
}

let _sbSyncBusy = false;
async function sbSyncAllFromCloud(silent = true) {
  if (!sbReady() || _sbSyncBusy) return false;
  _sbSyncBusy = true;
  let syncedAny = false;
  try {
    // 1. Accounts
    const { data: accRows, error: accErr } = await window.sb.from('accounts').select('*');
    if (accErr) {
      console.warn('accounts select error:', accErr);
    } else if (Array.isArray(accRows)) {
      if (accRows.length > 0) {
        state.accounts = accRows.map(sbRowToAcc);
        if (typeof saveAccounts === 'function') saveAccounts();
        if (state.currentUser) {
          const fresh = state.accounts.find(a => a.id === state.currentUser.id || a.username === state.currentUser.username);
          if (fresh) { state.currentUser = fresh; if (typeof updateHeaderProfileChip === 'function') updateHeaderProfileChip(); }
        }
      } else if (state.accounts?.length) {
        await window.sb.from('accounts').upsert(state.accounts.map(sbAccToRow), { onConflict: 'id' });
      }
      syncedAny = true;
    }

    // 2. News Articles
    const { data: newsRows, error: newsErr } = await window.sb.from('news_articles').select('*').order('created_at', { ascending: false });
    if (!newsErr && Array.isArray(newsRows)) {
      if (newsRows.length > 0) {
        state.newsArticles = newsRows.map(sbRowToNews);
        if (typeof saveNewsArticles === 'function') saveNewsArticles();
      } else if (state.newsArticles?.length) {
        await window.sb.from('news_articles').upsert(state.newsArticles.map(sbNewsToRow), { onConflict: 'id' });
      }
      syncedAny = true;
    }

    // 3. Tasks
    const { data: taskRows, error: taskErr } = await window.sb.from('tasks').select('*');
    if (taskErr) {
      console.warn('tasks select error:', taskErr);
      if (!silent && typeof showToast === 'function') showToast('Chưa đọc được bảng tasks trên Supabase: ' + taskErr.message, 'error');
    } else if (Array.isArray(taskRows)) {
      if (taskRows.length > 0) {
        state.tasks = taskRows.map(r => r.data).filter(Boolean);
      } else if (state.tasks?.length) {
        await window.sb.from('tasks').upsert(state.tasks.map(t => ({ id: t.id, data: t, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      }
      syncedAny = true;
    }

    // 4. Weekly Schedules
    const { data: schRows, error: schErr } = await window.sb.from('weekly_schedules').select('*');
    if (!schErr && Array.isArray(schRows)) {
      if (schRows.length > 0) {
        state.schedules = schRows.map(r => r.data).filter(Boolean);
      } else if (state.schedules?.length) {
        await window.sb.from('weekly_schedules').upsert(state.schedules.map(s => ({ id: s.id, data: s, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      }
      syncedAny = true;
    }

    // 5. Directory
    const { data: dirRows, error: dirErr } = await window.sb.from('directory_members').select('*');
    if (!dirErr && Array.isArray(dirRows)) {
      if (dirRows.length > 0) {
        state.directory = dirRows.map(r => r.data).filter(Boolean);
      } else if (state.directory?.length) {
        await window.sb.from('directory_members').upsert(state.directory.map(m => ({ id: m.id, data: m, updated_at: new Date().toISOString() })), { onConflict: 'id' });
      }
      syncedAny = true;
    }

    // 6. Site Config
    const { data: cfgRows, error: cfgErr } = await window.sb.from('site_config').select('*').eq('id', 'main').limit(1);
    if (!cfgErr && Array.isArray(cfgRows)) {
      if (cfgRows.length > 0 && cfgRows[0].data) {
        state.siteConfig = Object.assign({}, DEFAULT_SITE_CONFIG, cfgRows[0].data);
        try { localStorage.setItem('fyu_site_config_v1', JSON.stringify(state.siteConfig)); } catch (e) {}
        if (typeof applyThemeConfig === 'function') applyThemeConfig();
      } else if (state.siteConfig) {
        await sbSaveSiteConfig(state.siteConfig);
      }
      syncedAny = true;
    }

    if (syncedAny) {
      window.sbStatus.connected = true;
      window.sbStatus.mode = 'cloud';
      window.sbStatus.lastSync = new Date().toLocaleTimeString('vi-VN');
      sbSafeRefreshUi();
    }
    return syncedAny;
  } catch (e) {
    window.sbStatus.lastError = e.message || String(e);
    console.warn('sbSyncAllFromCloud:', e);
    return false;
  } finally {
    _sbSyncBusy = false;
  }
}

// Lắng nghe Realtime + tự động đồng bộ khi quay lại tab & mỗi 15 giây
let _sbRealtimeStarted = false;
function sbStartLiveSync() {
  if (!sbReady() || _sbRealtimeStarted) return;
  _sbRealtimeStarted = true;
  try {
    window.sb
      .channel('vpdt-live-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => sbSyncAllFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news_articles' }, () => sbSyncAllFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'weekly_schedules' }, () => sbSyncAllFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'directory_members' }, () => sbSyncAllFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accounts' }, () => sbSyncAllFromCloud(true))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_config' }, () => sbSyncAllFromCloud(true))
      .subscribe((status) => {
        window.sbStatus.realtime = status === 'SUBSCRIBED';
      });
  } catch (e) {
    console.warn('Realtime subscribe fallback to polling:', e);
  }
  window.addEventListener('focus', () => sbSyncAllFromCloud(true));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') sbSyncAllFromCloud(true);
  });
  setInterval(() => {
    if (document.visibilityState === 'visible') sbSyncAllFromCloud(true);
  }, 15000);
}
