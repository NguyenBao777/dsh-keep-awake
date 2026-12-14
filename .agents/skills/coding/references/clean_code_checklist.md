# Clean Code Checklist Cho AI Agent

Trước khi đánh dấu một tác vụ coding là hoàn thành, Agent hãy rà soát danh sách kiểm tra này:

## 1. Tính Đúng Đắn (Correctness & Functionality)
- [ ] Code có giải quyết đúng và đủ yêu cầu của người dùng không?
- [ ] Các trường hợp biên (edge cases: rỗng, null, số 0, mảng trống, chuỗi rất dài) đã được xử lý chưa?
- [ ] Có phát sinh lỗi tiềm ẩn về race condition, deadlock hoặc bộ nhớ không?
- [ ] Các tác vụ bất đồng bộ (async/await, promises) đã được chờ (`await`) hoặc bắt lỗi đầy đủ chưa?

## 2. Tính Rõ Ràng & Dễ Duy Trì (Readability & Maintainability)
- [ ] Tên hàm thể hiện rõ hành động (ví dụ: `fetchUserData`, `calculateTotalPrice` thay vì `process`, `doStuff`).
- [ ] Tên biến có ngữ nghĩa, không dùng ký tự đơn lẻ vô nghĩa (ngoại trừ biến đếm vòng lặp như `i`, `j`).
- [ ] Không có "magic numbers" hoặc "magic strings" — các giá trị đặc biệt cần được khai báo hằng số rõ ràng.
- [ ] Độ sâu lồng ghép (nesting level) của các khối `if/else` không vượt quá 3 cấp (áp dụng kỹ thuật Guard Clauses / Early Return).

## 3. Kiến Trúc & Module (Architecture & Modularity)
- [ ] Các hàm không quá dài (khuyến nghị dưới 40-50 dòng cho một hàm logic).
- [ ] Tách biệt rõ ràng giữa tầng dữ liệu (Data Access), tầng nghiệp vụ (Business Logic) và tầng giao diện/trình bày (Presentation / Controller).
- [ ] Không lặp code (DRY): Nếu logic xuất hiện từ 2-3 nơi trở lên, hãy cân nhắc trích xuất thành helper/utility function.

## 4. An Toàn & Bảo Mật (Security & Safety)
- [ ] Không lưu mật khẩu, API key, token trong code.
- [ ] Tham số đầu vào từ bên ngoài (request body, params, query) đều được validate kiểu và độ dài.
- [ ] Tránh SQL Injection, XSS, Path Traversal bằng cách dùng ORM, Prepared Statements, hoặc sanitization.

## 5. Triển Khai & Giám Sát Trạng Thái (Deploy Version & Backend Health Check)
- [ ] Giao diện đã có nhãn phiên bản (`VersionBadge`) cố định ở góc trái dưới màn hình (`v<SemVer> · #<commit> · <HH:mm DD/MM>` nhúng tự động lúc build) chưa?
- [ ] Đã chủ động tăng `version` trong `package.json` khi hoàn thành tính năng/đợt phát hành mới chưa?
- [ ] Nếu dự án có sử dụng Backend / API / Cloud DB: Đã có endpoint nhẹ `/health` (hoặc `/api/health`) và chấm tròn Health Check thời gian thực (Xanh `#10B981` khi kết nối tốt, Vàng đang kiểm tra, Đỏ mất kết nối) bên cạnh phiên bản chưa?

## 6. Cấu Hình CI/CD Cho Hệ Thống Fullstack (FE & BE Pipeline Checklist)
- [ ] Đã tách đủ các stage của FE (`type-check` -> `fe-build` -> `fe-deploy`) và BE (`type-check` -> `be-build` -> `be-deploy`) chưa?
- [ ] Đã bật cơ chế tự động hủy (auto-cancel) pipeline cũ đang chạy dở khi có pipeline mới trên cùng nhánh (`interruptible: true` / `cancel-in-progress: true`) chưa?
- [ ] Đã cấu hình path filter để chỉ sửa FE thì chỉ chạy FE, chỉ sửa BE thì chỉ chạy BE, sửa cả 2 mới chạy cả 2 chưa?
- [ ] Đã loại trừ các commit chỉ sửa tài liệu (`docs/**`, `histories/**`, `*.md`, `.agents/**`, `.cursor/**`) để không phải build và deploy lại source code chưa?

## 7. Chuẩn Mực Nội Dung Giao Diện (UI Content & Copywriting Hygiene)
- [ ] Đã loại bỏ hoàn toàn các emoji vô nghĩa (`🚀`, `✨`, `🔥`, `💡`, `🤖`...) khỏi tiêu đề, nút bấm, nhãn, thông báo trên giao diện người dùng (thay bằng Vector/SVG icon chuẩn) chưa?
- [ ] Đã kiểm tra và xóa sạch các câu giải thích sáo rỗng, vô nghĩa trên UI (như *"100% tự động hóa bằng AI local"*, *"Miễn phí 100%"*, phụ đề quảng cáo thừa thãi) chưa? (Nếu chỉ giải thích kỹ thuật thì chỉ được đặt trong code comment).
