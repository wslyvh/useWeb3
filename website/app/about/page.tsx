import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'

export const metadata = pageMetadata('About useWeb3', 'Developer tools and practical engineering guides for building web and Web3 applications, created by Wesley.', '/about')

export default function About() {
  return <article className="article">
    <p className="eyebrow">Explore. Learn. Build.</p>
    <h1>About useWeb3.</h1>
    <div className="prose">
      <p>useWeb3 is a developer resource directory and practical engineering blog for building web and Web3 applications. It was created by <a href="https://x.com/wslyvh">Wesley</a>.</p>
      <p>Building an app means connecting more than a smart contract. We cover APIs, databases, authentication, hosting, testing, monitoring, and application security, alongside Ethereum and Solidity.</p>
      <p>Explore the <Link href="/websites">developer resources</Link> or read our <Link href="/blog">application engineering guides</Link>. Start with <Link href="/blog/choosing-a-database-for-a-web3-app">choosing a database</Link>, <Link href="/blog/wallet-login-and-user-accounts">wallet login and user accounts</Link>, or <Link href="/blog/deploying-and-monitoring-a-web3-frontend">deploying and monitoring a frontend</Link>.</p>
      <p>Getting started? Follow the <Link href="/guides/beginners-guide-to-web3">beginner’s guide</Link>, find a <Link href="/courses">course</Link>, or work through a <Link href="/code-challenges">code challenge</Link>.</p>
      <h2>Editorial policy</h2>
      <p>Directory listings are chosen independently. Sponsored articles are labeled, and paid links are marked as sponsored. Articles may be prepared with AI assistance.</p>
      <h2>Contribute</h2>
      <p>Suggest a resource or report an issue on <a href="https://github.com/wslyvh/useWeb3/issues">GitHub</a>. The <a href="https://github.com/wslyvh/useWeb3">website source</a> is available there too.</p>
    </div>
  </article>
}
