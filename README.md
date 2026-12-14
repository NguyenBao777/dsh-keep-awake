# dsh-keep-awake

Plugin cho [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh): giữ máy tính không ngủ (sleep) trong lúc agent đang chạy, rồi tự nhả khi agent rảnh.

## Cách hoạt động

- Lắng nghe sự kiện `agent/status` (`running` ⇄ `idle`) và `agent/disposed` của dsh.
- Khi có ít nhất một agent `running`, plugin chạy một tiến trình phụ của hệ điều hành để chặn sleep:

  | Hệ điều hành | Cơ chế |
  | --- | --- |
  | macOS | `caffeinate -i` (`-di` nếu giữ cả màn hình) |
  | Windows | PowerShell gọi `SetThreadExecutionState(ES_CONTINUOUS \| ES_SYSTEM_REQUIRED [\| ES_DISPLAY_REQUIRED])` |
  | Linux | `systemd-inhibit --what=sleep` (`idle:sleep` nếu giữ cả màn hình) |

- Khi agent cuối cùng về `idle`, plugin chờ thêm `releaseDelayMs` rồi mới nhả, để khoảng nghỉ ngắn giữa các lượt không làm máy ngủ.
- Tiến trình phụ luôn theo dõi PID của dsh: nếu dsh bị crash, máy không bị kẹt ở trạng thái thức.
- Nền tảng không hỗ trợ, hoặc không có lệnh phụ trợ (ví dụ Linux không có systemd): plugin ghi cảnh báo và không làm gì.

## Cài đặt

Từ npm (sau khi publish):

```bash
dsh plugin --profile default add dsh-keep-awake
```

Từ GitHub (cần cho phép chạy script `prepare` để build):

```bash
dsh plugin --profile default add github:NguyenBao777/dsh-keep-awake
```

Lần `add` đầu sẽ báo lỗi build; thêm vào `pnpm-workspace.yaml` của profile:

```yaml
allowBuilds:
  dsh-keep-awake: true
```

rồi chạy lại lệnh `add`. Kiểm tra layer đã được nạp:

```bash
dsh --profile default --dump-config
```

## Cấu hình

Ghi đè trong `cordis.patch.yml` của profile (phải ghi đủ các khoá, vì patch thay cả khối `config`):

```yaml
- id: keep-awake
  name: dsh-keep-awake
  config:
    mode: while-running      # while-running | always
    keepDisplayAwake: false  # true: giữ cả màn hình sáng
    releaseDelayMs: 60000    # chờ bao lâu sau khi agent rảnh mới nhả
```

| Khoá | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `mode` | `while-running` | `while-running`: chỉ giữ khi có agent đang chạy. `always`: giữ suốt thời gian plugin được nạp. |
| `keepDisplayAwake` | `false` | Giữ cả màn hình không tắt. Trên Linux, việc tắt/khoá màn hình còn tuỳ môi trường desktop. |
| `releaseDelayMs` | `60000` | Thời gian chờ (ms) sau khi agent cuối cùng rảnh. |

## Phát triển

```bash
pnpm install
pnpm test
pnpm run type-check
pnpm run build
```

Chạy thử với một bản dsh từ source:

```bash
pnpm dsh web --patch /duong/dan/tuyet/doi/toi/dev.patch.yml
```

trong đó `dev.patch.yml` chèn `name: '/duong/dan/tuyet/doi/dsh-keep-awake/lib/index.js'`.
