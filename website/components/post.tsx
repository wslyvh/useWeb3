import Link from 'next/link'
import { type Post, displayDate } from '@/lib/content'
import { jsonLd, breadcrumbData } from '@/lib/seo'
import { SITE_URL } from '@/lib/directory'
import { LaunchChecklist } from './launch-checklist'

export function PostView({ post, section }: { post: Post, section: 'guides' | 'blog' }) {
  const url = `${SITE_URL}/${section}/${post.slug}`
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbData([{ name: 'useWeb3', path: '/' }, { name: section === 'guides' ? 'Guides' : 'Blog', path: `/${section}` }, { name: post.title, path: `/${section}/${post.slug}` }])) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.description, datePublished: post.published, dateModified: post.updated, author: { '@type': 'Organization', name: post.author, url: SITE_URL + '/about' }, publisher: { '@type': 'Organization', name: 'useWeb3', url: SITE_URL }, mainEntityOfPage: url, ...(post.image ? { image: post.image } : {}) }) }} />
    <article className="article">
      <Link className="eyebrow" href={`/${section}`}>{section === 'guides' ? 'The learning guides' : 'The builder’s notebook'}</Link>
      <h1>{post.title}</h1>
      <p className="article-deck">{post.description}</p>
      <div className="byline"><span>{post.author}</span><span>Published {displayDate(post.published)}</span>{post.updated !== post.published && <span>Updated {displayDate(post.updated)}</span>}</div>
      {post.sponsored && <p className="notice">Sponsored article. This post contains a paid brand placement.</p>}
      {post.image && <img className="article-image" src={post.image} alt="" width="1200" height="630" />}
      {section === 'guides' && post.slug === 'web3-app-launch-checklist' && <LaunchChecklist />}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.content }} />
      <aside className="article-next"><h2>Put it into practice</h2><p>Choose a small project, keep the official docs nearby, and build something you can explain.</p><Link href="/code-challenges">Explore code challenges</Link><Link href="/guides">Browse the guides</Link></aside>
    </article>
  </>
}
