# Thiệp Cưới — Wedding Invitation

Một trải nghiệm thiệp cưới số hiện đại dành cho **Thành Nam & Quỳnh Anh**, được xây dựng với Next.js. Đây là website tĩnh, không có backend hay database: hiệu ứng mở thiệp, nhạc nền, lịch trình, đếm ngược, album ảnh và bản đồ. Mọi khách mời đều được xưng hô chung là "Quý khách".

![Màn hình mở thiệp cưới](docs/screenshots/invitation-cover.png)

## Demo giao diện

<p align="center">
  <img src="docs/screenshots/invitation-hero.png" alt="Giao diện thiệp cưới trên desktop" width="68%" />
  <img src="docs/screenshots/invitation-mobile.png" alt="Giao diện thiệp cưới trên mobile" width="25%" />
</p>

![Album ảnh cưới](docs/screenshots/wedding-album.png)

## Tính năng chính

- Lời mời chung, xưng hô "chúng tôi" và "quý khách".
- Hiệu ứng mở thiệp và nhạc nền có thể bật/tắt.
- Giao diện responsive cho desktop và mobile.
- Thông tin hai gia đình, lịch trình, đếm ngược, album và chỉ đường.
- Xuất ra HTML/CSS/JS tĩnh, đặt được trên mọi static hosting.

## Công nghệ

- Next.js 16 (static export), React 19 và TypeScript
- Tailwind CSS 4
- Hiệu ứng bằng CSS thuần
- Node.js test runner

## Chạy dự án trên máy

```bash
cd graduation-invite
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem thiệp.

## Build bản tĩnh

```bash
cd graduation-invite
npm run build   # tạo thư mục out/
npm start       # xem thử bản đã build
```

Đưa toàn bộ nội dung thư mục `graduation-invite/out/` lên hosting. Trang cần nằm ở gốc tên miền, ví dụ `https://ten-mien.vn/`.

## Sửa nội dung

- Tên, ngày giờ, địa điểm, gia đình, lịch trình, ảnh và nhạc: [`graduation-invite/lib/wedding.ts`](graduation-invite/lib/wedding.ts).
- Lời mời và xưng hô: [`graduation-invite/lib/invitation-copy.ts`](graduation-invite/lib/invitation-copy.ts).
- Ảnh đặt trong `graduation-invite/public/wedding/`. Bản tĩnh không tự nén ảnh, nên hãy thu nhỏ ảnh trước (đang dùng WebP rộng 1400px).

## Kiểm tra chất lượng

```bash
cd graduation-invite
npm run lint
npm run type-check
npm test
npm run build
npx playwright install chromium # Chỉ cần ở lần đầu
npm run test:e2e
```

E2E chạy trên bản tĩnh trong `out/` tại cổng 3100, nên cần `npm run build` trước. Bộ test kiểm tra bộ đếm ngày cưới ở màn hình 320/375/430px. Khi chưa có ngày cưới, đầu năm tiếp theo theo giờ Việt Nam chỉ là mốc đếm tạm; giao diện luôn là thiệp cưới. Mốc tạm tự chuyển sang năm tiếp theo khi hết hạn, không báo lễ cưới đã diễn ra. Ngày cưới chính thức được ưu tiên khi có cấu hình. Những test fallback này dùng cấu hình chưa có ngày cưới của dự án.

## Cấu trúc chính

```text
graduation-invite/
├── app/                 # Layout, trang thiệp và CSS
├── components/          # Thành phần giao diện thiệp cưới
├── lib/                 # Cấu hình lễ cưới, lời mời và đếm ngược
├── public/              # Ảnh, nhạc và tài nguyên tĩnh
└── tests/               # Unit test và E2E
```

---

Made with care for Thành Nam & Quỳnh Anh.
