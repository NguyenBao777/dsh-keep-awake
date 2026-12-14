# Chronological Chat Logging Protocol (`histories/`)

Quy chuẩn tự động ghi lại toàn bộ lịch sử trò chuyện, phân tích kỹ thuật và phản hồi với người dùng vào thư mục `histories/`.

## 1. Định Dạng Đường Dẫn & Tên File Bắt Buộc
```text
histories/lich_su_tro_chuyen_<YYYY>_<MM>_<DD>_<IP_Address>.md
```
- *Ví dụ*: `histories/lich_su_tro_chuyen_2026_10_14_192.168.0.56.md`
- **Mục đích**: Đảm bảo khi nhiều kỹ sư trong team làm việc đồng thời trên các máy tính khác nhau sẽ định danh chính xác theo ngày và IP máy nội bộ, không bị xung đột (conflict) hoặc ghi đè (overwrite) lịch sử của nhau.

## 2. Cách Thu Thập Thông Tin Hệ Thống Tự Động
- **Địa chỉ IP máy nội bộ (`<IP_Address>`)**: Sử dụng lệnh `(Test-Connection -ComputerName (hostname) -Count 1).IPV4Address.IPAddressToString` hoặc `ipconfig` trong PowerShell.
- **GitLab / Git Username (`<Gitlab username>`)**: Sử dụng lệnh `git config user.name` (kèm `git config user.email` ghi ở phần thông tin chung đầu file).
- **Agent & Model Name (`[<Agent>][<Model Name>]`)**: Ghi rõ tên công cụ AI (`Antigravity`, `Claude Code`, `Cursor`, `Codex`) và tên Model đang sử dụng (ví dụ: `[Antigravity][Gemini 4 Argon]`, `[Antigravity][Gemini 3.8 Flash]`).

## 3. Cấu Trúc Nội Dung Bắt Buộc Trong File Lịch Sử

### 3.1. Phần Header của file (khi tạo mới trong ngày)
```markdown
# NHẬT KÝ LỊCH SỬ TRÒ CHUYỆN VÀ PHÂN TÍCH KỸ THUẬT
- **Ngày thực hiện:** DD/MM/YYYY
- **Địa chỉ IP máy nội bộ:** `<IP_Address>`
- **Người thực hiện (GitLab/Git User):** `<Gitlab username>` (`<email>`)
- **Vai trò:** Kỹ sư Trưởng / Pair Programming AI Architect
```

### 3.2. Cấu trúc mỗi mục trao đổi (Chronological Entry)
````markdown
## <Số thứ tự>. <TIÊU ĐỀ TÓM TẮT NGỮ CẢNH TRAO ĐỔI>
- **Thời điểm:** HH:MM - DD/MM/YYYY
- **Context trao đổi với user:** <Mô tả bối cảnh / mục tiêu cuộc trao đổi>

<Gitlab username>: `"<nội dung câu hỏi / chỉ đạo của user>"`

[<Agent>][<Model Name>]: <nội dung phản hồi, phân tích kỹ thuật, lập luận, kế hoạch và kết quả thực thi của Agent>
````
- **Lưu ý về màu sắc**: Nội dung user nói bắt buộc đặt trong dấu ngoặc kép kèm cặp dấu backtick `` `"<nội dung>"` `` (mỗi dòng bọc riêng nếu nhiều dòng) để hiển thị màu chữ vàng cam nổi bật (khác màu trắng của Agent) và cách 1 dòng trống trước phần trả lời của Agent.


