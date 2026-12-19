// ============================================================================
// Dữ liệu khởi tạo, vai trò, tài khoản mặc định, cấu hình giao diện & state
// ============================================================================

// =========================================================================
// 1. ROLE HIERARCHY & SEEDED DATA
//    SYS_ADMIN (1) -> BTV (7) -> BCH (18) -> CHI_DOAN (60) + VAN_PHONG
// =========================================================================
const DEFAULT_LOGO_DATA_URI = "assets/logo-30nam.png";
const THEME_DEFAULTS = {
  fontBody: '"Be Vietnam Pro", "Segoe UI", system-ui, sans-serif',
  fontHeading: 'Georgia, "Times New Roman", Cambria, serif',
  fontSizeBase: 14,
  fontSizeHero: 42,
  fontSizeNav: 11.5,
  fontSizeBtn: 12,
  colorAccent: '#0b5ed7',
  colorAccentDeep: '#003d82',
  colorBg: '#f4f7fb',
  radiusCard: 18,
  headerOrg: 'ĐOÀN FTU HCMC',
  domainText: 'vanphongdientu.fyuhcmc.vn',
  heroTitle: 'VĂN PHÒNG ĐIỆN TỬ\nĐOÀN PHÂN HIỆU FTU HCMC',
  heroDesc: 'Điều hành xuyên suốt từ 7 BTV → 18 UV BCH → 60 Chi đoàn trên vanphongdientu.fyuhcmc.vn. Tự động nhắc việc T-24h / T-1h và theo dõi SLA góp ý 2 ngày làm việc.',
  footerText: 'vanphongdientu.fyuhcmc.vn · Đoàn TNCS Hồ Chí Minh Phân hiệu FTU HCMC',
  emailWebhookUrl: '',
  autoSendEmailOnTask: true,
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  geminiWebSearch: true
};

function applyThemeConfig() {
  const c = Object.assign({}, THEME_DEFAULTS, state.siteConfig || {});
  const r = document.documentElement.style;
  r.setProperty('--font-body', c.fontBody);
  r.setProperty('--font-heading', c.fontHeading);
  r.setProperty('--font-size-base', (c.fontSizeBase || 14) + 'px');
  r.setProperty('--font-size-hero', (c.fontSizeHero || 42) + 'px');
  r.setProperty('--font-size-nav', (c.fontSizeNav || 11.5) + 'px');
  r.setProperty('--font-size-btn', (c.fontSizeBtn || 12) + 'px');
  r.setProperty('--color-accent', c.colorAccent || '#0b5ed7');
  r.setProperty('--color-accent-hover', c.colorAccentDeep || '#003d82');
  r.setProperty('--color-accent-deep', c.colorAccentDeep || '#003d82');
  r.setProperty('--color-bg', c.colorBg || '#f4f7fb');
  r.setProperty('--radius-card', (c.radiusCard ?? 6) + 'px');
  const hot = document.getElementById('headerOrgTitle'); if (hot) hot.textContent = c.headerOrg;
  const hdt = document.getElementById('headerDomainText'); if (hdt) hdt.textContent = c.domainText;
  const lmt = document.getElementById('loginMainTitle'); if (lmt && c.mainTitle) lmt.textContent = c.mainTitle;
  const lfa = document.getElementById('loginFooterAddress'); if (lfa && c.footerAddress) lfa.textContent = c.footerAddress;
  const lfe = document.getElementById('loginFooterEmail'); if (lfe && c.footerEmail) lfe.textContent = c.footerEmail;
  const ftr = document.querySelector('footer strong'); if (ftr) ftr.textContent = c.domainText;
}

const ROLE_META = {
  SYS_ADMIN: { label: 'Admin hệ thống', tier: 'Quản trị kỹ thuật & cấp phát tài khoản' },
  BTV:       { label: 'Ban Thường vụ (7 đ/c)', tier: 'Admin nghiệp vụ · Giao việc cho BCH & Chi đoàn' },
  BCH:       { label: 'Ủy viên BCH (18 đ/c)', tier: 'Nhận việc từ BTV · Giao & quản lý 60 Chi đoàn' },
  VAN_PHONG: { label: 'Văn phòng Đoàn', tier: 'Duyệt đăng ký Lịch tuần toàn hệ thống' },
  CHI_DOAN:  { label: 'Cán bộ Chi đoàn (60 lớp)', tier: 'Nhận việc, báo cáo & đăng ký lịch tuần' },
};

const BTV_MEMBERS = [
  { id: 'BTV01', name: 'Phạm Văn Lực', role: 'Bí thư Đoàn Phân hiệu', email: 'phamvanluc.hcmc@ftu.edu.vn' },
  { id: 'BTV02', name: 'Nguyễn Trần Minh Khôi', role: 'Phó Bí thư Đoàn Phân hiệu', email: 'nguyentranminhkhoi.hcmc@ftu.edu.vn' },
  { id: 'BTV03', name: 'Phạm Tấn Hưng', role: 'Phó Bí thư Đoàn Phân hiệu', email: 'phamtanhung.hcmc@ftu.edu.vn' },
  { id: 'BTV04', name: 'Trần Trọng Phúc', role: 'UV BTV · Trưởng Ban Tổ chức', email: 'trantrongphuc.hcmc@ftu.edu.vn' },
  { id: 'BTV05', name: 'Nguyễn Nhật Quang', role: 'UV BTV', email: 'nhatquang.hcmc@ftu.edu.vn' },
  { id: 'BTV06', name: 'Trịnh Thị Mỹ Hằng', role: 'UV BTV', email: 'myhang.hcmc@ftu.edu.vn' },
  { id: 'BTV07', name: 'Bùi Nhật Ánh', role: 'UV BTV · Chủ tịch HSV', email: 'nhatanh.hcmc@ftu.edu.vn' },
];

const BCH_SAMPLE = [
  { id: 'BCH01', name: 'Huỳnh Ngọc Anh', role: 'UV BCH · Cụm A, C1–C4', email: 'hnanh.dtncs2@gmail.com' },
  { id: 'BCH02', name: 'Nguyễn Ngọc Thanh Vy', role: 'UV BCH · Cụm D, C5–C9', email: 'nntvy.dtncs2@gmail.com' },
  { id: 'BCH03', name: 'Huỳnh Thị Thu Hiền', role: 'UV UBKT · Cụm B, C, E, F, ĐTQT', email: 'htthien.dtncs2@gmail.com' },
  { id: 'BCH04', name: 'Đinh Ngọc An', role: 'Cán bộ hỗ trợ BTC (K62C)', email: 'dnan.dtncs2@gmail.com' },
];

const CHI_DOAN_SAMPLE = Array.from({ length: 60 }, (_, idx) => {
  const cohort = idx < 15 ? 'K65' : idx < 30 ? 'K64' : idx < 45 ? 'K63' : 'K62';
  const names = ['A','B','C','D','E','F','CLC1','CLC2','CLC3','CLC4','CLC5','CLC6','CLC7','CLC8','ĐTQT'];
  const suffix = names[idx % 15];
  return {
    code: `${cohort}${suffix}`,
    cohort,
    officers: 3 + (idx % 3),
    manager: idx % 3 === 0 ? 'Huỳnh Ngọc Anh' : idx % 3 === 1 ? 'Nguyễn Ngọc Thanh Vy' : 'Huỳnh Thị Thu Hiền'
  };
});

const INITIAL_ACCOUNTS = [
  { id: 'AC01', username: 'sysadmin', password: 'Sys@2026', displayName: 'Quản trị hệ thống', group: 'SYSTEM', role: 'SYS_ADMIN', unit: 'vanphongdientu.fyuhcmc.vn', status: 'Hoạt động' },
  { id: 'AC02', username: 'btv.luc', password: 'Btv@2026', displayName: 'Phạm Văn Lực', group: 'BTV', role: 'BTV', unit: 'Bí thư Đoàn Phân hiệu', status: 'Hoạt động' },
  { id: 'AC03', username: 'btv.phuc', password: 'Btv@2026', displayName: 'Trần Trọng Phúc', group: 'BTV', role: 'BTV', unit: 'UV BTV · Ban Tổ chức', status: 'Hoạt động' },
  { id: 'AC04', username: 'bch.phuc', password: 'Bch@2026', displayName: 'Huỳnh Ngọc Anh', group: 'BCH', role: 'BCH', unit: 'UV BCH · Cụm A, C1–C4', status: 'Hoạt động' },
  { id: 'AC05', username: 'bch.hien', password: 'Bch@2026', displayName: 'Huỳnh Thị Thu Hiền', group: 'BCH', role: 'BCH', unit: 'UV UBKT · Cụm B, C, E, F, ĐTQT', status: 'Hoạt động' },
  { id: 'AC06', username: 'vanphong', password: 'Vp@2026', displayName: 'Văn phòng Đoàn Phân hiệu', group: 'VP', role: 'VAN_PHONG', unit: 'Phòng V001', status: 'Hoạt động' },
  ...CHI_DOAN_SAMPLE.slice(0, 15).map((cd, i) => ({
    id: 'CD' + String(i + 1).padStart(2, '0'),
    username: 'cd.' + cd.code.toLowerCase().replace('đ','d'),
    password: 'Cd@2026',
    displayName: `BCH Chi đoàn ${cd.code}`,
    group: 'CHI_DOAN',
    role: 'CHI_DOAN',
    unit: `${cd.code} (${cd.officers} cán bộ)`,
    status: 'Hoạt động'
  }))
];

const DEFAULT_SITE_CONFIG = {
  orgLabel: 'FTU HCMC YOUTH UNION',
  mainTitle: 'VĂN PHÒNG ĐIỆN TỬ ĐOÀN PHÂN HIỆU TRƯỜNG ĐẠI HỌC NGOẠI THƯƠNG TẠI THÀNH PHỐ HỒ CHÍ MINH',
  footerAddress: 'Văn phòng Đoàn: V001, Số 15 Đường D5, TP.HCM',
  footerEmail: 'dtn.hcmc@ftu.edu.vn',
  domain: 'vanphongdientu.fyuhcmc.vn',
  logoHeight: 72,
  customBg: '',
  reminderEmail: true,
  reminderGCal: true,
  reminderWeb: true,
};

let state = {
  role: 'SYS_ADMIN',
  currentUser: null,
  tab: 'dashboard',
  taskScope: 'ALL',     // ALL | ASSIGNED_TO_ME | ASSIGNED_BY_ME | CREATED_BY_ME | FOLLOWING
  taskStatus: 'ALL',    // ALL | Bắt đầu | Đang làm | Tạm dừng | Đã hủy | Đã hoàn thành
  activeTaskId: null,
  activeTaskTab: 'general',
  scheduleFilter: 'ALL',
  orgFilter: 'BTV',
  accFilter: 'ALL',
  accSearch: '',
  revealedPw: {},
  siteConfig: Object.assign({}, DEFAULT_SITE_CONFIG),
  accounts: JSON.parse(JSON.stringify(INITIAL_ACCOUNTS)),
  aiMessages: [
    { role: 'assistant', text: 'Chào bạn, Mê đây! Mê có thể kiểm tra tiến độ công việc, lịch tuần chờ Văn phòng duyệt, hoặc giải đáp cơ cấu phân quyền mới của vanphongdientu.fyuhcmc.vn.' }
  ],
  tasks: [
    {
      id: 'THIDUA5',
      title: 'Báo cáo BT ĐTN kết quả tổng hợp đăng ký thực hiện CTTN của Chi đoàn',
      assigner: 'Phạm Văn Lực',
      assignerEmail: 'phamvanluc.hcmc@ftu.edu.vn',
      assignee: 'Trần Trọng Phúc',
      assigneeEmail: 'trantrongphuc.hcmc@ftu.edu.vn',
      creator: 'Phạm Văn Lực',
      start: '09/12/2026 16:58',
      end: '21/12/2026 17:30',
      updated: '19/12/2026 09:29',
      priority: 'Bình thường',
      progress: 60,
      dueLabel: 'Còn 2 ngày',
      dueType: 'ok',
      evaluation: 'Chờ duyệt',
      status: 'Đang làm',
      goal: 'Tổng hợp đầy đủ 60/60 Chi đoàn đăng ký thực hiện CTTN năm học 2026 – 2027',
      desc: 'Theo các biểu mẫu chính thức (biểu mẫu tổng hợp) gửi về BTV Đoàn Phân hiệu trước 17:30 ngày 21/12/2026.',
      checklist: [
        { text: 'Thu thập biểu mẫu cụm A, C1–C4 (Huỳnh Ngọc Anh)', done: true },
        { text: 'Thu thập biểu mẫu cụm D, C5–C9 (Thanh Vy)', done: true },
        { text: 'Thu thập biểu mẫu cụm B, C, E, F, ĐTQT (Thu Hiền)', done: true },
        { text: 'Đối soát chỉ tiêu 68/68 cơ sở Đoàn', done: false },
        { text: 'Xuất báo cáo trình Bí thư Đoàn Phân hiệu', done: false },
      ],
      docs: [
        { name: 'Bieu-mau-tong-hop-CTTN-2026.xlsx', size: '128 KB', source: 'Google Drive', by: 'Phạm Văn Lực', time: '09/12/2026' }
      ],
      members: [
        { name: 'Phạm Văn Lực', role: 'Giao việc', views: 2, last: '09/12/2026 16:58' },
        { name: 'Trần Trọng Phúc', role: 'Thực hiện', views: 5, last: '19/12/2026 09:29' },
        { name: 'Huỳnh Ngọc Anh', role: 'Theo dõi', views: 1, last: '18/12/2026 14:10' },
      ],
      activities: [
        { day: 'Thứ 4 · 09/12/2026', time: '16:58', user: 'Phạm Văn Lực', text: 'Tạo mới công việc · Đã lên lịch nhắc T-24h & T-1h (Email + Google Calendar).' },
        { day: 'Thứ 6 · 18/12/2026', time: '14:10', user: 'Trần Trọng Phúc', text: 'Cập nhật tiến độ lên 60%.' },
      ],
      comments: [
        { user: 'Phạm Văn Lực', time: '09/12/2026 17:00', text: 'Lưu ý ưu tiên tổng hợp cụm K65 trước để kịp báo cáo cuối tuần.' }
      ],
      reports: [],
      extensions: []
    },
    {
      id: 'CTTN-K65A',
      title: 'Triển khai và nộp hồ sơ CTTN cấp cơ sở K65A: "Gom trang góp trí"',
      assigner: 'Huỳnh Ngọc Anh',
      assignerEmail: 'hnanh.dtncs2@gmail.com',
      assignee: 'BCH Chi đoàn K65A',
      assigneeEmail: 'cd.k65a@ftu.edu.vn',
      creator: 'Huỳnh Ngọc Anh',
      start: '10/11/2026 08:00',
      end: '20/04/2027 17:00',
      updated: '14/12/2026 15:45',
      priority: 'Cao',
      progress: 80,
      dueLabel: 'Trước hạn',
      dueType: 'early',
      evaluation: 'Chờ duyệt',
      status: 'Đang làm',
      goal: 'Đạt 3 tiêu chí Được việc, Được người, Được tổ chức.',
      desc: 'Chi đoàn K65A hoàn thiện đề án, dự toán và nộp báo cáo kết quả cho UV BCH phụ trách cụm.',
      checklist: [
        { text: 'Nộp đề xuất công trình', done: true },
        { text: 'Bổ sung định mức ngày công tình nguyện', done: true },
        { text: 'Đính kèm hình ảnh nghiệm thu', done: false },
      ],
      docs: [],
      members: [
        { name: 'Huỳnh Ngọc Anh', role: 'Giao việc', views: 3, last: '14/12/2026 09:20' },
        { name: 'BCH Chi đoàn K65A', role: 'Thực hiện', views: 4, last: '14/12/2026 15:45' },
      ],
      activities: [
        { day: 'Thứ 2 · 14/12/2026', time: '15:45', user: 'BCH Chi đoàn K65A', text: 'Gửi báo cáo tiến độ · Đã gửi thông báo cho Huỳnh Ngọc Anh (SLA góp ý: 2 ngày làm việc).' }
      ],
      comments: [],
      reports: [
        { user: 'BCH Chi đoàn K65A', time: '14/12/2026 15:45', text: 'Đã bổ sung phương án phân bổ nhân sự và dự kiến nghiệm thu trước 20/04/2027.', slaDue: '16/12/2026 15:45', feedback: 'Chờ UV BCH góp ý' }
      ],
      extensions: []
    },
    {
      id: 'TT-258',
      title: 'Đăng 2 video TikTok về chuyến tham quan sinh viên tại VNG',
      assigner: 'Phạm Văn Lực',
      assignerEmail: 'phamvanluc.hcmc@ftu.edu.vn',
      assignee: 'Trần Trọng Phúc',
      assigneeEmail: 'trantrongphuc.hcmc@ftu.edu.vn',
      creator: 'Phạm Văn Lực',
      start: '25/11/2026 13:25',
      end: '03/12/2026 17:30',
      updated: '04/12/2026 14:46',
      priority: 'Bình thường',
      progress: 100,
      dueLabel: 'Đúng hạn',
      dueType: 'early',
      evaluation: 'Đạt',
      status: 'Đã hoàn thành',
      goal: 'Lan tỏa hình ảnh hoạt động sinh viên FTU HCMC.',
      desc: 'Dựng và đăng tải 2 video ngắn trên kênh TikTok chính thức của Đoàn Phân hiệu.',
      checklist: [
        { text: 'Đăng video 1', done: true },
        { text: 'Đăng video 2', done: true },
      ],
      docs: [],
      members: [
        { name: 'Phạm Văn Lực', role: 'Giao việc', views: 2, last: '04/12/2026 15:00' },
        { name: 'Trần Trọng Phúc', role: 'Thực hiện', views: 3, last: '04/12/2026 14:46' },
      ],
      activities: [{ day: 'Thứ 6 · 04/12/2026', time: '15:00', user: 'Phạm Văn Lực', text: 'Đánh giá Đạt · Hoàn thành công việc.' }],
      comments: [],
      reports: [{ user: 'Trần Trọng Phúc', time: '03/12/2026 17:00', text: 'Đã hoàn tất đăng tải cả 2 video đúng hạn.', slaDue: '05/12/2026 17:00', feedback: 'Đạt' }],
      extensions: []
    },
    {
      id: 'TH-01',
      title: 'Trình dự thảo KH tổ chức Hội nghị Tập huấn Cán bộ Đoàn - Hội - CLB',
      assigner: 'Phạm Văn Lực',
      assignerEmail: 'phamvanluc.hcmc@ftu.edu.vn',
      assignee: 'Trần Trọng Phúc',
      assigneeEmail: 'trantrongphuc.hcmc@ftu.edu.vn',
      creator: 'Phạm Văn Lực',
      start: '16/11/2026 08:48',
      end: '18/11/2026 12:00',
      updated: '19/11/2026 00:47',
      priority: 'Cao',
      progress: 100,
      dueLabel: 'Đúng hạn',
      dueType: 'early',
      evaluation: 'Đạt',
      status: 'Đã hoàn thành',
      goal: 'Trình BTV phê duyệt kế hoạch đúng tiến độ.',
      desc: 'Soạn thảo dự thảo kế hoạch theo thể thức 29-HD/TWĐTN-VP.',
      checklist: [{ text: 'Hoàn thiện dự thảo', done: true }],
      docs: [],
      members: [{ name: 'Phạm Văn Lực', role: 'Giao việc', views: 1, last: '19/11/2026' }],
      activities: [{ day: 'Thứ 5 · 19/11/2026', time: '00:47', user: 'Phạm Văn Lực', text: 'Đánh giá Đạt.' }],
      comments: [],
      reports: [],
      extensions: []
    },
    {
      id: 'DAIH-K65',
      title: 'Rà soát báo cáo Đại hội Chi đoàn K65 đợt bổ sung',
      assigner: 'Huỳnh Thị Thu Hiền',
      assignerEmail: 'htthien.dtncs2@gmail.com',
      assignee: 'BCH Chi đoàn K65C',
      assigneeEmail: 'cd.k65c@ftu.edu.vn',
      creator: 'Huỳnh Thị Thu Hiền',
      start: '10/12/2026 09:00',
      end: '16/12/2026 17:00',
      updated: '18/12/2026 10:00',
      priority: 'Bình thường',
      progress: 40,
      dueLabel: 'Quá 2 ngày',
      dueType: 'late',
      evaluation: 'Chờ duyệt',
      status: 'Đang làm',
      goal: 'Bổ sung biên bản kiểm phiếu đầy đủ.',
      desc: 'Chi đoàn K65C rà soát và gửi lại tệp văn kiện chuẩn.',
      checklist: [{ text: 'Cập nhật ngày đúng 16/12/2026', done: false }],
      docs: [],
      members: [
        { name: 'Huỳnh Thị Thu Hiền', role: 'Giao việc', views: 2, last: '18/12/2026' },
        { name: 'BCH Chi đoàn K65C', role: 'Thực hiện', views: 1, last: '16/12/2026' }
      ],
      activities: [{ day: 'Thứ 6 · 18/12/2026', time: '10:00', user: 'Hệ thống', text: 'Cảnh báo quá hạn 2 ngày · Đã gửi email nhắc nhở.' }],
      comments: [],
      reports: [],
      extensions: []
    }
  ],
  schedules: [
    { id: 'LT01', week: 'Tuần 51 (14/12/2026 - 20/12/2026)', dayGroup: 'Thứ 2', dateLabel: '14/12/2026', unit: 'Ban Thường vụ Đoàn', level: 'BTV', title: 'Họp giao ban Thường trực Đoàn Phân hiệu', attendeesText: 'Thành phần: 7 đ/c BTV, Văn phòng Đoàn Phân hiệu', time: '09:00 - 11:00', room: 'V001', lead: 'Phạm Văn Lực', leadRole: 'Bí thư Đoàn Phân hiệu', participants: [{name:'Phạm Văn Lực',role:'Bí thư ĐTN',email:'dtn.hcmc@ftu.edu.vn',phone:'0395.198.192',unit:'BTV Đoàn'},{name:'Trần Trọng Phúc',role:'UV BTV · Trưởng BTC',email:'trantrongphuc.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'Ban Tổ chức'},{name:'Phạm Tấn Hưng',role:'Phó Bí thư',email:'phamtanhung.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'BTV Đoàn'},{name:'Nguyễn Trần Minh Khôi',role:'Phó Bí thư',email:'ntmkhoi.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'BTV Đoàn'}], prep: 'Văn phòng', docs: 'Báo cáo tuần 50', note: 'Chốt nhân sự & kế hoạch 30 năm', status: 'Đã duyệt' },
    { id: 'LT02', week: 'Tuần 51 (14/12/2026 - 20/12/2026)', dayGroup: 'Thứ 2', dateLabel: '14/12/2026', unit: 'Đoàn Phân hiệu FTU HCMC', level: 'BCH', title: 'Đối thoại thường niên giữa Lãnh đạo Phân hiệu và sinh viên', attendeesText: 'Thành phần: Ban Giám đốc Phân hiệu, Bí thư ĐTN, BCH các Chi đoàn', time: '14:00 - 16:00', room: 'B001', lead: 'Nguyễn Trần Minh Khôi', leadRole: 'Phó Bí thư Đoàn Phân hiệu', participants: [{name:'Nguyễn Trần Minh Khôi',role:'Phó Bí thư',email:'ntmkhoi.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'BTV Đoàn'},{name:'Huỳnh Ngọc Anh',role:'UV BCH',email:'hnanh.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'Cụm A, C1–C4'},{name:'Nguyễn Ngọc Thanh Vy',role:'UV BCH',email:'nntvy.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'Cụm D, C5–C9'}], prep: 'Ban Truyền thông', docs: 'Kịch bản MC', note: 'Chụp ảnh, viết bài đưa tin', status: 'Đã duyệt' },
    { id: 'LT03', week: 'Tuần 51 (14/12/2026 - 20/12/2026)', dayGroup: 'Thứ 5', dateLabel: '17/12/2026', unit: 'Ban Tổ chức', level: 'BCH', title: 'Họp định kỳ Ban Tổ chức & rà soát tiến độ 60 Chi đoàn', attendeesText: 'Thành phần: Trưởng ban và toàn thể UV BCH phụ trách cụm', time: '11:30 - 13:00', room: 'V002', lead: 'Trần Trọng Phúc', leadRole: 'UV BTV · Trưởng BTC', participants: [{name:'Trần Trọng Phúc',role:'UV BTV · Trưởng BTC',email:'trantrongphuc.hcmc@ftu.edu.vn',phone:'Đang cập nhật',unit:'Ban Tổ chức'},{name:'Huỳnh Thị Thu Hiền',role:'UV UBKT',email:'htthien.dtncs2@gmail.com',phone:'Đang cập nhật',unit:'Cụm B, C, E, F'}], prep: 'BTC', docs: 'File tracking', note: 'Nhắc hạn báo cáo CTTN', status: 'Đã duyệt' },
    { id: 'LT04', week: 'Tuần 51 (14/12/2026 - 20/12/2026)', dayGroup: 'Thứ 6', dateLabel: '18/12/2026', unit: 'Chi đoàn K65A', level: 'CHI_DOAN', title: 'Sinh hoạt Chi đoàn & rà soát CTTN "Gom trang góp trí"', attendeesText: 'Thành phần: Ban Chấp hành và đoàn viên Chi đoàn K65A', time: '15:00 - 17:00', room: 'B204', lead: 'Nguyễn Thị Tâm Như', leadRole: 'Bí thư Chi đoàn K65A', participants: [{name:'Nguyễn Thị Tâm Như',role:'Bí thư K65A',email:'cd.k65a@ftu.edu.vn',phone:'Đang cập nhật',unit:'Chi đoàn K65A'}], prep: 'BCH K65A', docs: 'Slide sinh hoạt', note: 'Cần Văn phòng cấp phòng', status: 'Chờ duyệt' },
    { id: 'LT05', week: 'Tuần 51 (14/12/2026 - 20/12/2026)', dayGroup: 'Thứ 7', dateLabel: '19/12/2026', unit: 'Chi đoàn K65C', level: 'CHI_DOAN', title: 'Họp triển khai kế hoạch học kỳ II và phong trào SV5T', attendeesText: 'Thành phần: BCH K65C và cán bộ phụ trách mảng học thuật', time: '08:30 - 10:00', room: 'Online', lead: 'BCH K65C', leadRole: 'Ban Chấp hành Chi đoàn', participants: [{name:'Đại diện K65C',role:'BCH Chi đoàn',email:'Đang cập nhật',phone:'Đang cập nhật',unit:'Chi đoàn K65C'}], prep: 'Link Google Meet', docs: '—', note: 'Ghi biên bản họp', status: 'Chờ duyệt' },
  ],
  newsArticles: [
    { id: 'NW1', source: 'Đoàn Phân hiệu', time: '2 giờ trước', category: 'Hoạt động', title: 'Lễ phát động Công trình Thanh niên kỷ niệm 30 năm thành lập', summary: 'Toàn bộ 68/68 cơ sở Đoàn đồng loạt ra quân thực hiện công trình chào mừng 08.06.1996 – 08.06.2026.', likes: 48, gradient: 'linear-gradient(155deg, #0b5ed7 0%, #003d82 58%, #021d42 100%)', content: 'Ban Thường vụ Đoàn Phân hiệu chính thức phát động chuỗi Công trình Thanh niên hướng tới kỷ niệm 30 năm thành lập Phân hiệu (08/06/1996 – 08/06/2026). Các Chi đoàn chủ động đăng ký hạng mục trên mục CTTN và cập nhật tiến độ định kỳ.' },
    { id: 'NW2', source: 'Ban Tổ chức', time: '5 giờ trước', category: 'Thông báo', title: 'Triển khai hệ thống giao việc và nhắc hẹn tự động T-24h', summary: 'Áp dụng đồng bộ cho 7 BTV, 18 Ủy viên BCH và 60 Chi đoàn trên vanphongdientu.fyuhcmc.vn.', likes: 35, gradient: 'linear-gradient(155deg, #0284c7 0%, #0369a1 55%, #082f49 100%)', content: 'Từ tuần 51/2026, mọi đầu việc giao mới sẽ có nhắc hẹn trước hạn 1 ngày (T-24h) và 1 giờ (T-1h). Sau khi Chi đoàn nộp báo cáo, người giao việc phản hồi góp ý trong vòng 2 ngày làm việc.' },
    { id: 'NW3', source: 'Văn phòng Đoàn', time: '1 ngày trước', category: 'Lịch tuần', title: 'Thông báo lịch họp giao ban Thường trực & duyệt lịch tuần 52', summary: 'Các đơn vị gửi đăng ký lịch tuần trước 17:00 thứ 6 để Văn phòng tổng hợp và phê duyệt.', likes: 22, gradient: 'linear-gradient(155deg, #1d4ed8 0%, #1e3a8a 60%, #0f172a 100%)', content: 'Văn phòng Đoàn Phân hiệu nhắc các Chi đoàn và Ủy viên BCH gửi đăng ký lịch họp, sinh hoạt định kỳ trực tiếp tại mục Lịch tuần để được sắp xếp phòng họp và hỗ trợ truyền thông.' },
    { id: 'NW4', source: 'Ban Truyền thông', time: '2 ngày trước', category: 'Sự kiện', title: 'Đối thoại thường niên giữa Lãnh đạo Phân hiệu và sinh viên', summary: 'Ghi nhận hơn 300 lượt đăng ký từ các khóa K62–K65 và hệ Đào tạo quốc tế.', likes: 61, gradient: 'linear-gradient(155deg, #004699 0%, #0b5ed7 50%, #0c4a6e 100%)', content: 'Chương trình đối thoại thường niên giúp sinh viên trao đổi trực tiếp cùng Ban Giám đốc Phân hiệu và Thường trực Đoàn về học tập, rèn luyện và cơ sở vật chất.' },
    { id: 'NW5', source: 'Hội Sinh viên', time: '3 ngày trước', category: 'Phong trào', title: 'Mở cổng bình chọn gương mặt Sinh viên 5 tốt tiêu biểu năm 2026', summary: '60 Chi đoàn rà soát hồ sơ đề cử và gửi xác nhận minh chứng đúng tiến độ.', likes: 74, gradient: 'linear-gradient(155deg, #2563eb 0%, #003d82 62%, #091e3a 100%)', content: 'Hội đồng xét chọn ghi nhận nhiều hồ sơ nổi bật ở cả 5 tiêu chí: Đạo đức tốt, Học tập tốt, Thể lực tốt, Tình nguyện tốt và Hội nhập tốt.' },
    { id: 'NW6', source: 'Đoàn Phân hiệu', time: '4 ngày trước', category: 'Tập huấn', title: 'Hội nghị tập huấn Cán bộ Đoàn – Hội – CLB học kỳ II', summary: 'Trang bị kỹ năng điều hành số, tổ chức sự kiện và báo cáo công tác Đoàn.', likes: 43, gradient: 'linear-gradient(155deg, #0369a1 0%, #0048b4 55%, #001d4a 100%)', content: 'Chương trình tập huấn dành cho toàn thể Ủy viên BCH, Bí thư và Phó Bí thư 60 Chi đoàn nhằm nâng cao hiệu quả triển khai công tác trong năm học mới.' }
  ],
  directory: [
    { id: 'DB01', group: 'BTV', name: 'Phạm Văn Lực', role: 'Bí thư Đoàn Phân hiệu', dob: 'Đang cập nhật', phone: '0395.198.192', email: 'dtn.hcmc@ftu.edu.vn', mssv: 'Cán bộ' },
    { id: 'DB02', group: 'BTV', name: 'Nguyễn Trần Minh Khôi', role: 'Phó Bí thư Đoàn Phân hiệu', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'ntmkhoi.hcmc@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB03', group: 'BTV', name: 'Phạm Tấn Hưng', role: 'Phó Bí thư Đoàn Phân hiệu', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'phamtanhung.hcmc@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB04', group: 'BTV', name: 'Trần Trọng Phúc', role: 'UV BTV · Trưởng Ban Tổ chức', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'trantrongphuc.hcmc@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB05', group: 'BTV', name: 'Nguyễn Nhật Quang', role: 'UV BTV Đoàn Phân hiệu', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'Đang cập nhật', mssv: 'Đang cập nhật' },
    { id: 'DB06', group: 'BTV', name: 'Trịnh Thị Mỹ Hằng', role: 'UV BTV Đoàn Phân hiệu', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'Đang cập nhật', mssv: 'Đang cập nhật' },
    { id: 'DB07', group: 'BTV', name: 'Bùi Nhật Ánh', role: 'UV BTV · Chủ tịch HSV', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'Đang cập nhật', mssv: 'Đang cập nhật' },
    { id: 'DB08', group: 'BCH', name: 'Huỳnh Ngọc Anh', role: 'UV BCH · Phụ trách Cụm A, C1–C4', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'hnanh.hcmc@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB09', group: 'BCH', name: 'Nguyễn Ngọc Thanh Vy', role: 'UV BCH · Phụ trách Cụm D, C5–C9', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'nntvy.hcmc@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB10', group: 'BCH', name: 'Huỳnh Thị Thu Hiền', role: 'UV UBKT · Cụm B, C, E, F, ĐTQT', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'htthien.dtncs2@gmail.com', mssv: 'Đang cập nhật' },
    { id: 'DB11', group: 'BCH', name: 'Đinh Ngọc An', role: 'UV BCH · Phụ trách K62C', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'Đang cập nhật', mssv: 'Đang cập nhật' },
    { id: 'DB12', group: 'VAN_PHONG', name: 'Văn phòng Đoàn Phân hiệu', role: 'Bộ phận phê duyệt lịch tuần (Phòng V001)', dob: '—', phone: '0395.198.192', email: 'dtn.hcmc@ftu.edu.vn', mssv: '—' },
    { id: 'DB13', group: 'CHI_DOAN', name: 'Nguyễn Thị Tâm Như', role: 'Bí thư Chi đoàn K65A', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'cd.k65a@ftu.edu.vn', mssv: 'Đang cập nhật' },
    { id: 'DB14', group: 'CHI_DOAN', name: 'Đại diện BCH Chi đoàn K65C', role: 'Ban Chấp hành Chi đoàn K65C', dob: 'Đang cập nhật', phone: 'Đang cập nhật', email: 'Đang cập nhật', mssv: 'Đang cập nhật' }
  ],
  newsIndex: 0,
  dirFilter: 'ALL',
  dirSearch: '',
  schedWeek: 'Tuần 51 (14/12/2026 - 20/12/2026)',
  schedViewMode: 'week',
  schedRoomFilter: 'ALL',
  backendTab: 'theme',
  activeArticleId: null,
  newsCatFilter: 'Tất cả',
  newsSearch: '',
  notifications: [
    { title: 'Nhắc việc T-24h (Email + GCal)', body: 'THIDUA5 sắp đến hạn ngày 21/12/2026 17:30.', time: 'Hôm nay 08:30' },
    { title: 'SLA góp ý báo cáo (2 ngày làm việc)', body: 'CTTN-K65A đã gửi báo cáo, chờ Huỳnh Ngọc Anh góp ý.', time: '18/12/2026' },
    { title: '2 lịch tuần đang chờ Văn phòng duyệt', body: 'Chi đoàn K65A và K65C vừa gửi đăng ký lịch tuần.', time: '18/12/2026' },
  ]
};

