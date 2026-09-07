# Thiệp Cưới — Wedding Invitation

Một trải nghiệm thiệp cưới số hiện đại dành cho **Thành Nam & Quỳnh Anh**, được xây dựng với Next.js. Website hỗ trợ thiệp cá nhân hóa theo từng khách mời, hiệu ứng mở thiệp, nhạc nền, lịch trình, album ảnh, bản đồ và trang quản trị danh sách khách mời.

![Màn hình mở thiệp cưới](docs/screenshots/invitation-cover.png)

## Demo giao diện

<p align="center">
  <img src="docs/screenshots/invitation-hero.png" alt="Giao diện thiệp cưới trên desktop" width="68%" />
  <img src="docs/screenshots/invitation-mobile.png" alt="Giao diện thiệp cưới trên mobile" width="25%" />
</p>

![Album ảnh cưới](docs/screenshots/wedding-album.png)

## Tính năng chính

- Thiệp mời cá nhân hóa qua đường dẫn `/invite/[id]`.
- Hiệu ứng mở thiệp và nhạc nền có thể bật/tắt.
- Giao diện responsive cho desktop và mobile.
- Thông tin hai gia đình, lịch trình, đếm ngược, album và chỉ đường.
- Trang `/admin` để tạo, cập nhật, sao chép link và xóa khách mời.
- Lưu trữ danh sách khách mời bằng Supabase.
- Xác thực Basic Auth cho khu vực quản trị.

## Công nghệ

- Next.js 16, React 19 và TypeScript
- Tailwind CSS 4
- GSAP và ScrollTrigger
- Supabase
- Node.js test runner

## Chạy dự án trên máy

```bash
cd graduation-invite
cp .env.example .env.local
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem thiệp.

## Cấu hình môi trường

| Biến | Mô tả |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL của dự án Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key dùng ở server |
| `NEXT_PUBLIC_SITE_URL` | URL gốc dùng để tạo link mời |
| `ADMIN_USERNAME` | Tên đăng nhập trang quản trị |
| `ADMIN_PASSWORD` | Mật khẩu quản trị, tối thiểu 16 ký tự |

Chạy migration tại [`graduation-invite/supabase/migrations`](graduation-invite/supabase/migrations) để tạo bảng `guests`. Nội dung lễ cưới, thời gian, địa điểm, ảnh và nhạc được cấu hình tập trung tại [`graduation-invite/lib/wedding.ts`](graduation-invite/lib/wedding.ts).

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

E2E chạy trên bản build production tại cổng 3100, kiểm tra bộ đếm ngày cưới ở màn hình 320/375/430px. Khi chưa có ngày cưới, đầu năm tiếp theo theo giờ Việt Nam chỉ là mốc đếm tạm; giao diện luôn là thiệp cưới. Mốc tạm tự chuyển sang năm tiếp theo khi hết hạn, không báo lễ cưới đã diễn ra. Ngày cưới chính thức được ưu tiên khi có cấu hình. Những test fallback này dùng cấu hình chưa có ngày cưới của dự án.

## Cấu trúc chính

```text
graduation-invite/
├── app/                 # Routes và server actions
├── components/          # Thành phần giao diện thiệp cưới
├── data/                # Dữ liệu mẫu
├── lib/                 # Cấu hình, Supabase và nghiệp vụ
├── public/              # Ảnh, nhạc và tài nguyên tĩnh
├── supabase/            # Migration và rollback
└── tests/               # Security và UI contract tests
```

---

Made with care for Thành Nam & Quỳnh Anh.
