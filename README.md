# @elixir03/dsh-keep-awake

Plugin cho [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh): giữ máy tính không ngủ (sleep) suốt lúc DSH đang mở. Bật/tắt bằng một switch trong **Settings → General**, giống nút keep-awake của các app desktop.

## Cách hoạt động

- Switch bật (mặc định): plugin chạy ngay một tiến trình phụ của hệ điều hành để chặn sleep, không cần có agent nào đang chạy. Tắt switch thì nhả ngay.
- Tuỳ chọn `onlyWhileAgentRuns: true`: chỉ giữ khi có agent `running` (theo sự kiện `agent/status`, `agent/disposed`).
- Cơ chế chặn sleep:

  | Hệ điều hành | Cơ chế |
  | --- | --- |
  | macOS | `caffeinate -i` (`-di` nếu giữ cả màn hình) |
  | Windows | PowerShell gọi `SetThreadExecutionState(ES_CONTINUOUS \| ES_SYSTEM_REQUIRED [\| ES_DISPLAY_REQUIRED])` |
  | Linux | `systemd-inhibit --what=sleep` (`idle:sleep` nếu giữ cả màn hình) |

- Với `onlyWhileAgentRuns`, khi agent cuối cùng về `idle`, plugin chờ thêm `releaseDelayMs` rồi mới nhả.
- Windows có Modern Standby (`powercfg /a` báo "Standby (S0 Low Power Idle)"): máy vào chế độ ngủ ngay khi màn hình tắt, nên cần bật `keepDisplayAwake: true`.
- Tiến trình phụ luôn theo dõi PID của dsh: nếu dsh bị crash, máy không bị kẹt ở trạng thái thức.
- Nền tảng không hỗ trợ, hoặc không có lệnh phụ trợ (ví dụ Linux không có systemd): plugin ghi cảnh báo và không làm gì.

## Cài đặt

Trong DeepSeek Harness: mở **Plugins** → **Add plugin**, gõ tên gói rồi bấm **Install**, sau đó **Enable now**:

```text
@elixir03/dsh-keep-awake
```

Hoặc dùng CLI:

```bash
dsh plugin --profile default add @elixir03/dsh-keep-awake
```

Cài thẳng từ GitHub (bản mới nhất trên nhánh `develop`, chưa publish):

```text
NguyenBao777/dsh-keep-awake#develop
```

Lưu ý: gói `dsh-keep-awake` (không có scope) trên npm là của tác giả khác, không phải gói này.

## Cách dùng

Sau khi cài và bật, mở **Settings → General**, tìm dòng **Giữ máy tính luôn thức** (Keep computer awake) và bật/tắt bằng switch. Dòng này hiển thị theo ngôn ngữ đang chọn trong DeepSeek Harness (English, 中文, 日本語, Español, Français, Deutsch, Русский, Português; có sẵn bản tiếng Việt khi DSH hỗ trợ).

- Bật (mặc định): máy không ngủ suốt lúc DeepSeek Harness đang mở, có agent chạy hay không.
- Tắt: nhả ngay, plugin không giữ máy thức nữa.

Trạng thái switch được DSH lưu vào `cordis.patch.yml` của profile và giữ nguyên sau khi khởi động lại.

## Cấu hình nâng cao

Không cần cho việc dùng hằng ngày.


Ghi đè trong `cordis.patch.yml` của profile (phải ghi đủ các khoá, vì patch thay cả khối `config`):

```yaml
- id: keep-awake
  name: '@elixir03/dsh-keep-awake'
  config:
    enabled: true            # chính là switch trong Settings → General
    onlyWhileAgentRuns: false # true: chỉ giữ khi có agent đang chạy
    keepDisplayAwake: false  # true: giữ cả màn hình sáng
    releaseDelayMs: 60000    # chờ bao lâu sau khi agent rảnh mới nhả
```

| Khoá | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `enabled` | `true` | Switch trong Settings → General; đổi có hiệu lực ngay, không cần tải lại plugin. |
| `onlyWhileAgentRuns` | `false` | `false`: giữ suốt lúc switch bật. `true`: chỉ giữ khi có agent đang chạy. Thay cho khoá `mode` của bản 0.2 (khoá cũ bị bỏ qua). |
| `keepDisplayAwake` | `false` | Giữ cả màn hình không tắt. Trên Linux, việc tắt/khoá màn hình còn tuỳ môi trường desktop. |
| `releaseDelayMs` | `60000` | Chỉ dùng với `onlyWhileAgentRuns`: thời gian chờ (ms) sau khi agent cuối cùng rảnh. |

## Phát triển

```bash
pnpm install
pnpm test
pnpm run type-check
pnpm run build      # nhớ commit lại lib/ sau khi sửa src/
pnpm run check:lib  # báo lỗi nếu lib/ chưa khớp src/ (pnpm test cũng kiểm tra điều này)
```

Phần giao diện nằm ở `client/client.js`, viết tay theo định dạng gói lazy-CJS của DSH nên không cần build.

Publish bản mới lên npm: tăng `version` trong `package.json`, build, commit `lib/`, rồi:

```bash
npm publish
```

Chạy thử với một bản dsh từ source:

```bash
pnpm dsh web --patch /duong/dan/tuyet/doi/toi/dev.patch.yml
```

trong đó `dev.patch.yml` chèn `name: '/duong/dan/tuyet/doi/dsh-keep-awake/lib/index.js'`.
