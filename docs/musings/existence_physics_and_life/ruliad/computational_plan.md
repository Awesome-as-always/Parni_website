# Computational Plan: GPU-Accelerated Ruliadic Exploration
### Supporting the Complexity RG Research Programme

*Status: Actionable plan — tools identified, milestones defined*
*Complements: [ideas.md](./ideas.md) — theoretical framework*

---

## Objective

Build a computational pipeline to:
1. Enumerate large families of hypergraph rewriting rules
2. Evolve each rule on GPU in parallel
3. Measure coarse-grained observables at multiple scales (the Complexity RG)
4. Identify fixed points — candidate physical constants
5. Test foliation invariance of those fixed points

This directly supports **Phase 2** (Formalize the Complexity RG) and **Phase 4** (Map to Known Constants) of the research programme.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Rule Enumeration                      │
│   Generate / sample hypergraph rewriting rule families   │
│   Parameterize by Langton lambda, rule size, arity       │
└──────────────────────┬──────────────────────────────────┘
                       │ batched rule tensors
                       ▼
┌─────────────────────────────────────────────────────────┐
│              GPU-Parallel Evolution Engine                │
│   JAX vmap over rule families                            │
│   Sparse adjacency matrix representation                 │
│   Each rule instance evolves independently               │
│   Configurable: steps, graph size, initial conditions    │
└──────────────────────┬──────────────────────────────────┘
                       │ evolution histories
                       ▼
┌─────────────────────────────────────────────────────────┐
│              Coarse-Graining / Complexity RG              │
│   Multi-scale observable extraction:                     │
│   - Causal event density (energy proxy)                  │
│   - State-space accessibility / entropy density          │
│   - Coherence length / correlation functions             │
│   - Graph curvature (Ollivier-Ricci)                     │
│   Pooling at 2x, 4x, 8x, ... scales                     │
└──────────────────────┬──────────────────────────────────┘
                       │ scale-dependent observables
                       ▼
┌─────────────────────────────────────────────────────────┐
│                  Fixed-Point Detection                    │
│   Identify ratios that stabilize across scales           │
│   Cluster rules by attractor basin                       │
│   Map attractor geometry (fractal dimension?)            │
└──────────────────────┬──────────────────────────────────┘
                       │ candidate constants
                       ▼
┌─────────────────────────────────────────────────────────┐
│               Foliation Invariance Filter                │
│   Vary causal foliation (time-slicing strategy)          │
│   Retain only fixed points stable across all foliations  │
│   Compare survivors against known physical constants     │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Stack

| Layer | Tool | Why |
|-------|------|-----|
| Rule evolution (grid CA) | **[CAX](https://github.com/maxencefaldor/cax)** | JAX, vmap-native, 2000x speedup, ICLR 2025 |
| Rule evolution (hypergraphs) | **[wolfram-model](https://pypi.org/project/wolfram-model/)** (CPU validation) + custom JAX sparse engine (GPU) | Only Python hypergraph rewriting package |
| Batched graph ops | **[Jraph](https://github.com/google-deepmind/jraph)** | JAX GraphsTuple, vmap-compatible |
| Sparse GPU linear algebra | **jax.experimental.sparse** (BCOO) | vmap + jit + GPU; sparse matmul |
| Rule-space parameterization | **[CellPyLib](https://github.com/lantunes/cellpylib)** | Langton lambda, entropy measures |
| Rule-space search | **[Leniax](https://github.com/morgangiraud/leniax)** QD engine | Parallel search over 8000+ sims |
| Hypergraph analysis | **[HyperNetX](https://github.com/pnnl/HyperNetX)** | Mature hypergraph data structures |
| Visualization | matplotlib + networkx + wandb | Track experiments at scale |

---

## Milestone Plan

### Milestone 0 — Environment Setup (1-2 days)

**Goal:** Working GPU-accelerated CA pipeline.

```bash
# Environment
conda create -n ruliad python=3.11
conda activate ruliad
pip install jax[cuda12] cax wolfram-model cellpylib jraph hypernetx
pip install matplotlib networkx wandb
```

**Validation:** Run CAX elementary CA example on GPU. Confirm vmap batches 256 rules simultaneously.

**Deliverable:** Notebook reproducing Wolfram's 256 elementary CA classification on GPU in under 60 seconds.

---

### Milestone 1 — Elementary CA Rule-Space Sweep (1-2 weeks)

**Goal:** Reproduce and extend Wolfram's elementary CA classification using GPU-parallel observable extraction.

**Tasks:**
1. Define observable functions over CA evolution histories:
   - Shannon entropy of spatial configuration at time t
   - Mutual information between time steps (temporal correlation)
   - Compression ratio (Kolmogorov complexity proxy via zlib/lz4)
   - Lyapunov exponent (sensitivity to initial condition perturbation)
   - Power spectral density of the space-time pattern

2. Use `jax.vmap` to evolve all 256 elementary rules simultaneously
   - Grid size: 1000 cells, 1000 time steps
   - Multiple random initial conditions per rule (ensemble averaging)

3. For each rule, compute observables at multiple coarse-graining scales:
   - Raw (1x), 2x pooled, 4x pooled, 8x pooled, 16x pooled
   - Track which observable *ratios* stabilize across scales
   - These scale-stable ratios are the 1D analogue of Complexity RG fixed points

4. Classify rules by attractor basin:
   - Cluster in observable-ratio space
   - Compare against Wolfram's 4 classes — do the clusters match?
   - Identify rules at class boundaries (edge of chaos = candidate complex systems)

**Key question answered:** Do coarse-grained observable ratios converge to discrete fixed points across elementary CA rule space? If yes, this validates the Complexity RG concept in the simplest possible setting.

**Deliverable:** Plot of observable-ratio convergence across scales for all 256 rules, colored by Wolfram class.

---

### Milestone 2 — Extend to Larger Rule Spaces (2-3 weeks)

**Goal:** Scale from 256 rules to millions. Use Langton's lambda to parameterize and sweep.

**Tasks:**
1. Totalistic CA: k=2, r=2 (64 rules) → k=2, r=3 (256 rules) → k=3, r=1 (2,187 rules) → k=3, r=2 (~7.6 million rules)
   - Sample uniformly and via Langton lambda stratification
   - CAX + vmap handles batches of ~10,000 rules per GPU pass on A100

2. 2D CA: Extend to 2D outer-totalistic rules (Life-like)
   - 2^18 = 262,144 birth/survival rule variants
   - Measure same observables + 2D-specific: cluster size distribution, percolation threshold

3. Continuous CA (Lenia): Use Leniax QD search
   - Continuous rule parameters → gradient-based search for interesting behaviors
   - Map the boundary between ordered and chaotic in continuous parameter space
   - Does the boundary have fractal structure? (Relates to fractal stability conjecture in ideas.md)

4. Multi-scale observable tracking at each rule:
   - Build the "RG flow" for each rule: observable vector as function of scale
   - Fixed points = where the flow stops changing
   - Attractor basins = which rules flow to the same fixed point

**Key question answered:** Does the number of distinct fixed points remain small even as rule space grows? If yes, universality classes exist — the Complexity RG has genuine fixed points, not just artifacts of small rule spaces.

**Deliverable:** Phase diagram of rule space colored by attractor basin. Fractal dimension estimate of basin boundaries.

---

### Milestone 3 — Hypergraph Rewriting on GPU (3-4 weeks)

**Goal:** Move from grid CA to actual hypergraph rewriting. This is the hard step.

**Tasks:**
1. **Validate with wolfram-model (CPU):**
   - Enumerate simple hypergraph rules: 2-element → 2-element, 2 → 3, 3 → 3
   - For each rule, evolve from standard initial conditions
   - Compute causal graph, measure: causal event density, branching ratio, spatial dimension estimate

2. **Encode rules as sparse matrix operations:**
   - Represent hypergraph state as sparse incidence matrix (nodes x hyperedges)
   - Represent rewrite rule as: (pattern match) → (delete matched edges, insert new edges)
   - Pattern matching: sparse matrix product to find matching subgraphs
   - Rewriting: sparse matrix update (delete rows/cols, insert new ones)
   - Reference: Matrix Graph Grammars framework (Boolean matrix ops)

3. **JAX sparse implementation:**
   ```
   State:    BCOO sparse incidence matrix [nodes, hyperedges]
   Rule:     (pattern: sparse matrix, replacement: sparse matrix)
   Match:    sparse matmul to find candidate sites
   Rewrite:  index update on sparse arrays
   vmap:     batch across rule families
   ```

4. **Benchmark against wolfram-model CPU:**
   - Correctness: same causal graphs for same rules
   - Speed: target 100x+ for batched rules on GPU

**Key challenge:** Subgraph isomorphism (pattern matching) is NP-complete in general. For small patterns (2-3 hyperedges), exhaustive matching via sparse matmul is tractable. For larger patterns, heuristic matching or restriction to specific pattern classes may be needed.

**Deliverable:** JAX function `evolve_hypergraph_batch(states, rules, steps)` that runs on GPU and matches wolfram-model outputs.

---

### Milestone 4 — Complexity RG on Hypergraphs (3-4 weeks)

**Goal:** Define and compute the coarse-graining operator on hypergraph evolution histories.

**Tasks:**
1. **Define coarse-graining operator:**
   - Adapt MERA-style approach: hierarchical grouping of hypergraph nodes
   - At each level, group nearby nodes (by causal distance), replace group with single node
   - Hyperedges connecting within a group → internal (traced out)
   - Hyperedges connecting between groups → renormalized edges
   - This is a hypergraph analogue of block-spin renormalization

2. **Observable extraction at each scale:**
   - Causal event density: (rewrite events per unit causal volume)
   - Entropy density: log of number of accessible states at that scale
   - k_B proxy: ratio of causal event density to entropy density
   - Effective dimension: scaling of causal ball volume with radius
   - Curvature: Ollivier-Ricci on the causal graph

3. **RG flow tracking:**
   - For each rule, compute observable vector at scales 1, 2, 4, 8, ...
   - Plot RG flow trajectories in observable space
   - Identify fixed points (where trajectories converge)
   - Identify attractor basins (which rules converge to same fixed point)

4. **Fixed-point characterization:**
   - Are the fixed-point ratios (especially causal density / entropy density) close to known physical constants?
   - How many distinct fixed points exist?
   - What is the fractal dimension of attractor basin boundaries?

**Key question answered:** Does the causal-event-density / entropy-density ratio converge to a universal value across rule families? If so, that ratio is the computational analogue of k_B.

**Deliverable:** RG flow diagram showing trajectory convergence. Table of fixed-point values with comparison to Planck-unit expressions of physical constants.

---

### Milestone 5 — Foliation Invariance (2-3 weeks)

**Goal:** Test whether candidate fixed points survive changes in causal foliation.

**Tasks:**
1. **Define foliation variations:**
   - Given a causal hypergraph, a foliation = choice of simultaneity surfaces
   - Standard foliation: breadth-first from initial condition
   - Boosted foliations: tilt the simultaneity surfaces (analogous to Lorentz boost)
   - Random foliations: random consistent causal ordering

2. **Recompute observables under varied foliations:**
   - For each candidate fixed point from Milestone 4
   - Apply 100+ different foliations
   - Measure variance of the fixed-point ratio across foliations
   - Foliation-invariant = variance < threshold

3. **Filter:**
   - Discard fixed points with significant foliation dependence
   - Surviving fixed points are "double-invariant" (RG + foliation)
   - Compare against k_B, c, hbar, G in appropriate units

**Key question answered:** Do double-invariant fixed points exist? If yes, do their values correspond to physical constants?

**Deliverable:** Table of double-invariant fixed-point values. Statistical significance of correspondence to known constants.

---

## Compute Requirements

| Milestone | GPU hours (est.) | Hardware |
|-----------|-----------------|----------|
| 0-1 | 5-10 | Any CUDA GPU (even Colab free tier) |
| 2 | 50-200 | A100 40GB or equivalent |
| 3 | 100-500 | A100 80GB (sparse ops are memory-hungry) |
| 4 | 200-1000 | Multi-GPU or cloud batch (Lambda, RunPod) |
| 5 | 50-200 | A100 40GB |

**Total estimate:** 400-2000 GPU-hours. At ~$1/hr (cloud A100 spot), this is $400-$2000 for the full programme.

Milestones 0-1 can run on free Google Colab (T4 GPU).

---

## Repository Structure

```
ruliad-compute/
├── README.md
├── pyproject.toml
├── notebooks/
│   ├── 01_elementary_ca_sweep.ipynb        # Milestone 1
│   ├── 02_large_rule_space.ipynb           # Milestone 2
│   ├── 03_hypergraph_gpu.ipynb             # Milestone 3
│   ├── 04_complexity_rg.ipynb              # Milestone 4
│   └── 05_foliation_invariance.ipynb       # Milestone 5
├── src/
│   ├── rules/
│   │   ├── enumeration.py                  # Rule generation and sampling
│   │   ├── hypergraph_rules.py             # Hypergraph rewrite rule encoding
│   │   └── sparse_encoding.py             # Rules as sparse matrices
│   ├── evolution/
│   │   ├── ca_engine.py                    # CAX-based grid CA evolution
│   │   ├── hypergraph_engine.py            # JAX sparse hypergraph evolution
│   │   └── batch.py                        # vmap wrappers for parallel runs
│   ├── observables/
│   │   ├── entropy.py                      # Shannon, Kolmogorov proxies
│   │   ├── causal.py                       # Causal event density, dimension
│   │   ├── curvature.py                    # Ollivier-Ricci on causal graphs
│   │   └── coarse_grain.py                 # Multi-scale pooling / RG operator
│   ├── analysis/
│   │   ├── fixed_points.py                 # RG flow convergence detection
│   │   ├── attractor_basins.py             # Clustering, fractal dimension
│   │   └── foliation.py                    # Foliation generation and variance
│   └── utils/
│       ├── visualization.py
│       └── wolfram_validation.py           # Cross-check against wolfram-model
├── tests/
│   ├── test_elementary_ca.py               # Verify against known Wolfram results
│   ├── test_hypergraph_rewrite.py          # Verify against wolfram-model
│   └── test_observables.py
└── configs/
    ├── elementary_sweep.yaml
    ├── totalistic_sweep.yaml
    └── hypergraph_sweep.yaml
```

---

## Risk Register

| Risk | Impact | Mitigation |
|------|--------|------------|
| Hypergraph pattern matching doesn't parallelize well on GPU | Milestone 3 blocked | Fall back to CPU wolfram-model for matching, GPU only for observable computation. Or restrict to pattern classes with polynomial matching. |
| No fixed points found — observables don't converge | Core hypothesis refuted | This is itself a result. Publish negative finding. Check whether convergence requires larger graphs / more steps / different observables. |
| Too many fixed points (continuum, not discrete) | Constants not selected | Check whether foliation filter (Milestone 5) reduces to discrete set. Or: fixed points may be continuous but attractor basins still have measure-theoretic structure. |
| GPU memory limits for large hypergraphs | Scale limited | Use gradient checkpointing. Chunk evolution into segments. Move to multi-GPU with JAX pmap/sharding. |
| Sparse JAX ops too slow vs dense | No GPU advantage | Switch to CuPy sparse or custom CUDA kernels for hot paths. Profile first. |

---

## Success Criteria

**Minimum viable result (Milestones 0-2):**
Demonstrate that coarse-grained observable ratios in cellular automata converge to discrete fixed points that partition rule space into universality classes. This alone is a publishable result validating the Complexity RG concept.

**Target result (Milestones 0-4):**
Show that hypergraph rewriting rules exhibit the same fixed-point structure, and that the causal-event-density / entropy-density ratio converges to a value expressible in terms of known physical constants.

**Stretch result (Milestones 0-5):**
Demonstrate double-invariant (RG + foliation) fixed points whose values correspond to k_B, and potentially other constants, in Planck units.

---

*This plan is designed so that each milestone produces a self-contained result, even if later milestones prove infeasible. Milestone 1 alone tests the core hypothesis with minimal infrastructure.*
