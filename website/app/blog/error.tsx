'use client'
export default function BlogError({ reset }: { reset: () => void }) {
  return <div className="shell empty-page"><p className="eyebrow">Temporarily unavailable</p><h1>This article couldn’t load.</h1><p>Please try again in a moment. You can also explore the directory and learning guides.</p><button className="button" onClick={reset}>Try again</button><a className="secondary-link" href="/guides">Browse guides</a></div>
}
