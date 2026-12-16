import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('.', import.meta.url))
/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  turbopack: { root },
  outputFileTracingRoot: root,
  outputFileTracingIncludes: { '/*': ['./content/**/*.md'] },
  poweredByHeader: false,
  async redirects() {
    return [
      { source: '/:path*', has: [{ type: 'host', value: 'useweb3.xyz' }], destination: 'https://www.useweb3.xyz/:path*', permanent: true },
      { source: '/movies', destination: '/books', permanent: true },
      { source: '/movies/:slug', destination: '/books/:slug', permanent: true },
      { source: '/jobs', destination: '/earn', permanent: true },
      { source: '/tutorials', destination: '/guides', permanent: true },
      { source: '/opengraph-image', destination: '/brand/useweb3-social.png', permanent: true },
      { source: '/gas', destination: 'https://www.ethgastracker.com/', permanent: true },
      ...['arbitrum', 'base', 'optimism'].map(network => ({ source: `/gas/${network}`, destination: `https://www.ethgastracker.com/network/${network}`, permanent: true })),
    ]
  },
  async headers() {
    return [{ source: '/:path*', has: [{ type: 'host', value: '.*\\.workers\\.dev' }], headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }, { source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'DENY' },
    ] }]
  },
}
export default config
