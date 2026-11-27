import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata('About useWeb3', 'Resources and practical guides for developers learning Ethereum and Web3, created by Wesley.', '/about')

export default function About() {
  return <article className="article">
    <p className="eyebrow">Explore. Learn. Build.</p>
    <h1>About useWeb3.</h1>
    <div className="prose">
      <p>useWeb3 helps developers learn Ethereum and Web3 through courses, code challenges, developer tools, and practical guides. It was created by <a href="https://x.com/wslyvh">Wesley</a>.</p>
      <p>Start with the <Link href="/guides/beginners-guide-to-web3">beginner’s guide</Link>, find a <Link href="/courses">course</Link>, or work through a <Link href="/code-challenges">code challenge</Link>. The blog covers learning paths, development workflows, and building Ethereum applications.</p>
      <h2>Editorial policy</h2>
      <p>Directory listings are chosen independently. Sponsored articles are labeled, and paid links are marked as sponsored. Articles may be prepared with AI assistance.</p>
      <h2>Contribute</h2>
      <p>Suggest a resource or report an issue on <a href="https://github.com/wslyvh/useWeb3/issues">GitHub</a>. The <a href="https://github.com/wslyvh/useWeb3">website source</a> is available there too.</p>
    </div>
  </article>
}
