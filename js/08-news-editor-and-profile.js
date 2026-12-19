// ============================================================================
// Trình soạn thảo bài báo dạng Word, ảnh bìa/nội dung, Hồ sơ cá nhân & Avatar
// ============================================================================

function compressImageToDataUrl(file, maxW = 1200, quality = 0.80) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxW ? (maxW / img.width) : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(cv.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function openNewNewsModal() {
  state.editingNewsId = null;
  state.draftCoverImage = '';
  stopNewsAuto();
  navigate('newsEditor', false);
}
function openEditNewsEditor(id) {
  const n = state.newsArticles.find(x => x.id === id);
  if (!n) return;
  state.editingNewsId = id;
  state.draftCoverImage = n.coverImage || '';
  stopNewsAuto();
  navigate('newsEditor', false);
}

function execWordCmd(cmd, value = null) {
  if (value !== null && window._savedWordRange) {
    restoreWordRange();
  } else {
    const ed = document.getElementById('wordEditorCanvas');
    if (ed) ed.focus();
  }
  try { document.execCommand(cmd, false, value); } catch (e) {}
}
window._savedWordRange = null;
window._pendingInlineImgUrl = '';
function saveWordRange() {
  const sel = window.getSelection();
  const ed = document.getElementById('wordEditorCanvas');
  if (sel && sel.rangeCount > 0 && ed && ed.contains(sel.getRangeAt(0).commonAncestorContainer)) {
    window._savedWordRange = sel.getRangeAt(0).cloneRange();
  } else {
    window._savedWordRange = null;
  }
}
function restoreWordRange() {
  const ed = document.getElementById('wordEditorCanvas');
  if (ed) ed.focus();
  if (window._savedWordRange) {
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(window._savedWordRange);
    }
  }
}
function escapeHtmlSafe(str) {
  return String(str || '').replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
function insertWordLink() {
  saveWordRange();
  openModal('Chèn liên kết vào bài viết', `
    <div class="space-y-4">
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Đường dẫn (URL)</label>
        <input id="wordLinkUrlInput" type="url" value="https://" placeholder="https://doantn.hcmc.ftu.edu.vn" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label class="block text-xs font-semibold text-slate-600 mb-1">Văn bản hiển thị (tuỳ chọn nếu đã bôi đen chữ)</label>
        <input id="wordLinkTextInput" type="text" placeholder="Ví dụ: Xem thêm tại cổng Đoàn Phân hiệu" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div class="flex justify-end gap-2 pt-2">
        <button type="button" onclick="closeModal()" class="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
        <button type="button" onclick="confirmInsertWordLink()" class="px-5 py-2 rounded-full bg-[#0b5ed7] text-white text-xs font-bold hover:bg-[#003d82]">Chèn liên kết</button>
      </div>
    </div>
  `);
  setTimeout(() => { const inp = document.getElementById('wordLinkUrlInput'); if (inp) { inp.focus(); inp.select(); } }, 60);
}
function confirmInsertWordLink() {
  const url = (document.getElementById('wordLinkUrlInput')?.value || '').trim();
  const text = (document.getElementById('wordLinkTextInput')?.value || '').trim();
  if (!url || url === 'https://' || url === 'http://') {
    showToast('Vui lòng nhập đường dẫn hợp lệ.', 'error');
    return;
  }
  closeModal();
  restoreWordRange();
  const safeUrl = escapeHtmlSafe(url);
  if (text) {
    const safeText = escapeHtmlSafe(text);
    try {
      document.execCommand('insertHTML', false, `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color:#0b5ed7;text-decoration:underline;">${safeText}</a>`);
    } catch (e) {}
  } else {
    try { document.execCommand('createLink', false, url); } catch (e) {}
  }
  showToast('Đã chèn liên kết vào bài viết.', 'success');
}
async function handleCoverUpload(e) {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  try {
    const dataUrl = await compressImageToDataUrl(file, 1280, 0.82);
    state.draftCoverImage = dataUrl;
    const preview = document.getElementById('coverPreviewBox');
    if (preview) {
      preview.innerHTML = `<img src="${dataUrl}" alt="Ảnh bìa" class="w-full h-full object-cover" />`;
    }
    const rmBtn = document.getElementById('removeCoverBtn');
    if (rmBtn) rmBtn.classList.remove('hidden');
    showToast('Đã tải ảnh bìa bài viết.', 'success');
  } catch (err) {
    showToast('Không đọc được file ảnh.', 'error');
  }
}
function removeDraftCover() {
  state.draftCoverImage = '';
  const preview = document.getElementById('coverPreviewBox');
  if (preview) {
    preview.innerHTML = `<div class="text-center text-slate-500 text-xs p-6"><div class="text-2xl mb-1">🖼️</div><div class="font-semibold">Chưa có ảnh bìa</div><div class="text-[11px] mt-0.5">Bấm "Chọn ảnh bìa" để tải ảnh đại diện đẹp cho bài viết</div></div>`;
  }
  const rmBtn = document.getElementById('removeCoverBtn');
  if (rmBtn) rmBtn.classList.add('hidden');
}
async function handleInlineImgUpload(e) {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  if (!window._savedWordRange) saveWordRange();
  try {
    const dataUrl = await compressImageToDataUrl(file, 1000, 0.80);
    window._pendingInlineImgUrl = dataUrl;
    openModal('Chèn ảnh minh họa vào bài viết', `
      <div class="space-y-4">
        <div class="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-h-56 flex items-center justify-center">
          <img src="${dataUrl}" alt="Xem trước ảnh" class="max-h-56 object-contain" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-600 mb-1">Chú thích dưới ảnh (có thể bỏ trống)</label>
          <input id="inlineImgCaptionInput" type="text" placeholder="Ví dụ: Quang cảnh buổi lễ phát động tại hội trường V001" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="window._pendingInlineImgUrl='';closeModal()" class="px-4 py-2 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">Hủy</button>
          <button type="button" onclick="confirmInsertInlineImg()" class="px-5 py-2 rounded-full bg-[#0b5ed7] text-white text-xs font-bold hover:bg-[#003d82]">Chèn ảnh vào bài</button>
        </div>
      </div>
    `);
    setTimeout(() => { const inp = document.getElementById('inlineImgCaptionInput'); if (inp) inp.focus(); }, 60);
  } catch (err) {
    showToast('Không chèn được ảnh.', 'error');
  }
  e.target.value = '';
}
function confirmInsertInlineImg() {
  const dataUrl = window._pendingInlineImgUrl;
  if (!dataUrl) { closeModal(); return; }
  const rawCap = (document.getElementById('inlineImgCaptionInput')?.value || '').trim();
  const cap = escapeHtmlSafe(rawCap);
  window._pendingInlineImgUrl = '';
  closeModal();
  restoreWordRange();
  const htmlFrag = `<figure style="margin:14px 0;text-align:center;"><img src="${dataUrl}" alt="${cap || 'Ảnh minh họa'}" style="max-width:100%;border-radius:12px;margin:0 auto;display:block;" />${cap ? `<figcaption style="font-size:12px;font-style:italic;color:#64748b;margin-top:6px;">${cap}</figcaption>` : ''}</figure><p><br/></p>`;
  try {
    document.execCommand('insertHTML', false, htmlFrag);
  } catch (e) {
    const ed = document.getElementById('wordEditorCanvas');
    if (ed) ed.insertAdjacentHTML('beforeend', htmlFrag);
  }
  showToast('Đã chèn ảnh vào bài viết.', 'success');
}

function renderNewsEditor(el) {
  stopNewsAuto();
  const existing = state.editingNewsId ? state.newsArticles.find(x => x.id === state.editingNewsId) : null;
  const titleVal = existing ? existing.title : '';
  const catVal = existing ? existing.category : 'Hoạt động';
  const sourceVal = existing ? existing.source : (state.currentUser ? state.currentUser.displayName : 'Đoàn Phân hiệu');
  const summaryVal = existing ? existing.summary : '';
  const coverCapVal = existing ? (existing.coverCaption || '') : '';
  const todayStr = new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const dateVal = existing ? (existing.date || todayStr) : todayStr;
  const initialBody = existing ? (existing.htmlContent || (existing.content ? `<p>${escapeHtmlSafe(existing.content)}</p>` : '')) : '';
  const coverImg = state.draftCoverImage;

  el.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-5">
      <!-- Top Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button onclick="state.activeArticleId=null; navigate('news', true);" class="text-xs font-semibold text-accent hover:underline">← Quay lại Tin tức</button>
          <h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep mt-1">${existing ? 'Chỉnh sửa bài viết' : 'Soạn bài viết mới'}</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" onclick="state.activeArticleId=null; navigate('news', true);" class="d-btn-ghost text-xs">Hủy</button>
          <button type="button" onclick="publishWordArticle()" class="d-btn-primary text-xs">${existing ? 'Cập nhật bài viết' : 'Đăng bài ngay'}</button>
        </div>
      </div>

      <!-- Word Document Paper Sheet -->
      <div class="bg-white border border-slate-200 rounded-2xl shadow-lg">
        <!-- Cover Image Section -->
        <div class="p-5 sm:p-6 bg-slate-50 border-b border-slate-200 space-y-3 rounded-t-2xl">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="text-xs font-bold uppercase tracking-wider text-accent-deep">1. Ảnh bìa bài viết</div>
            <div class="flex items-center gap-2">
              <input id="coverFileInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="handleCoverUpload(event)" />
              <button type="button" onclick="document.getElementById('coverFileInput').click()" class="d-btn-ghost py-1.5 text-xs">📷 Chọn ảnh bìa</button>
              <button id="removeCoverBtn" type="button" onclick="removeDraftCover()" class="d-btn-ghost py-1.5 text-xs text-red-600 ${coverImg ? '' : 'hidden'}">Xóa ảnh</button>
            </div>
          </div>
          <div id="coverPreviewBox" onclick="document.getElementById('coverFileInput').click()" class="w-full h-56 sm:h-72 rounded-xl border-2 border-dashed border-blue-200 bg-white overflow-hidden flex items-center justify-center cursor-pointer hover:border-accent transition-colors">
            ${coverImg
              ? `<img src="${coverImg}" alt="Ảnh bìa" class="w-full h-full object-cover" />`
              : `<div class="text-center text-slate-500 text-xs p-6"><div class="text-2xl mb-1">🖼️</div><div class="font-semibold">Chưa có ảnh bìa</div><div class="text-[11px] mt-0.5">Bấm vào đây để chọn ảnh bìa từ máy tính (PNG / JPG / WEBP)</div></div>`}
          </div>
          <input id="edCoverCaption" value="${escapeHtmlSafe(coverCapVal)}" placeholder="Chú thích ảnh bìa (tùy chọn)..." class="d-input w-full text-xs" />
        </div>

        <!-- Article Metadata -->
        <div class="p-5 sm:p-6 border-b border-slate-200 space-y-3">
          <div class="text-xs font-bold uppercase tracking-wider text-accent-deep">2. Thông tin &amp; Tiêu đề bài báo</div>
          <input id="edTitle" value="${escapeHtmlSafe(titleVal)}" placeholder="Nhập tiêu đề bài viết lớn..." class="w-full font-institutional text-2xl sm:text-3xl font-bold text-slate-900 placeholder:text-slate-300 border-b border-slate-200 pb-2 focus:outline-none focus:border-accent" />
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Chuyên mục</label>
              <select id="edCategory" class="d-input w-full text-xs">
                ${['Hoạt động','Thông báo','Lịch tuần','Sự kiện','Phong trào','Tập huấn','Gương điển hình'].map(c => `<option ${catVal===c?'selected':''}>${c}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Nguồn đăng / Tác giả</label>
              <input id="edSource" value="${escapeHtmlSafe(sourceVal)}" class="d-input w-full text-xs" />
            </div>
            <div>
              <label class="block font-semibold text-slate-600 mb-1">Ngày đăng</label>
              <input id="edDate" value="${escapeHtmlSafe(dateVal)}" class="d-input w-full text-xs" />
            </div>
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1 text-xs">Đoạn mở đầu / Sapo (hiển thị đậm đầu bài &amp; ở danh sách)</label>
            <textarea id="edSummary" rows="2" placeholder="Tóm tắt 1–2 câu nổi bật nhất của bài viết..." class="d-input w-full text-sm">${escapeHtmlSafe(summaryVal)}</textarea>
          </div>
        </div>

        <!-- Sticky Word-Style Formatting Toolbar -->
        <div class="px-4 py-2 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center gap-1 sticky top-[68px] z-20">
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('undo')" title="Hoàn tác" class="word-toolbar-btn">↩</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('redo')" title="Làm lại" class="word-toolbar-btn">↪</button>
          <span class="w-px h-5 bg-slate-300 mx-1"></span>
          <select onmousedown="saveWordRange()" onchange="execWordCmd('formatBlock', this.value); this.value='P';" class="h-8 px-2 rounded border border-slate-300 bg-white text-xs font-medium text-slate-700">
            <option value="P">Văn bản thường</option>
            <option value="H2">Tiêu đề lớn (H2)</option>
            <option value="H3">Tiêu đề phụ (H3)</option>
            <option value="BLOCKQUOTE">Trích dẫn</option>
          </select>
          <span class="w-px h-5 bg-slate-300 mx-1"></span>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('bold')" title="In đậm" class="word-toolbar-btn font-bold">B</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('italic')" title="In nghiêng" class="word-toolbar-btn italic">I</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('underline')" title="Gạch chân" class="word-toolbar-btn underline">U</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('strikeThrough')" title="Gạch ngang" class="word-toolbar-btn line-through">S</button>
          <input type="color" title="Màu chữ" value="#0f172a" onmousedown="saveWordRange()" onchange="execWordCmd('foreColor', this.value)" class="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0.5 bg-white" />
          <span class="w-px h-5 bg-slate-300 mx-1"></span>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('justifyLeft')" title="Căn trái" class="word-toolbar-btn">≡</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('justifyCenter')" title="Căn giữa" class="word-toolbar-btn">≣</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('justifyFull')" title="Căn đều 2 bên" class="word-toolbar-btn">▤</button>
          <span class="w-px h-5 bg-slate-300 mx-1"></span>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('insertUnorderedList')" title="Danh sách chấm" class="word-toolbar-btn">•≡</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('insertOrderedList')" title="Danh sách số" class="word-toolbar-btn">1≡</button>
          <button type="button" onmousedown="event.preventDefault(); execWordCmd('formatBlock', 'BLOCKQUOTE')" title="Trích dẫn" class="word-toolbar-btn">“”</button>
          <button type="button" onmousedown="event.preventDefault(); insertWordLink()" title="Chèn liên kết" class="word-toolbar-btn">🔗</button>
          <span class="w-px h-5 bg-slate-300 mx-1"></span>
          <input id="inlineImgFileInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="handleInlineImgUpload(event)" />
          <button type="button" onmousedown="saveWordRange()" onclick="document.getElementById('inlineImgFileInput').click()" class="px-2.5 h-8 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 inline-flex items-center gap-1">🖼️ Chèn ảnh vào bài</button>
        </div>

        <!-- Editable Word Canvas -->
        <div class="p-6 sm:p-10 bg-white rounded-b-2xl">
          <div id="wordEditorCanvas" contenteditable="true" class="word-canvas" data-placeholder="Bắt đầu soạn thảo nội dung bài viết tại đây... Bạn có thể bôi đậm, tạo tiêu đề phụ, căn đều hai bên và bấm 'Chèn ảnh vào bài' bất cứ lúc nào.">${initialBody}</div>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 text-xs">
        <span class="text-slate-500">Bài viết được lưu tự động trên trình duyệt (F5 không mất). Để mọi máy khác cùng thấy chung, kết nối Supabase ở bước sau.</span>
        <button type="button" onclick="publishWordArticle()" class="d-btn-primary">${existing ? 'Lưu & Xem bài viết' : 'Đăng bài & Xem ngay'}</button>
      </div>
    </div>
  `;
}

function publishWordArticle() {
  const title = (document.getElementById('edTitle')?.value || '').trim();
  const category = document.getElementById('edCategory')?.value || 'Hoạt động';
  const source = (document.getElementById('edSource')?.value || '').trim() || 'Đoàn Phân hiệu';
  const date = (document.getElementById('edDate')?.value || '').trim() || new Date().toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const summary = (document.getElementById('edSummary')?.value || '').trim();
  const coverCaption = (document.getElementById('edCoverCaption')?.value || '').trim();
  const ed = document.getElementById('wordEditorCanvas');
  const htmlContent = ed ? ed.innerHTML.trim() : '';
  const plainText = ed ? ed.innerText.trim() : '';

  if (!title) { showToast('Vui lòng nhập tiêu đề bài viết.', 'error'); return; }
  if (!plainText && !htmlContent.includes('<img')) { showToast('Vui lòng nhập nội dung bài viết.', 'error'); return; }

  const finalSummary = summary || plainText.slice(0, 160) + (plainText.length > 160 ? '...' : '');
  if (state.editingNewsId) {
    const idx = state.newsArticles.findIndex(x => x.id === state.editingNewsId);
    if (idx >= 0) {
      state.newsArticles[idx] = Object.assign({}, state.newsArticles[idx], {
        title, category, source, date, summary: finalSummary, coverCaption,
        coverImage: state.draftCoverImage || '',
        htmlContent,
        content: plainText
      });
      saveNewsArticles();
      const savedId = state.editingNewsId;
      if (typeof sbUpsertNews === 'function') sbUpsertNews(state.newsArticles[idx]);
      state.editingNewsId = null;
      state.draftCoverImage = '';
      showToast('Đã cập nhật bài viết thành công!', 'success');
      openNewsArticle(savedId);
      return;
    }
  }

  const newId = 'NW' + Date.now();
  state.newsArticles.unshift({
    id: newId,
    source,
    time: 'Vừa xong',
    date,
    views: 1,
    category,
    title,
    summary: finalSummary,
    coverCaption,
    coverImage: state.draftCoverImage || '',
    htmlContent,
    content: plainText,
    likes: 0,
    gradient: 'linear-gradient(155deg, #0b5ed7 0%, #003d82 60%, #0c4a6e 100%)'
  });
  state.draftCoverImage = '';
  saveNewsArticles();
  if (typeof sbUpsertNews === 'function') sbUpsertNews(state.newsArticles[0]);
  showToast('Đã đăng bài viết mới lên Tin tức & Trang chủ!', 'success');
  openNewsArticle(newId);
}
function deleteNews(id) {
  state.newsArticles = state.newsArticles.filter(n => n.id !== id);
  saveNewsArticles();
  if (typeof sbDeleteNews === 'function') sbDeleteNews(id);
  showToast('Đã xóa bài tin.', 'info'); renderView();
}


function getUserInitials(name) {
  const parts = String(name || 'ND').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
function updateHeaderProfileChip() {
  const wrap = document.getElementById('headerAvatarWrap');
  const nameEl = document.getElementById('headerProfileName');
  const u = state.currentUser;
  if (!wrap || !u) return;
  if (u.avatar) {
    wrap.innerHTML = `<img src="${u.avatar}" alt="${escapeHtmlSafe(u.displayName)}" class="w-full h-full object-cover" />`;
  } else {
    wrap.textContent = getUserInitials(u.displayName);
  }
  if (nameEl) {
    const shortName = String(u.displayName || u.username).trim();
    nameEl.textContent = shortName.length > 20 ? shortName.slice(0, 19).trim() + '…' : shortName;
  }
}
async function handleAvatarUpload(e) {
  const file = e.target.files && e.target.files[0];
  if (!file || !state.currentUser) return;
  try {
    const dataUrl = await compressImageToDataUrl(file, 400, 0.85);
    state.currentUser.avatar = dataUrl;
    const idx = state.accounts.findIndex(a => a.id === state.currentUser.id);
    if (idx >= 0) state.accounts[idx].avatar = dataUrl;
    saveAccounts();
    if (typeof sbUpsertAccount === 'function') sbUpsertAccount(state.currentUser);
    updateHeaderProfileChip();
    renderView();
    showToast('Đã cập nhật ảnh đại diện!', 'success');
  } catch (err) {
    showToast('Không thể đọc file ảnh đại diện.', 'error');
  }
  e.target.value = '';
}
function removeUserAvatar() {
  if (!state.currentUser) return;
  state.currentUser.avatar = '';
  const idx = state.accounts.findIndex(a => a.id === state.currentUser.id);
  if (idx >= 0) state.accounts[idx].avatar = '';
  saveAccounts();
  if (typeof sbUpsertAccount === 'function') sbUpsertAccount(state.currentUser);
  updateHeaderProfileChip();
  renderView();
  showToast('Đã xóa ảnh đại diện.', 'info');
}
function savePersonalProfile(e) {
  e.preventDefault();
  if (!state.currentUser) return;
  const displayName = (document.getElementById('pfName')?.value || '').trim();
  if (!displayName) { showToast('Họ và tên không được để trống.', 'error'); return; }
  const updates = {
    displayName,
    unit: (document.getElementById('pfUnit')?.value || '').trim(),
    dob: (document.getElementById('pfDob')?.value || '').trim(),
    phone: (document.getElementById('pfPhone')?.value || '').trim(),
    email: (document.getElementById('pfEmail')?.value || '').trim(),
    mssv: (document.getElementById('pfMssv')?.value || '').trim(),
    bio: (document.getElementById('pfBio')?.value || '').trim(),
  };
  Object.assign(state.currentUser, updates);
  const idx = state.accounts.findIndex(a => a.id === state.currentUser.id);
  if (idx >= 0) Object.assign(state.accounts[idx], updates);
  saveAccounts();
  if (typeof sbUpsertAccount === 'function') sbUpsertAccount(state.currentUser);
  updateHeaderProfileChip();
  renderView();
  showToast('Đã lưu thông tin cá nhân thành công!', 'success');
}
function changePersonalPassword(e) {
  e.preventDefault();
  if (!state.currentUser) return;
  const oldPw = document.getElementById('pwCurrent')?.value || '';
  const newPw = document.getElementById('pwNew')?.value || '';
  const confirmPw = document.getElementById('pwConfirm')?.value || '';
  if (oldPw !== state.currentUser.password) {
    showToast('Mật khẩu hiện tại không đúng.', 'error');
    return;
  }
  if (newPw.length < 6) {
    showToast('Mật khẩu mới phải có ít nhất 6 ký tự.', 'error');
    return;
  }
  if (newPw !== confirmPw) {
    showToast('Xác nhận mật khẩu mới chưa khớp.', 'error');
    return;
  }
  state.currentUser.password = newPw;
  const idx = state.accounts.findIndex(a => a.id === state.currentUser.id);
  if (idx >= 0) state.accounts[idx].password = newPw;
  saveAccounts();
  if (typeof sbUpsertAccount === 'function') sbUpsertAccount(state.currentUser);
  ['pwCurrent', 'pwNew', 'pwConfirm'].forEach(id => { const inp = document.getElementById(id); if (inp) inp.value = ''; });
  showToast('Đã đổi mật khẩu thành công!', 'success');
}
function renderProfilePage(el) {
  const u = state.currentUser;
  if (!u) { el.innerHTML = ''; return; }
  const roleInfo = ROLE_META[u.role] || { label: u.role, badge: 'bg-blue-50 text-accent border-blue-200' };
  el.innerHTML = `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl sm:text-2xl font-bold uppercase tracking-wider text-accent-deep">Thông tin cá nhân</h1>
          <p class="text-xs text-slate-500 mt-1">Cập nhật hồ sơ, ảnh đại diện và mật khẩu đăng nhập cho tài khoản của bạn</p>
        </div>
        <button type="button" onclick="navigate('dashboard')" class="d-btn-ghost text-xs">← Về Trang chủ</button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <!-- Left Avatar & Identity Card -->
        <div class="d-panel p-6 flex flex-col items-center text-center space-y-4">
          <div class="relative group cursor-pointer" onclick="document.getElementById('avatarFileInput').click()">
            <div class="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-[#0b5ed7] to-[#003d82] text-white text-3xl font-bold flex items-center justify-center">
              ${u.avatar
                ? `<img src="${u.avatar}" alt="${escapeHtmlSafe(u.displayName)}" class="w-full h-full object-cover" />`
                : getUserInitials(u.displayName)}
            </div>
            <div class="absolute inset-0 rounded-full bg-slate-900/45 text-white text-xs font-semibold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              Đổi ảnh
            </div>
          </div>
          <input id="avatarFileInput" type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange="handleAvatarUpload(event)" />

          <div>
            <div class="text-lg font-bold text-slate-900">${escapeHtmlSafe(u.displayName)}</div>
            <div class="text-xs text-slate-500 font-mono mt-0.5">@${escapeHtmlSafe(u.username)}</div>
            <div class="mt-2 inline-flex items-center px-3 py-1 rounded-full border text-[11px] font-semibold bg-blue-50 text-accent-deep border-blue-200">${escapeHtmlSafe(roleInfo.label)}</div>
          </div>

          <div class="text-xs text-slate-600">${escapeHtmlSafe(u.unit || 'Đoàn Phân hiệu FTU HCMC')}</div>

          <div class="flex flex-wrap justify-center gap-2 pt-1 w-full">
            <button type="button" onclick="document.getElementById('avatarFileInput').click()" class="d-btn-primary text-xs py-2 px-4">📷 Tải ảnh avatar</button>
            ${u.avatar ? `<button type="button" onclick="removeUserAvatar()" class="d-btn-ghost text-xs py-2 px-3 text-red-600">Xóa ảnh</button>` : ''}
          </div>

          <div class="w-full pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1 text-left">
            <div class="flex justify-between"><span>Mã tài khoản:</span><span class="font-mono text-slate-700">${escapeHtmlSafe(u.id)}</span></div>
            <div class="flex justify-between"><span>Trạng thái:</span><span class="font-semibold text-emerald-700">${escapeHtmlSafe(u.status || 'Hoạt động')}</span></div>
          </div>
        </div>

        <!-- Right Forms Column -->
        <div class="lg:col-span-2 space-y-6">
          <form onsubmit="savePersonalProfile(event)" class="d-panel p-6 space-y-4">
            <h2 class="text-sm font-bold uppercase tracking-wider text-accent-deep border-b border-slate-100 pb-2.5">Hồ sơ cá nhân</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Họ và tên *</label>
                <input id="pfName" type="text" required value="${escapeHtmlSafe(u.displayName || '')}" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Chức vụ / Đơn vị</label>
                <input id="pfUnit" type="text" value="${escapeHtmlSafe(u.unit || '')}" placeholder="Ví dụ: UV BCH · Ban Tổ chức" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Ngày sinh</label>
                <input id="pfDob" type="date" value="${escapeHtmlSafe(u.dob || '')}" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Số điện thoại</label>
                <input id="pfPhone" type="tel" value="${escapeHtmlSafe(u.phone || '')}" placeholder="09xx xxx xxx" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Email liên hệ</label>
                <input id="pfEmail" type="email" value="${escapeHtmlSafe(u.email || '')}" placeholder="ten@ftu.edu.vn" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">MSSV (nếu là sinh viên)</label>
                <input id="pfMssv" type="text" value="${escapeHtmlSafe(u.mssv || '')}" placeholder="Ví dụ: 2311110xxx" class="d-input w-full text-sm" />
              </div>
            </div>
            <div class="text-xs">
              <label class="block font-semibold text-slate-600 mb-1">Giới thiệu ngắn</label>
              <textarea id="pfBio" rows="2" placeholder="Ghi chú ngắn về vai trò hoặc mảng phụ trách..." class="d-input w-full text-sm">${escapeHtmlSafe(u.bio || '')}</textarea>
            </div>
            <div class="flex items-center justify-between pt-2">
              <span class="text-[11px] text-slate-400">Thông tin &amp; avatar lưu trực tiếp trên trình duyệt (F5 không mất).</span>
              <button type="submit" class="d-btn-primary text-xs">Lưu thông tin cá nhân</button>
            </div>
          </form>

          <form onsubmit="changePersonalPassword(event)" class="d-panel p-6 space-y-4">
            <h2 class="text-sm font-bold uppercase tracking-wider text-accent-deep border-b border-slate-100 pb-2.5">Đổi mật khẩu đăng nhập</h2>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Mật khẩu hiện tại</label>
                <input id="pwCurrent" type="password" required autocomplete="current-password" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Mật khẩu mới</label>
                <input id="pwNew" type="password" required autocomplete="new-password" placeholder="Tối thiểu 6 ký tự" class="d-input w-full text-sm" />
              </div>
              <div>
                <label class="block font-semibold text-slate-600 mb-1">Nhập lại mật khẩu mới</label>
                <input id="pwConfirm" type="password" required autocomplete="new-password" class="d-input w-full text-sm" />
              </div>
            </div>
            <div class="flex justify-end pt-1">
              <button type="submit" class="d-btn-ghost text-xs font-semibold text-accent-deep border-blue-200 hover:bg-blue-50">Cập nhật mật khẩu</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;
}

function applyCustomLogo(dataUrl) {
  const src = dataUrl || DEFAULT_LOGO_DATA_URI;
  const w = document.getElementById('loginLogoWrap');
  const img = document.getElementById('loginLogoImg');
  const fb = document.getElementById('loginLogoFallback');
  const hi = document.getElementById('headerLogoImg');
  if (w) w.className = 'flex items-center justify-center shrink-0';
  if (img) { img.src = src; img.style.height = (state.siteConfig.logoHeight || 72) + 'px'; img.classList.remove('hidden'); }
  if (fb) fb.classList.add('hidden');
  if (hi) { hi.src = src; hi.classList.remove('hidden'); }
}
function handleLogoUpload(e) {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    const u = String(r.result);
    try { localStorage.setItem('ftu_dt_custom_logo', u); } catch (err) {}
    applyCustomLogo(u);
    showToast('Đã cập nhật logo nguyên bản (không xóa phông).', 'success');
    renderView();
  };
  r.readAsDataURL(file);
}
function resetDefaultLogo() {
  try { localStorage.removeItem('ftu_dt_custom_logo'); } catch (e) {}
  applyCustomLogo(DEFAULT_LOGO_DATA_URI);
  showToast('Đã đặt lại biểu trưng 30 năm mặc định.', 'success');
  renderView();
}
function updateLogoSize(v) {
  state.siteConfig.logoHeight = Number(v);
  saveSiteCfg();
  let l = DEFAULT_LOGO_DATA_URI;
  try { const saved = localStorage.getItem('ftu_dt_custom_logo'); if (saved) l = saved; } catch (e) {}
  applyCustomLogo(l);
  const lbl = document.getElementById('logoSizeLabel'); if (lbl) lbl.textContent = v + 'px';
}
function submitBackendConfig(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  state.siteConfig.headerOrg = String(fd.get('headerOrg')).trim();
  state.siteConfig.domainText = String(fd.get('domainText')).trim();
  state.siteConfig.heroTitle = String(fd.get('heroTitle')).trim();
  state.siteConfig.heroDesc = String(fd.get('heroDesc')).trim();
  state.siteConfig.mainTitle = String(fd.get('mainTitle')).trim().toUpperCase();
  state.siteConfig.footerAddress = String(fd.get('footerAddress')).trim();
  state.siteConfig.footerEmail = String(fd.get('footerEmail')).trim();
  saveSiteCfg();
  showToast('Đã lưu nội dung trang web.', 'success');
}

// MÊ BIẾT TUỐT FLOATING WIDGET
