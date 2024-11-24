import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // assetPrefix:
  //   process.env.NODE_ENV === "production" ? "https://cdn.uyu.vn/cache/" : "",
  experimental: {
    ppr: "incremental",
    // how many times Next.js will retry failed page generation attempts
    // before failing the build
    staticGenerationRetryCount: 1,
    // how many pages will be processed per worker
    staticGenerationMaxConcurrency: 8,
    // the minimum number of pages before spinning up a new export worker
    staticGenerationMinPagesPerWorker: 25,
    serverActions: {
      bodySizeLimit: "100mb",
    },
    webpackMemoryOptimizations: true,
  },
  // compiler: {
  //   removeConsole: {
  //     exclude: ["error"],
  //   },
  // },
  images: {
    remotePatterns: [
      // Accept any url
      {
        protocol: "https",
        hostname: "**.longvan.net",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "img.vietqr.io",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "randomuser.me",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "*.uyu.vn",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "api.pexels.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "images.dmca.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "cdn.localhost",
        port: "3000",
        pathname: "**",
      },
    ],
  },
  productionBrowserSourceMaps: false, // Tắt source maps trong môi trường production
};

export default nextConfig;
