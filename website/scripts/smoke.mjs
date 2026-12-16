import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import http from 'node:http'
const base = process.env.SMOKE_URL || 'http://127.0.0.1:3103'
const canonical = 'https://www.useweb3.xyz'
const checks = []
const record = (name, details) => checks.push({ name, ...details })

const robots = await fetch(`${base}/robots.txt`)
const robotsText = await robots.text()
assert.equal(robots.status, 200)
assert.match(robots.headers.get('content-type'), /text\/plain/)
assert.match(robotsText, /User-Agent: \*/i)
assert.match(robotsText, /Allow: \//)
assert.match(robotsText, /Sitemap: https:\/\/www.useweb3.xyz\/sitemap.xml/)
assert.doesNotMatch(robotsText, /<html|retirement/i)
record('robots', { status: robots.status, contentType: robots.headers.get('content-type') })

const sitemap = await fetch(`${base}/sitemap.xml`)
const xml = await sitemap.text()
assert.equal(sitemap.status, 200)
assert.match(sitemap.headers.get('content-type'), /xml/)
assert.match(xml, /<urlset/)
assert.doesNotMatch(xml, /\/gas<|\/jobs<|node-guardians|learnweb3|<html|\/(tutorials|videos|grants|movies)(\/|<)/)
const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
assert.equal(urls.length, new Set(urls).size)
for (const path of ['/courses', '/code-challenges', '/starter-kits', '/websites', '/podcasts', '/books', '/guides', '/blog', '/websites/eth-sh', '/websites/ethskills', '/books/ethereum-the-infinite-garden', '/books/zk-proofs-eli5', '/earn', '/earn/ethglobal', '/earn/ethstars', '/earn/crypto-jobs-list', '/earn/immunefi', '/earn/giveth', '/websites/supabase', '/websites/cloudflare-workers', '/websites/sentry', '/blog/choosing-a-database-for-a-web3-app', '/blog/wallet-login-and-user-accounts', '/blog/deploying-and-monitoring-a-web3-frontend', '/guides/web3-app-launch-checklist', '/blog/rpc-vs-api-blockchain-data']) assert.ok(urls.includes(canonical + path), `Sitemap missing: ${path}`)
record('sitemap', { status: sitemap.status, urls: urls.length })

const assets = new Set()
const titles = new Set()
const internalLinks = new Set()
for (const url of urls) {
  assert.ok(url.startsWith(canonical + '/'))
  const path = url.slice(canonical.length)
  const response = await fetch(`${base}${path}`)
  const html = await response.text()
  assert.equal(response.status, 200, `${path}: ${response.status}`)
  assert.match(response.headers.get('content-type'), /text\/html/, path)
  const canonicalHref = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  assert.ok(canonicalHref && new URL(canonicalHref).href === new URL(url).href, `Missing self-canonical: ${path}`)
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `Heading: ${path}`)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title && !titles.has(title), `Missing or duplicate title: ${path}`)
  titles.add(title)
  assert.match(html, /<meta name="description" content="[^"]+"/, path)
  assert.doesNotMatch(html, /useWeb3 is no longer active|noindex/, path)
  if (base === canonical) assert.doesNotMatch(response.headers.get('x-robots-tag') || '', /noindex/i, `Production robots header: ${path}`)
  const structured = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match => JSON.parse(match[1]))
  assert.ok(structured.some(item => item['@graph']?.some(node => node['@type'] === 'WebSite')), `Website schema: ${path}`)
  if (/^\/(blog|guides)\/[^/]+$/.test(path)) {
    const article = structured.find(item => item['@type'] === 'Article')
    assert.ok(article && article.mainEntityOfPage === url && Date.parse(article.datePublished) <= Date.parse(article.dateModified), `Article schema: ${path}`)
    assert.match(html, /property="og:type" content="article"/, path)
  }
  if (/^\/[^/]+\/[^/]+$/.test(path)) assert.ok(structured.some(item => item['@type'] === 'BreadcrumbList'), `Breadcrumb schema: ${path}`)
  for (const match of html.matchAll(/<a [^>]*href="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) internalLinks.add(match[1])
  assert.doesNotMatch(html, /www\.wslyvh\.com|wslyhv\.com|About &amp; editorial policy|Pick one resource/)
  for (const match of html.matchAll(/(?:href|src)="(\/_next\/static\/[^"?]+)(?:\?[^\"]*)?"/g)) assets.add(match[1])
  record('page', { path, status: response.status })
}
for (const path of internalLinks) assert.ok(urls.includes(canonical + path), `Internal link outside sitemap: ${path}`)
const home = await (await fetch(base)).text()
for (const url of ['https://eth.sh/', 'https://ethskills.com/']) assert.ok((await (await fetch(`${base}/websites`)).text()).includes(url), `Developer resource missing: ${url}`)
for (const url of ['https://ethcommunity.store/', 'https://ethstars.xyz/', 'https://cryptojobslist.com/']) assert.ok(home.includes(url), `Community link missing: ${url}`)
assert.match(home, /href="https:\/\/x.com\/wslyvh">By Wesley/)
record('internal-links-and-directory', { uniqueInternalLinks: internalLinks.size, requestedAdditions: 5 })

for (const path of ['/does-not-exist', '/courses/not-a-resource', '/blog/not-a-published-article', '/code-challenges/node-guardians', '/videos', '/grants', '/earn/dacade']) {
  const response = await fetch(`${base}${path}`)
  assert.equal(response.status, 404, `Missing route: ${path}`)
  record('missing-page', { path, status: response.status })
}
for (const [path, destination] of [['/jobs', '/earn'], ['/tutorials', '/guides'], ['/movies', '/books'], ['/movies/ethereum-the-infinite-garden', '/books/ethereum-the-infinite-garden'], ['/movies/banking-on-bitcoin', '/books/banking-on-bitcoin'], ['/movies/trust-machine-the-story-of-blockchain', '/books/trust-machine-the-story-of-blockchain']]) {
  const response = await fetch(`${base}${path}`, { redirect: 'manual' })
  assert.equal(response.status, 308, path)
  assert.equal(new URL(response.headers.get('location'), base).pathname, destination)
  assert.equal((await fetch(`${base}${destination}`)).status, 200)
  record('documentary-redirect', { path, destination, status: response.status })
}

for (const path of ['/gas', '/gas/base', '/gas/arbitrum', '/gas/optimism']) {
  const response = await fetch(`${base}${path}`, { redirect: 'manual' })
  assert.equal(response.status, 308, path)
  assert.ok(response.headers.get('location').startsWith('https://www.ethgastracker.com/'), path)
  record('legacy-redirect', { path, location: response.headers.get('location') })
}

const apex = base.startsWith('https:') ? await (async () => {
  const response = await fetch('https://useweb3.xyz/guides/clean-contracts?source=test', { redirect: 'manual' })
  return { status: response.status, location: response.headers.get('location') }
})() : await new Promise((resolve, reject) => {
  http.get(`${base}/guides/clean-contracts?source=test`, { headers: { host: 'useweb3.xyz' } }, response => {
    response.resume()
    resolve({ status: response.statusCode, location: response.headers.location })
  }).on('error', reject)
})
assert.equal(apex.status, 308)
assert.equal(apex.location, 'https://www.useweb3.xyz/guides/clean-contracts?source=test')
record('canonical-host-redirect', apex)

for (const authorization of ['', 'Bearer wrong-secret']) {
  const response = await fetch(`${base}/api/revalidate`, { method: 'POST', headers: { authorization } })
  assert.equal(response.status, 401)
  record('revalidation-auth', { status: response.status })
}

for (const path of assets) {
  const response = await fetch(`${base}${path}`)
  assert.equal(response.status, 200, `Asset missing: ${path}`)
  await response.arrayBuffer()
}
const image = await fetch(`${base}/opengraph-image`)
assert.equal(image.status, 200)
assert.match(image.headers.get('content-type'), /image\/png/)
await image.arrayBuffer()
const icon = await fetch(`${base}/icon.svg`)
assert.equal(icon.status, 200)
await icon.arrayBuffer()
const logo = await fetch(`${base}/brand/useweb3-logo.svg`)
assert.equal(logo.status, 200)
const logoSvg = await logo.text()
assert.match(logoSvg, /#C1E5FB/)
assert.match(logoSvg, /#3C4A59/)
record('assets', { staticAssets: assets.size, imageStatus: image.status, iconStatus: icon.status, originalLogoStatus: logo.status })

const result = { checkedAt: new Date().toISOString(), base, browserVerification: 'Separate browser verification is recorded in browser-verification.json; this script checks HTTP responses.', checks }
await writeFile(new URL(`../${process.env.SMOKE_REPORT || 'verification.json'}`, import.meta.url), JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify({ ok: true, htmlPages: urls.length, staticAssets: assets.size, checks: checks.length, browserVerified: false }))
