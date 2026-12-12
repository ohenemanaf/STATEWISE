import type { Cheat } from "./types";

/** Searchable reference: definitions plus the regex ↔ NFA ↔ DFA Rosetta Stone. */
export const cheats: Cheat[] = [
  { id: "dfa", term: "DFA", definition: "Deterministic finite automaton: exactly one transition per symbol from every state, no ε-transitions.", aliases: ["deterministic", "finite automaton"] },
  { id: "nfa", term: "NFA", definition: "Nondeterministic finite automaton: a state may have several transitions on the same symbol, so it occupies a set of states.", aliases: ["nondeterministic"] },
  { id: "epsilon-nfa", term: "ε-NFA", definition: "An NFA that also allows ε-transitions, which move between states without reading a symbol.", aliases: ["ε-NFA", "epsilon", "eps"] },
  { id: "state", term: "state", definition: "One possible position of the machine, drawn as a circle with a name.", aliases: ["circle", "q0", "node"] },
  { id: "start-state", term: "start state", definition: "Where the machine begins, marked with an incoming arrow from nowhere.", aliases: ["initial state", "start arrow"] },
  { id: "accept-state", term: "accepting state", definition: "A state drawn as a double circle. If the machine ends here, the string is accepted.", aliases: ["final state", "accept", "double circle"] },
  { id: "transition", term: "transition", definition: "An arrow labelled with a symbol (or ε) that says where to move when that symbol is read.", aliases: ["arrow", "edge", "→"] },
  { id: "alphabet", term: "alphabet", definition: "The finite set of symbols the machine can read, written Σ.", aliases: ["Σ", "sigma", "symbols"] },
  { id: "empty-string", term: "empty string", definition: "The string of length zero, written ε. It is accepted iff the start state's ε-closure contains an accepting state.", aliases: ["ε", "epsilon", "length zero"] },
  { id: "epsilon-closure", term: "ε-closure", definition: "A state plus every state reachable from it by ε-transitions only.", aliases: ["closure", "epsilon closure"] },
  { id: "language", term: "language", definition: "The set of strings a machine accepts.", aliases: ["accepted", "L(M)"] },
  { id: "regular-language", term: "regular language", definition: "A language that is recognised by some DFA (equivalently an NFA or a regular expression).", aliases: ["regular set", "regular"] },
  { id: "recognize", term: "recognize vs accept", definition: "A machine accepts individual strings and recognises the whole language of all strings it accepts.", aliases: ["accept", "recognise"] },
  { id: "trap-state", term: "trap state", definition: "A non-accepting state with a self-loop on every symbol, used to make a DFA total.", aliases: ["dead state", "sink"] },
  { id: "transition-table", term: "state-transition table", definition: "A table listing, for every state and symbol, the next state. A DFA has exactly one entry per cell.", aliases: ["transition function", "δ", "delta", "table"] },
  { id: "powerset", term: "powerset", definition: "The set of all subsets of a set. n states have 2ⁿ subsets — the reason determinizing can blow up in size.", aliases: ["2^n", "subsets"] },
  { id: "subset-construction", term: "subset construction", definition: "The algorithm that turns an NFA (or ε-NFA) into an equivalent DFA by making each DFA state a set of NFA states.", aliases: ["determinize", "powerset construction", "toDFA"] },
  { id: "minimization", term: "minimization", definition: "Merging states that behave identically to produce the smallest DFA for the same language.", aliases: ["minimize", "partition refinement", "Hopcroft"] },
  { id: "regular-expression", term: "regular expression", definition: "A pattern using literals, concatenation, | (or), * (star), + (plus) and ? (optional) that describes a regular language.", aliases: ["regex", "regexp", "regular language"] },
  { id: "rosetta", term: "regex ↔ NFA ↔ DFA", definition: "The same language in three notations: a pattern, a nondeterministic drawing, and a deterministic drawing. Thompson's construction builds the NFA from the regex, and subset construction makes it a DFA.", aliases: ["Rosetta", "Thompson", "equivalence"] },
];
