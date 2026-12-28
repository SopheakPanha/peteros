import type { NextConfig } from "next";

// `npm run build:static` produces a fully static site in /out
// (for GitHub Pages, Netlify, S3, etc.). `npm run build` is the
// standard build used by Vercel.
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isStatic
    ? { output: "export", images: { unoptimized: true } }
    : {
        // Orbicap used to be called Nova Capture. Keep old shared links working.
        redirects: async () => [{ source: "/projects/nova-capture", destination: "/projects/orbicap", permanent: true }],
      }),
};

export default nextConfig;
