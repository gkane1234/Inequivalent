# Inequivalent Expression Solver

[![CI](https://github.com/gkane1234/Inequivalent/actions/workflows/ci.yml/badge.svg)](https://github.com/gkane1234/Inequivalent/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Combinatorial engine in **Java** and **JavaScript (Web Workers)** that enumerates algebraically inequivalent arithmetic expressions over $+, -, \times, \div$ (without unary minus) to solve **24-game**, **Countdown**, and general target-number puzzles up to $n = 8$ inputs (1.15 billion distinct forms) without precomputing or storing expression tables.

**Live demo:** [inequivalent-web.vercel.app](https://inequivalent-web.vercel.app)

$$\frac{(2222222 - 2)(222222 - 2222)}{22222 - 222} + 22 = 22222222$$
*(7-number puzzle solved by the engine)*

---

## Why this problem is interesting

A brute-force search over $n$ numbers, $n-1$ binary operations, and all parenthesizations checks $n! \cdot 4^{n-1} \cdot (n-1)!$ expressions—already **14+ billion** at $n = 7$—almost all of them algebraically redundant under commutativity and associativity (e.g., `a+b`, `b+a`, `(a+b)+c`, `a+(b+c)`).

The number of **algebraically inequivalent** expressions on $n$ labeled variables follows [OEIS A140606](https://oeis.org/A140606):

| Inputs ($n$) | Inequivalent expressions | Brute-force space |
| ---: | ---: | ---: |
| 1 | 1 | 1 |
| 2 | 6 | 8 |
| 3 | 68 | 192 |
| 4 | 1,170 | 9,216 |
| 5 | 27,142 | 737,280 |
| 6 | 793,002 | 88,473,600 |
| 7 | 27,914,126 | 14,511,882,240 |
| 8 | 1,150,212,810 | 3,134,566,563,840 |

---

## Key Engineering Highlights

- **Exact Streaming Enumeration (ComSearch):** Implements the canonical-skeleton DFS from [ComSearch (Liu et al., arXiv:2210.07017)](https://arxiv.org/abs/2210.07017) in both Java (`ComSearchGenerator`) and browser Web Workers (`web/lib/comsearch.js`). Evaluates RPN stacks in place with zero object allocation on misses, bounded thread-pool parallelism, and $O(1)$ memory—scaling to $n = 8+$ without precomputed storage.
- **Independent Mathematical Verification:** Ports the OEIS A140606 exponential-generating-function recurrence in Java (`Counter.java`) and Python (`Python_Version/counter.py`) to cross-check generated set sizes independently.
- **0/1 Identity Strategy Deduplication:** Goes beyond symbolic equivalence via `IdentityDedupe` (Java & JS), detecting value-dependent redundancies like `8*3*(3/3)` vs. `8*3+(3-3)` to count genuinely distinct solution strategies.
- **Exact Rational Difficulty Model:** Scores puzzle difficulty using exact `BigInteger` fractions (`Difficulty.java` / `difficulty.js`), weighting operand magnitudes, denominators, repeated-input multiplicity, and parallel-sum aggregation across distinct strategies, calibrated into 24-game difficulty bands (`DifficultyStrata`).
- **Earlier Indexed Architecture & Bit-Packing Milestone:** Before moving to streaming ComSearch, an earlier dynamic generator with stochastic float-truncator filtering packed 7-variable RPN expressions into contiguous `long[]` bitfields—cutting serialized storage from **1.7 GB → 100 MB** and load time from **20 s → 100 ms** (still available in the browser's IndexedDB-cached *Expression list* tab for $n \le 6$).

---

## Repository Structure

```text
Inequivalent/
├── countingoperations/   # Java 8+/Maven ComSearch engine, rational difficulty model, Swing UI, JUnit tests
├── web/                  # Zero-build ES-module web app (ComSearch Web Worker, 24-game & Countdown, KaTeX notes)
├── Python_Version/       # Independent OEIS A140606 counter (`counter.py`) & original exploratory prototype
└── vercel.json           # Static deployment config (serves ComSearch at `/`)
```

---

## Running & Testing

### Java (Maven)
```bash
# Run unit tests (ComSearch counts, identity deduplication, rational difficulty, strata, formatting)
mvn -f countingoperations/pom.xml test

# Launch the Swing explorer UI
mvn -f countingoperations/pom.xml compile exec:java
```

### Browser App (No Build Step)
```bash
# Run JavaScript unit tests (Node 22+)
node --test web/lib/*.test.js

# Serve locally
npx serve web -p 5173
# Open http://localhost:5173/comsearch.html
```

### Python Counter
```bash
python3 Python_Version/counter.py 8
```

---

## License

[MIT](LICENSE)
