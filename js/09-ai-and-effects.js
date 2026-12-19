// ============================================================================
// Trợ lý AI Mê biết tuốt (Gemini API + Google Search), hiệu ứng chuột & khởi tạo
// ============================================================================

function toggleAiWidget(forceOpen) {
  const pop = document.getElementById('aiFloatPopup');
  const av = document.getElementById('aiFloatAvatar');
  const cl = document.getElementById('aiFloatClose');
  const open = typeof forceOpen === 'boolean' ? forceOpen : pop.classList.contains('hidden');
  pop.classList.toggle('hidden', !open);
  av.classList.toggle('hidden', open);
  cl.classList.toggle('hidden', !open);
  if (open) renderAiPopup();
  if (window.lucide) lucide.createIcons();
}
function renderAiPopup() {
  const log = document.getElementById('aiPopupLog');
  log.innerHTML = state.aiMessages.map(m => `<div class="flex ${m.role==='user'?'justify-end':'justify-start'}"><div class="${m.role==='user'?'bg-accent text-white':'bg-white border border-slate-200 text-slate-800'} max-w-[88%] rounded-md px-3 py-2 text-xs leading-relaxed whitespace-pre-line shadow-sm">${m.text}</div></div>`).join('');
  log.scrollTop = log.scrollHeight;
}
function buildLocalVpdtContext() {
  const done = state.tasks.filter(t => t.status === 'Đã hoàn thành').length;
  const late = state.tasks.filter(t => t.dueType === 'late').length;
  const pendSched = state.schedules.filter(s => s.status === 'Chờ duyệt').length;
  const taskSummary = state.tasks.slice(0, 10).map(t => `- ${t.id}: ${t.title} (${t.status}, ${t.progress}%, hạn ${t.end}, giao: ${t.assigner}, thực hiện: ${t.assignee})`).join('\n');
  const schedSummary = state.schedules.slice(0, 8).map(s => `- ${s.dayGroup} ${s.dateLabel} ${s.time}: ${s.title} (${s.room}, ${s.status})`).join('\n');
  return `Bạn là "Mê biết tuốt", trợ lý thông minh của Văn phòng điện tử Đoàn Phân hiệu FTU HCMC (vanphongdientu.fyuhcmc.vn).
Trả lời bằng tiếng Việt ngắn gọn, thân thiện, xưng "Mê" và gọi người dùng là "bạn".
Cơ cấu: 1 Admin hệ thống riêng (SYS_ADMIN), 7 BTV (Admin nghiệp vụ), 18 UV BCH, Văn phòng (duyệt lịch tuần), 60 Chi đoàn.
Cơ chế nhắc việc: T-24h và T-1h trước hạn; góp ý báo cáo trong 2 ngày làm việc.
Dữ liệu hiện tại trên web:
- Công việc: ${done}/${state.tasks.length} đã hoàn thành, ${late} quá hạn.
${taskSummary}
- Lịch tuần (${pendSched} chờ duyệt):
${schedSummary}
- Số bài Tin tức hiện có: ${state.newsArticles.length}.`;
}

function fallbackLocalAi(q) {
  const low = q.toLowerCase();
  if (low.includes('tiến độ') || low.includes('công việc')) {
    const done = state.tasks.filter(t => t.status === 'Đã hoàn thành').length;
    return `Hiện có ${done}/${state.tasks.length} công việc đã hoàn thành và ${state.tasks.filter(t => t.dueType === 'late').length} việc quá hạn cần lưu ý.`;
  }
  if (low.includes('lịch')) {
    const p = state.schedules.filter(s => s.status === 'Chờ duyệt').length;
    return `Hiện có ${p} lịch tuần đang chờ Văn phòng phê duyệt.`;
  }
  if (low.includes('cơ cấu') || low.includes('phân quyền')) {
    return 'Cơ cấu hiện tại:\n- Admin hệ thống (riêng)\n- 7 BTV (Admin nghiệp vụ)\n- 18 UV BCH\n- Văn phòng (Duyệt lịch tuần)\n- 60 Chi đoàn (3–5 cán bộ/lớp)';
  }
  return 'Hiện chưa gắn Gemini API Key nên Mê mới trả lời được dữ liệu trong web (Tiến độ, Lịch tuần, Phân quyền). Bạn vào Backend → Trợ lý AI (Mê biết tuốt) để dán Gemini API Key là Mê sẽ trả lời được mọi thông tin trên mạng nhé!';
}

async function askAiWidget(q) {
  state.aiMessages.push({ role: 'user', text: q });
  const cfg = state.siteConfig || {};
  const apiKey = (cfg.geminiApiKey || '').trim();
  if (!apiKey) {
    state.aiMessages.push({ role: 'assistant', text: fallbackLocalAi(q) });
    renderAiPopup();
    return;
  }

  // Show thinking bubble
  state.aiMessages.push({ role: 'assistant', text: 'Mê đang tra cứu & suy nghĩ...' });
  renderAiPopup();
  const pendingIdx = state.aiMessages.length - 1;

  try {
    const model = cfg.geminiModel || 'gemini-2.5-flash';
    const body = {
      system_instruction: { parts: [{ text: buildLocalVpdtContext() }] },
      contents: [{ role: 'user', parts: [{ text: q }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 700 }
    };
    if (cfg.geminiWebSearch !== false) {
      body.tools = [{ google_search: {} }];
    }
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) {
      const msg = (data && data.error && data.error.message) || `Lỗi HTTP ${res.status}`;
      state.aiMessages[pendingIdx] = { role: 'assistant', text: `Mê chưa gọi được Gemini API: ${msg}` };
    } else {
      const cand = data.candidates && data.candidates[0];
      const text = (cand && cand.content && cand.content.parts ? cand.content.parts.map(pt => pt.text || '').join('') : '') || 'Mê chưa nhận được nội dung trả lời.';
      const chunks = (cand && cand.groundingMetadata && cand.groundingMetadata.groundingChunks) || [];
      const sources = chunks.map(c => c.web).filter(w => w && w.uri).slice(0, 3);
      let finalText = text.trim();
      if (sources.length) {
        finalText += '\n\nNguồn tham khảo:\n' + sources.map(s => `• ${s.title || s.uri}: ${s.uri}`).join('\n');
      }
      state.aiMessages[pendingIdx] = { role: 'assistant', text: finalText };
    }
  } catch (err) {
    state.aiMessages[pendingIdx] = { role: 'assistant', text: 'Không kết nối được Gemini API. Bạn kiểm tra lại API Key hoặc mạng nhé!' };
  }
  renderAiPopup();
}
function submitAiWidget(e) {
  e.preventDefault();
  const inp = document.getElementById('aiWidgetInput');
  const v = inp.value.trim(); if (!v) return;
  inp.value = ''; askAiWidget(v);
}

document.addEventListener('DOMContentLoaded', () => {
  applyThemeConfig();
  let initLogo = DEFAULT_LOGO_DATA_URI;
  try { const l = localStorage.getItem('ftu_dt_custom_logo'); if (l) initLogo = l; } catch (e) {}
  applyCustomLogo(initLogo);
  window.addEventListener('scroll', syncHeaderGlassMode, { passive: true });
  window.addEventListener('resize', () => { positionNavPill(true); if (state.tab === 'dashboard') renderView(); });
  if (window.lucide) lucide.createIcons();
});

// -------------------------------------------------------------------------
// APPLE-LIKE CURSOR GLOW & LIGHT TRAIL EFFECT
// -------------------------------------------------------------------------
(function initCursorEffects() {
  const glow = document.getElementById('cursorGlow');
  const canvas = document.getElementById('cursorTrailCanvas');
  if (!glow || !canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  function resizeCanvas() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  let targetX = -400, targetY = -400;
  let curX = -400, curY = -400;
  const trail = [];

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    targetX = e.clientX;
    targetY = e.clientY;
    trail.push({ x: e.clientX, y: e.clientY, life: 1.0 });
    if (trail.length > 26) trail.shift();
  }, { passive: true });

  window.addEventListener('pointerleave', () => {
    targetX = -400; targetY = -400;
  });

  function tick() {
    curX += (targetX - curX) * 0.22;
    curY += (targetY - curY) * 0.22;
    glow.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;

    ctx.clearRect(0, 0, w, h);
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].life -= 0.045;
      if (trail[i].life <= 0) trail.splice(i, 1);
    }
    if (trail.length > 1) {
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, p1.life * 0.55)})`;
        ctx.lineWidth = Math.max(0.8, p1.life * 5.2);
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(11, 94, 215, 0.45)';
        ctx.shadowBlur = 10;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
if (typeof sbSyncAllFromCloud === 'function') { setTimeout(() => { sbSyncAllFromCloud(true); if (typeof sbStartLiveSync === 'function') sbStartLiveSync(); }, 300); }

