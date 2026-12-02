<div align="center">

# Statewise

**Draw an automaton, watch it run.**

An interactive way to learn finite automata (DFA, NFA, ε-NFA): draw states and transitions, mark the
start and the double circle, then type a string and watch a token simulate through the machine you drew.

![Next.js 16](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0b6f8a)
![Tests](https://img.shields.io/badge/tests-20_unit_passing-0f7a57)

</div>

## Overview

Most automata courses teach from static diagrams. Statewise makes the machine *move*: when you run a
string, a token travels from state to state, the arrow it took lights up, and nondeterministic machines
show a whole set of states active at once. The same language can be read three ways — a **regex**, an
**NFA**, and a **DFA** — and Statewise makes that connection the centre of the app.

Everything runs in the browser. There is no sign-up, no setup and no risk to real work.

## Features

| Mode | Description |
| --- | --- |
| **Learn** | Lessons that end in a *try it* — draw and simulate as soon as the idea lands. |
| **Experiment** | A sandbox: add states, drag transitions, mark start/accept, then step or run a string. Handles DFA, NFA and ε-transitions. |
| **Mistakes** | The tempting reasoning vs what is really happening — the trap state, ε not consuming input, and more. |
| **Cheat codes** | A searchable reference, plus the regex ↔ NFA ↔ DFA Rosetta Stone. |

Progress is stored locally in the browser and the site works fully when storage is unavailable.

## How it works

`src/engine/automata` is a self-contained TypeScript implementation of finite automata with no UI
dependencies, covered by its own test suite:

- **Simulation** — `simulate()` returns a step-by-step trace (active states + the transitions that fired)
  so the UI can animate the token; plus `epsilonClosure`, `move`, `reachable`.
- **Determinization** — `toDFA()` subset construction, with a map from each DFA state back to its NFA states.
- **Minimization** — `minimizeDFA()` partition refinement, plus `totalize()` for the trap state.
- **Language operations** — `complement`, `unionDFA`, `intersectionDFA`.
- **Construction** — `unionNFA`, `concat`, `kleeneStar`, `plus`, `optional`, collision-safe.
- **Regex → ε-NFA** — `fromRegex()` Thompson construction for `a`, `ε`, `ab`, `a|b`, `a*`, `a+`, `a?`, parentheses.

## Tech stack

- **Framework:** Next.js 16 (App Router) and React 19
- **Language:** TypeScript (strict)
- **Styling:** Tailwind CSS 4
- **Testing:** Vitest (engine)
- **Hosting:** Vercel

## Getting started

Requires Node.js 24.

```bash
git clone https://github.com/ohenemanaf/STATEWISE.git
cd STATEWISE
npm install
npm run dev
```

Then open <http://localhost:3000>.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and run the TypeScript compiler |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |

## Project structure

```
src/
├── engine/automata/     Finite-automata model: pure TypeScript, no UI dependencies
├── content/             Lessons, mistakes and cheat codes (plain TypeScript)
├── components/
│   ├── experiment/      The draw-and-simulate sandbox (SVG + engine)
│   └── site/            Header, footer and logo
├── lib/                 progress.ts (localStorage, dependency-free)
└── app/                 Routes: /, /learn, /experiment, /mistakes, /cheats
```

## Roadmap

- More lessons and mistakes (determinization, minimization, closure properties).
- "Watch it move" animations for subset construction and regex → NFA.
- Playwright end-to-end tests.
- Shareable sandbox links.

## License

Released under the [MIT License](LICENSE).
