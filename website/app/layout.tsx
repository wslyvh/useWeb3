import type { Metadata } from 'next'
import Link from 'next/link'
import Script from 'next/script'
import { SITE_URL } from '@/lib/directory'
import { jsonLd } from '@/lib/seo'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'useWeb3 · Developer tools and practical guides', template: '%s · useWeb3' },
  description: 'Developer tools and practical guides for building Web3 apps. Explore APIs, hosting, databases, authentication, testing, and security.',
  openGraph: { images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'useWeb3 — Explore. Learn. Build.' }] },
  twitter: { card: 'summary_large_image', images: ['/opengraph-image'] },
  robots: process.env.NOINDEX === '1' ? { index: false, follow: false } : { index: true, follow: true },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: 'useWeb3', url: SITE_URL, logo: `${SITE_URL}/brand/useweb3-logo.svg` }, { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'useWeb3', url: SITE_URL, inLanguage: 'en', publisher: { '@id': `${SITE_URL}/#organization` } }] }) }} />
    <a className="skip-link" href="#main">Skip to content</a>
    <aside className="project-banner" aria-label="Our latest projects"><p className="shell">Follow our latest projects: <a href="https://www.paperweight.email/">Paperweight</a> and <a href="https://www.intheopen.cc/">In the Open</a>.</p></aside>
    <header className="site-header"><div className="header-inner"><Link href="/" className="brand" aria-label="useWeb3 home"><img src="/brand/useweb3-logo.svg" width="180" height="53" alt="useWeb3" /></Link><nav aria-label="Main navigation"><Link href="/#directory">Directory</Link><Link href="/guides">Guides</Link><Link href="/blog">Blog</Link><Link href="/about" className="nav-about">About</Link></nav></div></header>
    <main id="main">{children}</main>
    <footer className="site-footer"><div><Link href="/" className="footer-brand"><img src="/brand/useweb3-logo.svg" width="140" height="42" alt="useWeb3" /></Link><p>Tools and guides for Web3 builders.</p></div><nav aria-label="Footer navigation"><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><a href="https://github.com/wslyvh/useWeb3">Source on GitHub</a><a href="https://x.com/wslyvh">By Wesley</a></nav></footer>
    <Script id="umami-analytics" defer src="https://stats.westech.studio/script.js" data-website-id="87047ff9-e6a6-4091-86ee-4bf7dee8b68d" strategy="afterInteractive" />
  </body></html>
}
