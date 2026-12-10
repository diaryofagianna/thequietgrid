# Le Jardin de Nombres

> *« Un jardin qui se souvient de chaque pas, de chaque souffle. »*

**Le Jardin de Nombres** là trò chơi giải đố 2048 mang phong cách **thực vật học kỹ thuật số (Digital Herbarium)**. Mỗi ô số được ghép mở khóa một mẫu vật trong khu vườn lưu trữ — từ mầm rêu nhỏ đến đóa hoa biểu tượng cuối cùng.

<p align="center">
  <img src="public/assets/aistudio/Le_Jardin_de_Nombres_861b6630.png" alt="Le Jardin de Nombres — artwork" width="260" />
  <br />
  <em>A quiet 2048 game inside a digital botanical archive.</em>
</p>

---

## Xem trước & ngôn ngữ thị giác

<p align="center">
  <img src="public/assets/aistudio/Palette_Card_1x_f8f11b4d.png" alt="Le Jardin de Nombres — Palette Card" width="300" />
</p>

- **70% Paper Cream** (`#FAF0DC`): nền giấy lưu trữ ấm áp.
- **20% Atmosphere** (`#E8EFCF`, `#FAD282`, `#C3DCCA`, `#F5CAD9`, `#FAB4B4`): các sắc pastel thay đổi theo cấp độ mẫu vật.
- **10% Brand Coral** (`#F15F57`) & **Reading Ink** (`#321E14`): điểm nhấn san hô và mực nâu đậm.

---

## Tính năng chính

### 1. Trò chơi 2048

- Bàn cờ **4 × 4**, ghép các ô có cùng giá trị để tạo cấp độ tiếp theo.
- Game engine viết bằng TypeScript, tách biệt khỏi giao diện.
- Hiệu ứng xuất hiện / hợp nhất ô và âm thanh tổng hợp bằng Web Audio API.
- Có thể tiếp tục chơi sau khi đạt ô `2048`.
- Hỗ trợ bàn phím, vuốt cảm ứng và tự động lưu tiến trình.

### 2. Herbier Numérique — bộ sưu tập 11 mẫu vật

Mỗi cấp độ từ `2` đến `2048` mở khóa một mẫu vật. Trang chi tiết hiển thị mã lưu trữ, tên, phân loại, mùa, vùng phân bố, thời kỳ nở hoa, môi trường sống và ghi chú thực vật học.

Bộ sưu tập có thể lọc theo **chủ đề**, **mùa** và **vùng địa lý**. Mỗi cấp độ có ảnh riêng trong `public/assets/herbarium/`; component minh họa có SVG dự phòng khi ảnh không tải được.

| Giá trị | Mẫu vật | Tên khoa học / nhãn trong catalog | Họ / phân loại |
| ---: | --- | --- | --- |
| `2` | Graine de Mousse | *Bryophyta* | Polytrichaceae |
| `4` | Bouton de Pâquerette | *Bellis perennis* | Asteraceae |
| `8` | Brin de Menthe | *Mentha spicata* | Lamiaceae |
| `16` | Pétale de Bruyère | *Calluna vulgaris* | Ericaceae |
| `32` | Églantine Sauvage | *Rosa canina* | Rosaceae |
| `64` | Coquelicot Rouge | *Papaver rhoeas* | Papaveraceae |
| `128` | Capucine d'Or | *Tropaeolum majus* | Tropaeolaceae |
| `256` | Tournesol de Nuit | *Helianthus annuus* | Asteraceae |
| `512` | Pivoine Ancienne | *Paeonia lactiflora* | Paeoniaceae |
| `1024` | Muguet des Bois | *Convallaria majalis* | Asparagaceae |
| `2048` | Fleur Éternelle | *Flora infinita* | Herbarium Regium |

> **Ghi chú catalog:** `Bryophyta` là tên một nhóm rêu, không phải danh pháp loài dạng nhị danh. `Flora infinita` và `Herbarium Regium` là tên biểu tượng hư cấu dành riêng cho mẫu vật cuối cùng trong game. Dữ liệu được giữ theo catalog của dự án.

### 3. Khu vườn, thử thách hằng ngày & thành tựu

- **Jardin Matinal** — chế độ cổ điển, bắt đầu với hai ô và xác suất sinh ô `4` là 10%.
- **Serre Alpine** — bắt đầu với cặp `[4, 4]`, xác suất sinh ô `4` là 28%.
- **Jardin Nocturne** — bắt đầu với ba ô `2`, `4` và `8`.
- **Défi du Jour** — bàn cờ được tạo từ seed theo ngày, có mục tiêu ô số, điểm số và giới hạn lượt chơi; tiến trình streak được lưu lại.
- **7 thành tựu** theo dõi các cột mốc khám phá khu vườn và hoàn thành bộ sưu tập.

### 4. Ngôn ngữ, lưu trữ & PWA

- Giao diện hỗ trợ **Français, Tiếng Việt, Русский và English**.
- Tự động lưu trạng thái trò chơi, kỷ lục, bộ sưu tập, thành tựu và thử thách trong `localStorage`.
- **Xuất / nhập bản sao lưu JSON** để chuyển và khôi phục dữ liệu trên thiết bị khác.
- Có thể cài đặt như **Progressive Web App (PWA)**; service worker hỗ trợ lưu tài nguyên để sử dụng ngoại tuyến.
- Có hướng dẫn thêm ứng dụng vào màn hình chính trên iOS.

---

## Công nghệ

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS 4**
- **Lucide React**
- **vite-plugin-pwa** + Workbox
- **Web Audio API** cho hiệu ứng âm thanh

---

## Cài đặt & chạy dự án

Yêu cầu **Node.js 20.19+ hoặc 22.12+** và npm. Đây là các phiên bản Node.js được Vite 8 hỗ trợ.

```bash
# Cài đặt dependencies
npm install

# Chạy development server tại http://localhost:3000
npm run dev

# Chạy unit tests (engine, herbarium, gardens, storage, i18n)
npm test

# Kiểm tra TypeScript
npm run lint

# Build production
npm run build

# Xem thử production build tại local
npm run preview
```

---

## Điều khiển

| Thao tác / phím tắt | Chức năng |
| --- | --- |
| `←` `↑` `→` `↓` hoặc `W` `A` `S` `D` | Di chuyển và ghép ô |
| Vuốt cảm ứng | Điều khiển trên điện thoại / máy tính bảng |
| `H` | Mở / đóng **Herbier numérique** |
| `G` | Mở / đóng **Carnet du Jardin** — khu vườn, thử thách, thành tựu và sao lưu |
| `M` | Bật / tắt âm thanh |
| `R` | Bắt đầu ván mới trong khu vườn hiện tại |
| `Esc` | Đóng hộp thoại hoặc quay lại lưới bộ sưu tập |

---

## Cấu trúc thư mục

```text
├── public/
│   ├── assets/
│   │   ├── aistudio/              # Artwork và tư liệu hình ảnh
│   │   └── herbarium/             # 11 ảnh mẫu vật, đặt theo giá trị ô
│   ├── apple-touch-icon.png
│   └── pwa-*.png                  # PWA icons
├── src/
│   ├── components/
│   │   ├── BotanicalIllustration.tsx
│   │   ├── GameBoard.tsx
│   │   ├── GardenHubModal.tsx
│   │   ├── HerbariumModal.tsx
│   │   ├── PWAControls.tsx
│   │   └── ScoreCards.tsx
│   ├── game/
│   │   ├── audio.ts
│   │   ├── engine.ts               # Logic 2048
│   │   ├── gardens.ts              # Presets, daily challenge, achievements
│   │   ├── herbarium.ts            # Catalog 11 mẫu vật và bộ lọc
│   │   ├── i18n.ts                 # Nội dung 4 ngôn ngữ
│   │   ├── storage.ts              # Xuất / nhập dữ liệu JSON
│   │   ├── types.ts
│   │   └── *.test.ts               # Unit tests
│   ├── hooks/
│   │   └── usePWAInstall.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .github/workflows/
│   ├── ci.yml
│   └── deploy.yml
├── index.html
├── package.json
└── vite.config.ts
```

---

## Triển khai

Repository đã cấu hình GitHub Actions trong `.github/workflows/deploy.yml` để build và deploy GitHub Pages từ nhánh `main`. Vite tự đặt base path `/thequietgrid/` trong môi trường GitHub Actions.

Để triển khai, đặt **Settings → Pages → Build and deployment → Source** thành **GitHub Actions** trong repository.
