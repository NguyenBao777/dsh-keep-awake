# FRS — @elixir03/dsh-keep-awake

## 1. Mục tiêu

Plugin cho DeepSeek Harness (dsh) giữ máy tính không sleep suốt lúc DSH mở và switch bật (giống nút keep-awake của các app desktop), để các tác vụ dài không bị ngắt khi người dùng rời máy.

## 2. Yêu cầu chức năng

| Mã | Yêu cầu |
| --- | --- |
| FR-0 | Mặc định (từ 0.3.0): switch bật thì giữ máy thức ngay khi plugin nạp, không phụ thuộc agent. |
| FR-1 | Với `onlyWhileAgentRuns: true`: khi có ít nhất một agent ở trạng thái `running`, máy không được sleep. |
| FR-2 | Khi agent cuối cùng về `idle` (hoặc bị huỷ), sau `releaseDelayMs` thì nhả, cho phép máy sleep bình thường. |
| FR-3 | Agent chạy lại trong thời gian chờ thì tiếp tục giữ, không nhả rồi giữ lại. |
| FR-4 | Khoá `mode` của bản 0.2 bị bỏ qua, để giá trị `while-running` cũ lưu trong profile không làm mất hành vi mặc định mới. |
| FR-5 | Tuỳ chọn `keepDisplayAwake` giữ cả màn hình sáng. |
| FR-6 | Gỡ/tắt plugin thì nhả ngay. dsh crash thì tiến trình phụ tự thoát (theo dõi PID). |
| FR-8 | Switch bật/tắt trong Settings → General (dưới "Show coding view"), hiển thị theo ngôn ngữ của DSH; tắt thì nhả ngay, trạng thái lưu vào profile. |
| FR-7 | Hỗ trợ macOS, Windows, Linux (systemd). Nền tảng khác: cảnh báo một lần, không làm gì. |

## 3. Luồng xử lý

```mermaid
flowchart TD
  S[Plugin nạp / switch bật] --> T{onlyWhileAgentRuns?}
  T -- Không --> C
  T -- Có --> A
  U[Switch tắt] --> I
  A[agent/status running] --> B{Đang giữ?}
  B -- Chưa --> C[Chạy tiến trình chặn sleep]
  B -- Rồi --> D[Huỷ hẹn giờ nhả nếu có]
  E[agent/status idle / agent/disposed] --> F{Còn agent running?}
  F -- Còn --> G[Giữ tiếp]
  F -- Hết --> H[Hẹn giờ releaseDelayMs]
  H --> I[Dừng tiến trình chặn sleep]
```

## 4. Tiêu chí chấp nhận

- Trên DSH 0.2.2-rc.3 thật: switch hiện trong General, đổi ngôn ngữ thì nội dung đổi theo, bấm tắt thì profile lưu `enabled: false` (ảnh trong `tests/reports/evidence/`).
- Trên DSH 0.2.2-rc.3 thật, profile còn lưu `mode: while-running`: mở `dsh web` là tiến trình chặn sleep chạy ngay, không có agent; tắt switch thì dừng, bật lại thì chạy lại (ảnh `general-switch-always-on.png`).
- `lib/` khớp với bản build mới của `src/` (test `lib-sync`).

- Unit test cho bộ đếm agent, hẹn giờ nhả, lệnh theo từng hệ điều hành và vòng đời plugin trên Cordis thật đều pass.
- Gói npm chỉ chứa `lib/`, `cordis.patch.yml`, `package.json`.

## 5. Decision Log

| Ngày | Quyết định | Lý do |
| --- | --- | --- |
| 14/12/2026 | Dùng `agent/status` thay vì `session/event` `turn/*` | `agent/status` báo đúng `running`/`idle` của driver, gồm cả trường hợp hàng đợi. |
| 14/12/2026 | Dùng tiến trình phụ của hệ điều hành, không thêm native addon | Không cần build native, chạy được trên cả 3 nền tảng. |
| 14/12/2026 | Mặc định `while-running`, `releaseDelayMs = 60000`, không giữ màn hình | Ít ảnh hưởng nhất tới pin/màn hình; người dùng có thể đổi qua config. |
| 14/12/2026 | Lắng nghe sự kiện agent không định kiểu, chỉ peer-depend `cordis` và `schemastery` | Không ghim phiên bản `@deepseek-ai/dsh-agent`. |
| 14/12/2026 | Đổi tên gói npm thành `@elixir03/dsh-keep-awake` | Tên `dsh-keep-awake` trên npm đã thuộc tác giả khác (`bearice`); cài bằng tên gói ngắn gọn trong Add plugin. |
| 14/12/2026 | Dùng scope `@elixir03` | Khớp với tài khoản npm `elixir03` của user. |
| 14/12/2026 | Hỗ trợ DSH từ 0.2.0 (`engines.dsh >=0.2.0-0`), bản 0.1.1 | Máy user chạy DSH 0.2.2-rc.3; `agent/status` và `agent/disposed` đã có từ 0.2.0-rc.1, test pass với cordis 4.0.4/4.1.0 và schemastery 3.18.4/3.19.0. |
| 14/12/2026 | Bản 0.2.0: switch trong Settings → General thay cho sửa file cấu hình | User muốn bật/tắt đơn giản như app Antigravity, ngôn ngữ theo DSH. Dùng trường volatile `enabled` (DSH tự lưu vào profile) và đăng ký vào slot `settings.general.item`. |
| 14/12/2026 | `client/client.js` viết tay theo định dạng lazy-CJS, chỉ dùng `react` và `@deepseek-ai/dsh-client-ui-primitives` | Không cần bundler khi cài; dùng đúng component `Switch` của DSH nên giao diện giống các dòng có sẵn. |
| 14/12/2026 | Từ 0.3.0: mặc định giữ máy thức suốt lúc switch bật, không phụ thuộc agent; thay `mode` bằng `onlyWhileAgentRuns` (mặc định `false`) | User muốn giống Antigravity: mở là giữ thức. Đổi tên khoá vì profile đã lưu `mode: while-running` khi user bấm switch ở bản 0.2. |
| 15/12/2026 | Helper Windows phải thoát khi gọi API lỗi, ghi stderr vào log, và plugin tự khởi động lại helper (30 s → 5 phút) | Helper cũ lỗi im lặng: tiến trình vẫn chạy nhưng không giữ máy thức. |
