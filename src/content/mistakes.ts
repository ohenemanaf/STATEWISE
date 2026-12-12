import type { Mistake } from "./types";

export const mistakes: Mistake[] = [
  {
    slug: "forgot-trap-state",
    title: "Forgetting the trap state",
    intuition: "“If a symbol has no arrow out, the machine just rejects and stops.”",
    correction:
      "A DFA must have a transition for every symbol from every state, so it can never get stuck. When a symbol is “impossible”, you add a non-accepting trap state that loops on itself for every symbol. Without it the transition function is partial, and strings that should be rejected can't be followed to the end.",
  },
  {
    slug: "nfa-not-multiple-starts",
    title: "An NFA is not “a DFA with two start states”",
    intuition: "“Being in several states means I just draw several start arrows.”",
    correction:
      "There is exactly one start state. Nondeterminism comes from a single state having several transitions on the same symbol (or ε-transitions), which makes the machine occupy a *set* of states as it reads. The start arrow is always unique.",
  },
  {
    slug: "epsilon-does-not-consume",
    title: "ε doesn't consume a symbol",
    intuition: "“An ε-transition counts as reading a character, so it uses up one letter.”",
    correction:
      "ε means “move without reading anything”. Taking ε-transitions does not advance the input position. A string is read symbol by symbol; ε arrows only change *where* you are, never *what* you've read.",
  },
  {
    slug: "missing-self-loop",
    title: "Dropping the self-loop",
    intuition: "“Once I leave a state, I never need an arrow back to it.”",
    correction:
      "Languages like “ends with ab” or “contains a” only work because the machine can stay put while reading many symbols. If q0 has no loop back to itself, it can't read a long string. Check every state for the symbols that should leave it where it is.",
  },
  {
    slug: "two-arrows-same-symbol",
    title: "Two arrows for the same symbol",
    intuition: "“It's fine — the machine will just pick the right one.”",
    correction:
      "Two transitions on the same symbol from the same state make a machine nondeterministic, so it is an NFA, not a DFA. To make it a DFA you must apply subset construction. Determinism is not about the machine “choosing wisely”; it's about there being only one choice.",
  },
  {
    slug: "accepting-start-state",
    title: "Forgetting the start can accept",
    intuition: "“The start state is just the entry point — it can't accept anything.”",
    correction:
      "If the start state (or anything reachable from it by ε) is accepting, the machine accepts the **empty string**. The start state carries a double circle exactly like any other accepting state — don't forget it when asking whether ε is in the language.",
  },
  {
    slug: "determinize-not-double",
    title: "Determinizing doesn't just double the states",
    intuition: "“An NFA with n states becomes a DFA with about 2n states.”",
    correction:
      "Subset construction can produce up to **2ⁿ** states, one per subset of NFA states — not 2n. In practice many subsets are unreachable and the DFA is smaller, but the worst case is exponential.",
  },
];
