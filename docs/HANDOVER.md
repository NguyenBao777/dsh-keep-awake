# HANDOVER

## Trạng thái hiện tại
- Đã import bộ rule/skill cho AI agent từ `agent-helper`.
- Đã viết plugin `dsh-keep-awake` cho DeepSeek Harness:
  - `src/controller.ts`: đếm agent đang chạy, hẹn giờ nhả.
  - `src/inhibitor.ts`: lệnh chặn sleep theo hệ điều hành (caffeinate / SetThreadExecutionState / systemd-inhibit).
  - `src/index.ts`: plugin Cordis, schema config, lắng nghe `agent/status` và `agent/disposed`.
  - `cordis.patch.yml`, `package.json` (`dsh.bundle`), `README.md`, `docs/FRS.md`.
  - 17 unit test (vitest) pass; type-check và build pass.
- `lib/` đã build được commit, bỏ script `prepare`: dán link `https://github.com/NguyenBao777/dsh-keep-awake` vào Plugins → Add plugin là cài được, không cần cấp quyền chạy script. Đã thử `pnpm add <link>` và nạp plugin vào Cordis thành công.
- Sau khi sửa `src/` phải `pnpm run build` và commit lại `lib/` (`pnpm run check:lib` để kiểm tra).

- Bản 0.2.0 (chưa publish): switch "Keep computer awake" trong Settings → General.
  - Host: trường volatile `enabled` (src/index.ts), `AwakeController.setEnabled` (src/controller.ts), nghe `loader/volatile-update`.
  - Giao diện: `client/client.js` (định dạng lazy-CJS viết tay), đăng ký slot `settings.general.item` qua `configForms.whileServed(['keep-awake'])`, 9 ngôn ngữ.
  - Đã chạy thật trên DSH 0.2.2-rc.3 (cài từ tarball, mở web UI bằng Playwright): switch hiện, đổi ngôn ngữ đúng, tắt thì lưu `enabled: false`. Ảnh: `tests/reports/evidence/`.
  - Bài học: sửa `src/` phải `pnpm run build` và commit `lib/`; đã thêm test `tests/lib-sync.spec.ts` để bắt lỗi này.

- Bản 0.3.0 (chưa publish): switch bật là giữ máy thức luôn, không cần agent chạy (giống Antigravity).
  - `mode` được thay bằng `onlyWhileAgentRuns` (mặc định `false`); khoá `mode` cũ trong profile bị bỏ qua.
  - Đã chạy thật trên DSH 0.2.2-rc.3 (`dsh web`, profile còn `mode: while-running`): helper chạy ngay khi mở, tắt/bật switch thì dừng/chạy lại. Ảnh: `tests/reports/evidence/general-switch-always-on.png`.
  - Windows có Modern Standby: máy ngủ khi màn hình tắt dù đã chặn sleep → cần `keepDisplayAwake: true`. Chưa có switch riêng cho mục này trong giao diện (đã đề xuất, user chưa trả lời).
  - User chạy bản web bằng tiến trình riêng (`dsh web`, profile `web`): phải cài plugin riêng cho profile đó.

- Kết quả chẩn đoán trên máy user (Windows, UTC+7, 15/12/2026):
  - Máy dùng S3, KHÔNG phải Modern Standby → giả thuyết Modern Standby trước đó sai.
  - Bản 0.3.0 ở profile `desktop`: tiến trình helper `powershell.exe` (DshKeepAwake) đang chạy khi không có agent.
  - Lần ngủ cuối (Event 42, "System Idle") lúc 1:43 sáng = 18:43Z, trước khi có 0.3.0 (commit 258a38d lúc ~19:00Z). Sau đó không có lần ngủ nào; sự kiện lúc 2:02 và 3:25 là Windows Hello mở khóa (NgcIso), tức màn hình tắt + khóa, không phải ngủ.
  - Bản web của user dùng profile `remote` (không phải `web`), đang là 0.2.0 → cần cập nhật.
  - Nhật ký 12 giờ (17:44 → 1:43 sáng, khi còn 0.2.0): cứ ~15,5 phút máy ngủ "System Idle", 8 giây sau bị thiết bị USB đánh thức, ~1 phút sau Wi-Fi ngắt (8003) và chỉ nối lại ở lần thức kế tiếp → bản web không vào được. Từ 1:43 sáng (đã có 0.3.0) không còn lần ngủ hay ngắt Wi-Fi nào.
  - Chưa chạy `powercfg /requests` bằng quyền Admin. `Get-NetAdapterPowerManagement` lỗi 31 (có card mạng hỏng/ảo).
  - Cần user kiểm chứng: khóa máy, truy cập web từ xa, rồi chạy lại lệnh xem nhật ký.

- Bản 0.3.2: sửa lỗi helper Windows "chạy mà không giữ". Script cũ gặp lỗi Add-Type/SetThreadExecutionState vẫn lặp chờ, stderr bị bỏ → tiến trình còn nhưng không giữ gì. Đã chứng minh bằng PowerShell 7.4 thật (script cũ lặp tới timeout; script mới thoát code 1 kèm lỗi).
  - Mới: `$ErrorActionPreference='Stop'`, kiểm tra giá trị trả về, stderr ghi vào log DSH, tự khởi động lại helper (30 s, gấp đôi tới 5 phút) khi switch còn bật.
  - Đã kiểm chứng trên máy user (15/12/2026): Add-Type + SetThreadExecutionState chạy được (trả về 2147483648); `powercfg /requests` (Admin) có `powershell.exe` trong mục SYSTEM khi DSH mở → plugin 0.3.x đang giữ máy thức trên Windows thật.
  - 0.3.2 chưa publish (chỉ là gia cố, không bắt buộc). Profile `remote` của user còn 0.2.0.

## Quyết định kỹ thuật vừa chốt
- Xem Decision Log trong `docs/FRS.md`.

## Bước tiếp theo (Next Steps)
- Chạy thử thật trên macOS / Windows / Linux desktop với dsh (container cloud không có systemd nên chưa kiểm được hành vi thật).
- Gói npm có tên `@elixir03/dsh-keep-awake` (tên `dsh-keep-awake` không scope đã thuộc tác giả `bearice`). Đã publish bản 0.1.0 lên npm (14/12/2026) bằng tài khoản `elixir03` (cần 2FA khi publish). Cài bằng cách gõ `@elixir03/dsh-keep-awake` trong Plugins → Add plugin.
- Nhánh chính là `develop` (không dùng `main`). Cần đổi default branch của repo sang `develop` trong GitHub Settings → Branches (agent không có quyền đổi).
- Có thể thêm CI (GitHub Actions) chạy type-check + test.
- Bản 0.1.1 (đã publish, là `latest` trên npm): hạ yêu cầu xuống DSH >= 0.2.0 (user chạy 0.2.2-rc.3, bản 0.1.0 bị từ chối vì yêu cầu >= 0.3.0).
- Phát hành bản mới: tăng `version` trong `package.json`, `pnpm run build`, commit `lib/`, push `develop`, rồi user chạy `npm.cmd publish` trên Windows (PowerShell chặn `npm.ps1`).
- Cần user publish 0.2.0 (`npm.cmd publish`), sau đó trong app: Plugins → bấm vào plugin → mục Versions → Update (cài từ npm nên có nút Update; nếu không thấy thì Refresh, hoặc gỡ và cài lại).
- Chưa kiểm chứng thực tế trên máy user rằng máy không sleep khi agent chạy (Windows: `powercfg /requests`).
