import type { Metadata } from "next";
import Link from "next/link";
import { modules } from "@/content/modules";

export const metadata: Metadata = { title: "Learn" };

export default function LearnIndex() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Learn</h1>
      <p className="mt-2 text-slate-600">
        Short lessons that end in a “try it” — you draw and simulate as soon as the idea lands.
      </p>
      {modules.map((m) => (
        <section key={m.slug} className="mt-8">
          <h2 className="text-xl font-semibold">{m.title}</h2>
          <p className="mt-1 text-slate-600">{m.blurb}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {m.lessons.map((l) => (
              <li key={l.slug}>
                <Link
                  href={`/learn/${m.slug}/${l.slug}`}
                  className="block rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
                >
                  <span className="font-medium">{l.title}</span>
                  <span className="mt-1 block text-sm text-slate-600">{l.blurb}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
