---
title: "The best resources to learn Solidity: a short learning path"
description: "A focused sequence of documentation, examples, and challenges for learning Solidity without collecting endless tutorials."
published: "2020-07-07"
updated: "2026-11-27"
author: "useWeb3"
tags: ["Solidity", "Learning"]
---

The useful question is not which Solidity course has the most hours. It is which resource will help you take the next step without hiding the work from you. A beginner needs clear feedback; a developer who already writes contracts may need deeper testing or security practice.

This is a short learning sequence, refreshed from the original useWeb3 resource guide. Use it in order if Solidity is new to you, or jump to the stage that matches your experience.

## First: understand what a smart contract does

Before writing syntax, explain what lives onchain, who may call a function, and what it means for a transaction to change state. The [Ethereum smart contract introduction](https://ethereum.org/en/developers/docs/smart-contracts/) supplies the context. A contract is not inherently safe or correct because it runs on a blockchain.

Pick a simple rule to implement: each account may store one public message, for example. Avoid adding payments until you can describe every state change.

## Keep the official Solidity documentation nearby

The [Solidity documentation](https://docs.soliditylang.org/en/latest/) is the reference for the language, compiler behavior, and security considerations. Start with the introduction and basic types. Return to the reference when a tutorial uses an unfamiliar keyword.

Check the compiler version associated with an example. When older code stops compiling, find out what changed instead of searching for a copy that happens to work. Understanding a change is more valuable than accumulating snippets.

## Use short examples to isolate one idea

[Solidity by Example](/websites/solidity-by-example) is useful when you want to see a language feature without the surrounding machinery of a large application. Read an example, compile it, then change one input or condition and predict the result before running it.

For a mapping, ask what happens for a key that has never been written. For access control, call the protected function from a different account. For an event, inspect the emitted values. Small experiments make abstractions concrete.

## Choose an interactive introduction if you need momentum

[CryptoZombies](/code-challenges/cryptozombies) introduces Solidity through an interactive game-building tutorial. Its structure can be helpful when a blank editor feels like too much freedom.

The exercise is only the beginning. Rebuild a small part without the tutorial beside you. If you cannot explain a line, consult the language reference and make a smaller example. Keep older examples in context rather than assuming their surrounding libraries are current.

## Move from lessons to a small application

[Speedrun Ethereum](/code-challenges/speedrun-ethereum) provides a progression of practical challenges. It is a useful transition from following instructions to connecting contract behavior to an application interface.

Use [Scaffold-ETH 2](/starter-kits/scaffold-eth) if a full-stack starter helps you get moving. Read the project’s current setup instructions, run it locally, and remove features you are not using. A starter reduces setup work; it does not replace understanding the contract.

## Learn how contracts fail

Once you can write and test simple contracts, try [Ethernaut](/code-challenges/the-ethernaut). Its intentionally vulnerable contracts encourage you to reason about behavior rather than just syntax.

For deeper practice, [Damn Vulnerable DeFi](/code-challenges/damn-vulnerable-defi) explores more complex security scenarios. These are training environments, not permission to test unrelated live systems.

Read the [official security considerations](https://docs.soliditylang.org/en/latest/security-considerations.html), especially the discussion of reentrancy and external calls. Work through the examples locally. Completing a challenge is useful practice, but it is not evidence that your own production contract has been audited.

## A simple way to choose

| Your next step | Start here |
| --- | --- |
| Understand the model | Ethereum’s smart contract introduction |
| Look up a language feature | Solidity documentation |
| Try a small example | Solidity by Example |
| Follow an interactive introduction | CryptoZombies |
| Build a working application | Speedrun Ethereum |
| Practice security reasoning | Ethernaut, then Damn Vulnerable DeFi |

Finish one exercise, write down what surprised you, and use that question to choose the next resource. You can always return to the [full curated directory](/).
