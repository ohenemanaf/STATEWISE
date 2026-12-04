import { describe, expect, it } from "vitest";
import { EPS, simulate, type Automaton } from "@/engine/automata/automaton";
import { normalizeTransitionSymbol } from "./transition-symbol";

describe("transition symbols", () => {
  it("normalizes empty labels and epsilon aliases", () => {
    for (const raw of ["", "  ", "ε", "eps", "EPS", "epsilon", " Epsilon "]) {
      expect(normalizeTransitionSymbol(raw), raw).toBe(EPS);
    }
  });

  it("accepts one Unicode code point and trims surrounding whitespace", () => {
    for (const symbol of ["a", "0", "Σ", "😀"]) {
      expect(normalizeTransitionSymbol(" " + symbol + " ")).toBe(symbol);
      const machine: Automaton = {
        states: ["s", "f"], alphabet: [symbol], start: "s", accepts: ["f"],
        transitions: [{ from: "s", symbol, to: "f" }],
      };
      expect(simulate(machine, symbol).accepted, symbol).toBe(true);
    }
  });

  it("rejects labels that cannot be consumed in one simulation step", () => {
    for (const raw of ["ab", "a,b", "a b", "😀😀"]) {
      expect(normalizeTransitionSymbol(raw), raw).toBe(null);
    }
  });
});
