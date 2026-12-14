# Hướng Dẫn Ghi Chép Quyết Định (Decision Log Guide)

Khi người dùng đưa ra các quyết định quan trọng (chọn công nghệ, chốt luồng, thay đổi kiến trúc), Agent cần biết cách ghi nhận ngắn gọn và chính xác.

---

## 1. Khi Nào Cần Ghi Decision Log?

Ghi chép ngay khi có:
1. **Lựa chọn công nghệ/thư viện**: Chọn giữa 2 hoặc nhiều phương án (ví dụ: dùng SQLite thay vì Postgres cho local dev).
2. **Quy tắc tính toán/nghiệp vụ**: Công thức tính phí, logic phân quyền, luồng xét duyệt.
3. **Quyết định hủy bỏ/bỏ qua (Trade-offs)**: Bỏ tính năng X để ưu tiên tính năng Y, không dùng library Z vì lý do hiệu năng/bản quyền.

---

## 2. Định Dạng Chuẩn Một Bản Ghi Quyết Định

Có thể ghi dưới dạng bảng trong `docs/FRS.md` hoặc một tệp riêng `docs/DECISIONS.md`:

```markdown
### [DEC-00X] [Tiêu Đề Ngắn Gọn Của Quyết Định]

- **Ngày chốt**: `YYYY-MM-DD`
- **Người quyết định**: User
- **Trạng thái**: `🟢 Đã chốt (Accepted)` / `🟡 Đề xuất (Proposed)` / `🔴 Thay thế (Superseded)`

#### Bối cảnh & Vấn đề:
Mô tả lý do tại sao cần đưa ra quyết định này. Các phương án đã được cân nhắc.

#### Quyết định:
Phương án được user lựa chọn cuối cùng là gì.

#### Hệ quả & Lưu ý:
- Lợi ích mang lại: ...
- Điểm đánh đổi / Việc cần làm tiếp theo: ...
```
