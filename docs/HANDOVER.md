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

## Quyết định kỹ thuật vừa chốt
- Xem Decision Log trong `docs/FRS.md`.

## Bước tiếp theo (Next Steps)
- Chạy thử thật trên macOS / Windows / Linux desktop với dsh (container cloud không có systemd nên chưa kiểm được hành vi thật).
- Gói npm có tên `@elixir03/dsh-keep-awake` (tên `dsh-keep-awake` không scope đã thuộc tác giả `bearice`). Đã publish bản 0.1.0 lên npm (14/12/2026) bằng tài khoản `elixir03` (cần 2FA khi publish). Cài bằng cách gõ `@elixir03/dsh-keep-awake` trong Plugins → Add plugin.
- Nhánh chính là `develop` (không dùng `main`). Cần đổi default branch của repo sang `develop` trong GitHub Settings → Branches (agent không có quyền đổi).
- Có thể thêm CI (GitHub Actions) chạy type-check + test.
- Bản 0.1.1 (đã publish, là `latest` trên npm): hạ yêu cầu xuống DSH >= 0.2.0 (user chạy 0.2.2-rc.3, bản 0.1.0 bị từ chối vì yêu cầu >= 0.3.0).
- Phát hành bản mới: tăng `version` trong `package.json`, `pnpm run build`, commit `lib/`, push `develop`, rồi user chạy `npm.cmd publish` trên Windows (PowerShell chặn `npm.ps1`).
- Chưa kiểm chứng thực tế trên máy user rằng máy không sleep khi agent chạy (Windows: `powercfg /requests`).
