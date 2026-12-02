import type { Metadata } from "next";
import { AutomatonLab } from "@/components/experiment/automaton-lab";

export const metadata: Metadata = {
  title: "Experiment",
  description: "Draw a finite automaton, then watch a token simulate through it.",
};

export default function ExperimentPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight">Experiment</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Draw states and transitions, mark the start and the double circle, then type a string and
        watch the token travel. Nondeterministic machines light up several states at once; ε-arrows
        move the token without reading anything.
      </p>
      <div className="mt-6">
        <AutomatonLab />
      </div>
    </div>
  );
}
