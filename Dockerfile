# syntax=docker/dockerfile:1
# Image production cho BT DECOM (Next.js 16 + Payload CMS 3).
# Build KHÔNG cần database: trang public render theo request và cache dữ liệu CMS.

FROM node:24-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---- Cài dependencies ----
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ---- Build ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# Giá trị giả chỉ để config Payload nạp được khi build; không mở kết nối DB nào.
RUN DATABASE_URL=postgres://build:build@127.0.0.1:1/build \
    PAYLOAD_SECRET=build-only-not-used-at-runtime \
    npx next build

# ---- Runtime ----
FROM base AS runner
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Nguồn markdown cho route seed (/next/seed) — chỉ cần khi nạp dữ liệu lần đầu.
COPY --from=builder /app/src/content ./src/content
# Ảnh upload (công khai) và CV ứng viên (riêng tư); mount volume để không mất khi cập nhật image.
RUN mkdir -p media private-uploads && chown nextjs:nodejs media private-uploads

USER nextjs
EXPOSE 3000
# Khi khởi động, Payload tự chạy migration còn thiếu (prodMigrations) rồi mới phục vụ request.
CMD ["node", "server.js"]
