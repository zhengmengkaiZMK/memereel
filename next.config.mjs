import bundleAnalyzer from '@next/bundle-analyzer';
import path from 'node:path';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { createMDX } from 'fumadocs-mdx/next';
import createNextIntlPlugin from 'next-intl/plugin';

const withMDX = createMDX();

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const withNextIntl = createNextIntlPlugin({
  requestConfig: './src/core/i18n/request.ts',
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.VERCEL ? undefined : 'standalone',
  reactStrictMode: false,
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  // OpenNext Cloudflare will copy full packages listed here into the workerd bundle
  // when they expose a "workerd" export condition. `@libsql/client` does, and without
  // this the OpenNext bundler can fail to resolve it.
  serverExternalPackages: ['@libsql/client', '@libsql/isomorphic-ws'],
  // Alias the `shiki` main entry to a slim bundle: the full package registers
  // ~200 TextMate grammars + oniguruma wasm, which the OpenNext bundler inlines
  // into handler.mjs and pushed the worker past Cloudflare's 63.9 MiB limit
  // (error 10027). The shim keeps the same public API with a small allow-list.
  // The exact-match `$` aliases leave subpaths (shiki/core, shiki/langs/*)
  // pointing at the real package, which the shim itself imports.
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      shiki$: path.resolve('./src/shared/lib/shiki-slim.ts'),
      'shiki/engine/oniguruma$': path.resolve(
        './src/shared/lib/shiki-oniguruma-stub.ts'
      ),
      'shiki/wasm$': path.resolve('./src/shared/lib/shiki-wasm-stub.ts'),
    };
    // Next externalizes `import("shiki")` (it appears verbatim as
    // `a.exports = import("shiki")` in the server chunks), and webpack
    // externals take precedence over resolve.alias — so the alias above only
    // works once shiki requests are removed from the externals list.
    const skipExternal = (request) =>
      typeof request === 'string' && request.startsWith('shiki');
    const externals = config.externals;
    if (Array.isArray(externals)) {
      config.externals = externals.map((external) => {
        if (typeof external !== 'function') return external;
        return (context, callback) => {
          if (skipExternal(context.request)) return callback();
          return external(context, callback);
        };
      });
    } else if (typeof externals === 'function') {
      const original = externals;
      config.externals = (context, callback) => {
        if (skipExternal(context.request)) return callback();
        return original(context, callback);
      };
    }
    return config;
  },
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    qualities: [60, 70, 75],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/imgs/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // Keep Next.js previews consistent with Cloudflare's public/_headers.
        source: '/media/templates/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        // Allow OAuth popups to retain window.opener after cross-origin navigation
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
  turbopack: {
    resolveAlias: {
      // fs: {
      //   browser: './empty.ts', // We recommend to fix code imports before using this method
      // },
    },
  },
  experimental: {
    // Disable mdxRs for Vercel deployment compatibility with fumadocs-mdx
    ...(process.env.VERCEL ? {} : { mdxRs: true }),
  },
};

export default withBundleAnalyzer(withNextIntl(withMDX(nextConfig)));

if (process.env.NODE_ENV !== 'production' && process.env.DATABASE_PROVIDER === 'd1') {
  initOpenNextCloudflareForDev();
}
