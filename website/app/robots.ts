import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/directory'
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', ...(process.env.NOINDEX === '1' ? { disallow: '/' } : { allow: '/', disallow: '/api/' }) }, sitemap: `${SITE_URL}/sitemap.xml` }
}
