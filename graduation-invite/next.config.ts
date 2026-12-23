import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Xuất ra HTML/CSS/JS tĩnh trong thư mục `out/`, không cần server.
  output: "export",
  // Bản tĩnh không có server tối ưu ảnh; ảnh trong `public/wedding/` đã được nén sẵn.
  images: { unoptimized: true },
};

export default nextConfig;
