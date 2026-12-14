# Auto Conversation Naming Protocol by Ticket

Quy chuẩn nhận diện ticket và tự động đổi tên cuộc trò chuyện cho toàn bộ dự án.

## 1. Tín Hiệu Kích Hoạt (Trigger)
Khi người dùng gửi liên kết ticket/issue/work item từ GitLab, GitHub, Jira, Redmine hoặc các hệ thống quản lý công việc:
*Ví dụ*: `https://gitlab.elixirdev.click/hypersol/hypersol-bidz/-/work_items/3` hoặc `https://gitlab.../-/issues/3`

## 2. Các Thành Phần Thông Tin
- **user được assign issue**: Username hoặc Tên người được phân công phụ trách ticket (nếu chưa gán ai thì để `Unassigned`).
- **Tên dự án**: Tên repository / project trích xuất từ URL (ví dụ: `hypersol-bidz`).
- **Issue id**: Mã số định danh của issue / work item (ví dụ: `#3` hoặc `3`).
- **Title của issue**: Tiêu đề chi tiết của ticket.

## 3. Cấu Trúc Đặt Tên Chuẩn (Naming Pattern)
```text
[user được assign issue][Tên dự án][Issue id] Title của issue
```
*Ví dụ thực tế*: `[alex.nguyen][hypersol-bidz][#3] Tích hợp luồng đấu giá Bidz`

## 4. Hành Vi Bắt Buộc Của Agent
1. **Hiển thị tiêu đề ngay đầu phản hồi**: Ngay ở dòng đầu tiên của phản hồi đầu tiên sau khi nhận ticket, Agent PHẢI hiển thị:
   ```markdown
   # 🎯 [user được assign issue][Tên dự án][Issue id] Title của issue
   ```
2. **Đổi tên phiên làm việc**: Đề xuất hoặc kích hoạt đổi tên cuộc trò chuyện tương ứng theo định dạng trên.
3. **Đồng bộ hóa trong dự án**:
   - Sử dụng để đặt tên branch Git: `feature/<issue-id>-<slug-title>`.
   - Sử dụng cho commit message: `[#<issue-id>] <commit message>`.
   - Cập nhật mục tiêu phiên làm việc vào `docs/HANDOVER.md`.
