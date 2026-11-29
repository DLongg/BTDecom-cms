import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Gói server tối giản cho Docker (.next/standalone).
  output: "standalone",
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
