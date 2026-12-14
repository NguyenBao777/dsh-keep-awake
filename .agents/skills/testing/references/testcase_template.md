# Test Case & Test Matrix Template

Mẫu chuẩn để thiết kế ma trận kiểm thử bao quát toàn bộ các kịch bản của một chức năng.

---

## 1. Thông Tin Chung

- **Tên chức năng**: `[Tên chức năng / Màn hình]`
- **Mã yêu cầu FRS liên kết**: `REQ-XXX-YYY`
- **Người thiết kế**: AI Agent / Tester
- **Công cụ tự động hóa**: Playwright

---

## 2. Ma Trận Kịch Bản Kiểm Thử (Test Scenario Matrix)

| Mã TC | Nhóm Kịch Bản | Tiêu Đề Kịch Bản | Dữ Liệu Đầu Vào | Các Bước Thực Hiện | Kết Quả Mong Đợi | Mức Độ Ưu Tiên |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-01` | **Happy Path** | Thực hiện thành công với dữ liệu hợp lệ | Input chuẩn | 1. Điền form<br>2. Bấm submit | Hệ thống ghi nhận, điều hướng trang và hiển thị thông báo thành công | `High (P0)` |
| `TC-02` | **Negative** | Để trống trường bắt buộc | Để trống ô bắt buộc | 1. Bỏ qua ô bắt buộc<br>2. Bấm submit | Hệ thống focus vào ô lỗi, hiển thị text cảnh báo đỏ, không gửi request | `High (P0)` |
| `TC-03` | **Negative** | Nhập sai định dạng dữ liệu | Email không có `@` hoặc mật khẩu quá ngắn | 1. Nhập dữ liệu sai<br>2. Bấm submit | Báo lỗi định dạng cụ thể tại trường tương ứng | `Medium (P1)` |
| `TC-04` | **Boundary** | Nhập ký tự ở ngưỡng tối đa | Chuỗi 255 ký tự | 1. Nhập tối đa ký tự<br>2. Bấm submit | Hệ thống xử lý trơn tru không tràn giao diện hoặc crash DB | `Medium (P1)` |
| `TC-05` | **Edge Case** | Click nút submit liên tục nhiều lần | Dữ liệu hợp lệ | 1. Nhấp đúp (double-click) nhanh vào nút Submit | Nút bị vô hiệu hóa (disabled) ngay sau cú click đầu tiên, tránh trùng lặp đơn/dữ liệu | `High (P0)` |
| `TC-06` | **UI/UX State** | Trạng thái hiển thị trong lúc chờ phản hồi mạng | Mạng mô phỏng chậm | 1. Bấm submit<br>2. Quan sát giao diện | Hiển thị icon loading spinner, các trường nhập liệu chuyển sang trạng thái readonly | `Low (P2)` |
