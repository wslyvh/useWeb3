import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { cleanHtml } from '../lib/content.ts'

const resources = JSON.parse(fs.readFileSync(new URL('../content/resources.json', import.meta.url)))
const root = path.resolve(import.meta.dirname, '..')

test('the curated collection has unique original paths and excludes confirmed closed destinations', () => {
  const paths = resources.map(r => `/${r.category}/${r.slug}`)
  assert.equal(new Set(paths).size, paths.length)
  for (const item of resources) {
    assert.equal(new URL(item.url).protocol, 'https:')
    assert.ok(item.description.length > 35)
    assert.ok(item.note.length > 25)
    assert.ok(!['node-guardians', 'learnweb3', 'dappworld', 'chainlink'].includes(item.slug))
  }
  for (const old of ['/code-challenges/cryptozombies', '/books/mastering-ethereum', '/books/ethereum-the-infinite-garden', '/starter-kits/scaffold-eth']) assert.ok(paths.includes(old))
  for (const removed of ['tutorials', 'videos', 'earn', 'grants', 'movies']) assert.ok(!resources.some(item => item.category === removed))
})

test('guide and blog links point to restored pages, not removed tag or jobs routes', () => {
  const routes = new Set(['/', '/about', '/privacy', '/contribute', '/blog', '/guides', ...resources.map(r => `/${r.category}`), ...resources.map(r => `/${r.category}/${r.slug}`)])
  const documents = []
  for (const section of ['guides', 'blog']) {
    for (const file of fs.readdirSync(path.join(root, 'content', section))) {
      if (!file.endsWith('.md')) continue
      const parsed = matter(fs.readFileSync(path.join(root, 'content', section, file), 'utf8'))
      documents.push({ section, file, ...parsed })
      routes.add(`/${section}/${file.slice(0,-3)}`)
    }
  }
  assert.equal(documents.filter(d => d.section === 'guides').length, 5)
  assert.equal(documents.filter(d => d.section === 'blog').length, 3)
  for (const doc of documents) {
    assert.ok(Number.isFinite(Date.parse(doc.data.published)), doc.file)
    assert.ok(Number.isFinite(Date.parse(doc.data.updated)), doc.file)
    assert.ok(doc.content.split(/\s+/).length > 350, doc.file)
    for (const match of doc.content.matchAll(/\]\((\/[^)#\s]*)[^)]*\)/g)) assert.ok(routes.has(match[1]), `${doc.file}: broken link ${match[1]}`)
  }
})

test('article HTML drops active content and unsafe URLs but preserves readable content', () => {
  const result = cleanHtml('<h2>A useful heading</h2><script>alert(1)</script><img src="https://example.com/image.jpg" onerror="alert(1)"><a href="javascript:alert(1)">bad</a><iframe src="https://bad.example"></iframe><a href="https://ethereum.org/">docs</a><pre><code>hello</code></pre>')
  assert.match(result, /<h2>A useful heading<\/h2>/)
  assert.match(result, /https:\/\/ethereum.org/)
  assert.match(result, /loading="lazy"/)
  assert.match(result, /<pre><code>hello/)
  assert.doesNotMatch(result, /<script|<iframe|onerror|javascript:/)
})
