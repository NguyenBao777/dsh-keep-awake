# Functional Requirements Specification (FRS) Template

Mẫu chuẩn để tạo mới hoặc bổ sung vào tài liệu FRS của dự án.

---

# [Tên Dự Án / Module] - Functional Requirements Specification

- **Phiên bản**: `1.0.0`
- **Lần cập nhật cuối**: `YYYY-MM-DD`
- **Trạng thái tài liệu**: `🟢 Đang cập nhật`

---

## 1. Tổng Quan & Phạm Vi (Overview & Scope)
Mô tả ngắn gọn mục đích của hệ thống/module và đối tượng người dùng thụ hưởng.

---

## 2. Bảng Theo Dõi Quyết Định (Decisions Log)

| Ngày chốt | Mã Quyết Định | Nội dung đã chốt | Người chốt | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `YYYY-MM-DD` | `DEC-001` | [Mô tả ngắn gọn điều user đã thống nhất] | User | `🟢 Đã chốt` |

---

## 3. Danh Sách Yêu Cầu Chức Năng (Functional Requirements)

### `REQ-001`: [Tên Tính Năng / Chức Năng]
- **Trạng thái**: `🟢 Đã chốt` / `🟡 Đang thảo luận`
- **Mức độ ưu tiên**: `P0 (Bắt buộc)` / `P1 (Quan trọng)` / `P2 (Cải tiến)`

#### 3.1. Mô Tả Chi Tiết (User Story)
Là một `[vai trò người dùng]`, tôi muốn `[hành động]` để có thể `[mục đích/lợi ích]`.

#### 3.2. Luồng Xử Lý (Process Flow)

```mermaid
sequenceDiagram
    autonumber
    actor U as Người dùng
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Thao tác yêu cầu
    F->>B: Gửi dữ liệu (POST /api/...)
    B->>D: Kiểm tra & Lưu trữ
    D-->>B: Kết quả
    B-->>F: Trả về trạng thái
    F-->>U: Hiển thị phản hồi
```

#### 3.3. Quy Tắc Nghiệp Vụ (Business Rules)
1. **Quy tắc 1**: ...
2. **Quy tắc 2**: ...
3. **Quy tắc bảo mật/ràng buộc**: ...

#### 3.4. Dữ Liệu Đầu Vào & Đầu Ra (Data Contract)

| Tên trường | Kiểu dữ liệu | Bắt buộc | Mô tả & Ràng buộc |
| :--- | :--- | :--- | :--- |
| `username` | `string` | Có | Độ dài từ 3-30 ký tự, không chứa ký tự đặc biệt |
| `email` | `string` | Có | Định dạng email hợp lệ, duy nhất trong hệ thống |

#### 3.5. Tiêu Chuẩn Nghiệm Thu (Acceptance Criteria)
- [ ] Kịch bản thành công: Khi người dùng điền đầy đủ thông tin hợp lệ -> hệ thống tạo mới và phản hồi mã 201.
- [ ] Kịch bản lỗi: Khi nhập trùng email -> hiển thị thông báo "Email đã tồn tại" và trả về mã 409.
- [ ] Xử lý ngoại lệ: Khi server mất kết nối database -> hiển thị thông báo lỗi thân thiện, không lộ stack trace.
