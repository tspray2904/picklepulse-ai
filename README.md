# PicklePulse AI — Hệ thống Quản lý Sân Pickleball & Cửa hàng Pro Shop tích hợp Trợ lý AI

Đồ án chuyên ngành Công nghệ thông tin — Khoa Toán - Tin, Trường Đại học Sư phạm, Đại học Đà Nẵng.  
- **Sinh viên thực hiện:** Trương Gia Thịnh — Lớp `24CNTT2`  
- **Giảng viên hướng dẫn:** Phạm Dương Thu Hằng  

---

## Tổng quan hệ thống

**PicklePulse AI** là ứng dụng web Full-stack quản lý cụm 6 sân Pickleball kết hợp cửa hàng bán lẻ dụng cụ (Pro Shop) và trợ lý trí tuệ nhân tạo hỗ trợ vận hành an toàn:

- **Lịch đặt sân trực quan (`06:00 AM – 10:00 PM`):** Hỗ trợ chế độ hiển thị bước 30 phút (33 mốc) và 1 giờ (17 mốc), lọc theo buổi (Sáng/Chiều/Tối), gộp ô theo thời lượng (`1h`, `1.5h`, `2h`), tùy chọn thuê vợt (`+$10`), và kiểm tra chống xung đột khung giờ ở cả Frontend lẫn Backend (mã `HTTP 409`).
- **Cửa hàng Pro Shop & Tồn kho liên thông:** Tìm kiếm, lọc danh mục sản phẩm (`PADDLE`, `BALLS`, `APPAREL`, `FOOTWEAR`, `ACCESSORY`, `BEVERAGE_SNACK`), giỏ hàng thanh toán trực tuyến, kiểm tra và khấu trừ tồn kho nguyên tử, xuất hóa đơn mã `ORD-XXXX`.
- **Phân quyền 4 vai trò thực tế (RBAC):** Chuyển đổi nhanh giữa 4 hồ sơ ngay trên thanh tiêu đề để kiểm chứng quyền hạn và bố cục:
  - **Chủ câu lạc bộ (`ADMIN` — Trần Minh Tuấn):** Toàn quyền xem doanh thu, biểu đồ, giá vốn nhập hàng, biên lợi nhuận (`%`), và điều hành kho/lịch sân.
  - **Quản lý vận hành (`MANAGER` — Lê Thu Hà):** Xem hiệu suất & tỷ lệ lấp đầy sân, thêm/xóa sản phẩm (ẩn doanh thu tổng & giá vốn nhập hàng).
  - **Nhân viên lễ tân (`STAFF` — Phạm Quốc Bảo):** Xem 3 thẻ trực ca vận hành, xác nhận khách vào sân một chạm và bán hàng tại quầy (ẩn doanh thu, không thêm/xóa sản phẩm).
  - **Khách hàng (`CUSTOMER` — Nguyễn Thảo Vy):** Tự đặt sân, mua hàng tại Cửa hàng dụng cụ, hỏi đáp Trợ lý AI; ẩn hoàn toàn KPI nội bộ và danh tính người đặt khác (hiển thị nhãn `Đã đặt`).
- **Trợ lý AI Copilot & Bảo vệ an toàn AI:**
  - **RAG (`src/lib/ai/rag.ts`):** Tra cứu chính sách CLB chính xác (hoàn tín dụng khi trời mưa, khấu trừ thuê vợt demo, thông số vợt).
  - **Tool Calling + Human-in-the-Loop (`src/lib/ai/tools.ts`):** Tạm dừng hiển thị thẻ xác nhận thủ công cho các lệnh thay đổi dữ liệu/tài chính (`restock_inventory`, `cancel_or_reschedule_court`, `issue_member_credit`).
  - **Structured Outputs (`Zod`) & Autocomplete:** Tóm tắt báo cáo dạng JSON chuẩn lược đồ và gợi ý tự động điền thông tin sản phẩm.
  - **AI Guardrails (`src/lib/guardrails/`):** Chặn tiêm nhiễm câu lệnh (*Prompt Injection*), che giấu dữ liệu định danh cá nhân PII (Số thẻ, Email, Số điện thoại, SSN, API Key), giới hạn tần suất `20 req/phút` và cô lập theo `organization_id`.

---

## Công nghệ sử dụng

- **Framework:** Next.js `16.4.5` (App Router, Turbopack), React `19.3.0`, TypeScript `5`
- **Giao diện & Biểu đồ:** Tailwind CSS `v4`, Lucide React `1.67.0`, Recharts `3.10.1`
- **Quản lý trạng thái & Xác thực dữ liệu:** SWR `2.5.1`, React Hook Form `7.91.0`, Zod `4.6.7`
- **AI SDK:** Vercel AI SDK (`ai 7.0.162`, `@ai-sdk/react 4.0.166`)
- **Kiểm thử tự động:** Vitest `5.1.0` (5 tệp kiểm thử / 50 kịch bản)

---

## Hướng dẫn cài đặt và chạy thử

### 1. Yêu cầu môi trường
- Node.js phiên bản LTS từ `v20` trở lên và `npm`.

### 2. Cài đặt thư viện
```bash
npm install
```

### 3. Cấu hình biến môi trường (tùy chọn cho LLM thực tế)
Tạo tệp `.env.local` từ `.env.example` (không bắt buộc để chạy demo vì phân hệ AI và `src/lib/mockDb.ts` hoạt động sẵn ở chế độ nguyên mẫu độc lập):
```env
GEMINI_API_KEY="your_google_gemini_api_key_here"
```

### 4. Khởi chạy ứng dụng
```bash
npm run dev
```
Mở trình duyệt tại [http://localhost:3000](http://localhost:3000).

### 5. Chạy bộ kiểm thử tự động (50 kịch bản)
```bash
npm test
```
Chạy kiểm tra toàn bộ 5 bộ kiểm thử trong `tests/`:
- `tests/crud.test.ts` (7 kịch bản)
- `tests/guardrails.test.ts` (10 kịch bản)
- `tests/llm_evals.test.ts` (26 kịch bản)
- `tests/feedback.test.ts` (3 kịch bản)
- `tests/telemetry.test.ts` (4 kịch bản)

### 6. Triển khai bằng Docker (tùy chọn)
```bash
docker build -t picklepulse-ai .
docker run -p 3000:3000 picklepulse-ai
```
