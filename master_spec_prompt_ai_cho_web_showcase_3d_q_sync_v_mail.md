# MASTER SPEC & PROMPT: INTERACTIVE 3D PRODUCT SHOWCASE
## Dự án: Q-SYNC (Hệ thống Order 1 chạm) & MAIL (Mạng lưới Dự phòng & Báo đơn Song song)

> **Vai trò của AI:** Bạn là một **Principal Creative Developer, Three.js/WebGL Architect & Senior UI/UX Designer**. Hãy thiết kế và lập trình một trang web giới thiệu sản phẩm tương tác (**Interactive Product Showcase**) mang phong cách **Editorial Tech**, đạt chuẩn thẩm mỹ khắt khe như các hãng công nghệ F&B hàng đầu, tối ưu 60 FPS trên cả Desktop và Mobile.

---

## 1. Bối cảnh Thương hiệu & Quy chuẩn Tên gọi (BẮT BUỘC)

- **Đơn vị phát triển:** AdolSoft
- **Sản phẩm lõi:** **Q-SYNC — Hệ thống Order 1 chạm**
  - *Bản chất:* Sử dụng điểm chạm sóng Wi-Fi nội bộ (Captive Portal) làm cánh cửa mở thực đơn điện tử tức thì tại bàn. Khách chọn Wi-Fi → thực đơn tự bật → gọi món → đơn chạy thẳng xuống bếp/thu ngân.
  - *Giá trị kinh doanh:* Xóa bỏ rào cản hỏi mật khẩu/tải app, chống rách/bẩn/dán đè mã QR giả mạo (quishing/QRLJacking), giảm tải giờ cao điểm.
- **Hệ thống phụ trợ & dự phòng:** **MAIL — Mạng Lưới Dự Phòng & Báo Đơn Song Song**
  - *Lưu ý bắt buộc:* Luôn kèm dòng chú thích ngắn gọn khi nhắc đến **MAIL** để doanh nhân/chủ quán không nhầm lẫn với dịch vụ email thông thường.
  - *Cơ chế vận hành 4 nhánh:*
    1. **Luồng chính:** Đơn nảy đồng thời trên máy thu ngân, điện thoại nhân viên và màn hình bếp/bar (KDS). Màn hình menu nhỏ/màn hình chiếu tự cập nhật theo khung giờ và thời gian chờ.
    2. **Đường lui 1 (Khi máy khách đứng im, không tự bật menu):** Nhân viên mở **Web nội bộ dự phòng** trên điện thoại/máy cầm tay bấm đơn dùm khách ngay tại bàn.
    3. **Đường lui 2 (Khi mạng nội bộ/máy in trục trặc):** Nhân viên nhắn đơn theo mẫu vào **nhóm Zalo nội bộ** → **Bot vận hành** tự bắt tin nhắn đẩy thẳng xuống máy in hoặc lưu trên hệ thống Zalo.
    4. **Thanh toán linh hoạt:** *Trả sau* (điện thoại nhân viên nổ thông báo hóa đơn kèm mã QR cho khách quét) hoặc *Trả trước* (mã QR hiện ngay trên web gọi món trước khi gửi đơn xuống bếp).

---

## 2. Triết lý Thẩm mỹ (Editorial Tech) & Kiểm duyệt Sáng tạo

- **Bảng màu & Không gian:** Nền tối sâu (`#0B1120` hoặc `#0F172A`) kết hợp sắc nhấn công nghệ tiết chế (`#0D9488` Teal / `#38BDF8` Cyan nhẹ) hoặc chế độ sáng ngà cao cấp (`#F8FAFC`). Độ tương phản cao, khoảng thở rộng.
- **Typography:** Font sans-serif hiện đại hỗ trợ tiếng Việt hoàn hảo (ví dụ: `Inter`, `Plus Jakarta Sans` hoặc `Be Vietnam Pro`). Tiêu đề lớn, dứt khoát, không nhồi chữ.
- **Quy tắc Vàng:**
  - **Không dùng Scrolljacking:** Giữ nguyên cuộn dọc tự nhiên (**Native Scrolling**). Tuyệt đối không khóa hay bẻ gãy tốc độ cuộn của người dùng.
  - **Tách biệt 3D và HTML:** Không dán bảng thông số hay văn bản quan trọng lên texture của mô hình 3D (tránh mờ nhiễu trên màn hình nhỏ). Mọi văn bản cốt lõi phải là HTML thực để sắc nét và tối ưu SEO.
  - **Thiết kế cả "lối thoát" cho đẹp:** Các trạng thái dự phòng (Web nhân viên, Zalo Bot, QR dự phòng) phải được thể hiện như một phần kiến trúc có chủ đích, đồng bộ ngôn ngữ thị giác.

---

## 3. Kiến trúc Trang (5 Khu vực Scrollytelling & Demo Sandbox)

### Section 1: Hero 3D — "Chạm Wi-Fi là mở thực đơn"
- **Visual 3D:** Góc nhìn isometric/chéo 45 độ một chiếc bàn quán sang trọng (mặt gỗ/đá nhám). Ở giữa là bộ phát Wi-Fi nhỏ gọn phát vòng sóng sáng lan tỏa mềm mại theo chu kỳ.
- **Tương tác:** Khi di chuột hoặc chạm, màn hình điện thoại trên bàn sáng lên, giao diện E-Menu trượt mượt ra từ cạnh dưới.
- **Nội dung HTML:** Tiêu đề lớn **Q-SYNC — Order 1 chạm**, phụ đề 1 câu súc tích + 2 nút CTA:
  - `Dùng thử Demo ngay` (cuộn mượt xuống Section 3)
  - `Đăng ký khảo sát Pilot` (cuộn mượt xuống Section 5)

### Section 2: Sân khấu 3D Bóc tách 3 Lớp (Scroll-Driven)
- Khi người dùng cuộn qua 3 bước ngắn (không pin quá dài, hiển thị thanh tiến trình bên cạnh):
  - **Lớp 1 — Điểm chạm Wi-Fi 1 chạm:** Khách kết nối mạng nội bộ → mở thẳng menu, loại bỏ rủi ro dán đè mã QR giả mạo.
  - **Lớp 2 — Màn hình chiếu & Dayparting:** Thực đơn tự đổi theo khung giờ (Sáng / Trưa / Tối), cập nhật trạng thái tạm hết món theo thời gian thực.
  - **Lớp 3 — Luồng đơn & Lưới dự phòng MAIL:** Dòng chảy tín hiệu từ bàn → bếp/KDS → thu ngân → thanh toán VietQR động.

### Section 3: Khu vực Demo Sandbox Tương tác Trực tiếp (3 Tab)
Đây là trái tim chuyển đổi của website. Toàn bộ state được đồng bộ trực tiếp giữa các tab (khách đặt ở Tab 1 → đơn nhảy ngay sang Tab 2):

1. **Tab 1 — Góc nhìn Khách (E-Menu HTML tốc độ cao):**
   - Tối ưu thao tác một tay (thumb-friendly), hiển thị gọn 5–6 món mỗi khung hình.
   - Cho phép chuyển đổi quán mẫu (`Cafe` / `Nhà hàng`), thêm/bớt món, gợi ý combo (upsell).
   - Cho phép chọn 2 chế độ thanh toán: **Trả trước (QR trên web)** hoặc **Trả sau (báo nhân viên)**.
2. **Tab 2 — Góc nhìn Quán (Hệ thống MAIL):**
   - Hiển thị real-time đơn hàng vừa bấm từ Tab 1 trên 2 khung song song: **Màn hình Bếp (KDS)** và **Điện thoại Nhân viên**.
   - Tích hợp 2 nút **"Mô phỏng Đường lui Dự phòng"**:
     - `Máy khách không tự bật menu` → Mở giao diện Web nội bộ cho nhân viên bấm đơn dùm.
     - `Mạng / Máy in trục trặc` → Hiển thị luồng tin nhắn mẫu đẩy vào **Nhóm Zalo có Bot vận hành**.
   - Cơ chế chống trùng đơn (**Idempotency Indicator**): Cảnh báo trực quan mỗi bàn/lượt chỉ chốt đơn ở 1 kênh.
3. **Tab 3 — Màn hình Trình chiếu (Digital Menu Board):**
   - Bộ chuyển đổi nhanh 3 khung giờ: `Sáng (06:00 - 11:00)` / `Trưa (11:00 - 14:00)` / `Tối (17:00 - 22:00)`.
   - Hiển thị món nổi bật, thời gian chờ dự kiến.
   - Giới hạn hiệu ứng chuyển động ở 20–30% diện tích màn hình để tránh gây rối mắt.

### Section 4: Thanh trượt So sánh Trước / Sau (Before / After Slider)
- So sánh trực quan:
  - **Trước (QR dán bàn truyền thống):** Dễ rách/bẩn, rủi ro dán đè mã giả mạo, khách chờ lâu giờ cao điểm, dễ kẹt đơn khi rớt mạng.
  - **Sau (Q-SYNC + Lưới MAIL):** Điểm chạm neo vào hạ tầng Wi-Fi, có sẵn 2 tầng dự phòng (Web nhân viên + Zalo Bot), đồng bộ thanh toán linh hoạt.

### Section 5: Form Đăng ký Khảo sát Pilot (Tối giản)
- Chỉ giữ 3 trường bắt buộc để tối đa tỷ lệ chuyển đổi:
  1. Tên thương hiệu / Quán
  2. Số điện thoại liên hệ
  3. Địa điểm khảo sát mặt bằng
- Kèm cam kết rõ ràng: *Thí điểm ngắn hạn tại 1 điểm bán thật để đo số liệu trước khi bàn chuyện nhân chuỗi.*

---

## 4. Quy chuẩn Kỹ thuật, Hiệu năng WebGL & Accessibility

- **Stack đề xuất:** React / Next.js + Tailwind CSS + Three.js (`@react-three/fiber` hoặc vanilla Three.js nhẹ) + Framer Motion.
- **Tối ưu 3D WebGL (Mục tiêu 60 FPS):**
  - Hình học nén bằng **Draco** hoặc **Meshopt**.
  - Texture định dạng **KTX2**, kích thước tối đa `< 2048px`.
  - Giới hạn `devicePixelRatio` tối đa `2` (`Math.min(window.devicePixelRatio, 2)`).
  - Giữ số lượng draw calls thấp (~100 draw calls/frame trên mobile).
  - **Fallback an toàn:** Nếu thiết bị yếu hoặc chưa có file `.glb`, dựng mô hình 3D sạch bằng primitive geometry (Box/RoundedBox/Cylinder/Plane) kết hợp lighting và shader mềm để chạy mượt ngay lập tức.
- **Responsive Mobile:** Thiết kế lại bố cục theo chiều dọc trên điện thoại, đặt văn bản ngay cạnh mô hình tương ứng, tắt hiệu ứng parallax nặng.
- **Accessibility:** Tôn trọng `prefers-reduced-motion: reduce` (tự động giảm chuyển động/zoom, giữ nguyên 100% nội dung và chức năng Demo Sandbox).

---

## 5. Đầu ra mong đợi từ AI

1. Kiến trúc thư mục sạch, dễ bảo trì và dễ thay thế model `.glb` về sau.
2. Mã nguồn chạy ngay được (khuyến nghị Single-Page App hoàn chỉnh với mock state thực tế cho 3 Tab Demo Sandbox).
3. Không dùng các câu hứa hẹn kỹ thuật cực đoan như *"tự bật 100% trên mọi điện thoại"* hay *"nhận diện khách quen bằng MAC 100%"* — luôn trình bày trung thực kèm cơ chế dự phòng của **MAIL**.