# Unified AI Agent Instructions & Guidelines

Tài liệu này là chỉ dẫn cấp cao nhất (Root Guidelines) dành cho mọi AI Agent (Google Antigravity, Anthropic Claude, OpenAI Codex, Cursor) làm việc trong dự án này.

---

## 1. Hệ Thống Kỹ Năng (Skills Directory)

Dự án sử dụng cấu trúc chuẩn đặt tại thư mục `.agents/skills/`. Mỗi skill chứa hướng dẫn chi tiết, checklist và các tài liệu tham khảo:

- **Coding Skill**: Xem chi tiết tại [SKILL.md](.agents/skills/coding/SKILL.md)
  - Hướng dẫn quy trình 5 bước: Khảo sát -> Lên kế hoạch -> Triển khai -> Kiểm chứng -> Báo cáo.
  - Tham khảo [Clean Code Checklist](.agents/skills/coding/references/clean_code_checklist.md).
  - Tham khảo [Quy trình Debug & Test](.agents/skills/coding/references/testing_and_debugging.md).

- **Document Skill (FRS & Decision Log)**: Xem chi tiết tại [SKILL.md](.agents/skills/document/SKILL.md)
  - Chủ động nhận diện quyết định của user và cập nhật tài liệu FRS (`docs/FRS.md`).
  - Tham khảo [FRS Template](.agents/skills/document/references/frs_template.md).
  - Tham khảo [Decision Log Guide](.agents/skills/document/references/decision_log_guide.md).

- **Testing Skill (Playwright & Evidence)**: Xem chi tiết tại [SKILL.md](.agents/skills/testing/SKILL.md)
  - Thiết kế ma trận testcase phủ đủ các kịch bản (Happy path, Negative, Edge case).
  - Viết test Playwright, tự động chụp ảnh màn hình và quay video bằng chứng (evidence).
  - Tham khảo [Testcase Template](.agents/skills/testing/references/testcase_template.md) và [Evidence Guide](.agents/skills/testing/references/playwright_evidence_guide.md).

---

## 2. Quy Tắc Ứng Xử Của Agent (Behavioral Rules)

1. **Tuyệt đối không đoán mò cấu trúc dự án**: Luôn đọc file hoặc liệt kê thư mục trước khi thực hiện thay đổi.
2. **Bảo toàn phong cách mã nguồn**: Tuân thủ indentation, formatting và các quy ước đặt tên sẵn có.
3. **Sửa đổi chính xác (Surgical Changes)**: Sử dụng các công cụ replace theo khối cụ thể, không rewrite toàn bộ file khi không cần thiết.
4. **Tự động kiểm tra**: Luôn chạy kiểm tra (lint / type-check / test) sau mỗi chỉnh sửa quan trọng trước khi hoàn thành task.

---

## 3. Quy Trình Chuyển Giao Tự Động (Auto-Handover Protocol)

Mọi Agent (Antigravity, Claude Code, Cursor, Copilot/Codex) **BẮT BUỘC** tuân thủ 2 hành vi tự động sau mà **KHÔNG CẦN User nhắc nhở**:

1. **Khởi động phiên (Session Start)**:
   - Hành động đầu tiên khi bắt đầu làm việc là luôn đọc file [docs/HANDOVER.md](docs/HANDOVER.md) để nắm bắt ngay: mục tiêu gần nhất, trạng thái hiện tại, và nhiệm vụ dở dang của Agent trước đó.
2. **Kết thúc nhiệm vụ (Task Completion / Session Wrap-up)**:
   - Trước khi đưa ra phản hồi kết thúc task cho User, Agent **PHẢI TỰ ĐỘNG** cập nhật file [docs/HANDOVER.md](docs/HANDOVER.md) với định dạng chuẩn:
     - **Trạng thái hiện tại**: Công việc/tính năng vừa hoàn thành, files vừa sửa.
     - **Quyết định kỹ thuật vừa chốt**: Kiến trúc, thư viện, hoặc logic nghiệp vụ mới áp dụng.
     - **Bước tiếp theo (Next Steps)**: Nhiệm vụ cụ thể, rõ ràng cho Agent tiếp theo làm tiếp.

---

## 4. Quy Chuẩn Đổi Tên Cuộc Trò Chuyện Theo Ticket (Auto Conversation Naming Protocol)

Khi người dùng cung cấp link ticket/issue (ví dụ: GitLab work items `https://gitlab.../<group>/<project>/-/work_items/<id>`, GitLab issues `.../-/issues/<id>`, Jira, GitHub issue, v.v.):

1. **Thu Thập Thông Tin Ticket**:
   - **User được assign**: Username hoặc Họ tên người được phân công (nếu chưa gán ai thì ghi `Unassigned`).
   - **Tên dự án**: Trích xuất tên repository / project từ URL (ví dụ: `hypersol-bidz`).
   - **Issue ID**: Mã số định danh issue (ví dụ: `#3` hoặc `3`).
   - **Title của issue**: Tiêu đề chính xác của ticket.

2. **Cấu Trúc Tên Chuẩn (Standard Pattern)**:
   ```text
   [user được assign issue][Tên dự án][Issue id] Title của issue
   ```
   - *Ví dụ mẫu*: `[alex.nguyen][hypersol-bidz][#3] Tích hợp luồng đấu giá Bidz`

3. **Hành Vi Bắt Buộc Của Agent**:
   - **Hiển thị tiêu đề ngay lập tức**: Tại dòng đầu tiên của phản hồi đầu tiên sau khi nhận ticket, Agent **PHẢI** xuất tiêu đề chuẩn dưới dạng H1:
     ```markdown
     # 🎯 [user được assign issue][Tên dự án][Issue id] Title của issue
     ```
   - **Tự động đổi tên / Hướng dẫn đổi tên phiên**: Kích hoạt lệnh đổi tên cuộc trò chuyện (hoặc gợi ý người dùng đổi tên phiên chat theo đúng format trên nếu môi trường không cho phép đổi tên qua tool).
   - **Đồng bộ hóa xuyên suốt**:
     - Đặt tên Git branch liên kết: `feature/<issue-id>-<slug-title>` hoặc `bugfix/<issue-id>-<slug-title>`.
     - Đưa mã issue vào Commit message: `[#<issue-id>] <commit message>`.
     - Cập nhật mục tiêu trong [docs/HANDOVER.md](docs/HANDOVER.md) kèm link ticket.

---

## 5. Quy Chuẩn Tự Động Ghi Lịch Sử Trò Chuyện (Chronological Chat Logging)

Mọi diễn biến trao đổi, lập luận phân tích, phản biện, câu hỏi của người dùng và câu trả lời của Agent trong các phiên làm việc **BẮT BUỘC** phải được tự động ghi chép đầy đủ, theo trình tự thời gian vào thư mục `histories/`:

1. **Định Dạng Đường Dẫn & Tên File Bắt Buộc**:
   ```text
   histories/lich_su_tro_chuyen_<YYYY>_<MM>_<DD>_<IP_Address>.md
   ```
   - *Ví dụ*: `histories/lich_su_tro_chuyen_2026_10_14_192.168.0.56.md`
   - **Mục đích**: Đảm bảo khi nhiều thành viên trong team làm việc đồng thời trên các máy tính khác nhau sẽ định danh chính xác theo ngày và IP máy, tuyệt đối không bị xung đột (conflict) hoặc ghi đè (overwrite) lịch sử của nhau.

2. **Cách Thu Thập Thông Tin Hệ Thống Tự Động**:
   - **Địa chỉ IP máy nội bộ (`<IP_Address>`)**: Sử dụng lệnh `(Test-Connection -ComputerName (hostname) -Count 1).IPV4Address.IPAddressToString` hoặc `ipconfig` trong PowerShell để lấy địa chỉ IPv4 nội bộ.
   - **GitLab / Git Username (`<Gitlab username>`)**: Sử dụng lệnh `git config user.name` (kết hợp `git config user.email` ghi vào phần thông tin đầu file).
   - **Agent & Model Name (`[<Agent>][<Model Name>]`)**: Ghi rõ tên AI Agent đang thực thi (`Antigravity`, `Claude Code`, `Cursor`, `Codex`) và tên Model đang sử dụng (ví dụ: `[Antigravity][Gemini 4 Argon]`, `[Antigravity][Gemini 3.8 Flash]`, `[Claude Code][claude-3-7-sonnet]`).

3. **Cấu Trúc Nội Dung Bắt Buộc Trong File Lịch Sử**:
   - **Phần Header của file (khi khởi tạo file mới trong ngày)**:
     ```markdown
     # NHẬT KÝ LỊCH SỬ TRÒ CHUYỆN VÀ PHÂN TÍCH KỸ THUẬT
     - **Ngày thực hiện:** DD/MM/YYYY
     - **Địa chỉ IP máy nội bộ:** `<IP_Address>`
     - **Người thực hiện (GitLab/Git User):** `<Gitlab username>` (`<email>`)
     - **Vai trò:** Kỹ sư Trưởng / Pair Programming AI Architect
     ```
   - **Cấu trúc mỗi mục trao đổi (Chronological Entry)**:
     ````markdown
     ## <Số thứ tự>. <TIÊU ĐỀ TÓM TẮT NGỮ CẢNH TRAO ĐỔI>
     - **Thời điểm:** HH:MM - DD/MM/YYYY
     - **Context trao đổi với user:** <Mô tả bối cảnh / mục tiêu cuộc trao đổi>

     <Gitlab username>: `"<nội dung câu hỏi / chỉ đạo của user>"`

     [<Agent>][<Model Name>]: <nội dung phản hồi, phân tích kỹ thuật, lập luận, kế hoạch và kết quả thực thi của Agent>
     ````
     - **Lưu ý quan trọng về màu sắc & hiển thị**:
       - Nội dung câu nói của user **BẮT BUỘC** phải đặt trong cặp dấu ngoặc kép và bọc trong cặp dấu backtick `` `"<nội dung>"` `` để trình hiển thị Markdown tự động tô màu chữ nổi bật (vàng cam/amber), khác biệt hoàn toàn với màu chữ trắng thông thường của Agent.
       - Nếu câu nói của user có nhiều dòng, bọc từng dòng trong backtick kèm 2 khoảng trắng cuối dòng để giữ nguyên ngắt dòng và màu sắc.
       - Luôn có 1 dòng trống ngăn cách giữa phần user nói và phần phản hồi của Agent.

---

## 6. Quy Chuẩn Hiển Thị Phiên Bản Deploy & Backend Health Check (`VersionBadge`)

Mọi dự án có giao diện người dùng (Web / Frontend / App UI) **BẮT BUỘC** tích hợp nhãn định danh bản build cố định ở **góc trái dưới màn hình** (chi tiết tại [.agents/rules/deploy-version-health.md](.agents/rules/deploy-version-health.md)):

1. **Vị trí & Thông tin Phiên bản Tự động**:
   - Đặt cố định tại góc trái dưới màn hình (`fixed bottom-2.5 left-3 z-50 pointer-events-none select-none`), không che khuất hay cản trở thao tác của người dùng.
   - Tự động nhúng thông tin lúc build (qua `vite.config.ts`, `next.config.*`, biến CI/CD `VERCEL_GIT_COMMIT_SHA` / `CI_COMMIT_SHORT_SHA` / `GITHUB_SHA` hoặc `git rev-parse --short HEAD`):
     `v<SemVer> · #<short_commit> · <HH:mm DD/MM>` (chủ động tăng `version` trong `package.json` sau các đợt cập nhật tính năng).
2. **Chấm Xanh Health Check Khi Dự Án Có Sử Dụng Backend**:
   - **Nếu dự án KHÔNG sử dụng Backend** (Static / Client-only): Chỉ hiển thị chuỗi phiên bản, không gắn chấm xanh tĩnh giả.
   - **Nếu dự án CÓ sử dụng Backend / API / BaaS (REST, GraphQL, Supabase, Firebase...)**: **BẮT BUỘC** hiển thị chấm tròn Health Check thời gian thực ngay bên trái số phiên bản:
     - **Chấm Xanh Lá (`#10B981`)**: Gọi endpoint `/health` (hoặc `/api/health`, ping nhẹ BaaS) thành công (`200 OK`).
     - **Chấm Vàng nhấp nháy (`#F59E0B`)**: Đang kiểm tra kết nối.
     - **Chấm Đỏ (`#EF4444` / `#F43F5E`)**: Mất kết nối Backend, timeout (`5s`), hoặc lỗi `5xx`.
   - Đối với Backend tự phát triển, Agent **BẮT BUỘC** tạo sẵn endpoint nhẹ `GET /health` (hoặc `GET /api/health`); phía Frontend kiểm tra khi khởi chạy (`onMount`) và định kỳ nhẹ mỗi `30s–60s` (hoặc khi quay lại tab trình duyệt).

---

## 7. Quy Chuẩn Thiết Kế CI/CD Pipeline Cho Hệ Thống Fullstack (`FE` & `BE`)

Khi viết hoặc chỉnh sửa cấu hình CI/CD (`.gitlab-ci.yml`, `.github/workflows/*.yml`, v.v.) cho hệ thống có cả **Frontend (FE)** và **Backend (BE)**, Agent **BẮT BUỘC** tuân thủ 4 nguyên tắc sau (chi tiết & template chuẩn tại [.agents/rules/cicd-pipeline.md](.agents/rules/cicd-pipeline.md)):

1. **Tách Biệt Rõ Các Stage Của FE & BE**:
   - **Frontend (FE)** gồm các stage theo thứ tự: `type-check` (`fe-type-check`) -> `fe-build` -> `fe-deploy`.
   - **Backend (BE)** gồm các stage theo thứ tự: `type-check` (`be-type-check`) -> `be-build` -> `be-deploy`.
2. **Tự Động Hủy Pipeline Cũ Khi Có Pipeline Mới (Auto-Cancel Redundant Pipelines)**:
   - Nếu một pipeline đang build/chạy dở mà có commit/pipeline mới đẩy lên cùng nhánh, hệ thống **BẮT BUỘC** tự động cancel pipeline cũ và chạy pipeline mới để tiết kiệm thời gian deploy (dùng `workflow.auto_cancel.on_new_commit: interruptible` + `interruptible: true` trên GitLab CI, hoặc `concurrency.cancel-in-progress: true` trên GitHub Actions).
3. **Thực Thi Chọn Lọc Theo Phạm Vi Thay Đổi (Path-Based Selective Execution)**:
   - **Nếu chỉ đụng file của FE**: Chỉ chạy các stage của FE (`fe-type-check` -> `fe-build` -> `fe-deploy`), không chạy BE.
   - **Nếu chỉ đụng file của BE**: Chỉ chạy các stage của BE (`be-type-check` -> `be-build` -> `be-deploy`), không chạy FE.
   - **Nếu đụng file của cả FE và BE (hoặc thư mục dùng chung `shared/`)**: Chạy đồng thời cả 2 luồng FE và BE.
4. **Bỏ Qua Build & Deploy Khi Chỉ Sửa Tài Liệu (Skip Non-Code / Docs-Only Commits)**:
   - Nếu commit không sửa bất kỳ file nào liên quan đến mã nguồn cần build lại (ví dụ chỉ sửa `docs/**`, `histories/**`, `*.md`, `.agents/**`, `.cursor/**`, `.cursorrules`), **TUYỆT ĐỐI KHÔNG** chạy build hay deploy lại source code.

---

## 8. Quy Chuẩn Nội Dung Giao Diện Sạch (Cấm Emoji & Câu Giải Thích Vô Nghĩa Trên UI)

Khi thiết kế hoặc lập trình giao diện người dùng (UI) cho dự án, Agent **BẮT BUỘC** giữ giao diện chuyên nghiệp và tuân thủ nghiêm ngặt 3 quy định sau (chi tiết tại [.agents/rules/ui-clean-content.md](.agents/rules/ui-clean-content.md)):

1. **Cấm Tuyệt Đối Emoji Vô Nghĩa Trên UI**:
   - **KHÔNG** chèn các emoji trang trí vô nghĩa (`🚀`, `✨`, `🔥`, `💡`, `🎉`, `⚡`, `🤖`, v.v.) vào tiêu đề, nút bấm, nhãn, bảng biểu, thông báo, placeholder hoặc bất kỳ thành phần nào trên UI. Chỉ sử dụng Vector/SVG Icons chuẩn của dự án (Lucide, Heroicons, v.v.) khi cần biểu tượng.
2. **Cấm Tuyệt Đối Các Câu Giải Thích / Khẩu Hiệu Sáo Rỗng Trên UI**:
   - **KHÔNG** tự ý thêm các câu giải thích vô nghĩa, tự quảng cáo hoặc dư thừa trên giao diện dự án như *"100% tự động hóa bằng AI local"*, *"Miễn phí 100%"*, *"Vận hành bởi AI thông minh"*, hoặc các dòng phụ đề giải thích dài dòng không cần thiết.
3. **Chỉ Cho Phép Trong Code Comment**:
   - Nếu cần ghi chú giải thích cơ chế kỹ thuật (như xử lý local hay không tốn phí API) thì **CHỈ ĐƯỢC PHÉP đặt trong code comment** (`// ...`, `/* ... */`) phục vụ lập trình viên, tuyệt đối không hiển thị lên UI của người dùng.




