import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
      bodySizeLimit: "5mb",
    },
  },
  // compiler: {
  //   removeConsole: {
  //     exclude: ["error"],
  //   },
  // },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "cdn.localhost",
        port: "3000",
        pathname: "/**",
      },
      // Accept any url
      {
        protocol: "https",
        hostname: "**",
        port: "",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
        port: "3000",
        pathname: "**",
      },
    ],
  },
  productionBrowserSourceMaps: false, // Tắt source maps trong môi trường production
};

export default nextConfig;
