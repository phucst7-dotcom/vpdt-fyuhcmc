# Văn phòng điện tử Đoàn Phân hiệu FTU HCMC (`vanphongdientu.fyuhcmc.vn`)

Cấu trúc mã nguồn đã được tách gọn thành từng file riêng biệt, **không cần build**, có thể đưa thẳng lên **GitHub** và tự động chạy trên **Vercel**.

## Cấu trúc thư mục

```text
vpdt-fyuhcmc/
├── index.html                        # Khung HTML chính (Login, Header, Footer, Modal, AI Drawer)
├── css/
│   └── styles.css                    # Toàn bộ giao diện CSS (Apple Glassmorphism, ánh sáng, Word editor)
├── assets/
│   ├── logo-30nam.png                # Biểu trưng 30 năm trong suốt
│   ├── bg-login.jpg                  # Hình nền Hero & màn hình đăng nhập
│   └── me-avatar.jpg                 # Ảnh đại diện trợ lý "Mê biết tuốt"
└── js/
    ├── 01-data-and-config.js         # Vai trò, tài khoản mặc định, dữ liệu mẫu & state
    ├── 02-core-utils.js              # localStorage, phân quyền, toast, modal, GCal/ICS & Email Webhook
    ├── 03-auth-and-nav.js            # Đăng nhập/đăng xuất, điều hướng, pill active & cuộn header mượt
    ├── 04-news-and-home.js           # Trang chủ, Carousel tin tức 2s, Tin tức & trang đọc bài
    ├── 05-tasks.js                   # Quản lý Công việc, biểu đồ Chart.js & chi tiết 6 tab
    ├── 06-schedule-cttn-org-accounts.js # Lịch tuần, CTTN, Danh bạ & Quản lý Tài khoản
    ├── 07-backend.js                 # Trang quản trị Backend CMS
    ├── 08-news-editor-and-profile.js # Trình soạn thảo kiểu Word, Thông tin cá nhân & Avatar
    └── 09-ai-and-effects.js          # Trợ lý AI "Mê biết tuốt" (Gemini + Search), hiệu ứng chuột & khởi động
```

## Cách đưa lên GitHub (Vercel tự cập nhật)

1. Giải nén file **`vpdt-fyuhcmc.zip`**.
2. Vào repo **`vpdt-fyuhcmc`** trên GitHub → chọn **Add file → Upload files**.
3. Kéo **toàn bộ nội dung bên trong thư mục `vpdt-fyuhcmc/`** (`index.html`, `README.md`, thư mục `css/`, `js/`, `assets/`) thả vào GitHub.
4. Bấm **Commit changes** — Vercel sẽ tự động triển khai bản mới sau ~30 giây.

> Lưu ý: Để sửa giao diện/màu sắc, mở `css/styles.css`. Muốn sửa phần nào (ví dụ Tin tức, Công việc, Hồ sơ cá nhân, AI...), chỉ cần mở đúng file `js/0x-....js` tương ứng.
