import type { MetadataRoute } from 'next'
import { allResources, categories, SITE_URL, REVIEWED_DATE } from '@/lib/directory'
import { localPosts } from '@/lib/content'
import { blogPosts } from '@/lib/blog'
export const revalidate = 300
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { posts, unavailable } = await blogPosts()
  // Don't publish a reduced sitemap that drops existing articles during an outage.
  if (unavailable) throw new Error('Blog temporarily unavailable; retain previous sitemap')
  return [
    ...['/', '/about', '/privacy', '/contribute', '/blog', ...categories.map(c => `/${c.id}`)].map(path => ({ url: `${SITE_URL}${path}`, lastModified: REVIEWED_DATE })),
    ...allResources.map(r => ({ url: `${SITE_URL}/${r.category}/${r.slug}`, lastModified: REVIEWED_DATE })),
    ...localPosts('guides').map(p => ({ url: `${SITE_URL}/guides/${p.slug}`, lastModified: p.updated })),
    ...posts.map(p => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated })),
  ]
}
