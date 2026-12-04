// Statewise engine — finite automata (DFA / NFA / ε-NFA).
//
// Pure TypeScript with no UI or runtime dependencies, written in the same
// spirit as the BranchWise git engine and the Truthwise logic engine: model
// the subject as plain data + pure functions, then test it hard.
//
// Runs directly on Node 24 via native type stripping (`node --test`).
// Erasable-syntax only: no enums, namespaces or parameter properties.

export type StateId = string;

export interface Transition {
  from: StateId;
  symbol: string; // a single input symbol, or EPS for an epsilon transition
  to: StateId;
}

export interface Automaton {
  states: StateId[];
  alphabet: string[]; // input symbols, excluding EPS
  start: StateId;
  accepts: StateId[];
  transitions: Transition[];
}

export const EPS = "ε";

/* ------------------------------------------------------------------ *
 * Basic queries
 * ------------------------------------------------------------------ */

/** Every non-epsilon symbol that appears in the transition table. */
export function symbolsIn(a: Automaton): string[] {
  return [...new Set(a.transitions.map((t) => t.symbol).filter((s) => s !== EPS))];
}

export function epsilonClosure(a: Automaton, ids: Iterable<StateId>): Set<StateId> {
  const seen = new Set<StateId>(ids);
  const stack: StateId[] = [...ids];
  while (stack.length) {
    const id = stack.pop()!;
    for (const t of a.transitions) {
      if (t.from === id && t.symbol === EPS && !seen.has(t.to)) {
        seen.add(t.to);
        stack.push(t.to);
      }
    }
  }
  return seen;
}

/** All states reachable from `ids` on exactly the given symbol (no ε closure). */
export function move(a: Automaton, ids: Iterable<StateId>, symbol: string): Set<StateId> {
  const out = new Set<StateId>();
  for (const id of ids) {
    for (const t of a.transitions) {
      if (t.from === id && t.symbol === symbol) out.add(t.to);
    }
  }
  return out;
}

/** All states reachable from the start state (following ε too). */
export function reachable(a: Automaton): Set<StateId> {
  const seen = new Set<StateId>([a.start]);
  const stack: StateId[] = [a.start];
  while (stack.length) {
    const id = stack.pop()!;
    for (const t of a.transitions) {
      if (t.from === id && !seen.has(t.to)) {
        seen.add(t.to);
        stack.push(t.to);
      }
    }
  }
  return seen;
}

/** True when there are no ε transitions and at most one target per (state, symbol). */
export function isDeterministic(a: Automaton): boolean {
  const seen = new Set<string>();
  for (const t of a.transitions) {
    if (t.symbol === EPS) return false;
    const key = t.from + "\u0000" + t.symbol;
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}

/* ------------------------------------------------------------------ *
 * Simulation
 * ------------------------------------------------------------------ */

export interface SimulationStep {
  symbol: string | null; // symbol consumed to reach this step; null = initial ε-closure
  active: StateId[]; // active states after this step (ε-closed)
  used: Transition[]; // non-ε transitions that fired on `symbol`
}

export interface SimulationResult {
  accepted: boolean;
  steps: SimulationStep[]; // length = input.length + 1
}

/**
 * Run `input` through the automaton, returning the full trace so the UI can
 * animate the token moving through the states.
 */
export function simulate(a: Automaton, input: string): SimulationResult {
  let active = epsilonClosure(a, [a.start]);
  const steps: SimulationStep[] = [{ symbol: null, active: [...active], used: [] }];
  for (const ch of input) {
    const used: Transition[] = [];
    const next = new Set<StateId>();
    for (const id of active) {
      for (const t of a.transitions) {
        if (t.from === id && t.symbol === ch) {
          next.add(t.to);
          used.push(t);
        }
      }
    }
    active = epsilonClosure(a, next);
    steps.push({ symbol: ch, active: [...active], used });
  }
  const accepted = [...active].some((id) => a.accepts.includes(id));
  return { accepted, steps };
}

export function accepts(a: Automaton, input: string): boolean {
  return simulate(a, input).accepted;
}

/* ------------------------------------------------------------------ *
 * Subset construction (NFA / ε-NFA → DFA)
 * ------------------------------------------------------------------ */

export function toDFA(a: Automaton): { automaton: Automaton; stateMap: Map<string, StateId> } {
  const alphabet = [...new Set(a.alphabet.length ? a.alphabet : symbolsIn(a))];
  const startSubset = [...epsilonClosure(a, [a.start])];
  const subsetToId = new Map<string, StateId>();
  const subsets: StateId[][] = [];
  const transitions: Transition[] = [];
  const seen = new Set<string>();
  const queue: StateId[][] = [startSubset];

  const label = (subset: StateId[]): StateId => {
    const key = subsetKey(subset);
    let id = subsetToId.get(key);
    if (id === undefined) {
      id = "D" + subsetToId.size;
      subsetToId.set(key, id);
      subsets.push(subset);
    }
    return id;
  };

  label(startSubset);
  while (queue.length) {
    const subset = queue.shift()!;
    const key = subsetKey(subset);
    if (seen.has(key)) continue;
    seen.add(key);
    const from = subsetToId.get(key)!;
    for (const sym of alphabet) {
      const nextSubset = [...epsilonClosure(a, move(a, subset, sym))];
      if (nextSubset.length === 0) continue;
      const to = label(nextSubset);
      transitions.push({ from, symbol: sym, to });
      if (!seen.has(subsetKey(nextSubset))) queue.push(nextSubset);
    }
  }

  const accepts = subsets
    .filter((s) => s.some((id) => a.accepts.includes(id)))
    .map((s) => subsetToId.get(subsetKey(s))!);

  const stateMap = new Map<string, StateId>();
  for (const [key, id] of subsetToId) stateMap.set(key, id);

  return {
    automaton: {
      states: subsets.map((s) => subsetToId.get(subsetKey(s))!),
      alphabet,
      start: subsetToId.get(subsetKey(startSubset))!,
      accepts,
      transitions,
    },
    stateMap,
  };
}

function subsetKey(subset: StateId[]): string {
  return [...subset].sort().join("\u0001");
}

/* ------------------------------------------------------------------ *
 * Total DFA (add a trap state so every symbol is defined everywhere)
 * ------------------------------------------------------------------ */

export function totalize(a: Automaton, alphabetOverride?: string[]): Automaton {
  const alphabet = [...new Set(alphabetOverride ?? (a.alphabet.length ? a.alphabet : symbolsIn(a)))];
  if (alphabet.length === 0) return cloneAutomaton({ ...a, alphabet });

  const missing = new Map<StateId, Set<string>>();
  for (const s of a.states) missing.set(s, new Set(alphabet));
  for (const t of a.transitions) {
    missing.get(t.from)?.delete(t.symbol);
  }
  const needsTrap = [...missing.values()].some((set) => set.size > 0);
  if (!needsTrap) return cloneAutomaton({ ...a, alphabet });

  const trap = freshId(a.states, "trap");
  const transitions: Transition[] = a.transitions.map((t) => ({ ...t }));
  for (const [s, syms] of missing) {
    for (const sym of syms) transitions.push({ from: s, symbol: sym, to: trap });
  }
  for (const sym of alphabet) transitions.push({ from: trap, symbol: sym, to: trap });

  return {
    states: [...a.states, trap],
    alphabet,
    start: a.start,
    accepts: [...a.accepts],
    transitions,
  };
}

/* ------------------------------------------------------------------ *
 * DFA minimization (partition refinement)
 * ------------------------------------------------------------------ */

export function minimizeDFA(a: Automaton): Automaton {
  if (!isDeterministic(a)) {
    throw new Error("minimizeDFA requires a deterministic automaton (call toDFA first)");
  }
  const total = totalize(a);
  const alphabet = [...new Set(total.alphabet)];
  const reach = reachable(total);
  const live = total.states.filter((s) => reach.has(s));
  const acceptsSet = new Set(total.accepts);

  const transMap = new Map<StateId, Map<string, StateId>>();
  for (const s of live) transMap.set(s, new Map());
  for (const t of total.transitions) {
    if (transMap.has(t.from)) transMap.get(t.from)!.set(t.symbol, t.to);
  }

  let partitions: StateId[][] = [
    live.filter((s) => acceptsSet.has(s)),
    live.filter((s) => !acceptsSet.has(s)),
  ].filter((p) => p.length > 0);

  let changed = true;
  while (changed) {
    changed = false;
    const next: StateId[][] = [];
    for (const part of partitions) {
      const buckets = new Map<string, StateId[]>();
      for (const s of part) {
        const sig = alphabet
          .map((sym) => {
            const target = transMap.get(s)!.get(sym);
            return target === undefined ? "-" : String(partitionIndexOf(partitions, target));
          })
          .join(",");
        let arr = buckets.get(sig);
        if (!arr) {
          arr = [];
          buckets.set(sig, arr);
        }
        arr.push(s);
      }
      if (buckets.size > 1) changed = true;
      for (const b of buckets.values()) next.push(b);
    }
    partitions = next;
  }

  const parts = partitions.map((members, i) => ({
    id: "M" + i,
    members,
    accept: acceptsSet.has(members[0]),
  }));
  const partOf = new Map<StateId, StateId>();
  for (const p of parts) for (const s of p.members) partOf.set(s, p.id);

  const transitions: Transition[] = [];
  for (const p of parts) {
    const rep = p.members[0];
    for (const sym of alphabet) {
      const target = transMap.get(rep)!.get(sym);
      if (target !== undefined) transitions.push({ from: p.id, symbol: sym, to: partOf.get(target)! });
    }
  }

  return {
    states: parts.map((p) => p.id),
    alphabet,
    start: partOf.get(total.start)!,
    accepts: parts.filter((p) => p.accept).map((p) => p.id),
    transitions,
  };
}

function partitionIndexOf(partitions: StateId[][], target: StateId): number {
  for (let i = 0; i < partitions.length; i++) if (partitions[i].includes(target)) return i;
  return -1;
}

/* ------------------------------------------------------------------ *
 * Set operations on languages
 * ------------------------------------------------------------------ */

export function complement(a: Automaton): Automaton {
  const dfa = isDeterministic(a) ? a : toDFA(a).automaton;
  const total = totalize(dfa);
  const acceptsSet = new Set(total.accepts);
  return cloneAutomaton({ ...total, accepts: total.states.filter((s) => !acceptsSet.has(s)) });
}

export function unionDFA(a: Automaton, b: Automaton): Automaton {
  return product(a, b, (x, y) => x || y);
}

export function intersectionDFA(a: Automaton, b: Automaton): Automaton {
  return product(a, b, (x, y) => x && y);
}

function product(
  a: Automaton,
  b: Automaton,
  acceptFn: (a: boolean, b: boolean) => boolean
): Automaton {
  const da = isDeterministic(a) ? a : toDFA(a).automaton;
  const db = isDeterministic(b) ? b : toDFA(b).automaton;
  const alphabet = [...new Set([...da.alphabet, ...db.alphabet, ...symbolsIn(da), ...symbolsIn(db)])];
  const ta = totalize(da, alphabet);
  const tb = totalize(db, alphabet);
  const acceptSetA = new Set(ta.accepts);
  const acceptSetB = new Set(tb.accepts);

  const pairToId = new Map<string, StateId>();
  const idFor = (sa: StateId, sb: StateId): StateId => {
    const k = sa + "·" + sb;
    let id = pairToId.get(k);
    if (id === undefined) {
      id = "P" + pairToId.size;
      pairToId.set(k, id);
    }
    return id;
  };

  const start = idFor(ta.start, tb.start);
  const queue: [StateId, StateId][] = [[ta.start, tb.start]];
  const seen = new Set<string>();
  const states: StateId[] = [];
  const accepts: StateId[] = [];
  const transitions: Transition[] = [];

  while (queue.length) {
    const [sa, sb] = queue.shift()!;
    const k = sa + "·" + sb;
    if (seen.has(k)) continue;
    seen.add(k);
    const from = idFor(sa, sb);
    if (!states.includes(from)) states.push(from);
    if (acceptFn(acceptSetA.has(sa), acceptSetB.has(sb)) && !accepts.includes(from)) accepts.push(from);
    for (const sym of alphabet) {
      const na = targetOf(ta, sa, sym);
      const nb = targetOf(tb, sb, sym);
      const to = idFor(na, nb);
      transitions.push({ from, symbol: sym, to });
      if (!seen.has(na + "·" + nb)) queue.push([na, nb]);
    }
  }

  return { states, alphabet, start, accepts, transitions };
}

function targetOf(a: Automaton, s: StateId, sym: string): StateId {
  const t = a.transitions.find((t) => t.from === s && t.symbol === sym);
  if (!t) throw new Error(`missing transition ${s} --${sym}-->`);
  return t.to;
}

/* ------------------------------------------------------------------ *
 * NFA combinators (ε-NFA building blocks; inputs are relabelled so
 * state ids never collide)
 * ------------------------------------------------------------------ */

let freshCounter = 0;

export function resetFreshCounter(): void {
  freshCounter = 0;
}

export function freshState(prefix = "s"): StateId {
  return prefix + freshCounter++;
}

export function relabel(a: Automaton, prefix = "q"): { automaton: Automaton; map: Map<StateId, StateId> } {
  const map = new Map<StateId, StateId>();
  for (const s of a.states) map.set(s, freshState(prefix));
  return {
    automaton: {
      states: a.states.map((s) => map.get(s)!),
      alphabet: [...a.alphabet],
      start: map.get(a.start)!,
      accepts: a.accepts.map((s) => map.get(s)!),
      transitions: a.transitions.map((t) => ({ from: map.get(t.from)!, symbol: t.symbol, to: map.get(t.to)! })),
    },
    map,
  };
}

export function unionNFA(a: Automaton, b: Automaton): Automaton {
  const ra = relabel(a, "a");
  const rb = relabel(b, "b");
  const start = freshState("u");
  const transitions: Transition[] = [
    ...ra.automaton.transitions,
    ...rb.automaton.transitions,
    { from: start, symbol: EPS, to: ra.automaton.start },
    { from: start, symbol: EPS, to: rb.automaton.start },
  ];
  return {
    states: [start, ...ra.automaton.states, ...rb.automaton.states],
    alphabet: [...new Set([...a.alphabet, ...b.alphabet])],
    start,
    accepts: [...new Set([...ra.automaton.accepts, ...rb.automaton.accepts])],
    transitions,
  };
}

export function concat(a: Automaton, b: Automaton): Automaton {
  const ra = relabel(a, "a");
  const rb = relabel(b, "b");
  const transitions: Transition[] = [...ra.automaton.transitions, ...rb.automaton.transitions];
  for (const acc of ra.automaton.accepts) {
    transitions.push({ from: acc, symbol: EPS, to: rb.automaton.start });
  }
  return {
    states: [...ra.automaton.states, ...rb.automaton.states],
    alphabet: [...new Set([...a.alphabet, ...b.alphabet])],
    start: ra.automaton.start,
    accepts: [...rb.automaton.accepts],
    transitions,
  };
}

export function kleeneStar(a: Automaton): Automaton {
  const ra = relabel(a, "a");
  const start = freshState("k");
  const transitions: Transition[] = [...ra.automaton.transitions, { from: start, symbol: EPS, to: ra.automaton.start }];
  for (const acc of ra.automaton.accepts) {
    transitions.push({ from: acc, symbol: EPS, to: ra.automaton.start });
  }
  return {
    states: [start, ...ra.automaton.states],
    alphabet: [...a.alphabet],
    start,
    accepts: [start, ...ra.automaton.accepts],
    transitions,
  };
}

export function optional(a: Automaton): Automaton {
  const ra = relabel(a, "a");
  const start = freshState("o");
  const transitions: Transition[] = [...ra.automaton.transitions, { from: start, symbol: EPS, to: ra.automaton.start }];
  return {
    states: [start, ...ra.automaton.states],
    alphabet: [...a.alphabet],
    start,
    accepts: [start, ...ra.automaton.accepts],
    transitions,
  };
}

export function plus(a: Automaton): Automaton {
  return concat(a, kleeneStar(a));
}

/* ------------------------------------------------------------------ *
 * Regular expressions → ε-NFA (Thompson construction)
 * Supports literals, ε, concatenation, | * + ?, and parentheses.
 * Single-character symbols only, matching the prototype.
 * ------------------------------------------------------------------ */

export function fromRegex(pattern: string): Automaton {
  let pos = 0;

  function parseExpr(): Automaton {
    let left = parseTerm();
    while (pos < pattern.length && pattern[pos] === "|") {
      pos++;
      const right = parseTerm();
      left = unionNFA(left, right);
    }
    return left;
  }

  function parseTerm(): Automaton {
    let acc: Automaton | null = null;
    while (pos < pattern.length && pattern[pos] !== ")" && pattern[pos] !== "|") {
      const f = parseFactor();
      acc = acc ? concat(acc, f) : f;
    }
    return acc ?? epsilonNFA();
  }

  function parseFactor(): Automaton {
    let a = parseAtom();
    while (pos < pattern.length) {
      const c = pattern[pos];
      if (c === "*") { a = kleeneStar(a); pos++; }
      else if (c === "+") { a = plus(a); pos++; }
      else if (c === "?") { a = optional(a); pos++; }
      else break;
    }
    return a;
  }

  function parseAtom(): Automaton {
    const c = pattern[pos];
    if (c === "(") {
      pos++;
      const e = parseExpr();
      if (pattern[pos] === ")") pos++;
      return e;
    }
    if (c === EPS) {
      pos++;
      return epsilonNFA();
    }
    pos++;
    return literalNFA(c);
  }

  return parseExpr();
}

function literalNFA(sym: string): Automaton {
  const s = freshState("l");
  const t = freshState("l");
  return {
    states: [s, t],
    alphabet: [sym],
    start: s,
    accepts: [t],
    transitions: [{ from: s, symbol: sym, to: t }],
  };
}

function epsilonNFA(): Automaton {
  const s = freshState("l");
  const t = freshState("l");
  return {
    states: [s, t],
    alphabet: [],
    start: s,
    accepts: [t],
    transitions: [{ from: s, symbol: EPS, to: t }],
  };
}

/* ------------------------------------------------------------------ *
 * Utilities
 * ------------------------------------------------------------------ */

export function cloneAutomaton(a: Automaton): Automaton {
  return {
    states: [...a.states],
    alphabet: [...a.alphabet],
    start: a.start,
    accepts: [...a.accepts],
    transitions: a.transitions.map((t) => ({ ...t })),
  };
}

function freshId(existing: StateId[], base: string): StateId {
  let id = base;
  let n = 1;
  while (existing.includes(id)) id = base + n++;
  return id;
}
