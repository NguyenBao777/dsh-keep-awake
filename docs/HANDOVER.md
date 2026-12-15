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

- Đã kiểm chứng trên máy user (15/12/2026): Add-Type + SetThreadExecutionState chạy được (trả về 2147483648); `powercfg /requests` (Admin) có `powershell.exe` trong mục SYSTEM khi DSH mở → plugin 0.3.x đang giữ máy thức trên Windows thật.
- Bản 0.3.2 (helper tự khởi động lại, ghi stderr) đã bị gỡ (git revert) theo yêu cầu user: không tự thêm/thay đổi tính năng khi user chưa chốt. Bản hiện tại là 0.3.1. Profile `remote` của user còn 0.2.0.

- Nhật ký 1:40 → ~5:45 sáng 15/12 (máy user): KHÔNG có lần ngủ nào sau 1:43; helper PID 10484 chạy liên tục từ 02:04:54. Bản web mất kết nối vì Wi-Fi bị ngắt lúc 05:40:21 (8003, "policy disabling auto connect on this interface") và không tự nối lại — lỗi mạng, không phải máy ngủ. Đang chờ user gửi `netsh wlan show profile name="PHOENIX"`, `Get-NetAdapter`, `netsh wlan show interfaces`.
- Cài đặt ngủ: Sleep after AC 15 phút / DC 10 phút, Hibernate after 3 giờ.

- Kết luận (15/12/2026): bản web của user đi qua Cloudflare Tunnel (service `cloudflared`, metrics tại 127.0.0.1:20241). Tunnel tự nối lại sau mỗi lần máy thức (201 lần register thành công, không lỗi). Nguyên nhân web mất kết nối = máy ngủ ("System Idle", 15 phút) khi còn bản 0.2.0. Lần ngủ cuối 1:43 sáng; sau khi có 0.3.x không còn lần ngủ nào.
- Khi user báo lỗi lại: xin giờ xảy ra + kết quả `Invoke-WebRequest http://127.0.0.1:20241/ready` và sự kiện 42 gần nhất.

- Lỗi 401 trên bản web (deepseekharness.elixirdev.click qua Cloudflare Tunnel, 1 replica): KHÔNG liên quan keep-awake. Nguyên nhân đã tái hiện bằng Chromium + DSH 0.2.2-rc.3 thật: cookie đăng nhập DSH là `SameSite=Strict`; mở link `?token=` từ trang khác (Gmail) → cookie được lưu nhưng không được gửi trong lượt điều hướng đó và các lần reload của nó → 401. Gõ địa chỉ trực tiếp (không token) → 200, reload → 200. Cách tránh: sau khi mở link một lần, mở lại bằng cách gõ địa chỉ / bookmark.

- Repo riêng `NguyenBao777/dsh-video-director` (private, nhánh `develop`): bản port Video Director của chiphoton sang DSH 0.2.2-rc.3, tên npm `@elixir03/dsh-video-director` 0.1.0. Đã qua typecheck, 564 test, 22 bài kiểm tra API DSH, và mở được canvas trong DSH 0.2.2-rc.3 thật. Chưa thử tạo media thật / chat agent / Windows. Chờ user build + `npm.cmd publish`.
- `@elixir03/dsh-browser-playwright` 0.1.0 đã được user publish lên npm (15/12/2026).
- Plugin mới `@elixir03/dsh-remote-web` 0.1.0 (user đã duyệt, có gửi mail): thay icon/tiến trình `dsh web` riêng của user. Chạy trong app desktop, mở cổng cố định `127.0.0.1:3080` cho cloudflared (đổi Host/Origin cùng nguồn sang loopback), gửi mail link đăng nhập mỗi lần mở app qua SMTP Gmail, công tắc "Truy cập từ xa" ở Settings → General. Link mở từ mail được "nảy" lại cùng nguồn nên không còn 401 do cookie SameSite=Strict. Mã nguồn ở repo private `NguyenBao777/dsh-remote-control` (nhánh `develop`, mặc định); tên gói npm vẫn là `@elixir03/dsh-remote-web`. Chờ user publish. Đã test: 5 unit test, E2E Chromium với DSH 0.2.2-rc.3 thật (401 khi chưa đăng nhập, link từ trang khác → 200, reload 200, websocket ổn, cross-site → 403, công tắc tắt/mở cổng, mail tới SMTP giả). Chưa test trên Windows/app desktop thật/Gmail thật.

- Kiểm tra DSH 0.3.0-rc.2 (15/12/2026, user có máy mới cài bản này): keep-awake 0.3.0 cài + chạy được (hàng General hiện, helper chạy); browser-playwright 0.1.0 cài được (engines `<0.3.0` vẫn nhận bản rc, sẽ bị chặn khi ra 0.3.0 chính thức; chức năng chưa thử với model); video-director 0.1.0 bị từ chối (engines khóa đúng 0.2.2-rc.3); remote-web phải sửa (0.3 bỏ `connection.authenticatedUrl`, link lấy qua event `webserver/entry-url`, đợi plugin token khởi động) — đã sửa, test E2E pass trên 0.3.0-rc.2, push `dsh-remote-control`.

- Trạng thái 15/12/2026 cuối ngày:
  - `@elixir03/dsh-remote-control` 0.1.0 ĐÃ publish (repo `NguyenBao777/dsh-remote-control`, `develop` @ `15ba4cc`): form cấu hình trong Settings → General, mọi field volatile, chạy DSH 0.2.2-rc.3 + 0.3.0-rc.2.
  - `@elixir03/dsh-video-director` 0.2.0 (DSH 0.3.0-rc.2) đã push `develop` @ `15ea758` (đã merge 0.1.1 sửa title bar Windows của phiên khác); user đang build/publish. Máy DSH 0.2.2 dùng 0.1.1.
  - `@elixir03/dsh-browser-playwright` 0.2.0 (deps 0.3.0-rc.2, engines `>=0.3.0-0 <0.4.0`) ở repo private `NguyenBao777/dsh-browser-playwright` (`develop` @ `58d39a9`; commit trước là bản 0.1.0 cho DSH 0.2.2). Chờ user publish.
- remote-control 0.1.1 (15/12/2026, user duyệt "sửa phần nội dung và trạng thái"; KHÔNG đổi người gửi/tiêu đề): mail có khung "DeepSeek Harness đã sẵn sàng!", Lúc, `Trạng thái: Web (<port>): OK|Lỗi` (gọi thật DSH qua cổng tunnel, <500 = OK), nút "Mở DeepSeek Harness ngay", link. Commit `fbc76d5` trên `develop`, 10/10 test, E2E DSH 0.3.0-rc.2 thật + SMTP giả ra `Web (3080): OK`; ảnh `tests/reports/evidence/login-mail.png`. CHỜ user publish 0.1.1. User đã nhận mail thật từ Gmail (bản 0.1.0) trên máy mới.
  - Đã xác nhận: app desktop DSH 0.3 ẩn mục Settings → Remote connection (`if ('dshDesktop' in globalThis) return`) và không duyệt pairing được; token chỉ nằm trong RAM. Không có mail thì không lấy được token. Đã đề xuất ghi link ra file `remote-control-link.txt` — user CHƯA chốt, đừng làm.
- VIỆC CHỜ (user: "ghi nhận đi sửa sau"): video-director lỗi Windows `Could not cache workflow changes: EPERM ... rename project.json.<uuid>.tmp -> project.json`. Nguyên nhân: `#atomicJson` (`src/project-store.js:914`) rename 1 lần, Windows từ chối khi Defender/indexer/backup đang mở file đích. Ghi đã được xếp hàng theo project nên không phải ghi chồng. Cách sửa đã đề xuất: helper rename thử lại khi EPERM/EACCES/EBUSY (backoff, tối đa vài giây) cho project-store, project-folders, asset-layout, storage, codex-model-catalog; thêm test; bản 0.2.1. Tạm thời: loại trừ `C:\Users\baonqb\.dsh` khỏi Defender. Chỉ làm khi user bảo.
- Tên/avatar mất sau khi mở lại DSH 0.3: do DSH (gói `deepseek-account`, profile chỉ giữ trong RAM, gọi lại `/auth-api/v0/users/current` lỗi thì hiện "Signed in to DeepSeek"), không liên quan plugin. Chờ user báo số dư trong Settings → Account có hiện không.
- VIỆC TIẾP THEO (user yêu cầu, làm khi quota reset): viết lại remote-control bằng TypeScript cho đồng bộ keep-awake:
  - `src/*.ts` (index, proxy, mail) build ra `lib/` bằng `tsc` (giống keep-awake: `tsconfig.build.json`, script `build`, `type-check`, `check:lib`), commit `lib/`.
  - Giữ nguyên hành vi + API config (id `remote-control`, các field volatile), giữ `client/client.js` viết tay.
  - Test: chuyển `test/proxy.test.js` sang vitest hoặc giữ `node --test` trên `lib/`; chạy lại E2E Chromium trên DSH 0.2.2-rc.3 và 0.3.0-rc.2 (script mẫu ở scratchpad: `rw-e2e-030.cjs`, `rw-toggle-030.cjs`, `rc-form.cjs`).
  - Tăng version 0.1.1, hướng dẫn user `npm.cmd run build` rồi `npm.cmd publish --access public`.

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
