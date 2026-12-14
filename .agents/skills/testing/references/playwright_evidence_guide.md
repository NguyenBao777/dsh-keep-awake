# Hướng Dẫn Thu Thập & Trích Xuất Video / Image Evidence Trong Playwright

Tài liệu này hướng dẫn cách cấu hình và trích xuất bằng chứng (Evidence) kiểm thử từ Playwright tự động đưa vào báo cáo nghiệm thu.

---

## 1. Lưu Trữ Video Của Test Case Thành Công Và Thất Bại

Theo mặc định, Playwright lưu video vào thư mục tạm với tên ngẫu nhiên (UUID). Để lấy đường dẫn video và đổi tên có ý nghĩa theo mã Test Case:

```typescript
import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.afterEach(async ({ page }, testInfo) => {
  // Lấy video được ghi lại bởi Playwright
  const video = page.video();
  if (video) {
    const videoPath = await video.path();
    const targetDir = path.resolve('tests/reports/evidence/videos');
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    
    // Tên video: [Tên_Test]_[Trạng_thái].webm
    const sanitizedTitle = testInfo.title.replace(/[^a-zA-Z0-9_-]/g, '_');
    const newVideoPath = path.join(targetDir, `${sanitizedTitle}_${testInfo.status}.webm`);
    
    // Đổi tên hoặc copy video sang thư mục evidence chính thức
    await video.saveAs(newVideoPath);
  }
});
```

---

## 2. Chiến Lược Chụp Ảnh Checkpoint (Screenshots Strategy)

Để có báo cáo chất lượng cao, không nên chỉ chụp khi test fail mà hãy chụp tại các điểm then chốt:

1. **Giao diện ban đầu (Initial State)**: `TC_XXX_01_init.png`
2. **Sau khi điền dữ liệu (Data Filled)**: `TC_XXX_02_filled.png`
3. **Phản hồi của hệ thống (Result / Feedback)**: `TC_XXX_03_result.png`

Hàm tiện ích (Helper):

```typescript
export async function captureCheckpoint(page: any, testId: string, stepName: string) {
  const dir = path.resolve('tests/reports/evidence/screenshots');
  const filename = `${testId}_${stepName}.png`;
  await page.screenshot({ path: path.join(dir, filename), fullPage: true });
  return filename;
}
```

---

## 3. Tạo Tệp Báo Cáo Markdown Tự Động (Auto-generate Markdown Report)

Agent có thể sử dụng Playwright custom reporter hoặc ghi file markdown sau khi test chạy xong để gắn link trực tiếp đến ảnh chụp và video. Người dùng hoặc reviewer chỉ cần mở file markdown là có thể bấm xem ngay video và hình ảnh đối ứng.
