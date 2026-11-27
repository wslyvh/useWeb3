import Link from 'next/link'
export default function NotFound() {
  return <div className="shell empty-page"><p className="eyebrow">404</p><h1>Page not found.</h1><p>Find a resource in the directory or browse the learning guides.</p><Link href="/" className="button">Explore the directory</Link><Link className="secondary-link" href="/guides">Find a learning guide</Link></div>
}
