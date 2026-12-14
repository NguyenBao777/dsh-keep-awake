# Deploy Version Badge & Backend Health Check Protocol

Quy chuẩn bắt buộc đối với mọi dự án có giao diện người dùng (Web / Frontend / Desktop / Mobile UI) nhằm nhận diện tức thì phiên bản đang chạy trên môi trường triển khai và trạng thái sống của dịch vụ Backend.

---

## 1. Vị Trí & Nguyên Tắc Hiển Thị (`VersionBadge`)

1. **Vị trí cố định**: Luôn đặt tại **góc trái dưới màn hình** (`fixed bottom-2.5 left-3 z-50` hoặc tương đương).
2. **Không cản trở thao tác**: Thiết lập `pointer-events: none` (trừ khi có tooltip chi tiết khi hover nếu cần) và `user-select: none` để không che khuất nút bấm hay cản trở thao tác bàn phím/chuột của người dùng.
3. **Đồng bộ tự động lúc Build (Zero-Stale Metadata)**:
   - Tuyệt đối không hardcode chuỗi ngày giờ hay mã commit thủ công trong component.
   - Phải trích xuất tự động tại thời điểm build (qua `vite.config.ts`, `next.config.*`, `webpack`, hoặc biến môi trường CI/CD như `VERCEL_GIT_COMMIT_SHA`, `CI_COMMIT_SHORT_SHA`, `GITHUB_SHA` kèm fallback `git rev-parse --short HEAD`):
     - `v<SemVer>`: Đọc từ `package.json` (`version`) — chủ động tăng version ở mỗi đợt nâng cấp tính năng.
     - `#<commit_sha>`: 7 ký tự đầu của mã Git commit.
     - `<HH:mm DD/MM>`: Thời điểm build hiển thị theo múi giờ địa phương.

---

## 2. Quy Tắc Chấm Tròn Health Check Khi Dự Án Có Sử Dụng Backend

### Trường hợp A: Dự án KHÔNG có Backend (Static / Pure Client / Local-First chưa bật Cloud)
- Chỉ hiển thị thông tin phiên bản gọn nhẹ:
  ```text
  v0.2.1 · #d776da3 · 14:10 13/11
  ```
- **Không** gắn chấm xanh tĩnh giả để tránh gây hiểu nhầm rằng hệ thống đã kết nối máy chủ.

### Trường hợp B: Dự án CÓ sử dụng Backend (REST API, GraphQL, WebSocket, Supabase, Firebase, BaaS...)
- **BẮT BUỘC** hiển thị **Chấm Tròn Trạng Thái Kết Nối (Health Check Dot)** nằm ngay bên trái số phiên bản:
  ```text
  🟢 v0.2.1 · #d776da3 · 14:10 13/11
  ```
- **Bảng trạng thái màu sắc chuẩn**:
  | Trạng thái | Màu sắc hiển thị | Ý nghĩa kỹ thuật |
  | :--- | :--- | :--- |
  | **Healthy (Online)** | **Chấm Xanh Lá** (`#10B981`, kèm hiệu ứng glow nhẹ) | Endpoint Health Check của Backend / Cloud DB phản hồi thành công (`HTTP 200 OK`) |
  | **Checking (Connecting)** | **Chấm Vàng Hổ Phách** (`#F59E0B`, nhấp nháy `animate-pulse`) | Đang thực hiện kiểm tra kết nối lần đầu hoặc đang kết nối lại |
  | **Unhealthy (Offline)** | **Chấm Đỏ Cảnh Báo** (`#EF4444` / `#F43F5E`) | Backend không phản hồi, lỗi `5xx`, quá thời gian chờ (`timeout`), hoặc thiếu cấu hình kết nối |

- **Quy tắc kỹ thuật cho Endpoint & Polling**:
  1. **Phía Backend**: Nếu dự án tự phát triển Backend (Node.js/Express/NestJS, FastAPI/Django, Go, .NET, Spring...), Agent **BẮT BUỘC** tạo sẵn route nhẹ `GET /health` hoặc `GET /api/health` (không yêu cầu đăng nhập token, phản hồi nhanh `< 100ms` dạng `{ "status": "ok", "timestamp": "..." }`). Nếu dùng Supabase/Firebase/BaaS, thực hiện ping nhẹ tới endpoint kiểm tra kết nối hợp lệ của dịch vụ đó.
  2. **Phía Frontend**:
     - Gọi kiểm tra ngay khi khởi tạo ứng dụng (`onMount`) với `AbortController` giới hạn timeout tối đa `5000ms`.
     - Lặp lại kiểm tra nhẹ định kỳ mỗi `30s–60s` hoặc khi người dùng quay lại tab (`document.visibilityState === 'visible'`), tuyệt đối không gọi dồn dập gây tốn tài nguyên server.
