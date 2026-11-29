# BT DECOM - Website Doanh Nghiệp & Hồ Sơ Năng Lực

> **Website chính thức**: [https://btdecom.vn](https://btdecom.vn)  
> **Chủ quản**: Công ty TNHH Xây lắp và Phát triển Thương mại BT (BT DECOM., LTD)  
> **Tài liệu quy chuẩn thiết kế giao diện**: Xem chi tiết tại [QUY_CHUAN_FRONTEND.md](./QUY_CHUAN_FRONTEND.md)

---

## 1. GIỚI THIỆU DỰ ÁN

Website giới thiệu năng lực, các lĩnh vực hoạt động (Xây lắp điện, Cơ điện M&E, Chiếu sáng kiến trúc & giao thông, Trạm biến áp), danh mục công trình tiêu biểu và hồ sơ pháp lý - nhân sự - thiết bị phục vụ công tác đấu thầu và quảng bá thương hiệu của BT DECOM.

---

## 2. CÔNG NGHỆ SỬ DỤNG (TECH STACK)

- **Framework**: [Next.js 16](https://nextjs.org) (App Router).
- **CMS**: [Payload CMS 3](https://payloadcms.com) (trang quản trị `/admin`, chạy chung app Next.js).
- **Database**: PostgreSQL 16 (Docker).
- **Ngôn ngữ**: TypeScript 5.
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com) (`@tailwindcss/postcss`).
- **Animation & UI Icons**: [Framer Motion 12](https://www.framer.com/motion/), [Lucide React](https://lucide.dev/).
- **Hiển thị nội dung dài**: Lexical (trong CMS) → Markdown → `react-markdown`.
- **Phông chữ**: `Montserrat` (Heading) & `Inter` (Body) qua `next/font/google`.

---

## 3. KIẾN TRÚC (NEXT.JS + PAYLOAD CMS)

- **Next.js 16 (App Router)** phục vụ cả website public và trang quản trị **Payload CMS 3** tại `/admin`.
- **PostgreSQL** lưu nội dung; ảnh upload nằm trong thư mục `media/` (production: Docker volume).
- Route group `src/app/(frontend)` là website, `src/app/(payload)` là admin + REST/GraphQL API (`/api/*`).
- Nội dung quản lý trong CMS: dự án, tin tức, dịch vụ, tuyển dụng, thông tin công ty, dự án tiêu biểu trang chủ, trang Giới thiệu. Schema ở `src/collections`, `src/globals`; lớp đọc dữ liệu ở `src/lib/cms`.
- Trang public render theo request, dữ liệu CMS được cache và tự làm mới khi lưu trong admin. `next build` **không cần** database.
- Dev server chạy bằng **Webpack** (`next dev --webpack`) vì Turbopack trên Windows đôi khi lỗi.

---

## 4. HƯỚNG DẪN CÀI ĐẶT & VẬN HÀNH

### 4.1. Yêu cầu môi trường
- **Node.js**: 24 LTS (xem `.nvmrc`; Payload 3.94 khai báo yêu cầu `^22.23.5 || ^24.22.3`).
- **Docker Desktop** (chạy PostgreSQL khi phát triển).

### 4.2. Chạy môi trường phát triển
```powershell
npm install
copy .env.example .env          # điền PAYLOAD_SECRET (chuỗi ngẫu nhiên >= 32 ký tự)
npm run db:up                   # PostgreSQL dev (docker-compose.dev.yml)
npm run dev                     # http://localhost:3001  — admin: http://localhost:3001/admin
```
Lần đầu mở `/admin` sẽ tạo tài khoản quản trị. Ở dev, schema DB tự đồng bộ theo config.

Nạp dữ liệu mẫu từ `src/data` + `src/content` (chỉ ghi vào phần đang trống):
```powershell
curl.exe -X POST -H "x-seed-secret: <PAYLOAD_SECRET trong .env>" http://localhost:3001/next/seed
```

### 4.3. Lệnh thường dùng
| Lệnh | Việc |
| --- | --- |
| `npm run dev` | Dev server (cổng 3001) |
| `npm run build` / `npm start` | Build và chạy production (cổng 3001) |
| `npm run lint` | Kiểm tra mã nguồn |
| `npm run migrate:create <ten>` | Tạo migration sau khi đổi schema |
| `npm run migrate:status` | Xem migration đã chạy |
| `npm run generate:types` | Sinh lại `src/payload-types.ts` |
| `npm run db:up` / `npm run db:down` | Bật/tắt PostgreSQL dev |

### 4.4. Triển khai production
Xem **[docs/DEPLOY.md](./docs/DEPLOY.md)**: Docker Compose (app + PostgreSQL), HTTPS, migration tự chạy khi khởi động, sao lưu/khôi phục.

---

## 5. CẤU TRÚC THƯ MỤC DỰ ÁN

```text
BTDecom-cms/
├── public/images/              # Ảnh tĩnh của giao diện (logo, hero, ...)
├── src/
│   ├── app/
│   │   ├── (frontend)/         # Website public: layout, trang chủ, about, services,
│   │   │                       #   projects, news, contact, tuyen-dung
│   │   ├── (payload)/          # Trang quản trị /admin + API /api/* (file do Payload sinh)
│   │   └── next/seed/          # POST /next/seed: nạp dữ liệu ban đầu
│   ├── collections/            # Schema CMS: users, media, projects, news, services, jobs, submissions
│   ├── globals/                # Schema CMS: company, homepage, about
│   ├── migrations/             # Migration DB (tự chạy khi production khởi động)
│   ├── payload.config.ts       # Cấu hình Payload
│   ├── payload-types.ts        # Kiểu TypeScript sinh từ schema (npm run generate:types)
│   ├── lib/
│   │   ├── cms/                # Đọc dữ liệu từ Payload + cache (company, news, services, jobs, about...)
│   │   ├── projects.ts         # Đọc dự án từ Payload
│   │   └── revalidate.ts       # Hook làm mới cache khi nội dung đổi
│   ├── seed/                   # Logic seed + bộ đọc markdown cũ
│   ├── components/             # Giao diện (layout, home, about, news, projects, recruitment, ui)
│   ├── content/projects/*.md   # Nguồn seed dự án
│   ├── data/                   # Nguồn seed + dữ liệu tuyển dụng chưa đưa vào CMS
│   ├── hooks/                  # React hooks
│   └── types/                  # Kiểu dữ liệu dùng ở giao diện
├── docs/DEPLOY.md              # Hướng dẫn triển khai production
├── Dockerfile                  # Image production (Next standalone)
├── docker-compose.dev.yml      # PostgreSQL cho dev
├── docker-compose.prod.yml     # app + PostgreSQL cho production
├── next.config.ts              # withPayload, output: "standalone"
└── README.md
```

---

## 6. HƯỚNG DẪN THÊM & CẬP NHẬT NỘI DUNG

Mọi nội dung chính được sửa trong trang quản trị **`/admin`** — không cần sửa code hay build lại. Lưu xong, website cập nhật ngay.

| Nội dung | Trong admin |
| --- | --- |
| Dự án (ảnh, mô tả, lĩnh vực, thứ tự) | Nội dung → Dự án |
| Tin tức | Nội dung → Tin tức |
| Dịch vụ (kể cả tên/mô tả rút gọn trên trang chủ) | Nội dung → Dịch vụ |
| Vị trí tuyển dụng | Nội dung → Tuyển dụng |
| Ảnh dùng chung | Nội dung → Thư viện media |
| Liên hệ / báo giá và hồ sơ ứng tuyển gửi từ website | Hộp thư → Liên hệ & Hồ sơ (CV ở Hộp thư → Hồ sơ đính kèm) |
| Hotline, email, địa chỉ, Zalo | Cấu hình trang → Thông tin công ty |
| Dự án tiêu biểu trang chủ | Cấu hình trang → Trang chủ |
| Số liệu, lịch sử, pháp lý, nhân lực, thiết bị | Cấu hình trang → Giới thiệu |

Ghi chú:
- Dự án/Tin tức/Tuyển dụng có **bản nháp**: chỉ bản đã **Xuất bản** mới hiện trên website.
- Trang chi tiết dự án: mỗi tiêu đề **H2** trong nội dung tạo thành một mục; ảnh thứ 2 trở đi trong "Ảnh dự án" xen kẽ vào các mục.
- Còn quản lý trong code (`src/data/recruitment.ts`, các component trang chủ): cam kết/phúc lợi/báo chí/ảnh trang Tuyển dụng, hero và đối tác trang chủ.
- Ngoài các phần trên, dữ liệu trong `src/data/*` và `src/content/projects/*.md` hiện chỉ là **nguồn seed** cho lần nạp dữ liệu đầu; sửa ở đó không làm đổi website.

---

## 7. XỬ LÝ SỰ CỐ THƯỜNG GẶP (TROUBLESHOOTING)

### Lỗi Turbopack crash ("Next.js package not found")
- **Nguyên nhân**: Bộ nhớ cache Turbopack trên Windows bị xung đột.
- **Khắc phục**: Script `npm run dev` trong dự án đã được chuyển sang `--webpack`. Nếu vẫn gặp lỗi cache cũ, chỉ cần xóa thư mục `.next`:
  ```powershell
  Remove-Item -Recurse -Force .next
  npm run dev
  ```

### Lỗi click menu bị chuyển hướng (Redirect 308)
- Đảm bảo trong `next.config.ts` không bật `trailingSlash: true` khi các link trong code không có dấu `/` ở cuối.

### Dev server treo ở bước "Pulling schema from database"
- Drizzle đang hỏi xác nhận đổi tên/tạo bảng (prompt tương tác) sau khi đổi schema. Chạy `npm run dev` trong terminal thường để trả lời, hoặc với DB dev chưa có dữ liệu quan trọng thì xóa DB rồi seed lại.
