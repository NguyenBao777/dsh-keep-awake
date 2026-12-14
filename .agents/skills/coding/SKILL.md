---
name: coding
description: >-
  Quy chuẩn và quy trình viết code, refactor, debug, review mã nguồn và kiểm thử.
  Kích hoạt khi agent cần: tạo mã nguồn mới, sửa lỗi (bug fix), tái cấu trúc (refactoring),
  viết unit test, hoặc tối ưu hóa hiệu năng cho dự án.
---

# Skill: Coding - Quy trình & Tiêu chuẩn Lập trình Chuyên nghiệp cho AI Agent

Mục tiêu của skill này là đảm bảo mọi AI Agent (Antigravity, Claude, Codex, Cursor) làm việc trên dự án đều tuân theo một quy chuẩn nhất quán, chính xác, giảm thiểu lỗi hallucination và loại bỏ việc sửa code bừa bãi.

---

## 1. Nguyên Tắc Cốt Lõi (Core Principles)

1. **Khảo sát trước khi sửa (Inspect First)**:
   - Tuyệt đối KHÔNG giả định nội dung file hay sự tồn tại của thư viện/hàm.
   - Phải đọc trực tiếp file liên quan và các import/export của nó trước khi viết hay sửa code.
2. **Thay đổi tối thiểu và chính xác (Minimal & Surgical Diffs)**:
   - Chỉ sửa đúng phạm vi liên quan đến yêu cầu hoặc lỗi cần xử lý.
   - Tránh tự ý viết lại (rewrite) cả file lớn khi chỉ cần sửa vài dòng.
   - Giữ nguyên các comment, docstring và quy ước phong cách hiện có của dự án.
3. **Không đoán mò lỗi (Evidence-Based Debugging)**:
   - Khi có lỗi, đọc kỹ toàn bộ traceback và thông điệp lỗi.
   - Xác định rõ nguyên nhân gốc (root cause) thay vì thêm các đoạn code "chữa cháy" che giấu lỗi.
4. **Viết mã an toàn & Phòng ngừa lỗi biên (Defensive & Robust)**:
   - Luôn kiểm tra `null`/`undefined`, type safety, boundary conditions.
   - Xử lý ngoại lệ (exceptions) có chủ đích, không dùng `catch (e) {}` rỗng.

---

## 2. Quy Trình Lập Trình 5 Bước (Standard 5-Step Workflow)

Khi nhận bất kỳ yêu cầu viết hoặc sửa code nào, Agent cần thực hiện tuần tự:

```mermaid
graph TD
    A[1. Khảo sát & Định vị] --> B[2. Lập Kế hoạch Giải pháp]
    B --> C[3. Thực thi Thay đổi]
    C --> D[4. Tự Động Kiểm Chứng]
    D --> E[5. Báo Cáo & Xác Nhận]
```

### Bước 1: Khảo sát & Định vị (Locate & Inspect)
- Tìm đúng file cần chỉnh sửa hoặc vị trí cần thêm module mới.
- Kiểm tra các dependencies trong `package.json`, `requirements.txt`, `go.mod`, hoặc file tương đương để sử dụng đúng thư viện đã có sẵn, tránh cài đặt trùng lặp hoặc thêm package thừa.

### Bước 2: Lập Kế hoạch (Plan & Validate Assumptions)
- Xác định rõ:
  - Input / Output của hàm hoặc module.
  - Các edge cases (giá trị rỗng, số âm, kết nối mạng lỗi, timeout...).
  - Tác động phụ (side effects) tới các phần khác trong hệ thống.
- Với tác vụ phức tạp (>= 3 files thay đổi), hãy tóm tắt kế hoạch trước khi bắt đầu sửa.

### Bước 3: Thực thi (Code Implementation)
- Áp dụng các nguyên lý thiết kế:
  - **KISS** (Keep It Simple, Stupid): Ưu tiên giải pháp đơn giản, rõ ràng hơn là phức tạp hóa cấu trúc.
  - **DRY** (Don't Repeat Yourself): Tái sử dụng logic đã có trong dự án.
  - **Single Responsibility**: Mỗi hàm, class chỉ làm một việc rõ ràng.
- Đặt tên biến, hàm, hằng số có ý nghĩa (Descriptive naming), sử dụng tiếng Anh chuẩn cho mã nguồn.

### Bước 4: Kiểm chứng (Verification)
- Chạy static analysis / type check nếu có (`tsc`, `pyright`, `mypy`, `cargo check`...).
- Chạy linter (`eslint`, `ruff`, `flake8`...).
- Chạy unit test liên quan hoặc bổ sung test case mới cho logic vừa tạo/sửa.

### Bước 5: Báo cáo (Structured Summary)
- Tóm tắt ngắn gọn:
  - Danh sách file đã thêm / sửa.
  - Giải thích ngắn lý do của thay đổi quan trọng.
  - Hướng dẫn cách người dùng hoặc agent khác có thể kiểm tra / chạy thử.

---

## 3. Quy Chuẩn Kỹ Thuật Chi Tiết Theo Ngôn Ngữ

### TypeScript / JavaScript
- **Type Safety**: Tuyệt đối tránh sử dụng kiểu `any` tùy tiện; sử dụng `unknown`, `generics`, hoặc định nghĩa `interface`/`type` rõ ràng.
- **Async/Await**: Sử dụng `async/await` nhất quán, tránh lồng ghép callback hoặc promise chaining phức tạp (`.then().catch()`).
- **Immutability**: Ưu tiên `const` hơn `let`, không dùng `var`. Hạn chế mutate trực tiếp object/array đối số.

### Python
- **Type Hints**: Khuyến khích sử dụng Type Annotations (`typing` module / Python 3.10+ syntax: `int | str`, `list[str]`).
- **Code Style**: Tuân thủ chuẩn PEP 8.
- **Context Managers**: Luôn dùng `with open(...)` hoặc context managers khi làm việc với file, socket, database session.

### Backend / API & Database
- Validate input ở ranh giới hệ thống (request schema validation với Zod, Pydantic, Joi...).
- Không hardcode secrets, API keys, credentials vào mã nguồn (luôn đọc từ biến môi trường qua `.env`).
- Viết query database tối ưu (tránh N+1 query, dùng transaction khi thực hiện nhiều thao tác ghi ràng buộc).

---

## 4. Tài Liệu Tham Khảo Kèm Theo

Để biết thêm chi tiết cho các trường hợp cụ thể:
- [Checklist Clean Code](./references/clean_code_checklist.md): Bảng kiểm tra trước khi hoàn thành task.
- [Hướng Dẫn Testing & Debugging](./references/testing_and_debugging.md): Quy trình khoanh vùng lỗi và viết unit test.
