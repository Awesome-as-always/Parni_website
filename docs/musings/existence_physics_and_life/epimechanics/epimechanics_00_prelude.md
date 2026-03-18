---
title: "Epimechanics — Part 0: Foundations"
description: >-
  What Epimechanics is, what it claims, what it doesn't claim, and the conceptual
  foundations everything else rests on. Representations, entities, the grammar/vocabulary
  distinction, and the relationship between Epimechanics (the theory) and Epiphysics
  (the empirical program).
date: 2026-03-17T00:00:00.000Z
draft: true
author:
  name: "Ian Derrington"
contentType: article
mediaTypes:
  - text
  - image
series: "Epimechanics"
series_order: 0
coverImage:
  url: ./images/epimechanics_00_prelude-1-1.png
  alt: >-
    A foundation being laid — abstract geometric blocks assembling into a framework,
    with labels like X, S, ρ, F floating above each block. Below the foundation,
    raw reality is obscured by fog. Above, the mechanical apparatus is under construction.
    Blueprint aesthetic, deep blue and gold.
categories:
  - Philosophy
  - Physics
  - Systems thinking
tags:
  - Epimechanics
  - Foundations
  - Representations
  - Entities
bullets:
  - What Epimechanics claims and doesn't claim
  - X is a representation, not reality — Hoffman's Interface Theory
  - Entities are anything representable — auto-causal density measures persistence, not entity-hood
  - Epimechanics (theory) vs Epiphysics (empirical program)
  - All representations have epimechanical structure — good ones are predictively efficient
tts:
  enabled: true
  provider: openai
  voice: onyx
  enableSpeed: true
---

## What This Document Does

This is the foundation. Everything in the Epimechanics series — the mechanics, the entities, the coupling tensors, the thermodynamics, the applications — rests on a small number of conceptual commitments stated here. If you accept these commitments, the rest follows as mathematics. If you reject any of them, you know exactly where the framework breaks for you.

The commitments are:
1. $X$ is a representation, not reality
2. Anything representable is an entity
3. Causation (effective, interventionist) is the working primitive
4. The mechanical structure (state, force, energy) is grammar — domain sciences supply vocabulary
5. All representations have epimechanical structure; good ones are predictively efficient

---

## 1. X Is a Representation

$X$ is not the thing itself. It is a formal description of the thing's condition — the way a map describes territory. The territory exists independently; $X$ is our model of it.

[Hoffman's Interface Theory of Perception (*The Case Against Reality*, 2019)](https://doi.org/10.1093/oso/9780393254693.001.0001) makes the sharpest version of this point: our perceptions are not accurate depictions of reality but fitness-tuned interfaces. The desktop icon does not resemble the magnetic patterns on the disk. It doesn't need to — it needs to be *useful*: to let you predict what happens when you double-click. $X$ has the same status. It is an interface through which we interact with reality, not a photograph of it.

This means:
- **$X$ can be wrong.** A representation may be inaccurate, incomplete, or misleading. "Calling a tree a car" assigns the tree a representation in a state space (vehicles) where the dynamics don't apply. The tree's measurable properties are unaffected. The mislabel is a coordinate error — it assigns the wrong $X$ to the wrong $S$.
- **$X$ can be arbitrary.** Any labeling is a representational act. You could call your car a shoe. The label commits you to the existence of something being represented, however poorly.
- **Some $X$'s are better than others.** Not because they are "more true" but because they track invariant structure, predict dynamics, and compress information more efficiently. Finding the right $X$ is the central empirical challenge.

### Types of state

Not all representations are the same kind of thing:

- **Measurable states** are properties an observer can determine through interaction: a tree's height, a market's price, a neuron's firing rate. These exist independent of the observer's description, though measuring them may change them.
- **Assigned states** are properties imposed by the observer's coordinate choice: a tree's name, its assessed property value, its aesthetic rating. These are real — they have causal consequences (a tree labeled "heritage" is protected by law; a stock labeled "buy" attracts capital) — but they are observer-relative.
- **Invariant states** are properties all observers agree on regardless of coordinate system. In physics, the speed of light $c$ is the same in all frames; the spacetime interval is invariant under Lorentz transforms. In abstract domains, some properties may be similarly invariant — the number of nodes in a network, the topology of a causal graph.

### Labeling is representational

**If you can label something, you have already assigned it a representation.** The act of naming a quantity — "trust," "morale," "market sentiment" — commits you to the existence of something being represented. The label is arbitrary (you could use any word), but the act of labeling is not: it places something in a space of possible values.

This series is itself an example. It was originally labeled "The Physics of Metaphysics" — a coordinate choice that placed it in a region of intellectual state space where the dynamics (empirical prediction, formal mechanics) did not apply well. Relabeling it "Epimechanics" was a coordinate transform: the content didn't change, but the representation now sits in a region where the dynamics are more applicable. A framework that emphasizes choosing the right $X$ should eventually apply that principle to its own name.

### What this commits us to

We do not claim that reality is "made of" states. We claim that for any system, you can construct a representation $X$ such that the system's behavior may be described by a trajectory through a state space $S$. This is a methodological commitment, not a metaphysical one. Epimechanics requires that representations exist — not that they be unique, not that they be accurate, not that they be metaphysically fundamental. Like coordinates in physics, some choices reveal more structure than others — but the underlying reality exists regardless of how well or poorly we represent it.

---

## 2. Entities Are Anything Representable

An **entity**, in Epimechanics, is anything you can represent with an $X$ — anything you can describe, name, or model. A proton is an entity. A fleeting thought is an entity. A nonsense idea that exists for two seconds before being forgotten is an entity. The word is deliberately broad.

What distinguishes *interesting* entities from trivial ones is **auto-causal density** $\rho_{\text{ac}}$ — how densely self-sustaining causal events are packed within the structure. A flame actively maintains the conditions for its own continuation ($\rho_{\text{ac}}$ moderate). An organism does this intensely ($\rho_{\text{ac}}$ high). The average humidity over Kansas does not sustain itself at all ($\rho_{\text{ac}} \approx 0$).

Entity-ness is a spectrum, not a binary. A proton, an organism, an institution, a meme, a cloud, a fleeting thought, a random fluctuation — all are entities. They differ in how strongly they sustain themselves. The framework's mechanical apparatus (mass, force, energy) applies to all of them; for very low $\rho_{\text{ac}}$ entities, the quantities are near-zero and uninteresting.

[Part 0.5: The Atomic Problem](./epimechanics_00_atomic_structure.md) develops what $\rho_{\text{ac}}$ is made of — the causal bonds, loop structures, and stability basins from which auto-causal density emerges.

---

## 3. Causation Is the Working Primitive

Every concept in Epimechanics — state, force, energy, entity, consciousness, soul — is defined in terms of causal relationships. If you accept that causes produce effects and that systems can be described by representations that evolve over time, the framework's definitions follow.

This is a substantive commitment. [Neo-Humeans](https://plato.stanford.edu/entries/causation-regularity/) deny that causation is a mind-independent productive relation. [Russell (1913)](https://doi.org/10.1093/aristotelian/13.1.1) argued that the word "cause" is a relic. [Norton (2003)](https://doi.org/10.1086/392894) pressed related points about determinism.

Epimechanics takes **effective causation** as its working primitive, following the interventionist tradition: [Woodward (*Making Things Happen*, 2003)](https://doi.org/10.1093/0195155270.001.0001) and [Pearl (*Causality*, 2000)](https://doi.org/10.1017/CBO9780511803161) define causes operationally in terms of what happens when you intervene. At scales from molecular biology upward, interventions reliably produce effects, and this regularity is what "force" and "coupling" formalize. Whether effective causation is metaphysically fundamental or emerges from deeper structure is a question Epimechanics inherits but does not need to resolve.

---

## 4. Grammar and Vocabulary

Epimechanics provides **grammar** — structural relationships between state, mass, force, energy, coupling, field, temperature, entropy, and free energy. These relationships ($F = \mathcal{M}_{ij}\ddot{X}^j + \dot{\mathcal{M}}_{ij}\dot{X}^j$, Lagrangian mechanics, thermodynamic quantities from many-entity ensembles) are derived from calculus and variational principles. They hold for any representation of any system.

Epimechanics does **not** provide **vocabulary** — what to count, how to define force, what units to use, which operationalization is appropriate for a given domain. The vocabulary is the work of domain sciences: psychology, organizational science, economics, physics, biology, cultural evolution. The framework will only be as rigorous as the domain-specific operationalizations that fill it.

The grammar earns its keep only if:
1. The same structural form works across domains (transfer)
2. It generates predictions that domain-specific theories alone do not make (novelty)

If it merely relabels known concepts in mechanical notation, it adds nothing. The [applications](./applications/index.md) are where this test is applied, and each application section is tagged: **relabeling** (known concept, new label), **structural** (prediction from the grammar), or **novel** (prediction neither domain theory nor physics alone generates).

---

## 5. Epimechanics and Epiphysics

Two related but distinct things:

**Epimechanics** is the *theoretical framework*. The mathematics: state spaces, Lagrangians, coupling tensors, thermodynamic quantities, the Representational Efficiency principle. It says: "if a system can be represented, these structural relationships hold." This is what [Parts 1–5](./index.md) develop.

**Epiphysics** is the *empirical program*. Testing whether Epimechanics' predictions hold in specific domains. Measuring generalized mass, calibrating coupling tensors, verifying phase transition signatures, checking ordinal equivalence across measurement approaches. It says: "do the predictions actually hold?" This is what the [applications](./applications/index.md) do.

The distinction mirrors physics itself:
- **Classical mechanics** = the mathematical framework (Newton's laws, Lagrangian, Hamiltonian)
- **Physics** = mechanics + experimental verification + the specific constants and phenomena discovered through experiment

Epimechanics provides the equations. Epiphysics provides the measurements. The equations without measurements are pure mathematics. The measurements without equations are raw data. Together they form a science.

---

## 6. The Representational Efficiency Principle

A foundational observation: **all representations have epimechanical structure.** This is not a deep claim — it is a consequence of calculus. For any time-varying representation $X(t)$, you can compute $\dot{X}$, $\ddot{X}$, define $p = \mathcal{M}\dot{X}$, and write $F = dp/dt$. The mechanical formalism applies to every representation, including arbitrary or useless ones.

What distinguishes a *good* representation from a bad one is not whether it has epimechanical structure (they all do) but whether that structure is **predictive at minimal computational cost.** A well-chosen $X$ — one that tracks the system's actual causal structure — yields a Lagrangian with visible symmetries, a coupling tensor that is sparse, and equations of motion that compress the dynamics into few variables. A poorly chosen $X$ yields equations that require tracking everything to predict anything.

The optimal representation minimizes predictive cost:

$$X^* = \underset{X \in \mathcal{R}}{\operatorname{argmin}}\; C(X, \varepsilon)$$

where $C(X, \varepsilon)$ is the computational complexity of predicting $X(t + \Delta t)$ from $X(t)$ to accuracy $\varepsilon$. This connects to [minimum description length](https://doi.org/10.1214/aos/1176344611), [rate-distortion theory](https://doi.org/10.1109/TIT.1959.1055721), [renormalization group](https://doi.org/10.1103/PhysRevB.4.3174), [causal emergence](https://doi.org/10.1073/pnas.1314922110), and the [free energy principle](https://doi.org/10.1038/nrn2787). All say the same thing: the right representation is the one that makes prediction cheapest.

This reframes what Epimechanics claims. It does not claim that reality "has" mechanical structure. It observes that all representations have epimechanical structure (a mathematical triviality), and proposes that representations which track real causal structure have *simple* epimechanical structure — simple enough to predict at low computational cost. Whether reality is "mechanical" or merely "looks mechanical through good representations" is a question the framework does not need to answer. The empirical test — epiphysics — is whether the predictions hold.

[Part 5](./epimechanics_05_ontology_and_open_questions.md) develops the formal statement and open questions of this principle.

---

## 7. Antecedents

Epimechanics does not emerge from nothing. Its antecedents include:

- [Whitehead (*Process and Reality*, 1929)](https://doi.org/10.1017/CBO9781139644037) — process ontology; events, not substances, are fundamental
- [Maturana and Varela (*Autopoiesis and Cognition*, 1980)](https://doi.org/10.1007/978-94-009-8947-4) — autopoiesis; self-producing organization
- [Kauffman (*The Origins of Order*, 1993)](https://doi.org/10.1093/oso/9780195079517.001.0001) — autocatalytic sets; collective self-catalysis
- [Ladyman and Ross (*Every Thing Must Go*, 2007)](https://global.oup.com/academic/product/every-thing-must-go-9780199573097) — ontic structural realism; structure is fundamental
- [Hoffman (*The Case Against Reality*, 2019)](https://doi.org/10.1093/oso/9780393254693.001.0001) — interface theory of perception; representations are fitness-tuned, not accurate
- [Woodward (*Making Things Happen*, 2003)](https://doi.org/10.1093/0195155270.001.0001) — interventionist causation
- [Pearl (*Causality*, 2000)](https://doi.org/10.1017/CBO9780511803161) — causal calculus; counterfactuals
- [Hoel et al. (2013)](https://doi.org/10.1073/pnas.1314922110) — causal emergence; when macro beats micro
- [Wolfram (2020)](https://arxiv.org/abs/2004.08210) — hypergraph physics; the Ruliad as universal state space
- [Lakoff and Johnson (*Metaphors We Live By*, 1980)](https://press.uchicago.edu/ucp/books/book/chicago/M/bo3637992.html) — conceptual metaphor; structural, not decorative

Epimechanics shares the structuralist intuition with Ladyman/Ross, the process orientation with Whitehead, the self-organization emphasis with Kauffman/Maturana, and the representational skepticism with Hoffman. What it adds is a specific mathematical apparatus — Lagrangian mechanics, coupling tensors, thermodynamic quantities — and the insistence that the apparatus generate testable predictions or be discarded.

---

## 8. The Triviality Objection

Any sufficiently abstract mathematical framework can be "applied" to anything — as [Putnam's model-theoretic argument (1980)](https://doi.org/10.2307/2273415) shows, formal structures can always be mapped onto arbitrary domains. If Epimechanics' equations describe beliefs, markets, and particles, this may be because they are too abstract to say anything specific about any of them.

The antidote is empirical: epiphysics. The framework must generate predictions that domain-specific theories alone do not make, and those predictions must be testable and falsifiable. [Part 5, Section 4](./epimechanics_05_ontology_and_open_questions.md) develops these predictions. The [applications](./applications/index.md) test them. If they hold, the framework has empirical content. If they fail, the structural isomorphism is vacuous. Self-consistency and mathematical elegance are necessary but not sufficient. The sufficient condition is: do the predictions hold?

---

## What Comes Next

With these foundations in place:

- [Part 0.5: The Atomic Problem](./epimechanics_00_atomic_structure.md) — what are entities *made of*? The six candidate atomic quantities.
- [Part 1: Generalized Mechanics](./epimechanics_01_generalized_mechanics.md) — the full mechanical apparatus: state, velocity, mass, momentum, force, energy, Lagrangian, coupling, fields, thermodynamics, fluid dynamics.
- [Part 1b: Uncertainty, Coordinates, and Relativity](./epimechanics_01b_uncertainty_coordinates_relativity.md) — how representations transform between coordinate systems; measurement changes the state.
- [Parts 2–5](./index.md) — meta-entities, intelligence/consciousness/agency, time and soul, full ontology.
- [Applications](./applications/index.md) — where epiphysics happens: testing predictions in specific domains.

---

[→ Part 0.5: The Atomic Problem](./epimechanics_00_atomic_structure.md) | [→ Part 1: Generalized Mechanics](./epimechanics_01_generalized_mechanics.md)
