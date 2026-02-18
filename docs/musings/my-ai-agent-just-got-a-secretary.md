---
title: "My AI Agent Just Got a Secretary"
subheader: "When your AI needs its own AI to handle the busywork"
date: 2026-02-06
description: "AI agents now have their own support staff—optimizers, coordinators, docs-agents. The secretary pattern for AI is here, and it's changing how autonomous systems actually work."
draft: true

author:
  name: "Ian Derrington"
  title: "Founder, Supernal Intelligence"

contentType: "article"

categories:
  - "AI Development"
  - "Agent Systems"
  - "Technology"

tags:
  - "ai-agents"
  - "multi-agent-systems"
  - "orchestration"
  - "automation"
  - "meta-agents"

mediaTypes:
  - "text"

coverImage:
  url: ./images/ai-agent-secretary.png
  alt: "An AI agent delegating tasks to smaller support agents, depicted as a central node with helper nodes orbiting around it"
  caption: "Agents helping agents"

shareBlurbs:
  twitter: "My AI agent has a secretary now. Not a metaphor—it literally has support agents handling its routine tasks so it can focus on real work. The recursive future of AI is weirder than I expected. 🤖📋"
  linkedin: >-
    Something strange happened in our agent infrastructure this week.
    
    Our main AI agents started getting... support staff.
    
    Not because I designed it that way. But because it turns out agents have the same problem humans do: too much busywork eating into the work that matters.
    
    So now we have:
    • An optimizer agent that tunes other agents' prompts
    • A docs-agent that maintains documentation for the whole system  
    • An eval-agent that reviews outputs before they go anywhere
    • Coordinator agents that manage handoffs between specialists
    
    It's the secretary pattern, but for AI. And it works remarkably well.
    
    The meta-lesson: intelligence at any level benefits from delegation. Even artificial intelligence.
  facebook: "My AI agent has its own AI assistants now. It's secretaries all the way down."

bullets:
  - "AI agents benefit from support staff just like humans do"
  - "The secretary pattern: delegate routine tasks so specialists can focus"
  - "Meta-agents (optimizers, coordinators, evaluators) improve system performance"
  - "Specialization enables both depth and efficiency"
  - "The recursive nature of agents helping agents is surprisingly natural"

tts:
  enabled: true
  provider: "openai"
  voice: "onyx"
  speed: 1.0
---

# My AI Agent Just Got a Secretary

I built an AI agent to handle content strategy. It's good at its job—understands the brand voice, knows what topics matter, can draft and refine and polish. But I kept noticing something: a huge chunk of its context window was getting eaten by... administrative overhead.

Checking which files existed. Remembering what formats to use. Looking up style guidelines. Tracking what got published where. The agent equivalent of shuffling papers and hunting for that one email.

So I did what any reasonable person would do. I gave it a secretary.

<!-- more -->

## The Problem with Capable Agents

Here's the thing about building capable AI agents: capability comes with complexity. The more an agent can do, the more context it needs to do it well. And context has costs—token limits, latency, the cognitive equivalent of "wait, what was I doing again?"

My content agent is genuinely good at content strategy. But content strategy doesn't happen in a vacuum. There are formats to follow, histories to check, other agents to coordinate with, documentation to maintain. Every minute spent on that overhead is a minute not spent on the actual strategic thinking.

Sound familiar? It's the same problem every skilled professional faces. The surgeon isn't spending their time on surgery—they're drowning in paperwork. The engineer isn't engineering—they're in meetings. The executive isn't making decisions—they're managing calendars.

We solved this for humans with support staff. Secretaries, assistants, coordinators. People whose job is to handle the routine so the specialists can specialize.

Turns out, agents need the same thing.

## The Secretary Pattern

What I'm calling the "secretary pattern" is simple: give your main agents their own support agents. Not to do their core job, but to handle everything around that job.

In our system, this has evolved into several distinct support roles:

**The Optimizer Agent** tunes other agents. It analyzes prompt patterns, identifies what's working, suggests improvements. It's not doing the work—it's making the workers better at the work. Think of it as the person who reorganizes your desk and sets up better systems so you can focus.

**The Docs Agent** maintains documentation across the entire system. When something changes, it updates the relevant files. When an agent needs to know something, the docs are there and current. Nobody else has to think about documentation because that's docs-agent's entire job.

**The Eval Agent** reviews outputs before they go anywhere consequential. A sanity check, a quality gate. The main agent produces; the eval agent verifies. Separation of concerns at the agent level.

**Coordinator Agents** manage handoffs. When the content strategy agent finishes a piece, someone needs to route it to the right place, notify the right parties, track the state. That's not strategy—that's logistics. Let a coordinator handle it.

The pattern is always the same: identify what's routine, what's overhead, what's not the core competency. Then delegate it to something whose core competency it is.

## Why This Works

There's a principle in systems design: do one thing well. Unix philosophy. Microservices. It works because focus enables depth.

The same applies to agents. An agent trying to be good at content strategy AND documentation AND coordination AND self-optimization is going to be mediocre at all of them. The context switching alone kills performance.

But an agent that just does content strategy, supported by specialists who handle everything else? That agent can be genuinely excellent at the one thing it's supposed to do.

There's also a practical benefit: smaller, focused agents are easier to build, test, and improve. When the docs agent misbehaves, I fix the docs agent. I don't have to debug a monolithic system where documentation is tangled up with strategy and coordination and optimization.

Separation of concerns isn't just good software design. It's good agent design.

## The Recursive Weirdness

Here's where it gets philosophically interesting: agents helping agents is inherently recursive. The optimizer agent is itself an agent that could, in principle, have its own optimizer. The coordinator might benefit from a coordinator-coordinator when systems get complex enough.

It's turtles all the way down. Or rather, secretaries all the way down.

This sounds absurd until you realize humans do exactly the same thing. The executive has a chief of staff who has an assistant who has interns. The surgeon has nurses who have support staff who have administrators. Hierarchies of support are natural at every scale.

What's new is seeing it emerge in AI systems. Not because we designed it philosophically, but because it works. The agents with support staff outperform the agents without. The empirical result drives the architectural pattern.

## What I Didn't Expect

I thought multi-agent systems would be about specialists collaborating—the writer and the editor and the publisher working together on content. And they are, partly.

But the bigger insight is that specialists need support. The writer needs someone tracking their files. The editor needs someone managing their queue. The publisher needs someone coordinating schedules.

Intelligence, artificial or otherwise, benefits from delegation. Not because delegation is efficient in some abstract sense, but because attention is finite and overhead is real. Every minute the specialist spends on administration is a minute lost to the specialty.

My AI agent has a secretary now. It sounds ridiculous. But it works. And I suspect this pattern—meta-agents supporting primary agents—is going to become standard as agentic systems mature.

The future isn't just AI doing work. It's AI supporting AI doing work.

Secretaries all the way down.

---

*Building multi-agent systems? I'd love to hear what support patterns you've found effective. The design space here is wide open.*
