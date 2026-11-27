import Link from 'next/link'
import { blogPosts } from '@/lib/blog'
import { displayDate } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'

export const revalidate = 300
export const metadata = pageMetadata('The builder’s notebook', 'Practical notes on learning Web3, choosing developer resources, and building small Ethereum projects.', '/blog')
export default async function Blog() {
  const { posts, unavailable } = await blogPosts()
  return <div className="shell inner-page"><header className="page-heading"><p className="eyebrow">The blog</p><h1>The builder’s notebook.</h1><p>Practical notes for learning, choosing your tools, and getting a small project over the line.</p></header>{unavailable && <p className="notice">Some articles are temporarily unavailable. The guides and articles below are still here to read.</p>}<div className="post-grid">{posts.map(post => <article className="post-card" key={post.slug}><p className="eyebrow">{post.sponsored ? 'Sponsored' : post.tags[0] || 'Learning'} · {displayDate(post.published)}</p><h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2><p>{post.description}</p><Link className="text-link" href={`/blog/${post.slug}`}>Read article<span className="sr-only">: {post.title}</span></Link></article>)}</div></div>
}
