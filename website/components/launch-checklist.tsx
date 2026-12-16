'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'useweb3-launch-checklist-v1'
const groups = [
  { title: 'Data and contracts', items: [
    ['data-map', 'Document which data belongs in contracts, a database, an indexer, or file storage.'],
    ['contract-config', 'Verify chain IDs, deployed contract addresses, and ABIs for the release.'],
    ['access-control', 'Test database and API permissions with two different user accounts.'],
    ['rebuild', 'Test rebuilding indexed data and restoring an application backup.'],
  ] },
  { title: 'Authentication and accounts', items: [
    ['nonce', 'Reject expired, reused, and wrong-domain sign-in challenges.'],
    ['sessions', 'Verify session expiration, logout, and revocation.'],
    ['roles', 'Check permissions on server actions, including cross-workspace requests.'],
    ['wallets', 'Test the wallet types and account-linking flows the app supports.'],
  ] },
  { title: 'Deployment and configuration', items: [
    ['previews', 'Keep preview and production services, callbacks, and contract configuration separate.'],
    ['secrets', 'Inspect the frontend bundle for credentials that belong on the server.'],
    ['limits', 'Set RPC and API usage limits, restrictions, and budget alerts.'],
    ['release', 'Record the deployed artifact, configuration, and database migration versions.'],
  ] },
  { title: 'Transactions and failures', items: [
    ['rejection', 'Handle rejected signatures and unsupported networks in the interface.'],
    ['pending', 'Show transaction submission, pending confirmation, and confirmed states.'],
    ['timeouts', 'Look up an existing transaction after a timeout before offering to send another.'],
    ['outages', 'Exercise RPC failures, stale indexed data, and unavailable backend services.'],
  ] },
  { title: 'Monitoring and release review', items: [
    ['errors', 'Connect production errors to a release and check readable stack traces.'],
    ['redaction', 'Remove tokens, sign-in messages, and private user data from telemetry.'],
    ['alerts', 'Verify availability alerts and name an owner for responding.'],
    ['rollback', 'Rehearse rollback and document changes that cannot be undone by redeploying.'],
  ] },
] as const
const ids = new Set<string>(groups.flatMap(group => group.items.map(([id]) => id)))

export function LaunchChecklist() {
  const [checked, setChecked] = useState<string[]>([])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
      if (Array.isArray(saved)) setChecked([...new Set(saved.filter((id): id is string => typeof id === 'string' && ids.has(id)))])
    } catch { /* Start with an empty checklist when browser storage is unavailable. */ }
    setReady(true)
  }, [])
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(checked)) } catch { /* The checklist also works without persistence. */ }
    }
  }, [checked, ready])
  function toggle(id: string) {
    setChecked(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id])
  }
  function download() {
    const markdown = ['# Web3 app launch checklist', '', 'https://www.useweb3.xyz/guides/web3-app-launch-checklist', '',
      ...groups.flatMap(group => ['## ' + group.title, '', ...group.items.map(([id, label]) => `- [${checked.includes(id) ? 'x' : ' '}] ${label}`), '']),
    ].join('\n')
    const url = URL.createObjectURL(new Blob([markdown], { type: 'text/markdown;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'web3-app-launch-checklist.md'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <section className="launch-checklist" aria-label="Interactive launch checklist">
    <div className="checklist-summary"><div><h2>Your release review</h2><p aria-live="polite">{checked.length} of {ids.size} reviewed</p><p className="checklist-storage">Progress stays in this browser.</p></div><div className="checklist-actions"><button className="button" type="button" onClick={download} disabled={!ready}>Download checklist</button><button className="checklist-reset" type="button" onClick={() => setChecked([])} disabled={!ready || checked.length === 0}>Reset</button></div></div>
    <progress value={checked.length} max={ids.size} aria-label="Items reviewed" />
    {groups.map(group => <fieldset key={group.title}><legend>{group.title}</legend>{group.items.map(([id, label]) => <label key={id}><input type="checkbox" checked={checked.includes(id)} disabled={!ready} onChange={() => toggle(id)} /><span>{label}</span></label>)}</fieldset>)}
  </section>
}
