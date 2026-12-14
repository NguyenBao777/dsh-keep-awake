# Strict UI Content & Copywriting Hygiene Protocol

Quy chuẩn bắt buộc khi thiết kế và lập trình giao diện người dùng (Web / Frontend / Desktop / Mobile UI) nhằm đảm bảo tính chuyên nghiệp, sạch sẽ của sản phẩm phần mềm, loại bỏ hoàn toàn dấu vết văn phong tự sinh kiểu "AI-slop".

---

## 1. Cấm Tuyệt Đối Emoji Vô Nghĩa Trên Giao Diện (`No Meaningless Emojis on UI`)

1. **Tuyệt đối không chèn các ký tự Emoji trang trí vô nghĩa** (như `🚀`, `✨`, `🔥`, `💡`, `🎉`, `⚡`, `🤖`, `💎`, `🎯`, `📌`, `✅`, `❌`, v.v.) vào bất kỳ thành phần hiển thị nào trên giao diện dự án:
   - Tiêu đề trang (Headings), thẻ (Cards), thanh điều hướng (Sidebar / Navbar / Tabs).
   - Nút bấm (Buttons), nhãn trạng thái (Badges / Tags), ô nhập liệu (Labels / Placeholders).
   - Hộp thoại (Modals), thông báo (Toasts / Alerts / Empty States / Tooltips).
2. **Giải pháp thay thế chuẩn mực**:
   - Khi cần biểu tượng trực quan trên UI, **BẮT BUỘC** sử dụng thư viện SVG/Vector Icon đồng nhất của dự án (ví dụ: `lucide-react`, `@heroicons/react`, `@phosphor-icons/react`, ` custom SVG`) hoặc chấm màu CSS thuần túy.

---

## 2. Cấm Tuyệt Đối Các Câu Giải Thích / Khẩu Hiệu Vô Nghĩa Trên UI (`No Filler / Gimmicky Copy`)

1. **Tuyệt đối không tự ý thêm các câu giải thích sáo rỗng, tự quảng cáo hoặc vô nghĩa** lên màn hình ứng dụng nếu người dùng không yêu cầu rõ trong đặc tả, điển hình như:
   - *"100% tự động hóa bằng AI local"*
   - *"Miễn phí 100%"*, *"Không giới hạn, không cần thẻ tín dụng"*
   - *"Được vận hành bởi công nghệ AI tiên tiến nhất"*
   - *"Trải nghiệm mượt mà, bảo mật tuyệt đối 100%"*
   - Các dòng phụ đề (subtitle / helper text) giải thích dài dòng, hiển nhiên hoặc mang tính chất quảng cáo sáo rỗng dưới tiêu đề các màn hình chức năng.
2. **Nguyên tắc văn phong trên UI (Functional Microcopy)**:
   - Chỉ hiển thị đúng các nhãn chức năng, dữ liệu nghiệp vụ và thông báo trạng thái thực tế, ngắn gọn, súc tích, đúng thuật ngữ chuyên ngành của dự án.

---

## 3. Phạm Vi Được Phép (`Allowed in Code Comments Only`)

- Việc giải thích ngữ cảnh kỹ thuật (ví dụ: ghi chú rằng một hàm xử lý hoàn toàn ở local hay không tốn phí API bên thứ ba) hoặc dùng ký hiệu đánh dấu **CHỈ ĐƯỢC PHÉP nằm trong comment của mã nguồn** (`// ...`, `/* ... */`, JSDoc/Docstring) để phục vụ lập trình viên đọc code.
- **TUYỆT ĐỐI KHÔNG** đưa các nội dung giải thích nội bộ này ra cây DOM / giao diện hiển thị (rendered UI) của người dùng cuối.
