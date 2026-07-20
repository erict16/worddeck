import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // GitHub Pages project site
  basePath: process.env.NODE_ENV === "production" ? "/worddeck" : "",
  assetPrefix: process.env.NODE_ENV === "production" ? "/worddeck/" : "",
};

export default nextConfig;
