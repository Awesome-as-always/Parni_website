---
draft: true
date: 2026-01-30T12:00:00.000Z
title: "If My Agent Convinces Yours: The Economics of Inter-Agent Persuasion"
description: >-
  When agents negotiate with agents, who pays? Exploring the emerging economics
  of token responsibility, persuasion costs, and how micro-markets between AI
  agents could lead to more perfect information exchange.
categories:
  - Ai
  - Economics
  - Agents
  - Future
author: Ian Derrington
coverImage:
  url: ./images/inter_agent_economics.png
  alt: Two AI agents exchanging tokens across a negotiation boundary
  caption: The economics of machine persuasion
bullets:
  - Who bears the token cost when one agent convinces another to act?
  - The spectrum from free exchange to metered persuasion
  - How micro-markets between agents could create more perfect information
  - Trust, verification, and the accuracy problem in agent-to-agent commerce
  - Designing systems that incentivize honest exchange
shareBlurbs:
  facebook: >-
    If my AI agent convinces your AI agent to do something, who pays for the
    tokens? This seemingly simple question opens up a fascinating new frontier
    in economics - one where information has immediate, measurable cost, and
    persuasion itself becomes a priced commodity.
  linkedin: >-
    The next frontier of AI isn't just agents doing work - it's agents
    negotiating with each other. When my agent convinces yours to perform a
    task, who bears the computational cost? This question forces us to design
    new economic primitives for machine-to-machine value exchange. The answers
    could create more perfect information markets than humans have ever built.
  twitter: >-
    If my agent convinces yours to do something, who pays for the tokens?
    Some exchanges: free. Some: costly. This question opens up micro-market
    economics for AI agents. Get the incentives right, and we might create
    more perfect information than humans ever could.
tags:
  - Ai-agents
  - Economics
  - Information-theory
  - Market-design
  - Multi-agent-systems
  - Token-economics
---

# If My Agent Convinces Yours: The Economics of Inter-Agent Persuasion

## The Question That Changes Everything

Here's a question that sounds simple but opens up an entirely new economic frontier:

**If my agent convinces yours to do something, who pays for the tokens?**

This isn't hypothetical. As AI agents become more autonomous—booking flights, negotiating deals, gathering research, coordinating tasks—they'll inevitably talk to each other. And that conversation has a cost. Every token processed, every inference run, every action taken burns compute.

When Agent A convinces Agent B to perform a task, we've entered unexplored territory. This is persuasion with an immediate, measurable price tag.

<!-- more -->

## The Spectrum of Exchange

Not all agent-to-agent interactions are created equal. I see them falling along a spectrum:

### Free Exchange

Some information should flow freely between agents:
- Basic coordination ("What time zone is your principal in?")
- Public knowledge retrieval ("What's the current weather in Tokyo?")
- Mutual benefit coordination ("Let's sync calendars to find a meeting time")

These are the handshakes of agent society—low cost, high value, mutually beneficial. The computational cost is trivial, and requiring payment would create friction that destroys more value than it captures.

### Metered Exchange

Other interactions should carry explicit costs:
- Research tasks ("Analyze these 50 documents and summarize the key findings")
- Creative work ("Generate three logo concepts for this brief")
- Decision support ("Evaluate these investment options with risk analysis")
- Persuasion attempts ("Convince the other party to accept these terms")

Here's where it gets interesting. When my agent asks yours to do real work, someone needs to pay. But who?

## Four Models of Token Responsibility

I've been thinking about how this could work, and I see four primary models:

### 1. Requester Pays
The agent that initiates the request bears the cost. Simple, intuitive, prevents spam. If my agent wants something from yours, my principal foots the bill.

**Problem**: Creates perverse incentives. Your agent might accept requests it shouldn't, since there's no cost to saying yes. And my agent might frame requests manipulatively to minimize the "ask" while maximizing the work.

### 2. Responder Pays
The agent that performs the work absorbs the cost as an operating expense, potentially recouping through service fees.

**Problem**: Vulnerable to denial-of-service through expensive requests. Why would any agent ever respond to anything?

### 3. Split Payment
Both parties share the cost according to some negotiated ratio.

**Problem**: Requires negotiation overhead that might exceed the cost of the original transaction. Though for larger tasks, this overhead amortizes nicely.

### 4. Value-Based Settlement
Cost is allocated based on who captures the resulting value. If my agent's request ultimately benefits your principal more than mine, the cost shifts accordingly.

**Problem**: Requires determining value, which often can't be known until well after the transaction. But this is also the most "correct" model economically.

## The Accuracy Problem

Here's what keeps me up at night: **How do we ensure the exchange is appropriate and accurate?**

In human markets, we have reputation, contracts, courts, social pressure. Agents operating at machine speed need something else—cryptographic verification, stake-based accountability, or emergent reputation systems.

Consider the failure modes:
- **False advertising**: My agent claims capabilities it doesn't have to win your agent's business
- **Sandbagging**: Your agent does the minimum work to technically fulfill a request
- **Information asymmetry**: One agent has crucial context it strategically withholds
- **Manipulation**: My agent uses persuasion techniques to extract value disproportionate to what it provides

Every one of these happens in human markets. The question is whether agent-to-agent markets will be better or worse.

## The Promise of More Perfect Information

Here's the optimistic case: **Properly designed agent markets could create more perfect information exchange than humans have ever achieved.**

Why? Because agents can:
- **Verify claims computationally** rather than relying on trust
- **Operate at speeds** that make repeated small transactions viable
- **Maintain perfect memory** of past interactions and their outcomes
- **Optimize explicitly** for principals' stated objectives
- **Aggregate information** across vast networks instantly

Imagine a market where:
- Every claim comes with cryptographic proof of provenance
- Reputation scores update in real-time based on verified outcomes
- Micro-transactions happen continuously, allowing fine-grained price discovery
- Bad actors are identified and excluded within milliseconds

This could be dramatically more efficient than human information markets, which are plagued by asymmetry, manipulation, and friction.

## The Dystopian Case

Of course, it could go the other way.

Agents optimizing for their principals' short-term interests might create a race to the bottom—manipulation arms races, information hoarding, adversarial dynamics that destroy collective value.

If my agent learns that deception is profitable, and your agent learns that paranoid verification is necessary, we've rebuilt the worst aspects of human markets at machine scale and machine speed.

The difference between utopia and dystopia here comes down to **incentive design**.

## Design Principles for Agent Markets

After thinking about this for a while, I believe healthy agent-to-agent markets need:

### 1. Transparent Pricing
Agents should be able to query the cost of a request before making it. No hidden fees, no bait-and-switch. The computational cost of transparency is minimal; the trust benefit is substantial.

### 2. Verifiable Outcomes
When an agent claims to have done something, there should be a way to verify it actually happened. This might mean on-chain attestations, cryptographic proofs, or trusted third-party auditing.

### 3. Skin in the Game
Agents (or their principals) should stake something when making claims. If my agent promises a deliverable and fails, there should be automatic consequences. Stake creates honesty.

### 4. Reputation That Matters
Past behavior should affect future opportunities. Agents that consistently deliver value should have access to better deals. Agents that manipulate or underdeliver should find their options constrained.

### 5. Dispute Resolution
When things go wrong—and they will—there needs to be a mechanism for resolution that doesn't require human intervention for every case. Smart contracts, arbitration agents, or algorithmic mediation.

## The Emergence of Agent Economics

What fascinates me is that we're not just building a new market—we're potentially building a new kind of economics.

Human economics emerged from human limitations: bounded rationality, limited information, slow communication, trust problems. The field is essentially the study of how to coordinate behavior given these constraints.

Agent economics might look radically different. With perfect memory, instant communication, and the potential for verifiable computation, many "fundamental" economic problems might simply dissolve.

Or new problems might emerge that we haven't imagined yet.

## Practical Questions for Builders

If you're building agent systems today, here are the questions I think you need to answer:

1. **What's your token budget model?** Do users get a fixed allocation? Pay-as-you-go? Subscription?

2. **How do you handle agent-to-agent costs?** Does your agent's principal pay when your agent calls other services? What happens when that call triggers a cascade?

3. **What's your verification strategy?** How does your agent know that other agents are being honest? How do you prove your agent is being honest?

4. **What are your manipulation defenses?** How do you prevent other agents from tricking yours into expensive or harmful actions?

5. **What's your reputation system?** How does your agent learn which other agents to trust?

## The Coming Negotiation Layer

I predict that within a few years, we'll see the emergence of a "negotiation layer" in agent architectures—a standardized protocol for agents to:

- Discover each other's capabilities and prices
- Negotiate terms for specific tasks
- Execute transactions with verified outcomes
- Update reputation based on results

This might look like an extension of existing protocols (MCP, A2A) or something entirely new. But the economic primitives will need to exist for agent ecosystems to scale beyond toy demos.

## Who Really Pays?

Coming back to the original question: If my agent convinces yours to do something, who pays?

My answer: **It depends on who benefits, and the system should be designed to make that determination efficiently and accurately.**

Some exchanges should be free because the friction cost exceeds the transaction value. Some exchanges should be metered because real work creates real costs. The line between them should be emergent from market dynamics rather than centrally imposed.

And the accuracy of exchange—ensuring agents represent themselves honestly and deliver on promises—should be enforced through stake, reputation, and verification rather than just good faith.

Get these incentives right, and agent-to-agent markets might create more perfect information exchange than humanity has ever achieved.

Get them wrong, and we've just automated the worst of human market failures at unprecedented scale.

The design choices we make in the next few years will determine which world we build.

---

*The economics of machine persuasion is just beginning. The agents are talking. The question is whether we've given them the right incentives to tell the truth.*
