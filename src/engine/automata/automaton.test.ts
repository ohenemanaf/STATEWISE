import { describe, it, expect } from "vitest";
import type { Automaton, Transition } from "./automaton";
import {
  EPS,
  epsilonClosure,
  move,
  reachable,
  symbolsIn,
  isDeterministic,
  accepts,
  simulate,
  toDFA,
  totalize,
  minimizeDFA,
  complement,
  unionDFA,
  intersectionDFA,
  unionNFA,
  concat,
  kleeneStar,
  plus,
  optional,
  fromRegex,
  resetFreshCounter,
} from "./automaton";

function mk(
  states: string[],
  start: string,
  accepts: string[],
  transitions: [string, string, string][],
  alphabet?: string[],
): Automaton {
  const t: Transition[] = transitions.map(([from, symbol, to]) => ({ from, symbol, to }));
  return {
    states,
    alphabet: alphabet ?? [...new Set(t.map((x) => x.symbol).filter((s) => s !== EPS))],
    start,
    accepts,
    transitions: t,
  };
}

/* fixtures */
const dfaEndsAb = mk(
  ["q0", "q1", "q2"],
  "q0",
  ["q2"],
  [
    ["q0", "a", "q1"], ["q0", "b", "q0"],
    ["q1", "a", "q1"], ["q1", "b", "q2"],
    ["q2", "a", "q1"], ["q2", "b", "q0"],
  ],
  ["a", "b"],
);

const nfaEndsAb = mk(
  ["q0", "q1", "q2"],
  "q0",
  ["q2"],
  [
    ["q0", "a", "q0"], ["q0", "a", "q1"], ["q0", "b", "q0"],
    ["q1", "b", "q2"],
  ],
  ["a", "b"],
);

const enfaAB = mk(
  ["q0", "q1", "q2", "q3"],
  "q0",
  ["q3"],
  [
    ["q0", EPS, "q1"], ["q0", EPS, "q2"],
    ["q1", "b", "q3"],
    ["q2", "a", "q2"], ["q2", EPS, "q1"],
  ],
  ["a", "b"],
);

describe("basic queries", () => {
  it("epsilonClosure follows ε-transitions transitively", () => {
    expect([...epsilonClosure(enfaAB, ["q0"])].sort()).toEqual(["q0", "q1", "q2"]);
    expect([...epsilonClosure(enfaAB, ["q2"])].sort()).toEqual(["q1", "q2"]);
    expect([...epsilonClosure(enfaAB, ["q3"])].sort()).toEqual(["q3"]);
  });

  it("move returns exact targets without ε closure", () => {
    expect([...move(nfaEndsAb, ["q0"], "a")].sort()).toEqual(["q0", "q1"]);
    expect([...move(nfaEndsAb, ["q0"], "b")]).toEqual(["q0"]);
  });

  it("reachable and symbolsIn", () => {
    expect([...reachable(enfaAB)].sort()).toEqual(["q0", "q1", "q2", "q3"]);
    expect(symbolsIn(dfaEndsAb).sort()).toEqual(["a", "b"]);
  });

  it("isDeterministic classifies the three fixtures", () => {
    expect(isDeterministic(dfaEndsAb)).toBe(true);
    expect(isDeterministic(nfaEndsAb)).toBe(false);
    expect(isDeterministic(enfaAB)).toBe(false);
  });
});

describe("acceptance", () => {
  it("DFA accepts exactly the strings ending in ab", () => {
    const expected: Record<string, boolean> = {
      "": false, a: false, b: false, ab: true, aab: true, bab: true,
      ba: false, abb: false, bb: false, aba: false, aaab: true, abab: true,
    };
    for (const s of Object.keys(expected)) {
      expect(accepts(dfaEndsAb, s), `DFA on "${s}"`).toBe(expected[s]);
    }
  });

  it("NFA agrees with the DFA on the same language", () => {
    for (const s of ["", "a", "b", "ab", "aab", "bab", "ba", "abb", "aaab"]) {
      expect(accepts(nfaEndsAb, s), `NFA on "${s}"`).toBe(accepts(dfaEndsAb, s));
    }
  });

  it("ε-NFA accepts exactly a*b", () => {
    const expected: Record<string, boolean> = {
      "": false, a: false, b: true, ab: true, aab: true, aaab: true,
      ba: false, aa: false, bb: false, aba: false,
    };
    for (const [s, want] of Object.entries(expected)) {
      expect(accepts(enfaAB, s), `ε-NFA on "${s}"`).toBe(want);
    }
  });

  it("simulate returns a step-per-symbol trace", () => {
    const r = simulate(dfaEndsAb, "ab");
    expect(r.accepted).toBe(true);
    expect(r.steps.length).toBe(3);
    expect(r.steps[0]).toEqual({ symbol: null, active: ["q0"], used: [] });
    expect(r.steps[1].symbol).toBe("a");
    expect(r.steps[1].active).toEqual(["q1"]);
    expect(r.steps[2].symbol).toBe("b");
    expect(r.steps[2].active).toEqual(["q2"]);
  });

  it("simulate shows multiple active states for an NFA", () => {
    const r = simulate(nfaEndsAb, "a");
    expect(r.steps[1].active.sort()).toEqual(["q0", "q1"]);
    expect(r.accepted).toBe(false);
  });
});

describe("subset construction", () => {
  it("toDFA of the NFA yields a 3-state deterministic equivalent", () => {
    const { automaton, stateMap } = toDFA(nfaEndsAb);
    expect(isDeterministic(automaton)).toBe(true);
    expect(automaton.states.length).toBe(3);
    expect(automaton.accepts.length).toBe(1);
    for (const s of ["", "a", "b", "ab", "aab", "bab", "ba", "abb"]) {
      expect(accepts(automaton, s)).toBe(accepts(dfaEndsAb, s));
    }
    expect([...stateMap.keys()].some((k) => k.includes("q1"))).toBe(true);
  });

  it("toDFA of the ε-NFA accepts a*b", () => {
    const { automaton } = toDFA(enfaAB);
    expect(isDeterministic(automaton)).toBe(true);
    for (const s of ["", "a", "b", "ab", "aab", "aaab", "ba", "aa"]) {
      expect(accepts(automaton, s)).toBe(accepts(enfaAB, s));
    }
  });
});

describe("totalization", () => {
  it("keeps the inferred alphabet when a complete DFA needs no trap state", () => {
    const original = mk(["s", "f"], "s", ["f"], [
      ["s", "a", "f"], ["f", "a", "f"],
    ], []);
    const total = totalize(original);
    expect(total.alphabet).toEqual(["a"]);
    expect(total.states).toEqual(["s", "f"]);
    expect(original.alphabet).toEqual([]);
    expect(totalize({ ...original, alphabet: ["a", "b"] }, ["a"]).alphabet).toEqual(["a"]);
  });

  it("adds a trap state and keeps the language", () => {
    const partial = mk(["s0", "s1"], "s0", ["s1"], [["s0", "a", "s1"]], ["a", "b"]);
    const total = totalize(partial);
    expect(isDeterministic(total)).toBe(true);
    expect(total.states).toContain("trap");
    expect(accepts(total, "a")).toBe(true);
    expect(accepts(total, "aa")).toBe(false);
    expect(accepts(total, "b")).toBe(false);
    expect(accepts(total, "ba")).toBe(false);
  });
});

describe("minimization", () => {
  it("preserves the language of a complete DFA with an inferred alphabet", () => {
    const original = mk(["s", "f"], "s", ["f"], [
      ["s", "a", "f"], ["f", "a", "f"],
    ], []);
    const minimized = minimizeDFA(original);
    expect(minimized.alphabet).toEqual(["a"]);
    for (const input of ["", "a", "aa", "aaa", "b"]) {
      expect(accepts(minimized, input), input).toBe(accepts(original, input));
    }
  });

  it("merges equivalent states and preserves language", () => {
    const redundant = mk(
      ["q0", "q1", "q2", "q3"],
      "q0",
      ["q3"],
      [
        ["q0", "a", "q1"], ["q0", "b", "q2"],
        ["q1", "a", "q3"], ["q1", "b", "q3"],
        ["q2", "a", "q3"], ["q2", "b", "q3"],
        ["q3", "a", "q3"], ["q3", "b", "q3"],
      ],
      ["a", "b"],
    );
    const min = minimizeDFA(redundant);
    expect(min.states.length).toBe(3);
    for (const s of ["", "a", "b", "aa", "ab", "ba", "bb", "aaa", "aba"]) {
      expect(accepts(min, s)).toBe(accepts(redundant, s));
    }
  });

  it("rejects a non-deterministic input", () => {
    expect(() => minimizeDFA(nfaEndsAb)).toThrow(/deterministic/);
  });
});

describe("language operations", () => {
  it("preserves declared symbols with no transitions in union and intersection", () => {
    const a = mk(["a0"], "a0", ["a0"], [], ["a"]);
    const b = mk(["b0"], "b0", ["b0"], [], ["b"]);
    for (const combined of [unionDFA(a, b), intersectionDFA(a, b)]) {
      expect(combined.alphabet).toEqual(["a", "b"]);
      expect(accepts(combined, "")).toBe(true);
      const inverse = complement(combined);
      expect(accepts(inverse, "")).toBe(false);
      for (const input of ["a", "b", "aa", "ab", "ba", "bb"]) {
        expect(accepts(combined, input), input).toBe(false);
        expect(accepts(inverse, input), input).toBe(true);
      }
    }
  });

  it("complement rejects exactly the original language", () => {
    const c = complement(dfaEndsAb);
    for (const s of ["", "a", "b", "ab", "aab", "bab", "ba", "abb", "aaab"]) {
      expect(accepts(c, s)).toBe(!accepts(dfaEndsAb, s));
    }
  });

  it("union and intersection of two simple languages", () => {
    const endsA = mk(["e0", "e1"], "e0", ["e1"], [
      ["e0", "a", "e1"], ["e0", "b", "e0"],
      ["e1", "a", "e1"], ["e1", "b", "e0"],
    ], ["a", "b"]);
    const startsA = mk(["s0", "s1", "s2"], "s0", ["s1"], [
      ["s0", "a", "s1"], ["s0", "b", "s2"],
      ["s1", "a", "s1"], ["s1", "b", "s1"],
      ["s2", "a", "s2"], ["s2", "b", "s2"],
    ], ["a", "b"]);

    const inter = intersectionDFA(endsA, startsA);
    const uni = unionDFA(endsA, startsA);

    expect(accepts(inter, "a")).toBe(true);
    expect(accepts(inter, "aa")).toBe(true);
    expect(accepts(inter, "aba")).toBe(true);
    expect(accepts(inter, "ab")).toBe(false);
    expect(accepts(inter, "ba")).toBe(false);

    expect(accepts(uni, "ab")).toBe(true);
    expect(accepts(uni, "ba")).toBe(true);
    expect(accepts(uni, "bb")).toBe(false);
    expect(accepts(uni, "a")).toBe(true);
    expect(accepts(uni, "b")).toBe(false);
  });
});

describe("NFA combinators", () => {
  it("compose languages", () => {
    resetFreshCounter();
    const a = mk(["pa", "qa"], "pa", ["qa"], [["pa", "a", "qa"]], ["a"]);
    const b = mk(["pb", "qb"], "pb", ["qb"], [["pb", "b", "qb"]], ["b"]);

    const ab = concat(a, b);
    expect(accepts(ab, "ab")).toBe(true);
    expect(accepts(ab, "a")).toBe(false);
    expect(accepts(ab, "")).toBe(false);
    expect(accepts(ab, "abb")).toBe(false);

    const aOrB = unionNFA(a, b);
    expect(accepts(aOrB, "a")).toBe(true);
    expect(accepts(aOrB, "b")).toBe(true);
    expect(accepts(aOrB, "")).toBe(false);
    expect(accepts(aOrB, "ab")).toBe(false);

    const aStar = kleeneStar(a);
    expect(accepts(aStar, "")).toBe(true);
    expect(accepts(aStar, "aa")).toBe(true);
    expect(accepts(aStar, "b")).toBe(false);

    expect(accepts(plus(a), "a")).toBe(true);
    expect(accepts(plus(a), "aaa")).toBe(true);
    expect(accepts(plus(a), "")).toBe(false);

    expect(accepts(optional(a), "")).toBe(true);
    expect(accepts(optional(a), "a")).toBe(true);
    expect(accepts(optional(a), "aa")).toBe(false);
  });

  it("never shares state ids between inputs", () => {
    resetFreshCounter();
    const a = mk(["q0", "q1"], "q0", ["q1"], [["q0", "a", "q1"]], ["a"]);
    const b = mk(["q0", "q1"], "q0", ["q1"], [["q0", "b", "q1"]], ["b"]);
    const u = unionNFA(a, b);
    expect(new Set(u.states).size).toBe(u.states.length);
    expect(accepts(u, "a")).toBe(true);
    expect(accepts(u, "b")).toBe(true);
  });
});

describe("regex → ε-NFA", () => {
  it("builds Thompson automata for core operators", () => {
    resetFreshCounter();
    const cases: [string, [string, boolean][]][] = [
      ["a", [["a", true], ["b", false], ["", false]]],
      ["ab", [["ab", true], ["a", false], ["abb", false]]],
      ["a|b", [["a", true], ["b", true], ["", false], ["ab", false]]],
      ["a*", [["", true], ["a", true], ["aaaa", true], ["b", false]]],
      ["a*b", [["b", true], ["ab", true], ["aaab", true], ["", false], ["a", false]]],
      ["a?b", [["b", true], ["ab", true], ["a", false], ["", false]]],
      ["a+", [["a", true], ["aaa", true], ["", false]]],
      ["(ab)+", [["ab", true], ["abab", true], ["", false], ["a", false], ["aba", false]]],
      ["(a|b)*abb", [["abb", true], ["aabb", true], ["babb", true], ["ab", false], ["a", false]]],
      ["ε", [["", true], ["a", false]]],
      ["a|ε", [["", true], ["a", true], ["b", false]]],
    ];
    for (const [pattern, checks] of cases) {
      const nfa = fromRegex(pattern);
      for (const [s, want] of checks) {
        expect(accepts(nfa, s), `regex "${pattern}" on "${s}"`).toBe(want);
      }
    }
  });

  it("stays accepted after determinization", () => {
    resetFreshCounter();
    const nfa = fromRegex("(a|b)*abb");
    const dfa = toDFA(nfa).automaton;
    for (const s of ["abb", "aabb", "ababb", "bbabb", "ab", "a", "", "abbab"]) {
      expect(accepts(dfa, s)).toBe(accepts(nfa, s));
    }
  });
});
