"use client";
import Link from "next/link";
import { useState } from "react";
import { cheats } from "@/content/cheats";
import { Icon, type IconName } from "@/components/site/icon";
const groups: { id: string; name: string; icon: IconName; terms?: string[] }[] =
  [
    { id: "all", name: "All concepts", icon: "grid" },
    {
      id: "building",
      name: "Building blocks",
      icon: "circle",
      terms: [
        "state",
        "start-state",
        "accept-state",
        "transition",
        "alphabet",
        "language",
      ],
    },
    {
      id: "running",
      name: "Running a machine",
      icon: "play",
      terms: ["dfa", "nfa", "epsilon-nfa", "epsilon-closure", "trap-state"],
    },
    {
      id: "connections",
      name: "Making connections",
      icon: "connect",
      terms: [
        "subset-construction",
        "minimization",
        "regular-expression",
        "rosetta",
      ],
    },
  ];
export default function CheatsPage() {
  const [q, setQ] = useState(""),
    [group, setGroup] = useState("all");
  const query = q.trim().toLowerCase(),
    category = groups.find((g) => g.id === group)!;
  const filtered = cheats.filter(
    (c) =>
      (!category.terms || category.terms.includes(c.id)) &&
      (!query ||
        [c.term, c.definition, ...c.aliases].some((s) =>
          s.toLowerCase().includes(query),
        )),
  );
  return (
    <div className="container">
      <header className="page-heading">
        <p className="eyebrow">
          <Icon name="grid" />
          Keep the ideas close
        </p>
        <h1>A little reference. A lot of clarity.</h1>
        <p className="lede">
          The symbols, definitions, and connections, in plain language. Search
          for a term or browse by what you’re working on.
        </p>
      </header>
      <div className="reference-layout">
        <aside className="reference-sidebar">
          <h2>Browse concepts</h2>
          <nav aria-label="Reference categories">
            {groups.map((g) => (
              <button
                className="reference-filter"
                key={g.id}
                aria-pressed={group === g.id}
                onClick={() => setGroup(g.id)}
              >
                <Icon name={g.icon} size={17} />
                {g.name}
              </button>
            ))}
          </nav>
          <p>New to automata? The learning path puts each idea in context.</p>
          <Link className="text-link" style={{ marginTop: 12 }} href="/learn">
            Start with the essentials
          </Link>
        </aside>
        <section aria-label="Concept reference">
          <label className="search-field">
            <Icon name="search" />
            <span className="sr-only">Search concepts</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a term, symbol, or idea…"
              type="search"
            />
          </label>
          <p className="search-results-label" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "concept" : "concepts"}
            {group !== "all" ? ` in ${category.name.toLowerCase()}` : ""} · Try
            “ε”, “trap state”, or “regex”
          </p>
          <ul className="reference-list">
            {filtered.map((c) => (
              <li key={c.id} className="reference-entry">
                <h2>{c.term}</h2>
                <p>{c.definition}</p>
                <div className="aliases">
                  {c.aliases.map((alias) => (
                    <span key={alias}>{alias}</span>
                  ))}
                </div>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="empty-results">
                <Icon
                  name="search"
                  size={25}
                  style={{ margin: "0 auto 12px" }}
                />
                <h2 style={{ fontSize: "1rem" }}>No concepts found</h2>
                <p style={{ margin: "8px 0 18px" }}>
                  Try another term or search across all concepts.
                </p>
                <button
                  className="button small"
                  onClick={() => {
                    setGroup("all");
                    setQ("");
                  }}
                >
                  Clear filters
                </button>
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
