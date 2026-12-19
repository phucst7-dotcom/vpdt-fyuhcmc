// ============================================================================
// Trang chủ, Carousel tin tức vô hạn 2s, trang Tin tức & đọc bài báo chi tiết
// ============================================================================

let newsIsJumping = false;
function stopNewsAuto() { if (newsAutoTimer) { clearInterval(newsAutoTimer); newsAutoTimer = null; } }
let newsSafetyTimer = null;
function startNewsAuto() {
  stopNewsAuto();
  if (state.tab !== 'dashboard' || state.newsArticles.length <= 1) return;
  newsAutoTimer = setInterval(() => {
    if (state.tab === 'dashboard' && !document.hidden) moveNews(1, true);
  }, 2000);
}
function newsPerView() {
  if (window.innerWidth < 640) return 1;
  if (window.innerWidth < 1024) return 2;
  return 4;
}
function getLoopTrackSlides() {
  const items = state.newsArticles;
  const pv = newsPerView();
  if (items.length === 0) return [];
  // Clone first `pv` slides at the end for seamless forward infinite loop
  return items.concat(items.slice(0, Math.min(pv, items.length)));
}
function updateNewsTrack(instant = false) {
  const track = document.getElementById('newsTrack');
  if (!track) return;
  const totalReal = state.newsArticles.length;
  const pv = newsPerView();
  const stepPct = 100 / pv;
  track.style.transition = instant ? 'none' : 'transform 0.45s cubic-bezier(0.25, 0.8, 0.25, 1)';
  track.style.transform = `translateX(-${state.newsIndex * stepPct}%)`;
  const activeDot = totalReal > 0 ? ((state.newsIndex % totalReal) + totalReal) % totalReal : 0;
  document.querySelectorAll('#newsDots button').forEach((dot, i) => {
    dot.className = i === activeDot ? 'h-2 w-6 rounded-full bg-accent transition-all' : 'h-2 w-2 rounded-full bg-slate-300 hover:bg-slate-400 transition-all';
  });
}
function bindNewsLoopReset() {
  const track = document.getElementById('newsTrack');
  if (!track || track.dataset.loopBound) return;
  track.dataset.loopBound = '1';
  track.addEventListener('transitionend', () => {
    const totalReal = state.newsArticles.length;
    if (totalReal <= 1) return;
    if (state.newsIndex >= totalReal) {
      state.newsIndex = state.newsIndex % totalReal;
      updateNewsTrack(true);
      void track.offsetWidth;
    }
    newsIsJumping = false;
  });
}
function moveNews(delta, silent) {
  const totalReal = state.newsArticles.length;
  const track = document.getElementById('newsTrack');
  if (totalReal <= 1 || !track) return;
  bindNewsLoopReset();
  if (newsIsJumping) {
    // Complete any pending wrap immediately so rapid clicks never feel stalled
    if (state.newsIndex >= totalReal) {
      state.newsIndex = state.newsIndex % totalReal;
      updateNewsTrack(true);
      void track.offsetWidth;
    }
    newsIsJumping = false;
  }
  if (delta > 0) {
    state.newsIndex += 1;
    if (state.newsIndex >= totalReal) {
      newsIsJumping = true;
      clearTimeout(newsSafetyTimer);
      newsSafetyTimer = setTimeout(() => {
        if (state.newsIndex >= totalReal) {
          state.newsIndex = state.newsIndex % totalReal;
          updateNewsTrack(true);
          void track.offsetWidth;
        }
        newsIsJumping = false;
      }, 520);
    }
    updateNewsTrack(false);
  } else {
    if (state.newsIndex <= 0) {
      state.newsIndex = totalReal;
      updateNewsTrack(true);
      void track.offsetWidth;
      requestAnimationFrame(() => {
        state.newsIndex = totalReal - 1;
        updateNewsTrack(false);
      });
    } else {
      state.newsIndex -= 1;
      updateNewsTrack(false);
    }
  }
  if (!silent) startNewsAuto();
}
function goNews(idx) {
  state.newsIndex = Math.max(0, Math.min(idx, state.newsArticles.length - 1));
  updateNewsTrack(false);
  startNewsAuto();
}
function openNewsArticle(id) {
  const n = state.newsArticles.find(x => x.id === id);
  if (n) n.views = (n.views || 12) + 1;
  state.activeArticleId = id;
  stopNewsAuto();
  navigate('news', false);
}
function openNewsModal(id) {
  openNewsArticle(id);
}
function likeNews(id) {
  const n = state.newsArticles.find(x => x.id === id);
  if (n) { n.likes += 1; saveNewsArticles(); if (typeof sbUpsertNews === 'function') sbUpsertNews(n); renderView(); showToast('Cảm ơn bạn đã yêu thích bài viết!', 'success'); }
}
function copyNewsLink(id) {
  const url = `${window.location.origin}${window.location.pathname}#news-${id}`;
  try { navigator.clipboard.writeText(url); } catch (e) {}
  showToast('Đã sao chép đường dẫn bài viết.', 'success');
}
function bindNewsSwipe() {
  const wrap = document.getElementById('newsTrackWrap');
  if (!wrap) return;
  let startX = null;
  wrap.addEventListener('pointerdown', e => { startX = e.clientX; stopNewsAuto(); });
  wrap.addEventListener('pointerup', e => {
    if (startX === null) return;
    const diff = e.clientX - startX;
    if (Math.abs(diff) > 40) moveNews(diff < 0 ? 1 : -1);
    startX = null;
    startNewsAuto();
  });
  wrap.addEventListener('mouseenter', stopNewsAuto);
  wrap.addEventListener('mouseleave', startNewsAuto);
  bindNewsLoopReset();
}

// Full Newspaper-Style News Tab + Article Reader
function renderNewsPage(el) {
  stopNewsAuto();
  if (state.activeArticleId) {
    const n = state.newsArticles.find(x => x.id === state.activeArticleId);
    if (n) {
      const views = n.views || 18;
      const dateStr = n.date || '19/12/2026';
      const related = state.newsArticles.filter(x => x.id !== n.id).slice(0, 3);
      const bodyParagraphs = (n.paragraphs && n.paragraphs.length ? n.paragraphs : [
        n.content,
        'Ban Thường vụ Đoàn Phân hiệu đề nghị các đơn vị trực thuộc, đặc biệt là 18 Ủy viên BCH phụ trách cụm và Ban Chấp hành 60 Chi đoàn, chủ động phổ biến thông tin đến toàn thể đoàn viên thanh niên để bảo đảm tiến độ triển khai chung.',
        'Mọi vướng mắc về hồ sơ, lịch tuần hoặc báo cáo trực tuyến, các đơn vị vui lòng trao đổi trực tiếp tại mục Công việc trên vanphongdientu.fyuhcmc.vn hoặc liên hệ Văn phòng Đoàn Phân hiệu (Phòng V001, email dtn.hcmc@ftu.edu.vn).'
      ]);
      el.innerHTML = `
        <div class="bg-white min-h-[calc(100vh-140px)]">
          <!-- Soft tinted full-width article header band (FTU HCMC style) -->
          <div class="bg-gradient-to-r from-[#eef4ff] via-[#f4f8ff] to-[#eef4ff] border-b border-blue-100">
            <div class="max-w-4xl mx-auto px-5 sm:px-8 py-9 sm:py-11">
              <nav class="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
                <button onclick="state.activeArticleId=null; navigate('dashboard');" class="text-accent font-medium hover:underline">Trang chủ</button>
                <span>›</span>
                <button onclick="state.activeArticleId=null; state.newsCatFilter='${n.category}'; renderView();" class="text-accent font-medium hover:underline">${n.category}</button>
                <span>›</span>
                <span class="text-slate-600 truncate max-w-[360px]">${n.title}</span>
              </nav>
              <h1 class="font-institutional text-2xl sm:text-4xl font-bold text-slate-900 leading-[1.24]">${n.title}</h1>
              <div class="w-12 h-[3px] bg-accent rounded-full mt-4"></div>
            </div>
          </div>

          <!-- Clean centered newspaper body -->
          <article class="max-w-4xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
            <div class="text-xs italic text-slate-500 mb-6 flex flex-wrap items-center gap-2">
              <span>${dateStr}</span>
              <span>·</span>
              <span>${views} lượt xem</span>
              <span>·</span>
              <span class="not-italic font-medium text-accent-deep">${n.source}</span>
            </div>

            <p class="text-[15.5px] font-medium text-slate-800 leading-[1.8] mb-5">${n.summary}</p>

            ${n.htmlContent ? `
              ${n.coverImage ? `
              <figure class="my-6">
                <img src="${n.coverImage}" alt="${escapeHtmlSafe(n.title)}" class="w-full max-h-[480px] object-cover rounded-2xl shadow-md" />
                ${n.coverCaption ? `<figcaption class="text-xs italic text-slate-500 text-center mt-2.5">${escapeHtmlSafe(n.coverCaption)}</figcaption>` : ''}
              </figure>` : ''}
              <div class="article-rich-body text-[15.5px] text-slate-800 leading-[1.85]">${n.htmlContent}</div>
            ` : `
              <div class="space-y-5 text-[15px] text-slate-700 leading-[1.85]">${bodyParagraphs.slice(0, 2).map(para => `<p>${para}</p>`).join('')}</div>
              <figure class="my-7">
                ${n.coverImage
                  ? `<img src="${n.coverImage}" alt="${escapeHtmlSafe(n.title)}" class="w-full max-h-[460px] object-cover rounded-2xl shadow-md" />`
                  : `<div class="w-full h-64 sm:h-80 rounded-2xl overflow-hidden shadow-md flex flex-col justify-end p-6 text-white relative" style="background:${n.gradient}">
                      <span class="absolute top-4 right-5 text-[11px] font-mono text-white/75">vanphongdientu.fyuhcmc.vn</span>
                      <div class="text-xs uppercase tracking-wider text-blue-100">${escapeHtmlSafe(n.source)} · Đoàn Phân hiệu FTU HCMC</div>
                      <div class="text-base font-bold mt-1">${escapeHtmlSafe(n.title)}</div>
                    </div>`}
                <figcaption class="text-xs italic text-slate-500 text-center mt-2.5">${escapeHtmlSafe(n.coverCaption || (n.category + ' — Đoàn TNCS Hồ Chí Minh Phân hiệu FTU tại TP. Hồ Chí Minh'))}</figcaption>
              </figure>
            `}

            ${(!n.htmlContent && bodyParagraphs.length > 2) ? `<div class="space-y-5 text-[15px] text-slate-700 leading-[1.85]">${bodyParagraphs.slice(2).map(para => `<p>${para}</p>`).join('')}</div>` : ''}

            <div class="mt-9 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <button onclick="state.activeArticleId=null; renderView();" class="d-btn-ghost font-semibold">← Quay lại Tin tức</button>
              <div class="flex items-center gap-2">
                ${canAccessBackend() ? `<button onclick="openEditNewsEditor('${n.id}')" class="d-btn-ghost py-1.5 px-3 text-xs">✏️ Chỉnh sửa bài</button>` : ''}
                <button onclick="likeNews('${n.id}')" class="d-btn-ghost py-1.5 px-3 text-xs">👍 Thích (${n.likes})</button>
                <button onclick="copyNewsLink('${n.id}')" class="d-btn-primary py-1.5 px-3.5 text-xs">Chia sẻ bài viết</button>
              </div>
            </div>

            <!-- Related news -->
            <section class="mt-10 pt-7 border-t border-slate-200">
              <h2 class="text-sm font-bold uppercase tracking-wider text-accent-deep mb-4">Tin bài liên quan</h2>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                ${related.map(r => `
                  <button onclick="openNewsArticle('${r.id}')" class="text-left d-panel overflow-hidden group hover:border-accent transition-all">
                    <div class="h-28 p-3 flex items-end text-white" style="background:${r.coverImage ? `linear-gradient(to top, rgba(0,22,55,0.85), transparent), url(${r.coverImage}) center/cover` : r.gradient}">
                      <span class="px-2 py-0.5 rounded-full bg-white/20 text-[9.5px] font-bold uppercase">${r.category}</span>
                    </div>
                    <div class="p-3.5">
                      <div class="text-xs font-bold text-slate-900 group-hover:text-accent leading-snug line-clamp-2">${r.title}</div>
                      <div class="text-[10.5px] text-slate-500 mt-1.5">${r.time}</div>
                    </div>
                  </button>
                `).join('')}
              </div>
            </section>
          </article>
        </div>
      `;
      return;
    }
    state.activeArticleId = null;
  }

  const cats = ['Tất cả', ...new Set(state.newsArticles.map(n => n.category))];
  const q = (state.newsSearch || '').toLowerCase();
  const list = state.newsArticles.filter(n =>
    (state.newsCatFilter === 'Tất cả' || n.category === state.newsCatFilter) &&
    (!q || n.title.toLowerCase().includes(q) || n.summary.toLowerCase().includes(q))
  );
  const lead = list[0];
  const rest = list.slice(1);

  el.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-institutional text-2xl font-bold uppercase tracking-wide text-accent-deep">Tin tức &amp; Thông báo</h1>
          <p class="text-xs text-slate-500 mt-0.5">Cập nhật hoạt động, thông báo và phong trào Đoàn TNCS Hồ Chí Minh Phân hiệu FTU HCMC</p>
        </div>
        ${canAccessBackend() ? `<button onclick="openNewNewsModal()" class="d-btn-primary self-start">+ Đăng bài mới</button>` : ''}
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-2">
          ${cats.map(c => `<button onclick="state.newsCatFilter='${c}'; renderView();" class="${state.newsCatFilter===c?'d-btn-primary':'d-btn-ghost'} py-1.5 text-xs">${c}</button>`).join('')}
        </div>
        <input value="${state.newsSearch || ''}" oninput="state.newsSearch=this.value; renderNewsPage(document.getElementById('mainContent'));" placeholder="Tìm tiêu đề, nội dung..." class="d-input w-full sm:w-72 py-1.5 text-xs" />
      </div>

      ${!lead ? `<div class="d-panel p-10 text-center text-sm text-slate-500">Không có bài viết phù hợp.</div>` : `
        <!-- Featured Lead Story -->
        <div onclick="openNewsArticle('${lead.id}')" class="d-panel overflow-hidden cursor-pointer group grid grid-cols-1 lg:grid-cols-5 hover:border-accent transition-colors">
          <div class="lg:col-span-3 min-h-[250px] p-7 flex flex-col justify-end text-white" style="background:${lead.coverImage ? `linear-gradient(to top, rgba(0,22,55,0.90) 0%, rgba(0,30,72,0.35) 60%, rgba(0,30,72,0.08) 100%), url(${lead.coverImage}) center/cover` : lead.gradient}">
            <span class="w-fit px-2.5 py-0.5 rounded bg-white/20 text-[10.5px] font-bold uppercase tracking-wider mb-2">Tin nổi bật · ${lead.category}</span>
            <h2 class="font-institutional text-2xl font-bold leading-snug group-hover:underline">${lead.title}</h2>
          </div>
          <div class="lg:col-span-2 p-6 flex flex-col justify-between bg-white">
            <div>
              <div class="text-xs text-slate-500 font-medium">${lead.source} · ${lead.time}</div>
              <p class="text-sm text-slate-700 mt-3 leading-relaxed">${lead.summary}</p>
              <p class="text-xs text-slate-500 mt-3 line-clamp-3 leading-relaxed">${lead.content}</p>
            </div>
            <div class="flex items-center justify-between pt-4 mt-4 border-t border-slate-100 text-xs">
              <span class="text-slate-500">👍 ${lead.likes} lượt thích</span>
              <span class="font-bold text-accent">Đọc bài báo →</span>
            </div>
          </div>
        </div>

        <!-- Other Articles Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          ${rest.map(n => `
            <article onclick="openNewsArticle('${n.id}')" class="d-panel overflow-hidden cursor-pointer group flex flex-col hover:border-accent transition-colors">
              <div class="h-44 p-4 flex flex-col justify-end text-white" style="background:${n.coverImage ? `linear-gradient(to top, rgba(0,22,55,0.86) 0%, rgba(0,30,72,0.22) 60%, transparent 100%), url(${n.coverImage}) center/cover` : n.gradient}">
                <span class="w-fit px-2 py-0.5 rounded bg-white/20 text-[10px] font-bold uppercase tracking-wider">${n.category}</span>
              </div>
              <div class="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div class="text-[11px] text-slate-500">${n.source} · ${n.time}</div>
                  <h3 class="text-[15px] font-bold text-slate-900 group-hover:text-accent leading-snug mt-1.5">${n.title}</h3>
                  <p class="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">${n.summary}</p>
                </div>
                <div class="flex items-center justify-between pt-3 mt-4 border-t border-slate-100 text-[11px]">
                  <span class="text-slate-500">👍 ${n.likes}</span>
                  <span class="font-semibold text-accent">Đọc tiếp →</span>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `}
    </div>
  `;
}

function renderDashboard(el) {
  const cfg = Object.assign({}, THEME_DEFAULTS, state.siteConfig || {});
  const done = state.tasks.filter(t => t.status === 'Đã hoàn thành').length;
  const pct = state.tasks.length ? Math.round((done / state.tasks.length) * 100) : 0;
  const pendSched = state.schedules.filter(s => s.status === 'Chờ duyệt').length;
  const totalDots = Math.max(1, state.newsArticles.length);
  if (state.newsIndex >= totalDots) state.newsIndex = 0;

  el.innerHTML = `
    <section class="hero-bg relative">
      <div class="max-w-7xl mx-auto px-6 lg:px-8 pt-28 pb-12 lg:pt-32 lg:pb-14">
        <div class="max-w-3xl">
          <h1 class="font-institutional hero-main-title font-bold uppercase tracking-wide text-white whitespace-pre-line">${cfg.heroTitle}</h1>
          <p class="text-sm text-blue-50/95 mt-4 max-w-2xl leading-relaxed">${cfg.heroDesc}</p>
          <div class="flex flex-wrap gap-3 mt-6">
            <button onclick="navigate('tasks')" class="d-btn-primary">Danh sách công việc</button>
            <button onclick="navigate('schedule')" class="hero-ghost">Lịch tuần (${pendSched} chờ duyệt)</button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12 pt-4">
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-white">Tiến độ công việc ${pct}%</div>
            <p class="text-xs text-blue-50/90 mt-1">${done}/${state.tasks.length} việc đã hoàn thành · Nhắc T-24h &amp; T-1h</p>
            <button onclick="navigate('tasks')" class="text-[11px] font-bold uppercase tracking-wider text-white hover:text-blue-200 mt-2 inline-block">Xem chi tiết →</button>
          </div>
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-white">${pendSched} lịch tuần chờ duyệt</div>
            <p class="text-xs text-blue-50/90 mt-1">Hiển thị lịch của BTV, BCH &amp; 60 Chi đoàn (Văn phòng duyệt)</p>
            <button onclick="navigate('schedule')" class="text-[11px] font-bold uppercase tracking-wider text-white hover:text-blue-200 mt-2 inline-block">Mở lịch tuần →</button>
          </div>
          <div>
            <div class="text-xs font-bold uppercase tracking-wider text-white">Danh bạ &amp; Phân cấp</div>
            <p class="text-xs text-blue-50/90 mt-1">1 Admin HT · 7 BTV · 18 BCH · Văn phòng · 60 Chi đoàn</p>
            <button onclick="navigate('org')" class="text-[11px] font-bold uppercase tracking-wider text-white hover:text-blue-200 mt-2 inline-block">Mở danh bạ →</button>
          </div>
        </div>
        <div class="h-px w-full bg-white/30 mt-8 relative"><div class="absolute left-0 top-0 h-[2px] bg-white" style="width:${Math.max(18, pct)}%"></div></div>
      </div>
    </section>

    <!-- TIN TỨC CAROUSEL (Auto-slide 7s + Arrows + Swipe + Dots) -->
    <section class="max-w-7xl mx-auto px-6 lg:px-8 py-10">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-lg font-bold uppercase tracking-wider text-accent-deep">Tin tức &amp; Thông báo</h2>
          <p class="text-xs text-slate-500">Tự động lặp vòng mỗi 2 giây · Kéo sang hoặc bấm mũi tên (${state.newsArticles.length} bài)</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="state.activeArticleId=null; navigate('news')" class="hidden sm:inline-flex items-center text-xs font-semibold text-accent hover:underline mr-2">Xem tất cả →</button>
          <button onclick="moveNews(-1)" aria-label="Bài trước" class="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-accent hover:text-accent flex items-center justify-center shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
          <button onclick="moveNews(1)" aria-label="Bài tiếp" class="w-9 h-9 rounded-full bg-white border border-slate-200 hover:border-accent hover:text-accent flex items-center justify-center shadow-sm"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
        </div>
      </div>

      <div class="relative group/news">
        <button type="button" onclick="moveNews(-1)" aria-label="Bài trước"
          class="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/55 hover:bg-slate-900/80 text-white backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-lg transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <button type="button" onclick="moveNews(1)" aria-label="Bài tiếp"
          class="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-900/55 hover:bg-slate-900/80 text-white backdrop-blur-sm border border-white/25 flex items-center justify-center shadow-lg transition-all">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
        </button>
        <div id="newsTrackWrap" class="news-track-wrap -mx-2">
          <div id="newsTrack" class="news-track">
            ${getLoopTrackSlides().map(n => `
              <div class="news-slide">
                <div class="news-card cursor-pointer" style="background:${n.coverImage ? `linear-gradient(to top, rgba(0,22,55,0.92) 0%, rgba(0,30,72,0.42) 55%, rgba(0,30,72,0.12) 100%), url(${n.coverImage}) center/cover` : n.gradient}" onclick="openNewsModal('${n.id}')">
                  <span class="absolute top-3 left-3 px-2 py-0.5 rounded bg-white/20 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider">${n.category}</span>
                  <div class="text-[11px] text-blue-100 flex items-center gap-1.5 mb-1">
                    <span class="w-4 h-4 rounded-sm bg-white/20 inline-flex items-center justify-center text-[9px] font-bold">Đ</span>
                    <span>${n.source} · ${n.time}</span>
                  </div>
                  <h3 class="text-[15px] font-bold leading-snug line-clamp-3">${n.title}</h3>
                  <div class="flex items-center justify-between mt-3 pt-2 border-t border-white/15 text-[11px] text-blue-100">
                    <span>👍 ${n.likes}</span>
                    <span class="font-semibold text-white">Đọc tiếp →</span>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        <div id="newsDots" class="flex items-center justify-center gap-2 mt-5">
          ${Array.from({length: totalDots}).map((_, i) => `<button onclick="goNews(${i})" aria-label="Slide ${i+1}" class="${i===state.newsIndex?'h-2 w-6 rounded-full bg-accent':'h-2 w-2 rounded-full bg-slate-300'} transition-all"></button>`).join('')}
        </div>
      </div>
    </section>

    <!-- SCROLLABLE SECTIONS BELOW NEWS -->
    <section class="max-w-7xl mx-auto px-6 lg:px-8 pb-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 d-panel p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-sm font-bold uppercase tracking-wider text-accent-deep">Lịch tuần sắp tới</h2>
          <button onclick="navigate('schedule')" class="text-xs font-semibold text-accent hover:underline">Xem toàn bộ →</button>
        </div>
        <div class="divide-y divide-slate-100">
          ${state.schedules.slice(0, 4).map(s => `
            <div class="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div class="min-w-0">
                <div class="font-bold text-slate-900 truncate">${s.title}</div>
                <div class="text-slate-500 mt-0.5">${s.dayGroup} (${s.dateLabel}) · <span class="text-emerald-700 font-semibold">${s.time}</span> · Phòng ${s.room}</div>
              </div>
              <span class="status-pill shrink-0 ${s.status==='Đã duyệt'?'bg-emerald-50 text-emerald-700 border border-emerald-200':'bg-amber-50 text-amber-700 border border-amber-200'}">${s.status}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="d-panel p-6 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <h2 class="text-sm font-bold uppercase tracking-wider text-accent-deep">Công việc nổi bật</h2>
            <button onclick="navigate('tasks')" class="text-xs font-semibold text-accent hover:underline">Mở bảng →</button>
          </div>
          <div class="space-y-3">
            ${state.tasks.slice(0, 3).map(t => `
              <button onclick="openTaskModal('${t.id}')" class="w-full text-left p-3 rounded border border-slate-200 hover:border-accent hover:bg-blue-50/40 transition-colors">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] font-mono font-bold text-accent">${t.id}</span>
                  <span class="text-[10px] font-bold text-slate-600">${t.progress}%</span>
                </div>
                <div class="text-xs font-semibold text-slate-900 mt-1 line-clamp-1">${t.title}</div>
                <div class="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden"><div class="h-full bg-accent rounded-full" style="width:${t.progress}%"></div></div>
              </button>
            `).join('')}
          </div>
        </div>
        <div class="grid grid-cols-2 gap-2 mt-5 pt-4 border-t border-slate-100">
          <button onclick="navigate('cttn')" class="d-btn-ghost text-center py-2 text-[11px] font-semibold">CTTN 2026–2027</button>
          <button onclick="navigate('org')" class="d-btn-ghost text-center py-2 text-[11px] font-semibold">Danh bạ Đoàn</button>
        </div>
      </div>
    </section>
  `;
  newsIsJumping = false;
  requestAnimationFrame(() => {
    updateNewsTrack(true);
    bindNewsSwipe();
    startNewsAuto();
  });
}

// -------------------------------------------------------------------------
// TASKS LIST + BUILT-IN ANALYTICS DASHBOARD
// -------------------------------------------------------------------------
