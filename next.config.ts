import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Old pages of access control, which may be bookmarked
  redirects: async () => [
    {
      source: "/access-control/employees",
      destination: "/employees",
      permanent: true,
    },
    {
      source: "/access-control/:page",
      destination: "/access-control",
      permanent: true,
    },
  ],
};

export default nextConfig;
