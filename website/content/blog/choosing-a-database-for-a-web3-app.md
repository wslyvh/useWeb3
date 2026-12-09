---
title: "What belongs onchain? Choosing a database for a Web3 app"
description: "Decide which data belongs in contracts, a database, an indexer, or object storage before choosing your backend."
published: "2026-12-09"
updated: "2026-12-09"
author: "useWeb3"
tags: ["Databases", "Architecture", "Developer tools"]
---

A Web3 application often needs several views of the same activity. A contract records ownership. A profile holds a display name. A search page lists recent activity. An email tells someone their transaction has completed. Those jobs have different requirements, so choosing a backend starts with deciding which system owns each piece of data.

Consider an application that sells access to a community. The membership rule may live in a contract, while account preferences, support messages, and notification settings live in an ordinary database. An indexer can make contract activity easier to search. Object storage holds images and attachments.

## Give each record a source of truth

Write down what must remain verifiable independently of your application and what your application needs to manage itself.

| Data | Source of truth | Application use |
| --- | --- | --- |
| Membership ownership | Contract state | Check whether a wallet holds access |
| Display name and preferences | Application database | Build a profile and notification settings |
| Searchable membership activity | Derived index of chain events | Filter and paginate an activity feed |
| Profile images | Object storage | Serve media through a URL |
| Support requests | Private application database | Track a conversation with the account owner |

An indexed copy is useful for a fast interface, but the application should know when to recheck the underlying contract. For example, an old membership record should not grant permanent access after a transfer. Ethereum's [storage documentation](https://ethereum.org/en/developers/docs/storage/) explains the different roles and costs of onchain and offchain storage.

## Choose a database around your queries

List the operations your application will perform: find a member, update preferences, show recent activity, and find unprocessed notifications. Include the relationships between those records. A relational database is a useful starting point when users, memberships, and notification jobs need to reference each other consistently.

[Supabase](/websites/supabase) provides a Postgres-based backend alongside application services. A managed Postgres service is another option when you want to assemble authentication, storage, and API hosting separately. Compare the work you need to operate, including migrations, backups, access control, and restoring a failed environment.

Test a realistic query with a small dataset before committing to a platform. Check how you would paginate it, index the relevant columns, and distinguish one user's records from another's. A working demo query is more useful than a long feature comparison.

## Design access before connecting the frontend

A wallet address is an identifier, not proof that the visitor controls it. Authenticate the account before allowing changes, and decide which records each account may read or update. The [wallet login guide](/blog/wallet-login-and-user-accounts) covers the relationship between a signature, an application session, and permissions.

If the browser can access database APIs directly, enforce permissions in that data layer. Supabase's [row-level security documentation](https://supabase.com/docs/guides/database/postgres/row-level-security) explains policies that restrict which rows a client can access. Keep administrative credentials on the server and test access using a second account, including attempts to read or change someone else's records.

## Treat chain indexing as a recoverable process

Record which chain you are reading, which blocks have been processed, and how an event is uniquely identified. Make repeated processing safe: importing the same event twice should not send two emails or create two memberships. Decide how the index handles reorganizations and when your interface considers a transaction final enough for its purpose.

Keep the raw event reference so you can investigate a mismatch. A transaction hash, block reference, chain ID, and log index can connect a derived record to the chain activity that produced it. Test rebuilding the index from its starting point before depending on it for application behavior.

Before choosing a vendor, finish the data map: the owner of each record, its readers and writers, the queries you need, and the procedure for rebuilding or restoring it. Then use the [deployment and monitoring guide](/blog/deploying-and-monitoring-a-web3-frontend) to decide how those services will run together.
