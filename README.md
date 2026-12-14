# @nguyenbao777/dsh-keep-awake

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

Trong DeepSeek Harness: mở **Plugins** → **Add plugin**, gõ tên gói rồi bấm **Install**, sau đó **Enable now**:

```text
@nguyenbao777/dsh-keep-awake
```

Hoặc dùng CLI:

```bash
dsh plugin --profile default add @nguyenbao777/dsh-keep-awake
```

Cài thẳng từ GitHub (bản mới nhất trên nhánh `develop`, chưa publish):

```text
NguyenBao777/dsh-keep-awake#develop
```

Lưu ý: gói `dsh-keep-awake` (không có scope) trên npm là của tác giả khác, không phải gói này.

## Cấu hình

Ghi đè trong `cordis.patch.yml` của profile (phải ghi đủ các khoá, vì patch thay cả khối `config`):

```yaml
- id: keep-awake
  name: '@nguyenbao777/dsh-keep-awake'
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
pnpm run build      # nhớ commit lại lib/ sau khi sửa src/
pnpm run check:lib  # báo lỗi nếu lib/ chưa khớp src/
```

Publish bản mới lên npm: tăng `version` trong `package.json`, build, commit `lib/`, rồi:

```bash
npm publish
```

Chạy thử với một bản dsh từ source:

```bash
pnpm dsh web --patch /duong/dan/tuyet/doi/toi/dev.patch.yml
```

trong đó `dev.patch.yml` chèn `name: '/duong/dan/tuyet/doi/dsh-keep-awake/lib/index.js'`.
