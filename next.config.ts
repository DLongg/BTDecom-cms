import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Giữ như bản static cũ cho tới khi chuyển ảnh sang Payload media.
    unoptimized: true,
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
