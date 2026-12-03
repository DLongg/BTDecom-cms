# Triển khai BT DECOM (Next.js 16 + Payload CMS 3 + PostgreSQL)

Mô hình: **một máy chủ (VPS) chạy Docker**, gồm 2 container: `app` (website + trang quản trị `/admin`) và `postgres`. Ảnh upload nằm trong volume `media`, dữ liệu trong volume `pgdata`.

## Cách hệ thống hoạt động

- **Build không cần database.** Trang public render theo request; dữ liệu CMS được cache (Next data cache, tag `cms`). Khi biên tập viên lưu nội dung trong `/admin`, hook của Payload xóa cache nên trang cập nhật ngay.
- **Schema DB quản lý bằng migration** (`src/migrations/`). Khi container khởi động, Payload tự chạy các migration chưa áp dụng (`prodMigrations`). Ở môi trường dev, schema vẫn tự đồng bộ (push) cho tiện.

## Yêu cầu máy chủ

- Linux có Docker Engine + Docker Compose v2. Khuyến nghị ≥ 2 GB RAM (build image cần bộ nhớ; có thể build ở máy khác rồi đẩy image lên).
- Tên miền trỏ về IP máy chủ.
- Một reverse proxy để có HTTPS (ví dụ Caddy, xem bên dưới).

## Triển khai lần đầu

```bash
git clone https://github.com/DLongg/BTDecom-cms.git && cd BTDecom-cms
cp .env.production.example .env.production
# Sửa .env.production: POSTGRES_PASSWORD, PAYLOAD_SECRET (chuỗi ngẫu nhiên >= 32 ký tự), NEXT_PUBLIC_SERVER_URL
# và (nên có) SMTP_* + MAIL_NOTIFY_TO để nhận email khi có liên hệ / hồ sơ mới
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Sau khi chạy: web ở `127.0.0.1:${APP_PORT}` (mặc định 3000), chỉ truy cập được từ chính máy chủ — reverse proxy sẽ đưa ra ngoài.

### Tạo tài khoản quản trị

Mở `https://<tên-miền>/admin` → màn hình đầu tiên cho tạo tài khoản admin. **Làm ngay sau khi deploy**: ai mở `/admin` trước sẽ tạo được tài khoản đầu tiên.

### Nạp dữ liệu ban đầu (tùy chọn)

Nạp nội dung có sẵn trong repo (dự án, tin tức, dịch vụ, tuyển dụng, thông tin công ty, ảnh) vào CMS. Chỉ ghi vào collection/global đang trống, không ghi đè dữ liệu đã có.

```bash
# Trên máy chủ (dùng PAYLOAD_SECRET trong .env.production)
curl -X POST -H "x-seed-secret: <PAYLOAD_SECRET>" http://127.0.0.1:3000/next/seed
```

Hoặc gọi khi đã đăng nhập admin (cookie phiên đăng nhập hợp lệ).

## Form liên hệ và nộp hồ sơ

- Mọi yêu cầu gửi từ website nằm trong `/admin` → **Hộp thư → Liên hệ & Hồ sơ**; đánh dấu "Đã xử lý" khi xong.
- CV ứng viên nằm ở **Hộp thư → Hồ sơ đính kèm**, lưu trong volume `private_uploads`, chỉ admin đã đăng nhập tải được.
- Email thông báo gửi tới `MAIL_NOTIFY_TO` nếu cấu hình `SMTP_HOST`. Không cấu hình thì không gửi mail (yêu cầu vẫn được lưu). Lỗi SMTP được ghi trong log `app`.
- Chống spam: ô ẩn bắt bot + giới hạn 5 lần gửi / 10 phút / IP. Website lấy địa chỉ **cuối** của `X-Forwarded-For`: Caddy làm sẵn; Nginx cần `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`. Có thêm Cloudflare phía trước thì đặt `TRUSTED_PROXY_COUNT=2`, và chỉ cho Cloudflare truy cập máy chủ.

## Reverse proxy + HTTPS (Caddy)

Caddy tự xin chứng chỉ Let's Encrypt. `/etc/caddy/Caddyfile`:

```
btdecom.vn, www.btdecom.vn {
    reverse_proxy 127.0.0.1:3000
}
```

Nếu dùng Nginx: nhớ đặt `client_max_body_size 20m;` để upload ảnh lớn không bị chặn.

## Cập nhật phiên bản

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file .env.production up -d --build
```

Migration mới (nếu có) tự chạy khi container khởi động. Ảnh và dữ liệu giữ nguyên vì nằm trong volume.

## Khi đổi schema (thêm/sửa trường, collection, global)

1. Sửa config trong `src/collections`, `src/globals` và chạy thử ở dev (`npm run dev` tự đồng bộ DB dev).
2. Tạo migration: `npm run migrate:create ten_ngan_gon` → sinh file trong `src/migrations/`.
3. Cập nhật kiểu: `npm run generate:types`.
4. Commit cả file migration, rồi deploy như mục "Cập nhật phiên bản".

> Đừng sửa tay migration đã chạy trên production. Cần thay đổi thì tạo migration mới.

## Sao lưu và khôi phục

```bash
# Database
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres \
  pg_dump -U btdecom -d btdecom -Fc > backup-$(date +%F).dump

# Ảnh upload (volume media) và CV ứng viên (volume private_uploads)
docker run --rm -v btdecom-cms-prod_media:/data -v "$PWD":/backup alpine \
  tar czf /backup/media-$(date +%F).tar.gz -C /data .
docker run --rm -v btdecom-cms-prod_private_uploads:/data -v "$PWD":/backup alpine \
  tar czf /backup/cv-$(date +%F).tar.gz -C /data .
```

> File `cv-*.tar.gz` chứa dữ liệu cá nhân của ứng viên: lưu ở nơi có kiểm soát truy cập.

Khôi phục:

```bash
docker compose -f docker-compose.prod.yml --env-file .env.production exec -T postgres \
  pg_restore -U btdecom -d btdecom --clean --if-exists < backup-YYYY-MM-DD.dump
docker run --rm -v btdecom-cms-prod_media:/data -v "$PWD":/backup alpine \
  tar xzf /backup/media-YYYY-MM-DD.tar.gz -C /data
docker run --rm -v btdecom-cms-prod_private_uploads:/data -v "$PWD":/backup alpine \
  tar xzf /backup/cv-YYYY-MM-DD.tar.gz -C /data
```

Nên đặt cron sao lưu hằng ngày và chép file ra ngoài máy chủ.

## Xử lý sự cố

- Xem log: `docker compose -f docker-compose.prod.yml --env-file .env.production logs -f app`
- Trạng thái migration: log khởi động có dòng `Migrating:` / `Migrated:`.
- Trang không cập nhật sau khi sửa trong admin: kiểm tra log `app` có lỗi. Cache dữ liệu nằm trong container, nên tạo lại container sẽ xóa sạch cache:
  `docker compose -f docker-compose.prod.yml --env-file .env.production up -d --force-recreate app`
