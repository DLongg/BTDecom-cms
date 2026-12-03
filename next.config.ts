import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gói server tối giản cho Docker (.next/standalone).
  output: "standalone",
  poweredByHeader: false,
  // withPayload nối thêm header riêng (Accept-CH, Vary, Critical-CH), không trùng các khóa dưới đây.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // SAMEORIGIN để trang /admin vẫn nhúng được bản xem trước cùng tên miền.
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  experimental: {
    serverActions: {
      // Form ứng tuyển kèm CV tối đa 5 MB (+ các trường text). Mặc định Next chỉ cho 1 MB.
      bodySizeLimit: "6mb",
    },
  },
  images: {
    // Giữ như bản static cũ cho tới khi chuyển ảnh sang Payload media.
    unoptimized: true,
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
