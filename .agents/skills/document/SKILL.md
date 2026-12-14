---
name: document
description: >-
  Chủ động ghi nhận và đồng bộ các quyết định, yêu cầu nghiệp vụ và tính năng mà user đã chốt
  vào tài liệu FRS (Functional Requirements Specification). Kích hoạt khi user xác nhận giải pháp,
  chốt luồng nghiệp vụ, thay đổi yêu cầu hoặc yêu cầu cập nhật tài liệu kỹ thuật.
---

# Skill: Document - Quản Lý & Cập Nhật FRS (Functional Requirements Specification)

Mục tiêu của skill này là giúp AI Agent **chủ động nhận diện các quyết định của người dùng (User Decisions)** trong quá trình trao đổi và lập tức ghi lại, cập nhật vào tài liệu FRS một cách bài bản, rõ ràng, trực quan và dễ tra cứu.

---

## 1. Cơ Chế Chủ Động Nhận Diện Quyết Định (Proactive Trigger)

Agent cần kích hoạt quy trình cập nhật FRS ngay khi phát hiện người dùng:
- **Xác nhận chọn giải pháp**: *"Chốt dùng JWT nhé"*, *"Thống nhất luồng A"*, *"Dùng PostgreSQL thay vì MongoDB"*.
- **Quy định quy tắc nghiệp vụ (Business Rules)**: *"Đơn hàng chỉ được hủy trong vòng 15 phút"*, *"Mật khẩu phải từ 8 ký tự trở lên"*.
- **Thay đổi phạm vi (Scope change)**: *"Tạm thời bỏ tính năng đăng nhập mạng xã hội"*, *"Thêm trường số điện thoại vào profile"*.
- **Đưa ra quyết định kiến trúc / giao diện**: *"Giao diện tông màu tối"*, *"Dùng atomic design"*.

> [!IMPORTANT]
> **Quy tắc vàng**: Đừng để các quyết định quan trọng bị trôi mất trong lịch sử chat! Khi user đã chốt, Agent phải tự động cập nhật hoặc đề xuất cập nhật ngay vào FRS.

---

## 2. Vị Trí & Cấu Trúc Tài Liệu Chuẩn

Mặc định, tài liệu FRS của dự án sẽ được lưu tại:
- **File tổng hợp**: `docs/FRS.md` (hoặc `docs/functional_specifications.md`)
- **Theo từng module** (với dự án lớn): `docs/frs/<module-name>.md`
- **Nhật ký quyết định**: `docs/DECISIONS.md` (Architecture / Product Decision Records)

---

## 3. Quy Trình Cập Nhật FRS 4 Bước

```mermaid
graph LR
    A[1. Bắt Tín Hiệu Chốt] --> B[2. Định Hình Yêu Cầu]
    B --> C[3. Cập Nhật Vào FRS]
    C --> D[4. Báo Cáo Tóm Tắt Với User]
```

### Bước 1: Trích xuất nội dung cốt lõi
- **Chủ đề / Tính năng**: Quyết định này thuộc về màn hình, API, luồng hay module nào?
- **Nguyên văn ý user**: Điểm chốt cốt lõi là gì?
- **Lý do / Bối cảnh**: Vì sao lại chọn phương án này?

### Bước 2: Chuẩn hóa theo ngôn ngữ FRS bài bản
Mỗi yêu cầu hoặc quyết định đưa vào FRS cần tuân theo định dạng:
1. **Mã yêu cầu (Req ID)**: Ví dụ `REQ-AUTH-01`, `REQ-ORDER-05`.
2. **Mô tả chức năng (Functional Description)**: Rõ ràng, không mơ hồ.
3. **Quy tắc nghiệp vụ (Business Rules / Constraints)**: Các ràng buộc dữ liệu, phân quyền, thời gian.
4. **Tiêu chuẩn nghiệm thu (Acceptance Criteria - AC)**: Dạng checklist hoặc Given-When-Then.

### Bước 3: Ghi chép vào tài liệu
- Nếu mục đó đã có sẵn trong FRS: Cập nhật nội dung, đánh dấu trạng thái `[Đã chốt]` hoặc `[Updated]`.
- Nếu là tính năng mới: Thêm section mới theo cấu trúc chuẩn.
- Cập nhật **Decision Log** (Bảng theo dõi các quyết định đã chốt kèm ngày/tháng).

### Bước 4: Xác nhận ngắn gọn với người dùng
- Sau khi cập nhật, thông báo ngắn gọn cho user:
  > *"Tôi đã ghi nhận quyết định về [Tên tính năng] vào tài liệu FRS tại `docs/FRS.md#...` để lưu vết."*

---

## 4. Tiêu Chuẩn Trình Bày FRS: Sạch & Dễ Đọc (Clean & Visual)

Để tài liệu dễ đọc, không khô khan:
- **Dùng Bảng (Tables)**: Dùng cho danh sách API, trường dữ liệu (Data Dictionary), bảng trạng thái (State transitions).
- **Dùng Sơ đồ (Mermaid Diagrams)**: Luôn minh họa luồng xử lý (Flowchart) hoặc trình tự (Sequence Diagram) nếu luồng có từ 3 bước trở lên.
- **Dùng Alert Boxes**: Đánh dấu các lưu ý bảo mật (`> [!CAUTION]`), nghiệp vụ quan trọng (`> [!IMPORTANT]`).
- **Trạng thái trực quan**: Dùng badge hoặc tag:
  - `🟢 [ĐÃ CHỐT - APPROVED]`
  - `🟡 [ĐANG THẢO LUẬN - IN DISCUSSION]`
  - `🔴 [BỊ HỦY / DEPRECATED]`

---

## 5. Tài Liệu Tham Khảo Kèm Theo

- [Mẫu Template FRS Chuẩn](./references/frs_template.md): Khung mẫu chuẩn để khởi tạo hoặc bổ sung tính năng vào FRS.
- [Hướng Dẫn Ghi Chép Decision Log](./references/decision_log_guide.md): Định dạng ghi lại nhật ký quyết định (ADR/PDR).
