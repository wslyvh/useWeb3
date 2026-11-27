import { readFile, readdir, writeFile } from 'node:fs/promises'

// Workers have no application filesystem. Bundle the local Markdown for runtime
// blog regeneration and new article URLs as well as the prerendered pages.
const documents = {}
for (const section of ['guides', 'blog']) {
  const directory = new URL(`../content/${section}/`, import.meta.url)
  documents[section] = await Promise.all(
    (
      await readdir(directory)
    )
      .filter((file) => file.endsWith('.md'))
      .sort()
      .map(async (file) => ({ slug: file.slice(0, -3), markdown: await readFile(new URL(file, directory), 'utf8') }))
  )
}
await writeFile(new URL('../content/documents.json', import.meta.url), JSON.stringify(documents, null, 2) + '\n')
