import type { NextConfig } from "next";

const authApiUrl = new URL(
  process.env.NEXT_PUBLIC_AUTH_API_URL ?? "http://localhost:4000"
);
const authProtocol = authApiUrl.protocol === "https:" ? "https" : "http";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: authProtocol,
        hostname: authApiUrl.hostname,
        port: authApiUrl.port,
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
