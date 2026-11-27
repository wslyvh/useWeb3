import Link from 'next/link'
import { notFound } from 'next/navigation'
import { allResources, getResource, getCategory } from '@/lib/directory'
import { localPost, localPosts } from '@/lib/content'
import { pageMetadata, jsonLd, breadcrumbData } from '@/lib/seo'
import { PostView } from '@/components/post'

export function generateStaticParams() {
  return [...allResources.map(r => ({ category: r.category, slug: r.slug })), ...localPosts('guides').map(post => ({ category: 'guides', slug: post.slug }))]
}
export async function generateMetadata({ params }: { params: Promise<{ category: string, slug: string }> }) {
  const { category, slug } = await params
  const item = category === 'guides' ? localPost('guides', slug) : getResource(category, slug)
  if (!item) return {}
  const metadata = pageMetadata(item.title, item.description, `/${category}/${slug}`)
  if (category !== 'guides') return metadata
  const post = localPost('guides', slug)!
  return { ...metadata, openGraph: { ...metadata.openGraph, type: 'article', publishedTime: post.published, modifiedTime: post.updated } }
}
export default async function ResourcePage({ params }: { params: Promise<{ category: string, slug: string }> }) {
  const { category, slug } = await params
  if (category === 'guides') {
    const post = localPost('guides', slug)
    if (!post) notFound()
    return <PostView post={post} section="guides" />
  }
  const resource = getResource(category, slug)
  const group = getCategory(category)
  if (!resource || !group) notFound()
  return <div className="shell inner-page"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbData([{ name: 'useWeb3', path: '/' }, { name: group.title, path: `/${category}` }, { name: resource.title, path: `/${category}/${slug}` }])) }} /><article className="resource-detail"><Link className="breadcrumb" href={`/${category}`}>{group.title}</Link><p className="eyebrow">{resource.level}</p><h1>{resource.title}</h1><p className="article-deck">{resource.description}</p><a className="button" href={resource.url} rel="noopener noreferrer">Visit {resource.title}</a><section className="detail-note"><h2>Getting started</h2><p>{resource.note}</p></section><section><h2>Keep learning</h2><p>New to the space? Start with the fundamentals, then put them to work in a small project.</p><Link className="text-link" href="/guides/beginners-guide-to-web3">The beginner’s guide to Web3</Link><br /><Link className="text-link" href={`/${category}`}>More {group.title.toLowerCase()}</Link></section></article></div>
}
