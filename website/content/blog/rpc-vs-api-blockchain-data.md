---
title: "RPC vs API: nodes, indexers, and application backends"
description: "Understand how Ethereum JSON-RPC, indexed data APIs, and your application backend work together, with examples for choosing the right data source."
published: "2026-12-16"
updated: "2026-12-16"
author: "useWeb3"
tags: ["APIs", "Backends", "Architecture"]
---

RPC is a way of calling procedures through an API. In an Ethereum application, you will often combine a node's JSON-RPC API, an indexed data API, and a backend that owns your application data. Choosing between them starts with the question a particular screen or action needs to answer.

A membership dashboard is a useful example. It may read a wallet's current membership from a contract, show a searchable history of membership transfers, and let the user change email notification preferences. Each of those operations belongs to a different part of the system.

## Use node RPC for chain operations

Ethereum nodes expose a [JSON-RPC API](https://ethereum.org/developers/docs/apis/json-rpc/) with methods for reading chain data, calling contracts, and submitting signed transactions. For example, an application can use `eth_call` to query a contract, `eth_getTransactionReceipt` to inspect a transaction, and `eth_getLogs` to retrieve matching event logs.

An RPC provider gives you access to that interface without operating the node yourself. Compare the networks and methods you need, request limits, historical data access, and operational behavior. Test the actual calls your application makes; a provider's headline request allowance does not describe every method's limits or cost.

Use a node query when you need the underlying chain state or a transaction's receipt. Record the chain ID and block context where they matter so a result can be interpreted correctly. A pending transaction and a confirmed transaction should not be presented as the same state.

## Use an indexer for a searchable view

An activity feed often needs filtering, sorting, pagination, and relationships between events. Reconstructing that view from raw logs on every page load adds work to the frontend and repeated load to the node service.

An indexer processes chain activity into a model that can be queried more conveniently. For example, [The Graph's subgraph manifest](https://thegraph.com/docs/en/subgraphs/developing/creating/subgraph-manifest/) defines the contracts, events, and mappings used to build queryable entities. Other indexing services offer different schemas and supported query interfaces.

For the membership dashboard, the index might store transfer records with a wallet, timestamp, transaction reference, and membership identifier. That makes a recent-activity screen straightforward to query. It also introduces a data pipeline to operate: you need to understand its sync position, its response to reorganizations, and how to rebuild it.

Check indexing latency in the application flow. A transaction can be confirmed while a search result still shows the previous state. Display an appropriate pending-update state, and recheck the contract for decisions that require current ownership.

## Keep application data in your backend

Notification preferences, private support messages, and workspace roles are application records. Your backend API should enforce the rules for reading and updating them. A public wallet address in a request is not sufficient authentication.

A Postgres-based service such as [Supabase](/websites/supabase) can support those records, while your backend coordinates calls to the indexer and node service. Our [database guide](/blog/choosing-a-database-for-a-web3-app) explains how to map the source of truth for each record, and the [wallet account guide](/blog/wallet-login-and-user-accounts) covers the session and permission model.

Keep the interface small. A settings endpoint should accept the specific fields the user may change and apply the account's permissions. Avoid exposing an unrestricted relay that lets a public client spend your privileged API allowance or query data it should not access.

## Test one complete request path

Trace an action through all three layers. A member changes a preference, sends a contract transaction, and returns to a dashboard showing the result. List the requests involved, the data each response represents, and the message shown if a dependency fails.

| Need | Starting point | Check before shipping |
| --- | --- | --- |
| Read contract state | Node JSON-RPC | Network, method support, and block context |
| Search historical activity | Indexed data API | Sync position, query shape, and rebuild behavior |
| Update private preferences | Application backend | Authentication, authorization, and validation |
| Follow a submitted transaction | Node receipt/status query | Retained transaction hash and confirmation policy |

Complete the [Web3 app launch checklist](/guides/web3-app-launch-checklist) with a test account. Simulate an RPC timeout, stale indexed data, and an unauthorized backend request. That exercise gives you a concrete basis for choosing provider limits, retries, and monitoring before adding more services.
