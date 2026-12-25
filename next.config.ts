import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 88],
  },
  // www and the bare domain both answered with the same pages, which splits
  // ranking between two addresses. Everything now lives on the bare domain.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.trajesh.com.np" }],
        destination: "https://trajesh.com.np/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
