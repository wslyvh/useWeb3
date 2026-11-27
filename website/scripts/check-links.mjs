import { readFile, writeFile } from 'node:fs/promises'
const resources = JSON.parse(await readFile(new URL('../content/resources.json', import.meta.url), 'utf8'))
const community = JSON.parse(await readFile(new URL('../content/community.json', import.meta.url), 'utf8'))
resources.push(...community.map(item => ({ ...item, category: 'community' })))
const results = []
let index = 0
await Promise.all(Array.from({ length: 6 }, async () => {
  while (index < resources.length) {
    const resource = resources[index++]
    try {
      const response = await fetch(resource.url, { signal: AbortSignal.timeout(18000), headers: { 'User-Agent': 'useWeb3-resource-review/1.0' } })
      const body = (await response.text()).slice(0, 600000)
      const title = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.replace(/\s+/g, ' ').trim()
      const result = { slug: `${resource.category}/${resource.slug}`, url: resource.url, finalUrl: response.url, status: response.status, title: title || null }
      results.push(result)
      console.log(JSON.stringify(result))
    } catch (error) {
      const result = { slug: `${resource.category}/${resource.slug}`, url: resource.url, error: error.message }
      results.push(result)
      console.log(JSON.stringify(result))
    }
  }
}))
await writeFile(new URL('../content/link-review.json', import.meta.url), JSON.stringify({ checkedAt: new Date().toISOString(), method: 'HTTP GET with redirect and title inspection; not a functional browser test', results: results.sort((a, b) => a.slug.localeCompare(b.slug)) }, null, 2) + '\n')
