---
title: "A developer’s Web3 glossary"
description: "Plain-language explanations of the terms you will meet while learning Ethereum, smart contracts, and decentralized applications."
published: "2024-01-28"
updated: "2026-11-27"
author: "useWeb3"
tags: ["Fundamentals", "Reference"]
---

Use this glossary alongside a project rather than as a vocabulary test. The definitions are starting points; the linked references explain where the details matter.

## Accounts, wallets, and transactions

**Address.** An identifier used to refer to an account or contract on a network. An address alone does not tell you whether its controller is trustworthy or whether the same address represents the same application on a different chain.

**Account.** An entity with state on Ethereum, such as a balance and a nonce. Read the [account documentation](https://ethereum.org/en/developers/docs/accounts/) for the distinction between externally owned accounts and contract accounts.

**Wallet.** Software or hardware that helps manage accounts and sign actions. A wallet interface may offer message signing, transaction submission, and other operations; they should not be treated as interchangeable.

**Private key.** Secret material used to authorize actions for an account. It should not appear in source control, screenshots, or support messages. A recovery phrase can provide access to multiple keys and must also remain secret.

**Transaction.** A signed request to change Ethereum’s state. Broadcasting it, having it included in a block, and treating its outcome as finalized are different stages.

**Gas.** A measure of computational work in Ethereum execution. Gas used and the fee paid are related but distinct: the fee also depends on the price per unit of gas and the transaction’s circumstances.

**Nonce.** A number used in transaction ordering for an account. The term also appears in other cryptographic and protocol contexts, so check what a particular document means.

## Contracts and application development

**Smart contract.** Code deployed to a blockchain that executes under the network’s rules. It can have bugs, administrative controls, and dependencies. The name does not imply a legal contract or a secure implementation.

**Solidity.** A programming language commonly used to write contracts for the Ethereum Virtual Machine. Learn its exact behavior from the [official documentation](https://docs.soliditylang.org/en/latest/).

**EVM.** The Ethereum Virtual Machine: the execution environment that processes contract instructions. [EVM Codes](/websites/evm-codes) is a reference for individual instructions.

**ABI.** Application Binary Interface. In Ethereum development, it describes how an application encodes calls to a contract and interprets returned values and events.

**Event.** A log emitted during contract execution. Applications can use logs to observe activity, but event data is not a replacement for the contract state and rules that govern an operation.

**RPC.** Remote Procedure Call. A blockchain application commonly uses a JSON-RPC endpoint to read network information or submit transactions. The endpoint is infrastructure with its own availability and privacy characteristics.

**dApp.** A decentralized application. In practice, the degree of decentralization depends on its contracts, infrastructure, interface, and administrative controls, rather than its name.

## Assets and scaling

**Token.** An asset represented by contract rules. A token standard defines an interface; it does not guarantee value, safety, or consistent behavior across all implementations.

**NFT.** A non-fungible token, often used to identify individual items. Control of the token and rights to associated media are separate questions, governed by the relevant terms and licenses.

**Layer 2.** A category of systems intended to scale activity while using a base network for aspects of settlement or security. Different systems have different assumptions; inspect the specific design rather than assuming all layer 2 networks work alike.

**Bridge.** A mechanism for transferring messages or representations of assets between networks. Bridges add their own security assumptions and operational dependencies.

**Oracle.** A mechanism that makes information available to contracts, often from outside the chain. The quality, timing, and manipulation resistance of that information matter to applications relying on it.

**MEV.** Maximal extractable value: value that may be captured through transaction inclusion, exclusion, or ordering. It is a topic in transaction execution and market structure, not a promise of easy earnings.

**Zero-knowledge proof.** A cryptographic technique that can demonstrate a statement without revealing some underlying information. What is hidden, and what remains public, depends on the protocol and how it is used.

## Keep the reference open

The [Ethereum developer documentation](https://ethereum.org/en/developers/docs/) provides more precise explanations and links between these concepts. If most terms are new, start with the [beginner’s guide](/guides/beginners-guide-to-web3) and revisit this page when a word interrupts your progress.
