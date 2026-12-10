# Le Jardin de Nombres

> *« Un jardin qui se souvient de chaque pas, de chaque souffle. »*

**Le Jardin de Nombres** là trò chơi giải đố 2048 mang phong cách **thực vật học kỹ thuật số (Digital Herbarium)** — nơi mỗi ô số hợp nhất (`2` đến `2048`) tương ứng với một loài hoa ép khô được lưu giữ trên giấy kem lưu trữ.

---

## Xem trước (Preview)

<p align="center">
  <img src="public/assets/aistudio/Le_Jardin_de_Nombres_861b6630.png" alt="Biểu tượng Le Jardin de Nombres" width="240" />
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="public/assets/aistudio/Palette_Card_1x_f8f11b4d.png" alt="Bảng màu Palette Card" width="240" />
</p>

### Thẩm mỹ & Bảng màu (Palette Card)
- **70% Paper Cream** (`#FAF0DC`): Nền giấy lưu trữ ấm áp, dịu mắt.
- **20% Atmosphere** (`#E8EFCF`, `#FAD282`, `#C3DCCA`, `#F5CAD9`, `#FAB4B4`): Sắc hoa pastel phân tầng theo từng giá trị ô số từ `2` đến `2048`.
- **10% Brand Coral** (`#F15F57`) & **Reading Ink** (`#321E14`): Điểm nhấn san hô và mực nâu đậm đạt độ tương phản cao cho chữ và đường viền.

---

## Tính năng chính

1. **Lối chơi 2048 mượt mà & âm thanh Web Audio**
   - Động cơ 2048 thuần TypeScript bất biến (immutable state), hoạt ảnh hợp nhất nhẹ nhàng và âm chuông piano/harp tổng hợp theo quãng cao dần khi hợp nhất.
   - Hỗ trợ chơi tiếp sau khi đạt ô `2048`.

2. **Herbier Numérique mở rộng (11 loài thực vật)**
   - Mỗi ô số từ `2` (*Graine de Mousse*) đến `2048` (*Fleur Éternelle*) có hình minh họa vector riêng.
   - **Trang chi tiết từng loài**: Mã lưu trữ (`N° 001`–`N° 011`), tên khoa học Latin, họ thực vật, thời kỳ nở hoa, môi trường sống tự nhiên và ghi chú thực vật học.
   - **Bộ sưu tập & Lọc thông minh**: Lọc các loài theo **Chủ đề** (*Flore des sous-bois*, *Fleurs de prairie*, *Rêves nocturnes*), **Mùa** (*Printemps*, *Été*, *Automne*, *Toute saison*) và **Vùng địa lý**.

3. **Nhiều khu vườn, Thử thách hàng ngày & Thành tựu**
   - **Jardin Matinal**: Chế độ cổ điển nhẹ nhàng (10% xuất hiện ô `4`).
   - **Serre Alpine**: Nhà kính trên cao khởi đầu với cặp `[4, 4]` và tỷ lệ xuất hiện `4` cao hơn (28%).
   - **Jardin Nocturne**: Khu vườn chiều tà khởi đầu với 3 loài hoa (`2`, `4`, `8`).
   - **Défi du Jour**: Bàn cờ khởi đầu cố định theo ngày dương lịch (seeded RNG), mục tiêu ô số, điểm số, giới hạn số bước và chuỗi ngày hoàn thành liên tiếp (streak).
   - **7 Thành tựu thực vật học**: Theo dõi tiến trình khám phá từ *Première Pousse* đến *Maître Botaniste*.

4. **Quản lý dữ liệu & PWA ngoại tuyến**
   - Tự động lưu vào `localStorage` riêng cho từng khu vườn.
   - **Xuất / Nhập file `.json`** (hoặc sao chép/dán JSON) để sao lưu và khôi phục toàn bộ bảng điểm, bộ sưu tập hoa, thành tựu và chuỗi thử thách khi đổi thiết bị.
   - Cài đặt như ứng dụng web tiến bộ (**PWA**) trên máy tính và iOS (`apple-touch-icon` riêng).

---

## Cài đặt & Chạy dự án

Yêu cầu **Node.js >= 20**.

```bash
# Cài đặt dependencies
npm install

# Khởi chạy môi trường phát triển (http://localhost:3000)
npm run dev

# Chạy toàn bộ unit tests (engine, herbarium, gardens, storage)
npm test

# Kiểm tra TypeScript (typecheck)
npm run lint

# Build bản production
npm run build
```

---

## Hướng dẫn điều khiển

| Thao tác / Phím tắt | Chức năng |
| --- | --- |
| `←` `↑` `→` `↓` hoặc `W` `A` `S` `D` | Di chuyển và hợp nhất các ô hoa |
| Vuốt cảm ứng (Touch Swipe) | Điều khiển trên điện thoại / máy tính bảng |
| `H` | Mở / đóng **Herbier numérique** (Bộ sưu tập & Chi tiết loài) |
| `G` | Mở / đóng **Carnet du Jardin** (Khu vườn, Thử thách, Thành tựu & Sao lưu JSON) |
| `M` | Bật / tắt âm thanh Web Audio |
| `R` | Bắt đầu ván mới trong khu vườn hiện tại |
| `Esc` | Quay lại lưới bộ sưu tập hoặc đóng cửa sổ đang mở |

---

## Cấu trúc thư mục

```text
├── public/                     # Icon PWA, apple-touch-icon & assets
├── src/
│   ├── components/
│   │   ├── BotanicalIllustration.tsx  # Minh họa SVG cho 11 loài hoa
│   │   ├── GameBoard.tsx              # Lưới 4x4 & xử lý vuốt cảm ứng
│   │   ├── GardenHubModal.tsx         # Chọn vườn, thử thách, thành tựu, xuất/nhập JSON
│   │   ├── HerbariumModal.tsx         # Bộ sưu tập, bộ lọc & trang chi tiết loài
│   │   ├── PWAControls.tsx            # Nút cài đặt PWA & chỉ báo ngoại tuyến
│   │   └── ScoreCards.tsx             # Thẻ điểm số hiện tại & kỷ lục
│   ├── game/
│   │   ├── audio.ts                   # Âm thanh Web Audio API
│   │   ├── engine.ts & engine.test.ts # Logic 2048 & unit test
│   │   ├── gardens.ts & gardens.test.ts   # Khu vườn, thử thách ngày, thành tựu
│   │   ├── herbarium.ts & herbarium.test.ts # Dữ liệu 11 loài & bộ lọc
│   │   ├── storage.ts & storage.test.ts     # Đóng gói & xác thực file sao lưu JSON
│   │   └── types.ts                   # Kiểu dữ liệu TypeScript
│   ├── hooks/usePWAInstall.ts         # Hook cài đặt PWA & trạng thái mạng
│   ├── App.tsx                        # Điều phối trạng thái & giao diện chính
│   ├── index.css                      # Tailwind CSS v4 & token Palette Card
│   └── main.tsx                       # Khởi tạo React & Service Worker PWA
├── index.html                         # SEO, OpenGraph, JSON-LD & iOS touch icon
└── package.json
```
