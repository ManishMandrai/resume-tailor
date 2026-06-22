import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ["jspdf", "lucide-react"],
  },
};

export default nextConfig;