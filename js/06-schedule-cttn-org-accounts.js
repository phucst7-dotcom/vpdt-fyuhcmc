// ============================================================================
// Lịch tuần (FTU Smart Office), CTTN, Danh bạ & Quản lý Tài khoản (SYS_ADMIN)
// ============================================================================

function initials(name) {
  const parts = String(name || 'Đ').trim().split(/\s+/);
  return parts.slice(-2).map(p => p[0]).join('').toUpperCase();
}
function showParticipantCard(name, role, email, phone, unit) {
  openModal('Thông tin thành viên tham dự', `
    <div class="flex items-start gap-4">
      <div class="w-12 h-12 rounded-full bg-red-600 text-white font-bold flex items-center justify-center text-sm shrink-0">${initials(name)}</div>
      <div class="space-y-1.5 text-xs">
        <div class="text-sm font-bold text-slate-900">${name}</div>
        <div class="text-slate-600">${role}</div>
        <div class="text-slate-500">Email: <span class="text-accent font-medium">${email}</span></div>
        <div class="text-slate-500">SĐT: <span class="font-medium text-slate-800">${phone}</span></div>
        <div class="text-slate-500">Đơn vị: <span class="font-medium text-slate-800">${unit}</span></div>
      </div>
    </div>
  `);
}
function exportScheduleCsv() {
  const rows = [['Ngày','Giờ','Nội dung','Chủ trì','Địa điểm','Chuẩn bị','Ghi chú','Trạng thái']];
  state.schedules.forEach(s => rows.push([`${s.dayGroup} ${s.dateLabel}`, s.time, s.title, s.lead, s.room, s.prep || '', s.note || '', s.status]));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,﻿' + encodeURIComponent(csv); a.download = 'lich-tuan-vpdt.csv'; a.click();
  showToast('Đã xuất file CSV lịch tuần.', 'success');
}

function renderSchedule(el) {
  stopNewsAuto();
  const rooms = ['ALL', ...new Set(state.schedules.map(s => s.room))];
  const rows = state.schedules.filter(s =>
    (state.scheduleFilter === 'ALL' || s.level === state.scheduleFilter) &&
    (state.schedRoomFilter === 'ALL' || s.room === state.schedRoomFilter)
  );
  // Group by dayGroup + dateLabel for rowspan look
  const groups = [];
  rows.forEach(r => {
    const key = (r.dayGroup || 'Thứ 2') + '|' + (r.dateLabel || '');
    let g = groups.find(x => x.key === key);
    if (!g) { g = { key, dayGroup: r.dayGroup || 'Thứ 2', dateLabel: r.dateLabel || '', items: [] }; groups.push(g); }
    g.items.push(r);
  });

  el.innerHTML = `
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-7 space-y-4">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Bảng lịch công tác tuần (${rows.length})</h1>
          <p class="text-xs text-slate-500 mt-0.5">Hiển thị lịch BTV (7), BCH (18) và 60 Chi đoàn · Do <strong>Văn phòng Đoàn</strong> phê duyệt</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="openRegisterScheduleModal()" class="d-btn-primary">+ Đặt lịch</button>
          <button onclick="exportScheduleCsv()" class="d-btn-ghost">Export CSV</button>
          <button onclick="window.print()" class="d-btn-ghost">In lịch</button>
        </div>
      </div>

      <!-- Filter bar modeled on Hình 4 -->
      <div class="d-panel p-3 flex flex-wrap items-center gap-2.5 text-xs">
        <div class="inline-flex rounded border border-slate-200 overflow-hidden shrink-0">
          <button onclick="state.schedViewMode='week'; renderView();" class="px-3 py-1.5 font-semibold ${state.schedViewMode==='week'?'bg-accent text-white':'bg-white text-slate-600'}">Xem theo tuần</button>
          <button onclick="state.schedViewMode='month'; renderView();" class="px-3 py-1.5 font-semibold ${state.schedViewMode==='month'?'bg-accent text-white':'bg-white text-slate-600'}">Xem theo tháng</button>
        </div>
        <select onchange="state.scheduleFilter=this.value; renderView();" class="d-input py-1.5 text-xs">
          <option value="ALL" ${state.scheduleFilter==='ALL'?'selected':''}>Tất cả đơn vị</option>
          <option value="BTV" ${state.scheduleFilter==='BTV'?'selected':''}>BTV (7 đ/c)</option>
          <option value="BCH" ${state.scheduleFilter==='BCH'?'selected':''}>UV BCH (18 đ/c)</option>
          <option value="CHI_DOAN" ${state.scheduleFilter==='CHI_DOAN'?'selected':''}>60 Chi đoàn</option>
        </select>
        <select onchange="state.schedRoomFilter=this.value; renderView();" class="d-input py-1.5 text-xs">
          <option value="ALL">Chọn phòng họp / địa điểm</option>
          ${rooms.filter(r=>r!=='ALL').map(r => `<option value="${r}" ${state.schedRoomFilter===r?'selected':''}>${r}</option>`).join('')}
        </select>
        <select onchange="state.schedWeek=this.value; renderView();" class="d-input py-1.5 text-xs font-medium text-accent-deep">
          <option value="Tuần 51 (14/12/2026 - 20/12/2026)" ${state.schedWeek.includes('51')?'selected':''}>Tuần 51 (14/12/2026 - 20/12/2026)</option>
          <option value="Tuần 52 (21/12/2026 - 27/12/2026)" ${state.schedWeek.includes('52')?'selected':''}>Tuần 52 (21/12/2026 - 27/12/2026)</option>
        </select>
      </div>

      <div class="d-panel overflow-x-auto">
        <table class="d-tbl w-full text-left border-collapse">
          <thead>
            <tr>
              <th class="text-center">Thời gian</th>
              <th class="min-w-[290px]">Nội dung</th>
              <th>Chủ trì</th>
              <th>Tham dự</th>
              <th>Địa điểm</th>
              <th>Chuẩn bị</th>
              <th>Tài liệu</th>
              <th>Ghi chú</th>
              <th class="text-right">Duyệt / TT</th>
            </tr>
          </thead>
          <tbody>
            ${groups.length === 0 ? `<tr><td colspan="9" class="text-center py-8 text-slate-400">Không có lịch phù hợp.</td></tr>` :
              groups.map(g => g.items.map((s, idx) => {
                const parts = s.participants || [{name: s.lead, role: s.leadRole || s.level, email: 'dtn.hcmc@ftu.edu.vn', phone: 'Đang cập nhật', unit: s.unit}];
                const colors = ['bg-blue-600','bg-red-600','bg-emerald-600','bg-amber-600'];
                return `
                  <tr>
                    ${idx === 0 ? `<td rowspan="${g.items.length}" class="sched-day-cell">
                      <div class="text-sm font-bold">${g.dayGroup}</div>
                      <div class="text-[11px] text-slate-600 font-normal mt-0.5 tabular-nums">${g.dateLabel}</div>
                    </td>` : ''}
                    <td>
                      <div class="font-semibold text-accent-deep leading-snug">${s.title}</div>
                      <div class="text-[11.5px] text-slate-600 mt-1">${s.attendeesText || s.unit}</div>
                      <div class="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded tabular-nums">
                        <i data-lucide="clock" class="w-3 h-3"></i>${s.time}
                      </div>
                    </td>
                    <td class="whitespace-nowrap">
                      <div class="flex flex-col items-center text-center gap-1">
                        <span class="w-8 h-8 rounded-full bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center justify-center">${initials(s.lead)}</span>
                        <div class="text-[11.5px] font-semibold text-slate-900">${s.lead}</div>
                        <div class="text-[10px] text-slate-500">${s.leadRole || s.level}</div>
                      </div>
                    </td>
                    <td>
                      <div class="avatar-stack">
                        ${parts.slice(0,3).map((p, pi) => `<button type="button" onclick='showParticipantCard(${JSON.stringify(p.name)},${JSON.stringify(p.role)},${JSON.stringify(p.email)},${JSON.stringify(p.phone)},${JSON.stringify(p.unit)})' title="Xem thông tin ${p.name}" class="w-7 h-7 rounded-full ${colors[pi%colors.length]} text-white text-[10px] font-bold flex items-center justify-center hover:scale-110 transition-transform">${initials(p.name)}</button>`).join('')}
                        ${parts.length > 3 ? `<span class="w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">+${parts.length-3}</span>` : ''}
                      </div>
                    </td>
                    <td class="font-semibold text-slate-800 whitespace-nowrap">${s.room}</td>
                    <td class="text-slate-600 text-xs">${s.prep || '—'}</td>
                    <td class="text-slate-600 text-xs">${s.docs || '—'}</td>
                    <td class="text-slate-600 text-xs max-w-[160px]">${s.note || '—'}</td>
                    <td class="text-right whitespace-nowrap">
                      <div class="flex flex-col items-end gap-1">
                        <span class="status-pill ${s.status==='Đã duyệt'?'bg-emerald-50 text-emerald-700 border border-emerald-200':s.status==='Từ chối'?'bg-red-50 text-red-700 border border-red-200':'bg-amber-50 text-amber-700 border border-amber-200'}">${s.status}</span>
                        ${s.status==='Chờ duyệt' && canApproveSchedule() ? `<div class="space-x-2 text-[11px]"><button onclick="approveSched('${s.id}','Đã duyệt')" class="text-emerald-700 font-bold hover:underline">Duyệt</button><button onclick="approveSched('${s.id}','Từ chối')" class="text-red-600 font-bold hover:underline">Từ chối</button></div>` : ''}
                      </div>
                    </td>
                  </tr>`;
              }).join('')).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
function approveSched(id, st) {
  const s = state.schedules.find(x => x.id === id);
  if (s) { s.status = st; if (typeof sbUpsertSchedule === 'function') sbUpsertSchedule(s); showToast(`Văn phòng đã ${st.toLowerCase()} lịch ${s.unit}.`, 'success'); renderView(); }
}
function openRegisterScheduleModal() {
  openModal('Đăng ký lịch tuần mới', `
    <form onsubmit="submitSchedule(event)" class="space-y-3">
      <div><label class="block text-xs font-semibold mb-1">Đơn vị / Chi đoàn</label><input name="unit" required value="${state.currentUser ? state.currentUser.displayName : 'Chi đoàn K65B'}" class="d-input w-full" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Cấp đơn vị</label><select name="level" class="d-input w-full"><option value="CHI_DOAN">Chi đoàn</option><option value="BCH">UV BCH</option><option value="BTV">BTV</option></select></div>
        <div><label class="block text-xs font-semibold mb-1">Địa điểm / Phòng</label><input name="room" required placeholder="V002 / B204 / Online" class="d-input w-full" /></div>
      </div>
      <div><label class="block text-xs font-semibold mb-1">Nội dung hoạt động / cuộc họp</label><input name="title" required class="d-input w-full" /></div>
      <div class="grid grid-cols-3 gap-2">
        <div><label class="block text-xs font-semibold mb-1">Thứ</label><select name="dayGroup" class="d-input w-full"><option>Thứ 2</option><option>Thứ 3</option><option>Thứ 4</option><option>Thứ 5</option><option>Thứ 6</option><option>Thứ 7</option></select></div>
        <div><label class="block text-xs font-semibold mb-1">Ngày</label><input name="dateLabel" required value="18/12/2026" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Giờ</label><input name="time" required value="14:00 - 16:00" class="d-input w-full" /></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Chuẩn bị</label><input name="prep" placeholder="Máy chiếu, nước..." class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Ghi chú</label><input name="note" placeholder="Chụp ảnh, đưa tin..." class="d-input w-full" /></div>
      </div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="d-btn-ghost">Hủy</button><button type="submit" class="d-btn-primary">Gửi Văn phòng duyệt</button></div>
    </form>
  `);
}
function submitSchedule(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const lead = state.currentUser ? state.currentUser.displayName : 'Đại diện';
  state.schedules.push({
    id: 'LT' + (state.schedules.length+10), week: state.schedWeek, dayGroup: fd.get('dayGroup'), dateLabel: fd.get('dateLabel'),
    unit: fd.get('unit'), level: fd.get('level'), title: fd.get('title'), attendeesText: 'Đơn vị đăng ký: ' + fd.get('unit'),
    time: fd.get('time'), room: fd.get('room'), lead, leadRole: fd.get('level'),
    participants: [{ name: lead, role: fd.get('level'), email: 'dtn.hcmc@ftu.edu.vn', phone: 'Đang cập nhật', unit: fd.get('unit') }],
    prep: fd.get('prep') || '—', docs: '—', note: fd.get('note') || '—', status: 'Chờ duyệt'
  });
  closeModal();
  if (typeof sbUpsertSchedule === 'function') sbUpsertSchedule(state.schedules[0]);
  showToast('Đã gửi đăng ký lịch tuần chờ Văn phòng duyệt.', 'success');
  renderView();
}

// -------------------------------------------------------------------------
// CTTN, DANH BẠ (renamed from Cơ cấu), ACCOUNTS, FULL CMS BACKEND
// -------------------------------------------------------------------------
function renderCttn(el) {
  stopNewsAuto();
  el.innerHTML = `
    <div class="max-w-6xl mx-auto px-6 py-10 space-y-6">
      <div><h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Công trình Thanh niên 2026–2027</h1></div>
      <div class="d-panel p-6 grid grid-cols-2 md:grid-cols-4 gap-5 text-xs">
        <div><span class="text-slate-500">Đoàn viên thanh niên</span><div class="text-2xl font-bold text-accent-deep tabular-nums mt-1">3.235</div></div>
        <div><span class="text-slate-500">Cơ sở Đoàn</span><div class="text-2xl font-bold text-accent-deep tabular-nums mt-1">68/68</div></div>
        <div><span class="text-slate-500">Kinh phí dự kiến</span><div class="text-2xl font-bold text-accent-deep tabular-nums mt-1">12.000.000 đ</div></div>
        <div><span class="text-slate-500">Ngày công</span><div class="text-2xl font-bold text-accent-deep tabular-nums mt-1">272/272</div></div>
      </div>
      <div class="d-panel p-6 text-sm text-slate-700">
        <strong>Công trình cấp Phân hiệu:</strong> “Tuổi trẻ FTU-HCMC tự hào tiến bước dưới cờ Đảng” (10/11/2026 – 20/04/2027).
      </div>
    </div>
  `;
}

function exportDirectoryCsv() {
  const rows = [['Họ tên','Chức vụ','Ngày sinh','SĐT','Email','MSSV','Nhóm']];
  state.directory.forEach(d => rows.push([d.name, d.role, d.dob, d.phone, d.email, d.mssv, d.group]));
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const a = document.createElement('a'); a.href = 'data:text/csv;charset=utf-8,﻿' + encodeURIComponent(csv); a.download = 'danh-ba-doan-ftu-hcmc.csv'; a.click();
  showToast('Đã xuất danh bạ CSV.', 'success');
}

function renderOrg(el) {
  stopNewsAuto();
  const q = (state.dirSearch || '').toLowerCase();
  const rows = state.directory.filter(d =>
    (state.dirFilter === 'ALL' || d.group === state.dirFilter) &&
    (!q || d.name.toLowerCase().includes(q) || d.role.toLowerCase().includes(q) || d.email.toLowerCase().includes(q) || d.mssv.toLowerCase().includes(q))
  );
  el.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Danh bạ cán bộ Đoàn</h1>
          <p class="text-xs text-slate-500 mt-0.5">Tra cứu họ tên, chức vụ, ngày sinh, số điện thoại, email và MSSV (1 Admin HT · 7 BTV · 18 UV BCH · Văn phòng · 60 Chi đoàn)</p>
        </div>
        <div class="flex gap-2">
          <button onclick="exportDirectoryCsv()" class="d-btn-ghost">Xuất CSV</button>
          ${isAdminOrBtv() ? `<button onclick="openNewDirModal()" class="d-btn-primary">+ Thêm liên hệ</button>` : ''}
        </div>
      </div>

      <div class="flex flex-wrap gap-2 items-center justify-between">
        <div class="flex flex-wrap gap-2">
          ${[['ALL','Tất cả'],['BTV','BTV (7)'],['BCH','UV BCH (18)'],['VAN_PHONG','Văn phòng'],['CHI_DOAN','Chi đoàn']].map(([k,l]) => `
            <button onclick="state.dirFilter='${k}'; renderView();" class="${state.dirFilter===k?'d-btn-primary':'d-btn-ghost'} py-1.5 text-xs">${l}</button>
          `).join('')}
        </div>
        <input value="${state.dirSearch || ''}" oninput="state.dirSearch=this.value; renderOrg(document.getElementById('mainContent'));" placeholder="Tìm họ tên, chức vụ, email, MSSV..." class="d-input w-full sm:w-72 py-1.5 text-xs" />
      </div>

      <div class="d-panel overflow-x-auto">
        <table class="d-tbl w-full text-left">
          <thead>
            <tr>
              <th>Họ và tên</th><th>Chức vụ</th><th>Ngày tháng năm sinh</th><th>SĐT</th><th>Email</th><th>MSSV</th>
              ${isAdminOrBtv() ? '<th class="text-right">Sửa</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${rows.length === 0 ? `<tr><td colspan="7" class="text-center py-8 text-slate-400">Không tìm thấy thông tin phù hợp.</td></tr>` :
              rows.map(d => `
                <tr>
                  <td class="font-bold text-slate-900 whitespace-nowrap">${d.name}</td>
                  <td>${d.role}</td>
                  <td class="tabular-nums whitespace-nowrap">${d.dob}</td>
                  <td class="tabular-nums whitespace-nowrap">${d.phone}</td>
                  <td class="text-accent whitespace-nowrap">${d.email}</td>
                  <td class="font-mono whitespace-nowrap">${d.mssv}</td>
                  ${isAdminOrBtv() ? `<td class="text-right"><button onclick="openEditDirModal('${d.id}')" class="text-xs font-semibold text-accent hover:underline">Sửa</button></td>` : ''}
                </tr>
              `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
function openNewDirModal() {
  openModal('Thêm liên hệ vào Danh bạ', `
    <form onsubmit="submitDirEntry(event,'')" class="space-y-3">
      <div><label class="block text-xs font-semibold mb-1">Họ và tên</label><input name="name" required class="d-input w-full" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Chức vụ</label><input name="role" required class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Nhóm</label><select name="group" class="d-input w-full"><option value="CHI_DOAN">Chi đoàn</option><option value="BCH">UV BCH</option><option value="BTV">BTV</option><option value="VAN_PHONG">Văn phòng</option></select></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Ngày tháng năm sinh</label><input name="dob" placeholder="dd/mm/yyyy" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">MSSV</label><input name="mssv" placeholder="2411110001" class="d-input w-full font-mono" /></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">SĐT</label><input name="phone" placeholder="09xx..." class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Email</label><input name="email" type="email" placeholder="@ftu.edu.vn" class="d-input w-full" /></div>
      </div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="d-btn-ghost">Hủy</button><button type="submit" class="d-btn-primary">Lưu</button></div>
    </form>
  `);
}
function openEditDirModal(id) {
  const d = state.directory.find(x => x.id === id); if (!d) return;
  openModal('Cập nhật thông tin Danh bạ', `
    <form onsubmit="submitDirEntry(event,'${d.id}')" class="space-y-3">
      <div><label class="block text-xs font-semibold mb-1">Họ và tên</label><input name="name" required value="${d.name}" class="d-input w-full" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Chức vụ</label><input name="role" required value="${d.role}" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Nhóm</label><select name="group" class="d-input w-full"><option value="BTV" ${d.group==='BTV'?'selected':''}>BTV</option><option value="BCH" ${d.group==='BCH'?'selected':''}>UV BCH</option><option value="VAN_PHONG" ${d.group==='VAN_PHONG'?'selected':''}>Văn phòng</option><option value="CHI_DOAN" ${d.group==='CHI_DOAN'?'selected':''}>Chi đoàn</option></select></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Ngày tháng năm sinh</label><input name="dob" value="${d.dob}" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">MSSV</label><input name="mssv" value="${d.mssv}" class="d-input w-full font-mono" /></div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">SĐT</label><input name="phone" value="${d.phone}" class="d-input w-full" /></div>
        <div><label class="block text-xs font-semibold mb-1">Email</label><input name="email" value="${d.email}" class="d-input w-full" /></div>
      </div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="d-btn-ghost">Hủy</button><button type="submit" class="d-btn-primary">Cập nhật</button></div>
    </form>
  `);
}
function submitDirEntry(e, id) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const item = { name: fd.get('name'), role: fd.get('role'), group: fd.get('group'), dob: fd.get('dob') || 'Đang cập nhật', mssv: fd.get('mssv') || 'Đang cập nhật', phone: fd.get('phone') || 'Đang cập nhật', email: fd.get('email') || 'Đang cập nhật' };
  if (id) {
    const idx = state.directory.findIndex(x => x.id === id);
    if (idx >= 0) state.directory[idx] = Object.assign({ id }, item);
  } else {
    state.directory.push(Object.assign({ id: 'DB' + (state.directory.length + 10) }, item));
  }
  if (typeof sbUpsertDirectory === 'function') { const entry = id ? state.directory.find(x => x.id === id) : state.directory[0]; if (entry) sbUpsertDirectory(entry); }
  closeModal(); showToast('Đã lưu danh bạ.', 'success'); renderView();
}

function renderAccounts(el) {
  stopNewsAuto();
  if (!canManageAccounts()) {
    el.innerHTML = `<div class="max-w-lg mx-auto my-20 d-panel p-8 text-center"><h2 class="text-base font-bold text-slate-900">Chỉ dành cho Admin hệ thống (SYS_ADMIN)</h2><p class="text-xs text-slate-500 mt-2">Tài khoản quản trị riêng dùng để cấp phát mật khẩu khi thay đổi nhân sự hàng năm.</p><button onclick="navigate('dashboard')" class="d-btn-primary mt-5">Quay lại</button></div>`;
    return;
  }
  const q = state.accSearch.toLowerCase();
  const rows = state.accounts.filter(a => (state.accFilter==='ALL' || a.group===state.accFilter) && (!q || a.username.includes(q) || a.displayName.toLowerCase().includes(q)));
  el.innerHTML = `
    <div class="max-w-7xl mx-auto px-6 py-8 space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h1 class="text-xl font-bold uppercase tracking-wider text-accent-deep">Kho tài khoản &amp; Mật khẩu</h1><p class="text-xs text-slate-500">Quản lý cấp phát cho 7 BTV, 18 UV BCH, Văn phòng và 60 Chi đoàn (mật khẩu mẫu demo)</p></div>
        <button onclick="openNewAcc()" class="d-btn-primary self-start">+ Cấp tài khoản</button>
      </div>
      <div class="flex flex-wrap gap-2 justify-between">
        <input value="${state.accSearch}" oninput="state.accSearch=this.value; renderAccounts(document.getElementById('mainContent'));" placeholder="Tìm tài khoản / lớp..." class="d-input w-full sm:w-64" />
        <div class="flex gap-2">
          ${[['ALL','Tất cả'],['BTV','BTV'],['BCH','BCH'],['VP','Văn phòng'],['CHI_DOAN','Chi đoàn']].map(([k,l]) => `<button onclick="state.accFilter='${k}'; renderView();" class="${state.accFilter===k?'d-btn-primary':'d-btn-ghost'} py-1.5 text-xs">${l}</button>`).join('')}
        </div>
      </div>
      <div class="d-panel overflow-x-auto">
        <table class="d-tbl w-full text-left">
          <thead><tr><th>Đơn vị</th><th>Tài khoản</th><th>Mật khẩu</th><th>Cấp quyền</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead>
          <tbody>
            ${rows.map(a => `
              <tr>
                <td><div class="font-bold">${a.displayName}</div><div class="text-[11px] text-slate-500">${a.unit}</div></td>
                <td class="font-mono font-semibold text-accent">${a.username}</td>
                <td class="font-mono text-xs whitespace-nowrap">${state.revealedPw[a.id]?a.password:'••••••••'} <button onclick="state.revealedPw['${a.id}']=!state.revealedPw['${a.id}']; renderView();" class="ml-1 text-slate-400 hover:text-accent">👁</button></td>
                <td><span class="status-pill bg-slate-100 text-slate-700">${a.role}</span></td>
                <td><span class="status-pill ${a.status==='Hoạt động'?'bg-emerald-50 text-emerald-700':'bg-red-50 text-red-700'}">${a.status}</span></td>
                <td class="text-right whitespace-nowrap space-x-2 text-xs">
                  <button onclick="resetPw('${a.id}')" class="text-accent font-semibold hover:underline">Đặt lại</button>
                  ${a.username!=='sysadmin'?`<button onclick="toggleLock('${a.id}')" class="text-red-600 font-semibold hover:underline">${a.status==='Hoạt động'?'Khóa':'Mở'}</button>`:''}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
function resetPw(id) { const a = state.accounts.find(x => x.id===id); if (a) { a.password = `FYU@${Math.floor(1000+Math.random()*9000)}`; state.revealedPw[id] = true; saveAccounts(); if (typeof sbUpsertAccount === 'function') sbUpsertAccount(a); showToast(`Đã đặt lại mật khẩu cho ${a.username}`, 'success'); renderView(); } }
function toggleLock(id) { const a = state.accounts.find(x => x.id===id); if (a) { a.status = a.status==='Hoạt động'?'Tạm khóa':'Hoạt động'; saveAccounts(); if (typeof sbUpsertAccount === 'function') sbUpsertAccount(a); renderView(); } }
function openNewAcc() {
  openModal('Cấp tài khoản mới', `
    <form onsubmit="submitNewAcc(event)" class="space-y-3">
      <div><label class="block text-xs font-semibold mb-1">Tên hiển thị / Đơn vị</label><input name="name" required class="d-input w-full" /></div>
      <div class="grid grid-cols-2 gap-3">
        <div><label class="block text-xs font-semibold mb-1">Tài khoản</label><input name="user" required class="d-input w-full font-mono" /></div>
        <div><label class="block text-xs font-semibold mb-1">Mật khẩu</label><input name="pass" required value="FYU@2026" class="d-input w-full font-mono" /></div>
      </div>
      <div><label class="block text-xs font-semibold mb-1">Cấp quyền</label><select name="role" class="d-input w-full"><option value="CHI_DOAN">CHI_DOAN</option><option value="BCH">BCH</option><option value="BTV">BTV</option><option value="VAN_PHONG">VAN_PHONG</option></select></div>
      <div class="flex justify-end gap-2 pt-2"><button type="button" onclick="closeModal()" class="d-btn-ghost">Hủy</button><button type="submit" class="d-btn-primary">Cấp tài khoản</button></div>
    </form>
  `);
}
function submitNewAcc(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const u = String(fd.get('user')).trim().toLowerCase();
  state.accounts.push({ id: 'AC'+(state.accounts.length+1), username: u, password: String(fd.get('pass')), displayName: String(fd.get('name')), group: String(fd.get('role')), role: String(fd.get('role')), unit: String(fd.get('name')), status: 'Hoạt động' }); saveAccounts();
  if (typeof sbUpsertAccount === 'function') sbUpsertAccount(state.accounts[state.accounts.length-1]);
  closeModal(); showToast(`Đã cấp tài khoản ${u}`, 'success'); renderView();
}

// -------------------------------------------------------------------------
// FULL BACKEND CMS (Font, Size, Colors, Radius, Logo, Text, News, Backup)
// -------------------------------------------------------------------------
