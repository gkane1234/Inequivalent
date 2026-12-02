# Browser Solver (`web/`)

Zero-build ES-module web application deployed on Vercel at [inequivalent-web.vercel.app](https://inequivalent-web.vercel.app).

## Pages

- **`comsearch.html`** *(served at `/` on Vercel)* — Streaming exact ComSearch DFS running inside a Web Worker (`comsearch-worker.js`) for up to $n = 8$ inputs with zero precomputation, plus interactive 24-game (SVG cards + calibrated difficulty bands) and Countdown puzzles and KaTeX-typeset notes (`comsearch.md`).
- **`index.html`** — Earlier dynamic expression-list generator ($n \le 6$) cached in IndexedDB, plus an interactive $n = 3$ explorer listing all 68 inequivalent forms sorted by distance to the target.

## Local Development & Tests

```bash
# From repo root:
node --test web/lib/*.test.js
npx serve web -p 5173
```
