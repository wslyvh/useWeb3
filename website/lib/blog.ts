import 'server-only'
import { unstable_cache } from 'next/cache'
import { BlogClient, type ArticleSummary } from 'outrank-next-js-blog'
import axios from 'axios'
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'
import { cleanHtml, localPosts, localPost, type Post } from './content'

// The SDK otherwise selects Axios's Node HTTP transport under nodejs_compat.
// Workers provide native Fetch; use Axios's supported adapter for that runtime.
axios.defaults.adapter = 'fetch'

function client() {
  const key = process.env.OUTRANK_BLOG_API_KEY
  return key ? new BlogClient(key, { baseUrl: 'https://www.outrank.so', timeoutMs: 8000 }) : null
}

const remoteSummaries = unstable_cache(async (): Promise<ArticleSummary[]> => {
  const api = client()
  return api ? api.getAllArticles(50) : []
}, ['useweb3-outrank-list'], { revalidate: 300, tags: ['blog'] })

function safeImage(value: string): string | undefined {
  try { return new URL(value).protocol === 'https:' ? value : undefined } catch { return undefined }
}
function date(value: string | undefined, fallback?: string): string {
  if (value && Number.isFinite(Date.parse(value))) return new Date(value).toISOString()
  if (fallback) return fallback
  throw new Error('Article publication date is missing or invalid')
}
function summary(article: ArticleSummary): Post {
  return { slug: article.slug, title: article.title, description: article.meta_description || '', published: date(article.created_at), updated: date(article.updated_at, date(article.created_at)), author: 'useWeb3', tags: article.tags || [], content: '', image: safeImage(article.image_url), sponsored: true }
}
function validSlug(slug: string) { return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) }

export async function blogPosts(): Promise<{ posts: Post[], unavailable: boolean }> {
  const local = localPosts('blog')
  try {
    const remote = (await remoteSummaries()).filter(article => validSlug(article.slug)).map(summary)
    // Locally edited posts retain their URLs if an incoming article has the same slug.
    const posts = new Map(remote.map(post => [post.slug, post]))
    for (const post of local) posts.set(post.slug, post)
    return { posts: [...posts.values()].sort((a, b) => b.published.localeCompare(a.published)), unavailable: false }
  } catch {
    // Do not log API errors or credentials. Local editorial posts remain readable.
    console.error('Outrank article listing unavailable')
    return { posts: local, unavailable: true }
  }
}

export const blogPost = unstable_cache(async (slug: string): Promise<Post | undefined> => {
  const local = localPost('blog', slug)
  if (local) return local
  if (!validSlug(slug)) return undefined
  const api = client()
  if (!api) return undefined
  // An upstream failure must remain a server error, never a false 404.
  const article = await api.getArticle(slug)
  if (!article) return undefined
  const html = cleanHtml(article.html || marked.parse(article.content_markdown || '', { async: false }))
  const sponsoredContent = sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: { a: ['href', 'title', 'rel'], img: ['src', 'alt', 'loading', 'width', 'height'], code: ['class'], th: ['scope'], td: ['colspan', 'rowspan'] },
    allowedSchemes: ['http', 'https', 'mailto'], allowProtocolRelative: false,
    transformTags: { a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, ...(attribs.href?.startsWith('http') && !attribs.href.startsWith('https://www.useweb3.xyz/') ? { rel: 'sponsored noopener noreferrer' } : {}) } }) },
  })
  return { ...summary(article), content: sponsoredContent }
}, ['useweb3-outrank-article'], { revalidate: 300, tags: ['blog'] })
