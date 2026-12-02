import type { Metadata } from "next";
import Link from "next/link";
import { mistakes } from "@/content/mistakes";

export const metadata: Metadata = { title: "Mistakes" };

export default function MistakesIndex() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Learn from mistakes</h1>
      <p className="mt-2 text-slate-600">
        The errors that catch almost everyone — the tempting reasoning, and what is actually going on.
      </p>
      <ul className="mt-6 grid gap-3">
        {mistakes.map((m) => (
          <li key={m.slug}>
            <Link
              href={`/mistakes/${m.slug}`}
              className="block rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <span className="font-medium">{m.title}</span>
              <span className="mt-1 block text-sm text-slate-600">{m.intuition}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
