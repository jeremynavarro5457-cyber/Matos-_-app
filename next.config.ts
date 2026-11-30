import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Les photos sont servies par le stockage du projet Supabase, et seulement par lui.
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://yubvosamkbvxsltfxbkd.supabase.co").hostname,
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  // Une image fait 2 Mo au plus (limite des buckets) : on laisse un peu de marge pour l'enveloppe du formulaire.
  experimental: {
    serverActions: { bodySizeLimit: "3mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
