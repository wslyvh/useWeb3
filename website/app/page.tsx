import Link from 'next/link'
import { categories, getResources, readerFavorites } from '@/lib/directory'
import { localPosts } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { ResourceCard } from '@/components/resource-card'
import community from '@/content/community.json'

export const metadata = pageMetadata('Learn. Build. Keep going.', 'Courses, code challenges, developer references, and practical guides. Learn Ethereum by building something real.', '/')

export default function Home() {
  const guides = localPosts('guides')
  const posts = localPosts('blog')
  return <div className="shell">
    <section className="hero"><div><p className="eyebrow">Explore. Learn. Build.</p><h1>Less searching.<br /><span>More building.</span></h1><p className="hero-copy">Find your next step in Web3. Courses, code challenges, and guides for developers who learn by doing.</p><div className="hero-actions"><Link href="/guides/beginners-guide-to-web3" className="button">Start learning</Link><Link href="#directory" className="secondary-link">Explore the directory</Link></div></div><aside className="start-card"><span className="eyebrow">A good place to begin</span><h2>Your first smart contract.<br />One small step at a time.</h2><p>Learn the basics, work through a challenge, and build a project you can explain.</p><ul><li>Understand accounts and transactions</li><li>Write a small Solidity contract</li><li>Test it before adding a frontend</li></ul><Link href="/guides/beginners-guide-to-web3">Read the beginner’s guide</Link></aside></section>
    <section id="directory" className="directory-section"><div className="section-heading"><div><p className="eyebrow">The directory</p><h2>Choose how you like to learn.</h2></div></div><div className="category-grid">{categories.map(category => <Link key={category.id} href={`/${category.id}`} className="category-card"><span className="category-icon" aria-hidden="true">{category.icon}</span><h3>{category.title}</h3><p>{category.description}</p><span className="category-count">{category.id === 'guides' ? guides.length : getResources(category.id).length} {category.id === 'guides' ? 'guides' : 'resources'}</span></Link>)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">Reader favorites</p><h2>The resources people came back for.</h2></div><Link href="/guides" className="text-link">Popular learning guides</Link></div><div className="resource-grid">{readerFavorites().map(resource => <ResourceCard key={`${resource.category}/${resource.slug}`} resource={resource} />)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">The builder’s notebook</p><h2>A little guidance for the next step.</h2></div><Link href="/blog" className="text-link">Read the blog</Link></div><div className="post-grid">{posts.map(post => <article className="post-card" key={post.slug}><span className="eyebrow">{post.tags[0] || 'Learning'}</span><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.description}</p><Link href={`/blog/${post.slug}`} className="text-link">Read article<span className="sr-only">: {post.title}</span></Link></article>)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">Community</p><h2>Find your place in Ethereum.</h2></div></div><div className="post-grid">{community.map(item => <article className="post-card" key={item.slug}><span className="eyebrow">{item.label}</span><h3><a href={item.url}>{item.title}</a></h3><p>{item.description}</p><a href={item.url} className="text-link">{item.action}<span className="sr-only"> at {item.title}</span></a></article>)}</div></section>
  </div>
}
