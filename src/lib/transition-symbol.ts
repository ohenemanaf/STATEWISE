import { EPS } from "@/engine/automata/automaton";

/** Normalize epsilon aliases and reject labels the simulator cannot consume. */
export function normalizeTransitionSymbol(raw: string): string | null {
  const symbol = raw.trim();
  if (symbol === "" || symbol === EPS || ["eps", "epsilon"].includes(symbol.toLowerCase())) {
    return EPS;
  }
  return [...symbol].length === 1 ? symbol : null;
}
