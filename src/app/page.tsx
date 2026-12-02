import Link from "next/link";

const modes = [
  {
    href: "/learn",
    title: "Learn",
    body: "Short lessons that end in a “try it” — draw and simulate as soon as the idea lands.",
  },
  {
    href: "/experiment",
    title: "Experiment",
    body: "A sandbox: draw states and arrows, then watch a token walk through the machine.",
  },
  {
    href: "/mistakes",
    title: "Mistakes",
    body: "The errors that catch almost everyone — the trap state, ε, and nondeterminism.",
  },
  {
    href: "/cheats",
    title: "Cheat codes",
    body: "A searchable reference, plus the regex ↔ NFA ↔ DFA Rosetta Stone.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <section className="max-w-3xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Draw an automaton, watch it run.
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          Statewise turns finite automata into something you can touch. Draw states and
          transitions, mark the start and the double circle, then type a string and watch a
          token travel — accepting or rejecting as it goes.
        </p>
        <p className="mt-3 text-slate-600">
          The same machine can be read as a <strong>regex</strong>, an <strong>NFA</strong> and a{" "}
          <strong>DFA</strong>. Statewise shows all three, the way Truthwise showed one truth
          table four ways.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/experiment"
            className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Open the sandbox
          </Link>
          <Link
            href="/learn"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Start learning
          </Link>
        </div>
      </section>

      <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {modes.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 hover:bg-slate-50"
          >
            <h2 className="font-semibold">{m.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{m.body}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
