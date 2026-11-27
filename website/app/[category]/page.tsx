import Link from 'next/link'
import { notFound } from 'next/navigation'
import { categories, getCategory, getResources, guidePopularity } from '@/lib/directory'
import { localPosts } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { ResourceCard } from '@/components/resource-card'

export function generateStaticParams() { return categories.map(category => ({ category: category.id })) }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category: id } = await params
  const category = getCategory(id)
  if (!category) return {}
  return pageMetadata(category.title, category.description, `/${id}`)
}
export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: id } = await params
  const category = getCategory(id)
  if (!category) notFound()
  return <div className="shell inner-page"><Link className="breadcrumb" href="/">Directory</Link><header className="page-heading"><p className="eyebrow">Resources</p><h1>{category.title}</h1><p>{category.description}</p></header>
    {id === 'guides' ? <div className="guide-list">{localPosts('guides').sort((a,b) => guidePopularity(b.slug) - guidePopularity(a.slug)).map(post => <article key={post.slug}><h2><Link href={`/guides/${post.slug}`}>{post.title}</Link></h2><p>{post.description}</p><Link href={`/guides/${post.slug}`} className="text-link">Read guide<span className="sr-only">: {post.title}</span></Link></article>)}</div> : <><div className="resource-grid">{getResources(id).map(resource => <ResourceCard key={resource.slug} resource={resource} />)}</div></>}
    <nav className="category-nav" aria-label="Other categories">{categories.filter(c => c.id !== id).map(c => <Link key={c.id} href={`/${c.id}`}>{c.title}</Link>)}</nav>
  </div>
}
