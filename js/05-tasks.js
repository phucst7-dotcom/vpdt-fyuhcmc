// ============================================================================
// Quản lý Công việc, biểu đồ Chart.js, chi tiết 6 tab, nộp báo cáo & gia hạn
// ============================================================================

function scopeCounts() {
  const me = state.currentUser ? state.currentUser.displayName : 'Trần Trọng Phúc';
  return {
    ALL: state.tasks.length,
    ASSIGNED_TO_ME: state.tasks.filter(t => t.assignee === me).length,
    ASSIGNED_BY_ME: state.tasks.filter(t => t.assigner === me).length,
    CREATED_BY_ME: state.tasks.filter(t => t.creator === me).length,
    FOLLOWING: state.tasks.filter(t => t.members.some(m => m.name === me && m.role === 'Theo dõi')).length
  };
}

function renderTasks(el) {
  stopNewsAuto();
  const me = state.currentUser ? state.currentUser.displayName : 'Trần Trọng Phúc';
  const sc = scopeCounts();
  const statuses = ['Tất cả', 'Bắt đầu', 'Đã hủy', 'Đang làm', 'Tạm dừng', 'Đã hoàn thành'];
  const filtered = state.tasks.filter(t => {
    if (state.taskScope === 'ASSIGNED_TO_ME' && t.assignee !== me) return false;
    if (state.taskScope === 'ASSIGNED_BY_ME' && t.assigner !== me) return false;
    if (state.taskScope === 'CREATED_BY_ME' && t.creator !== me) return false;
    if (state.taskScope === 'FOLLOWING' && !t.members.some(m => m.name === me && m.role === 'Theo dõi')) return false;
    if (state.taskStatusFilter !== 'Tất cả' && t.status !== state.taskStatusFilter) return false;
    if (state.taskSearch && !(t.title.toLowerCase().includes(state.taskSearch.toLowerCase()) || t.id.toLowerCase().includes(state.taskSearch.toLowerCase()))) return false;
    return true;
  });

  const total = state.tasks.length;
  const done = state.tasks.filter(t => t.status === 'Đã hoàn thành').length;
  const doing = state.tasks.filter(t => t.status === 'Đang làm').length;
  const late = state.tasks.filter(t => t.dueType === 'late').length;
  const pctDone = total ? Math.round((done / total) * 100) : 0;
  const waitReview = state.tasks.filter(t => t.eval === 'Chờ duyệt').length;

  el.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Quản lý &amp; Thống kê công việc</h1>
          <p class="text-xs text-slate-500 mt-0.5">Nhắc tự động <strong>1 ngày (T-24h)</strong> &amp; <strong>1 giờ (T-1h)</strong> trước hạn · Người giao có <strong>2 ngày làm việc</strong> để góp ý</p>
        </div>
        ${canAssignTask() ? `<button onclick="openNewTaskModal()" class="d-btn-primary self-start">+ Giao việc mới</button>` : ''}
      </div>

      <!-- DASHBOARD THỐNG KÊ CÔNG VIỆC -->
      <div class="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div class="d-panel p-4"><div class="text-[11px] font-semibold uppercase text-slate-500">Tổng công việc</div><div class="text-2xl font-bold text-accent-deep tabular-nums mt-1">${total}</div></div>
        <div class="d-panel p-4"><div class="text-[11px] font-semibold uppercase text-slate-500">Đang thực hiện</div><div class="text-2xl font-bold text-blue-600 tabular-nums mt-1">${doing}</div></div>
        <div class="d-panel p-4"><div class="text-[11px] font-semibold uppercase text-slate-500">Đã hoàn thành</div><div class="text-2xl font-bold text-emerald-600 tabular-nums mt-1">${done} <span class="text-xs font-medium text-slate-500">(${pctDone}%)</span></div></div>
        <div class="d-panel p-4"><div class="text-[11px] font-semibold uppercase text-slate-500">Quá hạn</div><div class="text-2xl font-bold text-red-600 tabular-nums mt-1">${late}</div></div>
        <div class="d-panel p-4 col-span-2 lg:col-span-1"><div class="text-[11px] font-semibold uppercase text-slate-500">Chờ góp ý (SLA)</div><div class="text-2xl font-bold text-amber-600 tabular-nums mt-1">${waitReview}</div></div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="d-panel p-4">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">Tỷ lệ trạng thái công việc</div>
          <div class="h-44 flex items-center justify-center"><canvas id="taskStatusChart"></canvas></div>
        </div>
        <div class="d-panel p-4">
          <div class="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">Phân bổ tiến độ theo công việc</div>
          <div class="h-44"><canvas id="taskProgressChart"></canvas></div>
        </div>
      </div>

      <!-- Ownership pills -->
      <div class="flex flex-wrap items-center gap-2 bg-white border border-slate-200 rounded-2xl p-2">
        ${[['ALL','Tất cả',sc.ALL],['ASSIGNED_TO_ME','Tôi thực hiện',sc.ASSIGNED_TO_ME],['ASSIGNED_BY_ME','Tôi đã giao',sc.ASSIGNED_BY_ME],['CREATED_BY_ME','Tôi tạo',sc.CREATED_BY_ME],['FOLLOWING','Tôi theo dõi',sc.FOLLOWING]].map(([k,l,c]) => `
          <button onclick="state.taskScope='${k}'; renderView();" class="px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${state.taskScope===k?'bg-accent text-white':'bg-slate-50 text-slate-700 hover:bg-blue-50'}">
            ${l} <span class="px-1.5 py-0.5 rounded-full text-[10px] ${state.taskScope===k?'bg-white/25 text-white':'bg-slate-200 text-slate-700'}">${c}</span>
          </button>
        `).join('')}
        <div class="flex-1 min-w-[180px]">
          <input value="${state.taskSearch}" oninput="state.taskSearch=this.value; renderTasks(document.getElementById('mainContent'));" placeholder="Tìm mã hoặc tên công việc..." class="d-input w-full py-1.5 text-xs" />
        </div>
      </div>

      <!-- Status tabs -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        ${statuses.map(s => {
          const cnt = s === 'Tất cả' ? state.tasks.length : state.tasks.filter(t => t.status === s).length;
          return `<button onclick="state.taskStatusFilter='${s}'; renderView();" class="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${state.taskStatusFilter===s?'bg-accent-deep text-white border-accent-deep':'bg-white text-slate-600 border-slate-200 hover:border-accent'}">${s} <span class="opacity-80">(${cnt})</span></button>`;
        }).join('')}
      </div>

      <!-- Table -->
      <div class="d-panel overflow-x-auto">
        <table class="d-tbl w-full text-left">
          <thead>
            <tr>
              <th class="w-10">STT</th><th>Tên công việc</th><th>Người giao</th><th>Thực hiện</th><th class="text-center">Tiến độ</th><th>Hạn</th><th>Đánh giá</th><th>Trạng thái</th><th class="text-right">Nhắc</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length === 0 ? `<tr><td colspan="9" class="text-center py-8 text-slate-500">Không có công việc phù hợp bộ lọc.</td></tr>` :
              filtered.map((t, idx) => {
                const ringColor = t.progress === 100 ? '#16a34a' : t.dueType === 'late' ? '#dc2626' : '#0b5ed7';
                const dueCls = t.dueType === 'late' ? 'bg-red-50 text-red-700 border-red-200' : t.dueType === 'early' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-accent border-blue-200';
                const stCls = t.status === 'Đã hoàn thành' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : t.status === 'Đang làm' ? 'bg-blue-50 text-accent border-blue-200' : 'bg-slate-100 text-slate-700 border-slate-200';
                return `
                  <tr class="cursor-pointer" onclick="openTaskModal('${t.id}')">
                    <td class="text-slate-500 font-mono text-xs">${idx+1}</td>
                    <td class="min-w-[260px]">
                      <div class="font-semibold text-slate-900 hover:text-accent">${t.title}</div>
                      <div class="text-[11px] text-slate-500 mt-0.5 tabular-nums">${t.start} – ${t.end} · <span class="font-mono text-accent">${t.id}</span></div>
                    </td>
                    <td class="whitespace-nowrap"><span class="text-xs font-medium">${t.assigner}</span></td>
                    <td class="whitespace-nowrap"><span class="text-xs font-medium">${t.assignee}</span></td>
                    <td class="text-center"><span class="progress-ring mx-auto" style="background:conic-gradient(${ringColor} ${t.progress*3.6}deg, #e2e8f0 0deg)"><span>${t.progress}%</span></span></td>
                    <td><span class="status-pill border ${dueCls}">${t.dueLabel}</span></td>
                    <td><span class="status-pill border ${(t.eval||'Chờ duyệt')==='Đạt'?'bg-emerald-50 text-emerald-700 border-emerald-200':'bg-amber-50 text-amber-700 border-amber-200'}">${t.eval||'Chờ duyệt'}</span></td>
                    <td><span class="status-pill border ${stCls}">${t.status}</span></td>
                    <td class="text-right whitespace-nowrap" onclick="event.stopPropagation()">
                      <a href="${buildGCalLink(t)}" target="_blank" rel="noopener" title="Thêm nhắc hẹn Google Calendar" class="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"><i data-lucide="calendar-plus" class="w-3.5 h-3.5"></i>GCal</a>
                    </td>
                  </tr>
                `;
              }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Render Chart.js analytics
  if (window.Chart) {
    const ctx1 = document.getElementById('taskStatusChart');
    if (ctx1) {
      charts.push(new Chart(ctx1, {
        type: 'doughnut',
        data: {
          labels: ['Đã hoàn thành', 'Đang làm', 'Bắt đầu / Khác'],
          datasets: [{
            data: [done, doing, Math.max(0, total - done - doing)],
            backgroundColor: ['#16a34a', '#0b5ed7', '#94a3b8'],
            borderWidth: 1
          }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { font: { size: 11 } } } } }
      }));
    }
    const ctx2 = document.getElementById('taskProgressChart');
    if (ctx2) {
      charts.push(new Chart(ctx2, {
        type: 'bar',
        data: {
          labels: state.tasks.map(t => t.id),
          datasets: [{
            label: 'Tiến độ (%)',
            data: state.tasks.map(t => t.progress),
            backgroundColor: state.tasks.map(t => t.progress === 100 ? '#16a34a' : t.dueType === 'late' ? '#dc2626' : '#0b5ed7'),
            borderRadius: 4
          }]
        },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, scales: { x: { max: 100, ticks: { font: { size: 10 } } }, y: { ticks: { font: { size: 10 } } } }, plugins: { legend: { display: false } } }
      }));
    }
  }
}

function openNewTaskModal() {
  openModal('Giao công việc mới', `
    <form onsubmit="submitNewTask(event)" class="space-y-3">
      <div><label class="block text-xs font-semibold mb-1">Tên công việc</label><input name="title" required class="d-input w-full" placeholder="VD: Tổng hợp báo cáo CTTN tháng 12" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Người thực hiện</label><input name="assignee" required value="Chi đoàn K65A" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Email nhận nhắc T-24h/T-1h</label><input name="assigneeEmail" type="email" value="cd.k65a@ftu.edu.vn" class="d-input w-full" /></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Hạn hoàn thành</label><input name="end" required value="26/12/2026 17:00" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Mức độ ưu tiên</label><select name="priority" class="d-input w-full"><option>Bình thường</option><option>Cao</option><option>Khẩn</option></select></div>
      </div>
      <div><label class="block text-xs font-semibold mb-1">Mô tả chi tiết</label><textarea name="desc" rows="2" class="d-input w-full"></textarea></div>
      <div class="p-3 rounded bg-blue-50 border border-blue-100 text-[11px] text-accent-deep">Hệ thống tự động bật nhắc hẹn <strong>1 ngày (T-24h)</strong> và <strong>1 giờ (T-1h)</strong> trước hạn qua Web, Email &amp; Google Calendar.</div>
      <div class="flex justify-end gap-2 pt-1"><button type="button" onclick="closeModal()" class="d-btn-ghost">Hủy</button><button type="submit" class="d-btn-primary">Giao việc</button></div>
    </form>
  `);
}
function submitNewTask(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const me = state.currentUser ? state.currentUser.displayName : 'Phạm Văn Lực';
  const id = 'CV' + (10 + state.tasks.length);
  state.tasks.unshift({
    id, title: fd.get('title'), assigner: me, assignee: fd.get('assignee'), creator: me,
    start: '19/12/2026 09:00', end: fd.get('end'), updated: '19/12/2026 09:30',
    progress: 0, dueLabel: 'Đúng hạn', dueType: 'ok', eval: 'Chờ duyệt', status: 'Đang làm', priority: fd.get('priority'),
    desc: fd.get('desc') || 'Thực hiện đúng biểu mẫu và báo cáo trước hạn.',
    checklist: [{ text: 'Tiếp nhận và xác nhận công việc', done: false }],
    docs: [], members: [{ name: me, role: 'Giao việc', views: 1, last: 'Vừa xong' }, { name: fd.get('assignee'), role: 'Thực hiện', views: 0, last: '—' }],
    activities: [{ day: 'Hôm nay', time: '09:30', user: me, text: 'Giao việc mới · Đã kích hoạt nhắc T-24h & T-1h.' }],
    comments: [], reports: [], extensions: []
  });
  const meAcc = state.currentUser;
  const assignerEmail = (meAcc && (state.directory.find(d => d.name === meAcc.displayName)?.email)) || 'dtn.hcmc@ftu.edu.vn';
  const assigneeEmail = String(fd.get('assigneeEmail') || '').trim();
  state.notifications.unshift({ title: `Giao việc mới: ${id}`, body: `Đã nhắc tự động cho ${fd.get('assignee')} (${assigneeEmail}).`, time: 'Vừa xong' });
  if (assigneeEmail && state.siteConfig.emailWebhookUrl && state.siteConfig.autoSendEmailOnTask !== false) {
    sendTaskEmailWebhook({
      type: 'NEW_TASK',
      taskId: id,
      title: String(fd.get('title')),
      assignerName: me,
      assignerEmail: assignerEmail,
      assigneeName: String(fd.get('assignee')),
      assigneeEmail: assigneeEmail,
      end: String(fd.get('end')),
      priority: String(fd.get('priority')),
      desc: String(fd.get('desc') || 'Thực hiện đúng biểu mẫu và báo cáo trước hạn.'),
      icsContent: buildIcsFileContent({ id, title: fd.get('title'), assigner: me, end: fd.get('end'), desc: fd.get('desc') })
    });
  }
  if (typeof sbUpsertTask === 'function') sbUpsertTask(state.tasks[0]);
  closeModal(); showToast(`Đã giao việc ${id} và bật nhắc tự động.`, 'success'); renderView();
}

// -------------------------------------------------------------------------
// TASK DETAIL 6-TAB MODAL
// -------------------------------------------------------------------------
function openTaskModal(id) {
  state.activeTaskId = id; state.activeTaskTab = 'general';
  const t = state.tasks.find(x => x.id === id); if (!t) return;
  document.getElementById('tmTitle').textContent = t.title;
  document.getElementById('tmStatusBadge').textContent = t.status;
  document.querySelectorAll('#tmTabs .modal-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-ttab') === 'general'));
  renderTaskModal();
  document.getElementById('taskModalBackdrop').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}
function closeTaskModal() { document.getElementById('taskModalBackdrop').classList.add('hidden'); }
function switchTaskTab(tab) {
  state.activeTaskTab = tab;
  document.querySelectorAll('#tmTabs .modal-tab').forEach(b => b.classList.toggle('active', b.getAttribute('data-ttab') === tab));
  renderTaskModal();
  if (window.lucide) lucide.createIcons();
}
function renderTaskModal() {
  const t = state.tasks.find(x => x.id === state.activeTaskId); if (!t) return;
  const body = document.getElementById('tmBody');
  if (state.activeTaskTab === 'general') {
    const doneChk = t.checklist.filter(c => c.done).length;
    body.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs pb-3 border-b border-slate-100">
            <div><span class="text-slate-400">Mã CV:</span> <span class="font-mono font-bold text-accent">${t.id}</span></div>
            <div><span class="text-slate-400">Người giao:</span> <strong>${t.assigner}</strong></div>
            <div><span class="text-slate-400">Thực hiện:</span> <strong>${t.assignee}</strong></div>
            <div><span class="text-slate-400">Bắt đầu:</span> ${t.start}</div>
            <div><span class="text-slate-400">Hạn:</span> <strong>${t.end}</strong></div>
            <div><span class="text-slate-400">Ưu tiên:</span> ${t.priority}</div>
          </div>
          <div class="text-xs"><div class="font-bold text-slate-800 mb-1">Mô tả</div><p class="text-slate-600">${t.desc}</p></div>
          <div>
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-bold text-slate-800">Tiến độ: ${t.progress}%</span>
              <span class="text-slate-500">Checklist (${doneChk}/${t.checklist.length})</span>
            </div>
            <div class="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full bg-accent rounded-full transition-all" style="width:${t.progress}%"></div></div>
          </div>
          <div class="space-y-2">
            ${t.checklist.map((c, i) => `
              <label class="flex items-center gap-2.5 p-2 rounded border border-slate-100 hover:bg-slate-50 cursor-pointer text-xs">
                <input type="checkbox" ${c.done?'checked':''} onchange="toggleChk('${t.id}',${i})" class="accent-blue-700" />
                <span class="${c.done?'line-through text-slate-400':'text-slate-800'}">${c.text}</span>
              </label>
            `).join('')}
            <form onsubmit="addChk(event,'${t.id}')" class="flex gap-2 pt-1">
              <input name="text" required placeholder="+ Thêm mục checklist..." class="d-input flex-1 py-1.5 text-xs" />
              <button type="submit" class="d-btn-ghost py-1.5 text-xs">Thêm</button>
            </form>
          </div>
          <div class="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            <a href="${buildGCalLink(t)}" target="_blank" rel="noopener" class="d-btn-ghost py-1.5 text-xs inline-flex items-center gap-1.5"><i data-lucide="calendar-plus" class="w-3.5 h-3.5 text-accent"></i>Thêm vào Google Calendar</a>
            <button onclick="switchTaskTab('report')" class="d-btn-primary py-1.5 text-xs">Nộp báo cáo</button>
          </div>
        </div>
        <div class="bg-white border border-slate-200 rounded-2xl flex flex-col max-h-[420px]">
          <div class="px-4 py-2.5 border-b border-slate-200 text-xs font-bold text-slate-800">Trao đổi</div>
          <div class="flex-1 overflow-y-auto p-3.5 space-y-2.5 bg-slate-50">
            ${t.comments.length === 0 ? `<div class="text-xs text-slate-400 text-center py-6">Chưa có trao đổi nào.</div>` : t.comments.map(c => `<div class="p-2.5 bg-white border border-slate-200 rounded text-xs"><div class="flex justify-between"><strong>${c.user}</strong><span class="text-[10px] text-slate-400">${c.time}</span></div><p class="text-slate-600 mt-1">${c.text}</p></div>`).join('')}
          </div>
          <form onsubmit="addComment(event,'${t.id}')" class="p-2.5 border-t border-slate-200 flex gap-2">
            <input name="msg" required placeholder="Nhập bình luận..." class="d-input flex-1 py-1.5 text-xs" />
            <button type="submit" class="d-btn-primary py-1.5 px-3 text-[11px]">Gửi</button>
          </form>
        </div>
      </div>`;
  } else if (state.activeTaskTab === 'docs') {
    body.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
      <div class="flex justify-between items-center"><h4 class="text-xs font-bold uppercase text-slate-700">Tài liệu công việc</h4><input id="taskDocFileInput" type="file" class="hidden" onchange="handleTaskDocUpload(event, '${t.id}')" /><button onclick="document.getElementById('taskDocFileInput').click()" class="d-btn-primary py-1.5 px-3 text-xs">📎 Tải file đính kèm</button></div>
      <table class="d-tbl w-full text-left"><thead><tr><th>STT</th><th>Tên tài liệu</th><th>Nguồn</th><th>Kích thước</th><th>Tạo bởi</th></tr></thead>
      <tbody>${t.docs.length === 0 ? `<tr><td colspan="5" class="text-center py-6 text-slate-400">Không có tài liệu nào.</td></tr>` : t.docs.map((d,i)=>`<tr><td>${i+1}</td><td class="font-semibold text-accent">${d.url ? `<a href="${d.url}" target="_blank" rel="noopener noreferrer" class="hover:underline">${d.name} ↗</a>` : d.name}</td><td>${d.source}</td><td>${d.size}</td><td>${d.by}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (state.activeTaskTab === 'members') {
    body.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl overflow-x-auto"><table class="d-tbl w-full text-left"><thead><tr><th>STT</th><th>Tên thành viên</th><th>Vai trò</th><th class="text-center">Lượt xem</th><th>Truy cập gần nhất</th></tr></thead>
    <tbody>${t.members.map((m,i)=>`<tr><td>${i+1}</td><td class="font-semibold">${m.name}</td><td><span class="status-pill bg-blue-50 text-accent">${m.role}</span></td><td class="text-center"><span class="w-6 h-6 rounded-full bg-purple-100 text-purple-700 inline-flex items-center justify-center text-xs font-bold">${m.views}</span></td><td class="tabular-nums">${m.last}</td></tr>`).join('')}</tbody></table></div>`;
  } else if (state.activeTaskTab === 'activity') {
    body.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">${t.activities.map(a=>`<div class="flex items-start justify-between gap-4 pb-3 border-b border-slate-100 last:border-0 text-xs"><div><div class="font-bold text-accent">${a.day}</div><div class="mt-0.5"><strong>${a.user}</strong> · ${a.text}</div></div><span class="text-slate-400 font-mono">${a.time}</span></div>`).join('')}</div>`;
  } else if (state.activeTaskTab === 'report') {
    body.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <div class="p-3 rounded bg-blue-50 border border-blue-100 text-xs text-accent-deep">Khi nộp báo cáo, hệ thống gửi thông báo ngay đến <strong>${t.assigner}</strong>. Người giao có <strong>2 ngày làm việc</strong> để góp ý.</div>
      <form onsubmit="submitReport(event,'${t.id}')" class="space-y-2">
        <textarea name="text" required rows="3" placeholder="Nhập nội dung báo cáo tiến độ / link sản phẩm..." class="d-input w-full text-xs"></textarea>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1"><label class="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-full hover:bg-blue-50"><input name="reportFile" type="file" class="text-[11px] max-w-[230px]" /></label><button type="submit" class="d-btn-primary py-1.5 text-xs">Gửi báo cáo công việc</button></div>
      </form>
      ${t.reports.length === 0 ? `<div class="text-xs text-slate-400 text-center py-4">Chưa có báo cáo nào.</div>` : t.reports.map(r=>`<div class="p-3.5 border border-slate-200 rounded text-xs space-y-1"><div class="flex justify-between"><strong>${r.user}</strong><span class="text-slate-400">${r.time}</span></div><p class="text-slate-700">${r.text}</p>${r.fileUrl ? `<div class="pt-1"><a href="${r.fileUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-accent-deep font-semibold text-[11px] hover:bg-blue-100">📎 ${r.fileName || "Xem file báo cáo"} ${r.fileSize ? `(${r.fileSize})` : ""} ↗</a></div>` : ""}<div class="text-[11px] text-amber-700">Hạn góp ý SLA: ${r.slaDue} · Kết quả: <strong>${r.feedback}</strong></div></div>`).join('')}
    </div>`;
  } else {
    body.innerHTML = `<div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
      <form onsubmit="submitExt(event,'${t.id}')" class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input name="newEnd" required placeholder="Đề xuất hạn mới (vd: 25/12/2026)" class="d-input text-xs" />
        <input name="reason" required placeholder="Lý do xin gia hạn..." class="d-input text-xs sm:col-span-2" />
        <div class="sm:col-span-3 flex justify-end"><button type="submit" class="d-btn-primary py-1.5 text-xs">Gửi yêu cầu gia hạn</button></div>
      </form>
      ${t.extensions.length === 0 ? `<div class="text-xs text-slate-400 text-center py-4">Không có yêu cầu gia hạn nào.</div>` : t.extensions.map(ex=>`<div class="p-3 border border-slate-200 rounded text-xs">Xin dời đến <strong>${ex.newEnd}</strong> · Lý do: ${ex.reason} · <span class="text-amber-700 font-semibold">${ex.status}</span></div>`).join('')}
    </div>`;
  }
}
function toggleChk(tid, idx) {
  const t = state.tasks.find(x => x.id === tid); if (!t) return;
  t.checklist[idx].done = !t.checklist[idx].done;
  const done = t.checklist.filter(c => c.done).length;
  t.progress = t.checklist.length ? Math.round((done / t.checklist.length) * 100) : 0;
  if (t.progress === 100) t.status = 'Đã hoàn thành';
  if (typeof sbUpsertTask === 'function') sbUpsertTask(t);
  renderTaskModal(); renderView();
}
function addChk(e, tid) { e.preventDefault(); const t = state.tasks.find(x => x.id === tid); if (!t) return; t.checklist.push({ text: new FormData(e.target).get('text'), done: false }); if (typeof sbUpsertTask === 'function') sbUpsertTask(t); renderTaskModal(); }
function addComment(e, tid) { e.preventDefault(); const t = state.tasks.find(x => x.id === tid); if (!t) return; const me = state.currentUser ? state.currentUser.displayName : 'Thành viên'; t.comments.push({ user: me, time: 'Vừa xong', text: new FormData(e.target).get('msg') }); if (typeof sbUpsertTask === 'function') sbUpsertTask(t); renderTaskModal(); }
async function handleTaskDocUpload(e, tid) {
  const file = e.target.files && e.target.files[0]; if (!file) return;
  const t = state.tasks.find(x => x.id === tid); if (!t) return;
  const sizeLabel = file.size > 1024 * 1024 ? (file.size / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(file.size / 1024)) + ' KB';
  const me = state.currentUser ? state.currentUser.displayName : 'Thành viên';
  try {
    showToast('Đang tải file lên Supabase Storage...', 'info');
    const uploaded = await sbUploadFile('reports', `tasks/${tid}`, file);
    t.docs.unshift({ name: file.name, url: uploaded.url, source: 'Supabase Storage', size: sizeLabel, by: me });
    await sbUpsertTask(t);
    showToast('Đã tải file lên đám mây thành công!', 'success');
    renderTaskModal();
  } catch (err) {
    showToast('Tải file thất bại: ' + (err.message || 'Kiểm tra lại bucket reports trên Supabase.'), 'error');
  }
  e.target.value = '';
}
async function submitReport(e, tid) {
  e.preventDefault(); const t = state.tasks.find(x => x.id === tid); if (!t) return;
  const me = state.currentUser ? state.currentUser.displayName : 'Chi đoàn';
  const fd = new FormData(e.target);
  const repText = fd.get('text');
  const file = e.target.querySelector('input[name="reportFile"]')?.files?.[0] || null;
  let fileUrl = '', fileName = '', fileSize = '';
  if (file) {
    fileName = file.name;
    fileSize = file.size > 1024 * 1024 ? (file.size / (1024 * 1024)).toFixed(2) + ' MB' : Math.max(1, Math.round(file.size / 1024)) + ' KB';
    try {
      showToast('Đang tải file báo cáo lên Supabase...', 'info');
      const up = await sbUploadFile('reports', `reports/${tid}`, file);
      fileUrl = up.url;
      t.docs.unshift({ name: fileName, url: fileUrl, source: 'Báo cáo (Supabase)', size: fileSize, by: me });
    } catch (err) {
      showToast('Không tải được file đính kèm: ' + (err.message || 'Kiểm tra bucket reports.'), 'error');
      return;
    }
  }
  const nowStr = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  t.reports.unshift({ user: me, time: nowStr, text: repText, fileUrl, fileName, fileSize, slaDue: '2 ngày làm việc', feedback: 'Chờ góp ý' });
  if (typeof sbUpsertTask === 'function') sbUpsertTask(t);
  state.notifications.unshift({ title: `Báo cáo mới: ${t.id}`, body: `${me} đã nộp báo cáo. ${t.assigner} có 2 ngày làm việc để góp ý.`, time: 'Vừa xong' });
  const assignerDir = state.directory.find(d => d.name === t.assigner);
  if (assignerDir && assignerDir.email && assignerDir.email.includes('@') && state.siteConfig.emailWebhookUrl && state.siteConfig.autoSendEmailOnTask !== false) {
    sendTaskEmailWebhook({
      type: 'NEW_REPORT',
      taskId: t.id,
      title: t.title,
      assignerName: me,
      assignerEmail: (state.directory.find(d => d.name === me)?.email) || 'dtn.hcmc@ftu.edu.vn',
      assigneeName: t.assigner,
      assigneeEmail: assignerDir.email,
      end: 'Trong vòng 2 ngày làm việc',
      priority: 'Cần góp ý',
      desc: `${me} đã nộp báo cáo: ${repText}`
    });
  }
  showToast('Đã gửi báo cáo & thông báo SLA 2 ngày làm việc.', 'success'); renderTaskModal(); renderView();
}
function submitExt(e, tid) {
  e.preventDefault(); const t = state.tasks.find(x => x.id === tid); if (!t) return;
  const fd = new FormData(e.target);
  t.extensions.unshift({ newEnd: fd.get('newEnd'), reason: fd.get('reason'), status: 'Chờ duyệt' });
  if (typeof sbUpsertTask === 'function') sbUpsertTask(t);
  showToast('Đã gửi yêu cầu gia hạn xử lý.', 'success'); renderTaskModal();
}

// -------------------------------------------------------------------------
// LỊCH TUẦN (MODELED ON FTU SMART OFFICE SCREENSHOT - HÌNH 4)
// -------------------------------------------------------------------------
