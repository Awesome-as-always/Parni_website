---
title: "The What/Why/How Framework: Rethinking Software Development Hierarchy"
date: 2025-03-17
description: "A fundamental framework for understanding software development: Requirements are what, Results provide why, Code is how. Why this hierarchy matters for building better software."
draft: true
contentType: "article"
categories:
  - "Technology"
  - "Software Development"
  - "Project Management"
tags:
  - "development-frameworks"
  - "requirements-analysis"
  - "software-architecture"
  - "project-methodology"
  - "development-philosophy"
mediaTypes:
  - "text"
coverImage:
  url: "./images/what_why_how_framework-3.png"
  alt: "A sophisticated architectural diagram showing three elegant pillars or layers of modern software development. The top layer labeled 'WHAT (Requirements)' features clean, minimalist icons representing user needs and business outcomes in soft blues. The middle layer 'WHY (Results)' shows beautiful data visualizations, charts, and success metrics in warm golds. The bottom layer 'HOW (Code)' displays elegant programming interfaces with flowing syntax and clean architecture in cool grays and whites. Professional, architectural style with subtle connections between layers and modern typography."
  caption: "The foundational hierarchy of software development"
bullets:
  - "Why the sequence of What→Why→How matters in development"
  - "How Requirements define scope without implementation details"
  - "Why Results justify investment and guide priorities"
  - "When Code becomes the creative expression of solutions"
shareBlurbs:
  facebook: >-
    Software development chaos often comes from mixing up the basic order: 
    Requirements are WHAT we need to build, Results explain WHY it matters, and Code 
    is HOW we implement it. Most failed projects break this order - they jump 
    straight to coding without understanding what they're building or why it's valuable. 
    This simple framework could save your next project from scope creep, feature bloat, 
    and confused stakeholders. When you separate what, why, and how, everything becomes clearer.
  linkedin: >-
    Software Leaders: 90% of project failures follow the same backwards pattern - they jump straight to HOW without understanding WHAT or WHY.
    
    The most successful projects follow a hierarchy that seems obvious but most teams violate: 
    Requirements → Results → Code. WHAT you're building, WHY it matters, HOW to implement.
    
    🎯 The What/Why/How Framework:
    
    📋 REQUIREMENTS = WHAT
    • Define scope and boundaries (implementation-agnostic)
    • Specify desired outcomes, not technical solutions
    • Create measurable acceptance criteria
    • Focus on business needs, not your favorite technology
    
    📊 RESULTS = WHY  
    • Justify investment with specific business metrics
    • Provide measurable success criteria
    • Guide feature prioritization through value analysis
    • Connect every line of code to business impact
    
    💻 CODE = HOW
    • Implement creative solutions to well-defined problems  
    • Express architectural decisions based on clear requirements
    • Optimize for the outcomes that actually matter
    • Evolve through iteration with purpose, not just activity
    
    ⚠️ The backwards pattern that kills projects:
    - "Let's build with React/Kubernetes/GraphQL" (HOW-first thinking)
    - Features built without understanding their business value
    - Technical complexity mistaken for business importance
    - Implementation details driving requirements instead of serving them
    
    💡 Why this sequence prevents project failure:
    - Stable requirements dramatically reduce expensive rework
    - Clear value propositions get stakeholders aligned
    - Code quality improves when developers understand purpose
    - Teams make better technical decisions with business context
    
    The best software goes beyond being well-coded - it's built on clear requirements 
    and proven value. Master the WHAT/WHY/HOW sequence and watch project 
    success rates transform.
    
    How do you prevent your teams from jumping to implementation too early?
    #SoftwareDevelopment #ProjectManagement #RequirementsEngineering #TechLeadership

    - i -

    Do you think this is useful or interesting? Let other's know with a 👍, repost ♻️, and let others know your thoughts with a comment 💭!
  twitter: >-
    Software development hierarchy: Requirements = WHAT we build, Results = WHY it matters, Code = HOW we implement. Most failed projects get this backwards. Master the sequence. #SoftwareDevelopment #TechLeadership
  twitter_thread:
    - "🧵 Thread: The What/Why/How framework that could save your next software project 1/7"
    - "Requirements = WHAT we need to build. Results = WHY it's valuable. Code = HOW we implement it. Simple hierarchy, but most teams get it backwards. 2/7"
    - "📋 WHAT (Requirements): Define scope, specify outcomes, create acceptance criteria. Focus on business needs, NOT technical solutions. Stay implementation-agnostic. 3/7"
    - "📊 WHY (Results): Justify investment, provide success metrics, guide prioritization. Connect every feature to measurable business value. No orphaned features. 4/7"
    - "💻 HOW (Code): Implement solutions creatively, handle edge cases, optimize performance. Express architectural decisions. Evolve through iteration. 5/7"
    - "⚠️ Failure patterns: Jumping to code first, building without understanding value, letting implementation drive requirements, confusing complexity with importance. 6/7"
    - "✅ Success pattern: Clear requirements → Justified value → Creative implementation. Each layer informs the next. Code quality improves when purpose is understood. 7/7"
---

The most beautiful software design can fail badly if built on the wrong foundation. After years of watching projects succeed and fail, I've seen that the most successful follow a simple order: **Requirements are what, Results provide why, Code is how.**

This represents more than another development methodology-it's a fundamental way of thinking that separates successful projects from expensive mistakes.

<!-- more -->

## The Hierarchy That Changes Everything

Most software failures aren't technical-they're conceptual. Teams jump straight to implementation without establishing what they're building or why it matters. The What/Why/How framework provides a logical sequence that prevents this common chaos.

### Requirements Are What 📋

**Requirements define what we need to build**, not how we'll build it. They specify desired outcomes, establish boundaries, and create measurable acceptance criteria. The key insight: good requirements are implementation-agnostic.

**Good requirement:**
> "Users must be able to recover their account access within 2 minutes using only their email address, with 99.9% reliability."

**Bad requirement:**
> "Implement OAuth2 with JWT tokens and Redis session storage for authentication."

The first describes what the user needs. The second prescribes how to implement it. Requirements should constrain the problem, not the solution.

#### Characteristics of Strong Requirements

- **Measurable**: Include specific criteria for success
- **User-focused**: Written from the perspective of value delivery
- **Implementation-agnostic**: Don't specify technical solutions
- **Testable**: Allow for clear acceptance criteria
- **Bounded**: Define what's included and what's not

### Results Provide Why 📊

**Results justify why we're building something** and provide the metrics to measure success. They connect technical work to business value and guide prioritization decisions. Without clear results, features become orphaned code that nobody knows how to evaluate.

**Strong result statement:**
> "Reducing account recovery time from 24 hours to 2 minutes will decrease support tickets by 40% and improve user retention by 15%, based on our analysis of user behavior after password resets."

Results answer critical questions:
- What business metric will improve?
- How will we measure success?
- What's the expected impact magnitude?
- Why is this more important than other features?

#### The Results-Driven Development Process

1. **Identify the business problem** or opportunity
2. **Quantify the current state** with baseline metrics
3. **Define success criteria** with specific targets
4. **Estimate the impact** of achieving those targets
5. **Prioritize based on** value/effort ratios

### Code Is How 💻

**Code is how we implement solutions** to well-defined problems with clear value propositions. When requirements and results are solid, coding becomes a creative exercise in solving interesting technical challenges.

Code expresses:
- **Architectural decisions** based on requirements
- **Creative solutions** to complex problems
- **Performance optimizations** for scale
- **Edge case handling** for robustness
- **Maintainability choices** for long-term health

#### The Liberation of Clear Purpose

When developers understand both what they're building and why it matters, they make better technical decisions. Instead of over-engineering or cutting corners blindly, they can optimize for what actually matters.

Consider authentication again:
- **What**: Users recover access in 2 minutes via email
- **Why**: Reduce support costs and improve retention
- **How**: Maybe OAuth2 with JWT, or maybe passwordless magic links, or maybe biometric authentication-the choice depends on user context, security requirements, and technical constraints

## Common Anti-Patterns That Break the Hierarchy

### The "Jump to Code" Anti-Pattern

**Symptom**: Teams start implementing before understanding requirements
**Result**: Endless scope changes, feature creep, frustrated stakeholders
**Fix**: Force requirements documentation before any code is written

### The "Build It and They Will Come" Anti-Pattern

**Symptom**: Building features without understanding their value
**Result**: Wasted effort on unused features, unclear priorities
**Fix**: Every feature must have measurable success criteria

### The "Requirements as Implementation" Anti-Pattern  

**Symptom**: Requirements specify technology choices instead of outcomes
**Result**: Premature technical decisions, inflexible architecture
**Fix**: Separate what from how in all requirement documents

### The "Results as Vanity Metrics" Anti-Pattern

**Symptom**: Measuring activity instead of impact
**Result**: Busy work that doesn't move business metrics
**Fix**: Connect every metric to revenue, cost savings, or user satisfaction

## Real-World Application: The E-commerce Search Story

Let me illustrate with a real project that followed this framework successfully:

### What (Requirements)
- Users find relevant products within 3 search interactions
- Search handles typos and synonyms automatically  
- Results prioritize in-stock items and user preferences
- Search performance remains under 200ms at scale

### Why (Results)
- Improve conversion rate by 25% (current: 12%, target: 15%)
- Reduce search abandonment by 30% (current: 45%, target: 31%)
- Increase average order value by 15% through better discovery
- Expected annual revenue impact: $2.3M

### How (Code Implementation)
With clear requirements and value proposition, the technical team evaluated options:
- Elasticsearch with custom scoring algorithms
- Machine learning for personalization
- A/B testing framework for continuous optimization
- Caching strategy for performance requirements

The development team could make informed trade-offs because they understood both what success looked like and why it mattered.

## The Psychological Benefits of Sequential Clarity

Following the What/Why/How sequence provides psychological benefits beyond project organization:

### For Stakeholders
- **Confidence**: Clear requirements reduce uncertainty
- **Alignment**: Shared understanding of value and scope
- **Trust**: Measurable results demonstrate progress

### For Developers  
- **Purpose**: Understanding why makes coding more engaging
- **Focus**: Clear requirements prevent scope creep
- **Pride**: Building something valuable feels better than building something complex

### For Organizations
- **Efficiency**: Less rework and confusion
- **Accountability**: Clear metrics for evaluation
- **Learning**: Better post-mortems when results are defined upfront

## Implementing the Framework in Your Team

### Start with Requirements Discipline

1. **Separate requirements meetings** from technical design sessions
2. **Write user stories** that focus on outcomes, not implementation
3. **Review requirements** with non-technical stakeholders first
4. **Validate understanding** by having different people explain the requirements back

### Establish Results Accountability

1. **Connect every feature** to a measurable business metric
2. **Baseline current performance** before building anything new
3. **Set specific targets** with timeframes for achievement
4. **Regular results reviews** to assess actual vs. expected impact

### Elevate Code Quality Through Purpose

1. **Begin technical design** only after requirements and results are clear
2. **Document architectural decisions** in terms of requirements they serve
3. **Code review for alignment** with stated outcomes, not just correctness
4. **Refactor based on** results feedback and changing requirements

## When the Framework Breaks Down

The What/Why/How framework isn't magic-it can fail under certain conditions:

### Requirements Cannot Be Known
Some projects are inherently exploratory. Research projects, proof-of-concepts, and innovation initiatives may need to start with "how" to discover "what." In these cases, treat the framework as iterative: build small experiments to discover requirements and results.

### Results Are Impossible to Measure
Some value is genuinely hard to quantify-developer productivity tools, security improvements, or infrastructure investments. Focus on leading indicators and proxy metrics, but don't abandon the framework entirely.

### Technical Constraints Override Business Logic
Sometimes technical debt or system limitations force implementation decisions that seem to violate requirements. Make these trade-offs explicit and temporary, with plans to address the underlying constraints.

## The Meta-Framework: Evolution Over Time

The What/Why/How framework isn't static. As projects evolve:

- **Requirements become more specific** as we learn from user feedback
- **Results provide data** that influences future requirements
- **Code implementation reveals** new possibilities and constraints

The framework provides structure for this evolution, not a rigid sequence that happens only once.

## Beyond Projects: The Framework as Culture

The most successful technology organizations embed What/Why/How thinking into their culture:

- **Product managers** are responsible for What and Why
- **Engineering leads** translate into How  
- **Everyone** can challenge requirements or results that don't make sense
- **Decisions are documented** in terms of the framework
- **Retrospectives examine** all three levels, not just implementation

## Conclusion: The Foundation of Sustainable Software

Software development is ultimately about solving human problems with technical tools. The What/Why/How framework keeps us grounded in this reality by ensuring we understand the problems before we build the solutions.

When we separate what we're building from why it matters and how we'll implement it, several things happen:

- **Requirements become more stable** because they're not coupled to implementation details
- **Value becomes more obvious** because it's explicitly connected to business outcomes  
- **Code becomes more elegant** because it serves a clear, understood purpose
- **Teams become more aligned** because everyone understands all three levels

The framework isn't revolutionary-it's fundamental. Like any good foundation, it becomes invisible when done right, but its absence is immediately felt when things start to crumble.

The best software transcends being well-coded; it's built on a foundation of clear requirements serving justified value. Master the What/Why/How sequence, and watch your projects transform from technical exercises into value-creating systems that actually solve the problems they were meant to address.

In a world of endless technical possibilities, the problem isn't what we can build-it's understanding what we should build and why it matters. The framework gives us that understanding, one step at a time. 