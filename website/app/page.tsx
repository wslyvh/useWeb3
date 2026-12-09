import Link from 'next/link'
import { categories, getResources, readerFavorites } from '@/lib/directory'
import { localPosts } from '@/lib/content'
import { pageMetadata } from '@/lib/seo'
import { ResourceCard } from '@/components/resource-card'
import community from '@/content/community.json'

export const metadata = pageMetadata('Developer tools and guides for Web3 apps', 'Developer tools and practical guides for building Web3 apps. Explore APIs, hosting, databases, authentication, testing, and security.', '/')

export default function Home() {
  const guides = localPosts('guides')
  const posts = localPosts('blog').slice(0, 3)
  return <div className="shell">
    <section className="hero"><div><p className="eyebrow">Explore. Learn. Build.</p><h1>Less searching.<br /><span>More building.</span></h1><p className="hero-copy">Developer tools and practical guides for building Web3 apps. Explore APIs, hosting, databases, authentication, testing, and security.</p><div className="hero-actions"><Link href="/blog/choosing-a-database-for-a-web3-app" className="button">Plan your app</Link><Link href="#directory" className="secondary-link">Explore the directory</Link></div></div><aside className="start-card"><span className="eyebrow">From idea to deployment</span><h2>Build the whole app.<br />Connect every layer.</h2><p>Choose your backend, connect wallets and user accounts, and ship a frontend you can monitor.</p><ul><li>Choose what belongs onchain</li><li>Design authentication and data access</li><li>Deploy, test, and monitor</li></ul><Link href="/blog/choosing-a-database-for-a-web3-app">Plan your application’s data</Link></aside></section>
    <section id="directory" className="directory-section"><div className="section-heading"><div><p className="eyebrow">The directory</p><h2>Find your next step.</h2></div></div><div className="category-grid">{categories.map(category => <Link key={category.id} href={`/${category.id}`} className="category-card"><span className="category-icon" aria-hidden="true">{category.icon}</span><h3>{category.title}</h3><p>{category.description}</p><span className="category-count">{category.id === 'guides' ? guides.length : getResources(category.id).length} {category.id === 'guides' ? 'guides' : 'resources'}</span></Link>)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">Reader favorites</p><h2>The resources people came back for.</h2></div><Link href="/guides" className="text-link">Popular learning guides</Link></div><div className="resource-grid">{readerFavorites().map(resource => <ResourceCard key={`${resource.category}/${resource.slug}`} resource={resource} />)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">The builder’s notebook</p><h2>Practical decisions for your next app.</h2></div><Link href="/blog" className="text-link">Read the blog</Link></div><div className="post-grid">{posts.map(post => <article className="post-card" key={post.slug}><span className="eyebrow">{post.tags[0] || 'Development'}</span><h3><Link href={`/blog/${post.slug}`}>{post.title}</Link></h3><p>{post.description}</p><Link href={`/blog/${post.slug}`} className="text-link">Read article<span className="sr-only">: {post.title}</span></Link></article>)}</div></section>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">Community</p><h2>Find your place in Ethereum.</h2></div></div><div className="post-grid">{community.map(item => <article className="post-card" key={item.slug}><span className="eyebrow">{item.label}</span><h3><a href={item.url}>{item.title}</a></h3><p>{item.description}</p><a href={item.url} className="text-link">{item.action}<span className="sr-only"> at {item.title}</span></a></article>)}</div></section>
  </div>
}
