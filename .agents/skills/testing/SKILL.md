---
name: testing
description: >-
  Thiết kế kịch bản kiểm thử (Test Cases) bao quát mọi trường hợp, tự động hóa kiểm thử
  bằng Playwright, tự động ghi hình (video), chụp ảnh màn hình (screenshots) làm bằng chứng (evidence)
  và lập báo cáo kết quả kiểm thử trực quan. Kích hoạt khi cần viết test, kiểm thử chức năng, chạy E2E test.
---

# Skill: Testing - Thiết Kế Testcase, Tự Động Hóa Với Playwright & Thu Thập Evidence

Mục tiêu của skill này là đảm bảo mọi tính năng được phát triển đều có **bộ kịch bản kiểm thử (Test Matrix) chặt chẽ**, được **tự động hóa đối ứng bằng Playwright**, và có **bằng chứng thực tế (Screenshots / Video Evidence)** đi kèm báo cáo kết quả rõ ràng.

---

## 1. Quy Trình Kiểm Thử 4 Giai Đoạn (4-Stage Testing Workflow)

```mermaid
graph TD
    A[1. Thiết Kế Test Matrix] --> B[2. Lập Trình Playwright E2E]
    B --> C[3. Thực Thi & Thu Thập Evidence]
    C --> D[4. Xuất Báo Cáo Kiểm Thử]
```

### Giai Đoạn 1: Thiết Kế Test Matrix Đầy Đủ Kịch Bản
Trước khi viết mã test, Agent phải lên danh sách kịch bản phủ đủ 4 nhóm:
1. **Happy Path (Kịch bản thành công chuẩn)**: Luồng hoạt động chính xác khi người dùng nhập dữ liệu chuẩn.
2. **Negative Path (Kịch bản lỗi & từ chối)**: Dữ liệu sai định dạng, thiếu trường bắt buộc, vượt quá giới hạn, sai mật khẩu... Hệ thống phải hiển thị thông báo lỗi thân thiện.
3. **Boundary & Edge Cases (Giá trị biên & ngoại lệ)**: Trường hợp rỗng, chuỗi ký tự đặc biệt, tải tệp quá dung lượng, click đúp (double submit), mạng chậm hoặc ngắt kết nối.
4. **UI/UX & State Verification**: Kiểm tra trạng thái loading spinner, nút bấm bị vô hiệu hóa (disabled), hiển thị modal thành công.

---

### Giai Đoạn 2: Lập Trình Kịch Bản Playwright
Mã kiểm thử Playwright cần tuân thủ các nguyên tắc:
- **Resilient Locators (Bộ chọn bền vững)**: Ưu tiên sử dụng user-facing locators:
  - `page.getByRole('button', { name: 'Đăng nhập' })`
  - `page.getByLabel('Mật khẩu')`
  - `page.getByPlaceholder('Nhập email của bạn')`
  - `page.getByTestId('submit-btn')`
  - *Tránh dùng XPath hoặc CSS selector phụ thuộc vào cấu trúc DOM sâu.*
- **Tổ chức theo Page Object Model (POM)** nếu chức năng có nhiều trang hoặc tái sử dụng nhiều bước.
- **Tự động chờ (Web-First Assertions)**: Sử dụng `expect(locator).toBeVisible()`, `expect(locator).toHaveText()` để tận dụng tính năng auto-wait của Playwright.

---

### Giai Đoạn 3: Cấu Hình Thu Thập Evidence (Ảnh & Video)
Mỗi lần chạy kiểm thử, hệ thống phải tự động lưu lại bằng chứng minh bạch:

1. **Chụp ảnh Checkpoint (Screenshots)**:
   - Chụp ảnh màn hình tại các mốc quan trọng (Trước khi submit, Sau khi submit thành công, Khi xuất hiện thông báo lỗi).
   - Đặt tên file có ý nghĩa: `[TestID]_[StepName]_[Status].png`.
2. **Quay Video Phiên Chạy (Video Recording)**:
   - Cấu hình Playwright bật `video: 'on'` để ghi lại toàn bộ thao tác của trình duyệt từ lúc mở đến lúc đóng.
3. **Lưu trữ chuẩn trong dự án**:
   ```text
   tests/
   ├── e2e/                             # Mã kịch bản Playwright (*.spec.ts)
   └── reports/
       ├── FRS_Test_Report.md           # Báo cáo tổng hợp
       └── evidence/
           ├── screenshots/             # Ảnh chụp các checkpoint
           └── videos/                  # Video ghi hình phiên test
   ```

---

### Giai Đoạn 4: Xuất Báo Cáo Kiểm Thử (Test Report)
Sau khi chạy test, tạo hoặc cập nhật file báo cáo theo mẫu bảng:

```markdown
# Báo Cáo Kiểm Thử: [Tên Tính Năng]

- **Thời gian chạy**: `YYYY-MM-DD HH:mm:ss`
- **Tổng số kịch bản**: 4 | **Passed**: 4 | **Failed**: 0

| Mã Testcase | Mô Tả Kịch Bản | Loại | Kết Quả | Bằng Chứng (Evidence) |
| :--- | :--- | :--- | :--- | :--- |
| `TC-AUTH-01` | Đăng nhập thành công với tài khoản chuẩn | Happy Path | `🟢 PASS` | [Ảnh kết quả](file:///tests/reports/evidence/screenshots/TC-AUTH-01_success.png) \| [Video](file:///tests/reports/evidence/videos/TC-AUTH-01.webm) |
| `TC-AUTH-02` | Báo lỗi khi sai mật khẩu 3 lần | Negative | `🟢 PASS` | [Ảnh thông báo](file:///tests/reports/evidence/screenshots/TC-AUTH-02_error.png) |
```

---

## 2. Cấu Hình Chuẩn Playwright (playwright.config.ts)

Cấu hình mẫu để tự động kích hoạt chụp ảnh và quay video:

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    screenshot: 'on', // Tự động chụp ảnh khi test
    video: 'on',      // Ghi hình video cho mọi test case làm bằng chứng
    trace: 'retain-on-failure',
  },
  outputDir: './tests/reports/evidence/raw-artifacts',
  reporter: [
    ['list'],
    ['html', { outputFolder: './tests/reports/html-report', open: 'never' }],
  ],
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

---

## 3. Đoạn Code Mẫu Playwright Có Checkpoint Evidence

```typescript
import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('Chức năng: Đăng Ký Tài Khoản (REQ-AUTH-02)', () => {
  const screenshotDir = path.resolve('tests/reports/evidence/screenshots');

  test('TC-REG-01: Đăng ký thành công và hiển thị dashboard', async ({ page }) => {
    await page.goto('/register');

    // Điền dữ liệu
    await page.getByLabel('Email').fill('user_test@example.com');
    await page.getByLabel('Mật khẩu').fill('SecurePassword123!');
    
    // Checkpoint 1: Chụp trước khi submit
    await page.screenshot({ path: `${screenshotDir}/TC-REG-01_01_filled_form.png` });

    await page.getByRole('button', { name: 'Tạo tài khoản' }).click();

    // Xác nhận kết quả
    await expect(page.getByText('Đăng ký thành công')).toBeVisible();
    
    // Checkpoint 2: Chụp ảnh bằng chứng thành công
    await page.screenshot({ path: `${screenshotDir}/TC-REG-01_02_success.png` });
  });
});
```

---

## 4. Tài Liệu Tham Khảo Kèm Theo

- [Mẫu Thiết Kế Test Matrix](./references/testcase_template.md): Bảng mẫu phân loại kịch bản kiểm thử.
- [Hướng Dẫn Thu Thập & Trích Xuất Video Evidence](./references/playwright_evidence_guide.md): Chi tiết cấu hình Playwright export video và trace.
