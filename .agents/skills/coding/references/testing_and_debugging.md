# Quy Trình Testing & Debugging Chuẩn Cho AI Agent

Tài liệu này cung cấp hướng dẫn cho Agent khi điều tra lỗi và viết kiểm thử nhằm ngăn ngừa việc sửa lỗi theo cảm tính hoặc tạo vòng lặp sửa lỗi vô tận.

---

## 1. Quy Trình Debugging (Root Cause Analysis)

Khi gặp lỗi runtime hoặc test failure:

### Bước 1: Thu thập đầy đủ dữ kiện
- Đọc chính xác dòng báo lỗi và file phát sinh trong Stack Trace.
- Xác định trạng thái của các biến đầu vào ngay trước khi điểm lỗi được kích hoạt.
- Không vội vàng sửa ngay khi chưa hiểu lý do code thất bại.

### Bước 2: Tái hiện lỗi (Reproduction)
- Tạo một minimal reproducible example (ví dụ kiểm thử nhỏ nhất gây ra đúng lỗi đó) hoặc chạy đúng test case bị fail.
- Đảm bảo có thể chủ động kích hoạt lỗi để sau khi sửa có thể chứng minh lỗi đã biến mất.

### Bước 3: Sửa từ gốc (Fix the Cause, Not the Symptom)
- **Sai lầm phổ biến của AI**: Thêm `try/catch` nuốt lỗi hoặc thêm `if (obj != null)` khắp nơi mà không hiểu tại sao `obj` bị `null`.
- **Cách tiếp cận đúng**: Tìm ra nguồn gốc dữ liệu sai (upstream data) để sửa từ gốc hoặc bổ sung fallback có chủ đích.

### Bước 4: Kiểm tra hồi quy (Regression Check)
- Sau khi áp dụng bản sửa, chạy lại toàn bộ test suite liên quan để đảm bảo bản sửa không phá hỏng tính năng đã hoạt động trước đó.

---

## 2. Tiêu Chuẩn Viết Unit Test

1. **Cấu trúc AAA (Arrange - Act - Assert)**:
   - **Arrange**: Chuẩn bị dữ liệu mẫu và mock dependencies.
   - **Act**: Thực thi hàm / method cần kiểm tra.
   - **Assert**: Kiểm tra kết quả trả về hoặc hành vi mong đợi.

2. **Quy tắc đặt tên Test Case**:
   - Định dạng: `should [hành vi mong muốn] when [điều kiện kích hoạt]`
   - Ví dụ: `should return discounted price when valid promo code is applied`
   - Hoặc: `test_create_user_raises_error_when_email_already_exists`

3. **Bao phủ các kịch bản quan trọng**:
   - Happy Path: Kịch bản hoạt động bình thường với dữ liệu hợp lệ.
   - Negative Path: Kịch bản dữ liệu không hợp lệ, hệ thống báo lỗi rõ ràng.
   - Boundary & Edge Cases: Giá trị rỗng, giá trị tối đa/tối thiểu, ký tự đặc biệt.
