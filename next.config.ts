import type { NextConfig } from "next";

// Baseline security headers sent with every response.
const securityHeaders = [
  // Don't let other sites embed our pages in an iframe (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Stop browsers from guessing file types (MIME sniffing).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Send only our origin, never full URLs, to other sites.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // We never need these browser features.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Always use HTTPS once a browser has visited the site.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  // The database client reads the Supabase root CA from disk at runtime (src/lib/prisma-client.ts).
  // Vercel only ships files the build can see being imported, so list it for every route.
  outputFileTracingIncludes: {
    "/**": ["./prisma/certs/supabase-ca.crt"],
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Don't advertise the framework in an "X-Powered-By" header.
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Belt and braces: keep admin pages out of search engines and shared caches.
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
    ];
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
