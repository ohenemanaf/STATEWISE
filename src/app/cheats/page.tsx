"use client";

import { useState } from "react";
import { cheats } from "@/content/cheats";

export default function CheatsPage() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const filtered = cheats.filter(
    (c) =>
      !query ||
      c.term.toLowerCase().includes(query) ||
      c.definition.toLowerCase().includes(query) ||
      c.aliases.some((a) => a.toLowerCase().includes(query)),
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Cheat codes</h1>
      <p className="mt-2 text-slate-600">
        A searchable reference, plus the regex ↔ NFA ↔ DFA Rosetta Stone. Search by name or symbol —
        try <code className="rounded bg-slate-100 px-1">Σ</code>, <code className="rounded bg-slate-100 px-1">ε</code> or{" "}
        <code className="rounded bg-slate-100 px-1">determinize</code>.
      </p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search…"
        className="mt-5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-accent"
      />
      <ul className="mt-4 grid gap-2">
        {filtered.map((c) => (
          <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="font-medium">{c.term}</div>
            <div className="mt-1 text-sm text-slate-700">{c.definition}</div>
            {c.aliases.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.aliases.map((a) => (
                  <span key={a} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                    {a}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
        {filtered.length === 0 && <li className="text-sm text-slate-500">No matches for “{q}”.</li>}
      </ul>
    </div>
  );
}
