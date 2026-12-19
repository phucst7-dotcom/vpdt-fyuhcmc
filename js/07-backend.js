// ============================================================================
// Backend CMS (giao diện, font, màu sắc, logo, tin tức, nhắc việc, trợ lý AI)
// ============================================================================

function saveSiteCfg() {
  try { localStorage.setItem('fyu_site_config_v1', JSON.stringify(state.siteConfig)); } catch (e) {}
  if (typeof sbSaveSiteConfig === 'function') sbSaveSiteConfig(state.siteConfig);
  applyThemeConfig();
}
function resetThemeDefaults() {
  state.siteConfig = Object.assign({}, state.siteConfig, THEME_DEFAULTS);
  saveSiteCfg();
  showToast('Đã khôi phục giao diện mặc định.', 'success');
  renderView();
}
function exportSiteConfigJson() {
  const a = document.createElement('a');
  a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state.siteConfig, null, 2));
  a.download = 'vpdt-config.json';
  a.click();
  showToast('Đã xuất file cấu hình JSON.', 'success');
}
function importSiteConfigJson(e) {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      state.siteConfig = Object.assign({}, state.siteConfig, JSON.parse(String(r.result)));
      saveSiteCfg(); showToast('Đã nhập cấu hình JSON.', 'success'); renderView();
    } catch (err) { showToast('File JSON không hợp lệ.', 'error'); }
  };
  r.readAsText(f);
}

function renderBackend(el) {
  stopNewsAuto();
  if (!canAccessBackend()) {
    el.innerHTML = `<div class="max-w-lg mx-auto my-20 d-panel p-8 text-center"><h2 class="text-base font-bold">Chỉ dành cho Admin hệ thống &amp; 7 BTV</h2><button onclick="navigate('dashboard')" class="d-btn-primary mt-5">Quay lại</button></div>`;
    return;
  }
  let currentLogo = DEFAULT_LOGO_DATA_URI;
  try { const saved = localStorage.getItem('ftu_dt_custom_logo'); if (saved) currentLogo = saved; } catch (e) {}
  const cfg = Object.assign({}, THEME_DEFAULTS, state.siteConfig || {});
  const bt = state.backendTab || 'theme';

  const fontOptions = [
    ['"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif', 'Be Vietnam Pro (Hiện đại)'],
    ['Inter, "Segoe UI", system-ui, sans-serif', 'Inter (Sạch, gọn)'],
    ['Roboto, "Helvetica Neue", Arial, sans-serif', 'Roboto (Quốc dân)'],
    ['Georgia, "Times New Roman", Cambria, serif', 'Georgia (Trang trọng)'],
    ['Merriweather, Georgia, serif', 'Merriweather (Báo chí)'],
    ['"Playfair Display", Georgia, serif', 'Playfair Display (Điểm nhấn)']
  ];

  el.innerHTML = `
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Cấu hình Backend · Quản trị toàn diện</h1>
          <p class="text-xs text-slate-500 mt-0.5">Chủ động chỉnh font chữ, cỡ chữ, màu sắc, logo, nội dung trang chủ và tin tức — áp dụng ngay lập tức</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="sbPushAllLocalToCloud()" class="d-btn-primary text-xs">☁️ Đồng bộ Supabase</button>
          <button onclick="exportSiteConfigJson()" class="d-btn-ghost text-xs">Xuất cấu hình JSON</button>
          <input id="importCfgInput" type="file" accept="application/json" class="hidden" onchange="importSiteConfigJson(event)" />
          <button onclick="document.getElementById('importCfgInput').click()" class="d-btn-ghost text-xs">Nhập JSON</button>
          <button onclick="resetThemeDefaults()" class="d-btn-ghost text-xs text-red-600">Khôi phục mặc định</button>
        </div>
      </div>

      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        ${[['theme','Giao diện & Font chữ'],['content','Nội dung & Logo'],['news','Quản lý Tin tức ('+state.newsArticles.length+')'],['reminders','Kênh nhắc việc'],['ai','Trợ lý AI (Mê biết tuốt)']].map(([k,l]) => `
          <button onclick="state.backendTab='${k}'; renderView();" class="${bt===k?'d-btn-primary':'d-btn-ghost'} py-1.5 text-xs">${l}</button>
        `).join('')}
      </div>

      ${bt === 'theme' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="d-panel p-6 space-y-4">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep border-b pb-2">Phông chữ &amp; Cỡ chữ</h2>
            <div>
              <label class="block text-xs font-semibold mb-1">Font chữ nội dung</label>
              <select onchange="state.siteConfig.fontBody=this.value; saveSiteCfg();" class="d-input w-full text-xs">
                ${fontOptions.map(([v,l]) => `<option value='${v}' ${cfg.fontBody===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold mb-1">Font chữ tiêu đề lớn (Hero / Đăng nhập)</label>
              <select onchange="state.siteConfig.fontHeading=this.value; saveSiteCfg();" class="d-input w-full text-xs">
                ${fontOptions.map(([v,l]) => `<option value='${v}' ${cfg.fontHeading===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="space-y-3 pt-1 text-xs">
              <div class="flex items-center justify-between gap-3"><span>Cỡ chữ nội dung cơ bản</span><input type="range" min="12" max="18" step="0.5" value="${cfg.fontSizeBase}" oninput="state.siteConfig.fontSizeBase=Number(this.value); this.nextElementSibling.textContent=this.value+'px'; saveSiteCfg();" class="w-40 accent-blue-700" /><span class="font-mono w-10 text-right">${cfg.fontSizeBase}px</span></div>
              <div class="flex items-center justify-between gap-3"><span>Cỡ chữ tiêu đề Hero</span><input type="range" min="26" max="56" step="1" value="${cfg.fontSizeHero}" oninput="state.siteConfig.fontSizeHero=Number(this.value); this.nextElementSibling.textContent=this.value+'px'; saveSiteCfg();" class="w-40 accent-blue-700" /><span class="font-mono w-10 text-right">${cfg.fontSizeHero}px</span></div>
              <div class="flex items-center justify-between gap-3"><span>Cỡ chữ thanh Menu</span><input type="range" min="10" max="15" step="0.5" value="${cfg.fontSizeNav}" oninput="state.siteConfig.fontSizeNav=Number(this.value); this.nextElementSibling.textContent=this.value+'px'; saveSiteCfg();" class="w-40 accent-blue-700" /><span class="font-mono w-10 text-right">${cfg.fontSizeNav}px</span></div>
              <div class="flex items-center justify-between gap-3"><span>Cỡ chữ nút bấm</span><input type="range" min="10" max="15" step="0.5" value="${cfg.fontSizeBtn}" oninput="state.siteConfig.fontSizeBtn=Number(this.value); this.nextElementSibling.textContent=this.value+'px'; saveSiteCfg();" class="w-40 accent-blue-700" /><span class="font-mono w-10 text-right">${cfg.fontSizeBtn}px</span></div>
            </div>
          </div>

          <div class="d-panel p-6 space-y-4">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep border-b pb-2">Màu sắc &amp; Bo góc</h2>
            <div class="grid grid-cols-1 gap-3 text-xs">
              <label class="flex items-center justify-between"><span>Màu xanh chủ đạo (Accent)</span><input type="color" value="${cfg.colorAccent}" onchange="state.siteConfig.colorAccent=this.value; saveSiteCfg();" class="w-12 h-8 rounded cursor-pointer border" /></label>
              <label class="flex items-center justify-between"><span>Màu xanh đậm (Deep / Tiêu đề)</span><input type="color" value="${cfg.colorAccentDeep}" onchange="state.siteConfig.colorAccentDeep=this.value; saveSiteCfg();" class="w-12 h-8 rounded cursor-pointer border" /></label>
              <label class="flex items-center justify-between"><span>Màu nền tổng thể trang</span><input type="color" value="${cfg.colorBg}" onchange="state.siteConfig.colorBg=this.value; saveSiteCfg();" class="w-12 h-8 rounded cursor-pointer border" /></label>
              <div class="flex items-center justify-between gap-3 pt-2"><span>Độ bo góc thẻ / bảng</span><input type="range" min="0" max="20" step="1" value="${cfg.radiusCard}" oninput="state.siteConfig.radiusCard=Number(this.value); this.nextElementSibling.textContent=this.value+'px'; saveSiteCfg();" class="w-40 accent-blue-700" /><span class="font-mono w-10 text-right">${cfg.radiusCard}px</span></div>
            </div>
            <div class="p-3.5 rounded bg-slate-50 border border-slate-200 text-xs text-slate-600 mt-3">
              Mọi thay đổi tự động áp dụng ngay trên toàn bộ trang và được lưu vào trình duyệt. Khi cần đồng bộ cho mọi người, bấm <strong>Xuất cấu hình JSON</strong>.
            </div>
          </div>
        </div>
      ` : bt === 'content' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="d-panel p-6 space-y-4">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep border-b pb-2">Logo Đoàn (giữ nguyên nền gốc)</h2>
            <div class="flex items-center gap-4">
              <div class="w-28 h-24 rounded border border-slate-200 bg-slate-50 flex items-center justify-center p-2 shrink-0">
                <img src="${currentLogo}" alt="Logo" class="w-full h-full object-contain" />
              </div>
              <div class="space-y-2 flex-1">
                <input id="backendLogoInput" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" class="hidden" onchange="handleLogoUpload(event)" />
                <div class="flex flex-wrap gap-2">
                  <button type="button" onclick="document.getElementById('backendLogoInput').click()" class="d-btn-primary py-1.5 text-xs">Tải logo mới</button>
                  <button type="button" onclick="resetDefaultLogo()" class="d-btn-ghost py-1.5 text-xs">Dùng lại biểu trưng 30 năm</button>
                </div>
                <div class="flex items-center gap-2 text-xs text-slate-600 pt-1">
                  <span>Cỡ hiển thị:</span>
                  <input type="range" min="36" max="128" step="4" value="${cfg.logoHeight || 72}" oninput="updateLogoSize(this.value)" class="w-28 accent-blue-700" />
                  <span id="logoSizeLabel" class="font-mono">${cfg.logoHeight || 72}px</span>
                </div>
              </div>
            </div>
          </div>
          <form onsubmit="submitBackendConfig(event)" class="d-panel p-6 space-y-3">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep border-b pb-2">Chữ hiển thị Trang chủ &amp; Đăng nhập</h2>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-semibold mb-1">Tên đơn vị (Header)</label><input name="headerOrg" value="${cfg.headerOrg}" class="d-input w-full text-xs" /></div>
              <div><label class="block text-xs font-semibold mb-1">Tên miền hiển thị</label><input name="domainText" value="${cfg.domainText}" class="d-input w-full text-xs" /></div>
            </div>
            <div><label class="block text-xs font-semibold mb-1">Tiêu đề Hero Trang chủ</label><textarea name="heroTitle" rows="2" class="d-input w-full text-xs">${cfg.heroTitle}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Mô tả ngắn dưới Hero</label><textarea name="heroDesc" rows="2" class="d-input w-full text-xs">${cfg.heroDesc}</textarea></div>
            <div><label class="block text-xs font-semibold mb-1">Tiêu đề trang đăng nhập (tự in hoa)</label><textarea name="mainTitle" rows="2" class="d-input w-full text-xs uppercase">${cfg.mainTitle}</textarea></div>
            <div class="grid grid-cols-2 gap-3">
              <div><label class="block text-xs font-semibold mb-1">Địa chỉ</label><input name="footerAddress" value="${(cfg.footerAddress||'').replace(/"/g,'&quot;')}" class="d-input w-full text-xs" /></div>
              <div><label class="block text-xs font-semibold mb-1">Email</label><input name="footerEmail" value="${(cfg.footerEmail||'').replace(/"/g,'&quot;')}" class="d-input w-full text-xs" /></div>
            </div>
            <div class="flex justify-end pt-2"><button type="submit" class="d-btn-primary">Lưu nội dung</button></div>
          </form>
        </div>
      ` : bt === 'news' ? `
        <div class="d-panel p-6 space-y-4">
          <div class="flex items-center justify-between">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep">Quản lý Tin tức trên Trang chủ</h2>
            <button onclick="openNewNewsModal()" class="d-btn-primary py-1.5 text-xs">+ Đăng bài tin mới</button>
          </div>
          <div class="divide-y divide-slate-100">
            ${state.newsArticles.map(n => `
              <div class="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span class="status-pill bg-blue-50 text-accent mr-2">${n.category}</span>
                  <strong class="text-slate-900">${n.title}</strong>
                  <div class="text-slate-500 mt-0.5">${n.source} · ${n.time} · 👍 ${n.likes}</div>
                </div>
                <div class="flex items-center gap-3 shrink-0"><button onclick="openEditNewsEditor('${n.id}')" class="text-accent font-semibold hover:underline">Sửa</button><button onclick="deleteNews('${n.id}')" class="text-red-600 font-semibold hover:underline">Xóa</button></div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : bt === 'reminders' ? `
        <div class="d-panel p-6 space-y-4 text-xs">
          <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep border-b pb-2">Cấu hình tự động gửi Email khi giao việc</h2>
          <label class="flex items-center gap-2 font-medium text-slate-800">
            <input type="checkbox" ${cfg.autoSendEmailOnTask !== false ? 'checked' : ''} onchange="state.siteConfig.autoSendEmailOnTask=this.checked; saveSiteCfg();" class="accent-blue-700" />
            Tự động gửi email thông báo &amp; file nhắc lịch (.ics) khi tạo công việc / nộp báo cáo
          </label>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Google Apps Script Webhook URL (miễn phí)</label>
            <input type="url" value="${(cfg.emailWebhookUrl || '').replace(/"/g,'&quot;')}" oninput="state.siteConfig.emailWebhookUrl=this.value.trim(); saveSiteCfg();" placeholder="https://script.google.com/macros/s/.../exec" class="d-input w-full font-mono text-xs" />
            <p class="text-[11px] text-slate-500 mt-1">Email sẽ hiển thị tên <strong>Người giao việc</strong> và đặt <strong>Reply-To</strong> về đúng email người giao để không bị Gmail chặn vào Spam.</p>
          </div>
          <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <input id="testEmailTarget" type="email" placeholder="Nhập email nhận thử..." class="d-input flex-1 min-w-[200px] text-xs" />
            <button type="button" onclick="testEmailWebhook()" class="d-btn-primary py-2 text-xs">Gửi thử email</button>
          </div>
          <div class="pt-3 border-t border-slate-100 space-y-2">
            <div class="font-bold text-slate-800">Kênh nhắc việc đang bật:</div>
            <label class="flex items-center gap-2"><input type="checkbox" ${cfg.reminderWeb?'checked':''} onchange="state.siteConfig.reminderWeb=this.checked; saveSiteCfg();" class="accent-blue-700" /> Thông báo trực tiếp trên Website</label>
            <label class="flex items-center gap-2"><input type="checkbox" ${cfg.reminderEmail?'checked':''} onchange="state.siteConfig.reminderEmail=this.checked; saveSiteCfg();" class="accent-blue-700" /> Email tự động (T-24h &amp; T-1h + đính kèm .ics)</label>
          </div>
        </div>
      ` : `
        <div class="d-panel p-6 space-y-4 text-xs">
          <div class="flex items-center justify-between border-b pb-2">
            <h2 class="text-xs font-bold uppercase tracking-wider text-accent-deep">Kết nối Gemini API cho Mê biết tuốt</h2>
            <span class="status-pill ${cfg.geminiApiKey ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">${cfg.geminiApiKey ? 'Đã kết nối AI' : 'Chưa nhập API Key'}</span>
          </div>
          <p class="text-slate-600 leading-relaxed">
            Khi dán <strong>Gemini API Key</strong> (lấy miễn phí tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" class="text-accent font-semibold hover:underline">Google AI Studio</a>), <strong>Mê biết tuốt</strong> sẽ vừa nắm số liệu thật trong web (công việc, lịch tuần, danh bạ, tin tức) vừa tra cứu thông tin trên mạng giống Gemini.
          </p>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="md:col-span-2">
              <label class="block font-semibold text-slate-700 mb-1">Gemini API Key</label>
              <input type="password" value="${(cfg.geminiApiKey || '').replace(/"/g,'&quot;')}" oninput="state.siteConfig.geminiApiKey=this.value.trim(); saveSiteCfg();" placeholder="AIza..." class="d-input w-full font-mono text-xs" />
            </div>
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Mô hình</label>
              <select onchange="state.siteConfig.geminiModel=this.value; saveSiteCfg();" class="d-input w-full text-xs">
                <option value="gemini-2.5-flash" ${(cfg.geminiModel||'gemini-2.5-flash')==='gemini-2.5-flash'?'selected':''}>gemini-2.5-flash (Nhanh)</option>
                <option value="gemini-2.5-pro" ${cfg.geminiModel==='gemini-2.5-pro'?'selected':''}>gemini-2.5-pro (Chuyên sâu)</option>
              </select>
            </div>
          </div>
          <label class="flex items-center gap-2 font-medium text-slate-800">
            <input type="checkbox" ${cfg.geminiWebSearch !== false ? 'checked' : ''} onchange="state.siteConfig.geminiWebSearch=this.checked; saveSiteCfg();" class="accent-blue-700" />
            Bật tìm kiếm thông tin mới trên mạng (Google Search Grounding)
          </label>
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
            <strong>Lưu ý bảo mật:</strong> Key lưu tại trình duyệt chỉ nên dùng khi <strong>bạn tự vận hành thử</strong>. Khi mở chính thức cho cả 60 Chi đoàn, nên chuyển API Key sang biến môi trường trên <strong>Vercel Function</strong> hoặc <strong>Supabase Edge Function</strong> để không lộ key cho người dùng.
          </div>
        </div>
      `}
    </div>
  `;
}
