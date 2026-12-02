import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { mistakes } from "@/content/mistakes";

export function generateStaticParams() {
  return mistakes.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: mistakes.find((m) => m.slug === slug)?.title ?? "Mistake" };
}

export default async function MistakePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const m = mistakes.find((x) => x.slug === slug);
  if (!m) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/mistakes" className="text-sm text-slate-500 hover:text-slate-800">
        ← All mistakes
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">{m.title}</h1>
      <div className="mt-6 space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-red-500">The tempting reasoning</div>
          <p className="mt-1 text-red-900">{m.intuition}</p>
        </div>
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-green-600">What is really happening</div>
          <p className="mt-1 text-green-900">{m.correction}</p>
        </div>
        <div className="pt-2">
          <Link href="/experiment" className="text-sm font-semibold text-accent hover:underline">
            Try it in the sandbox →
          </Link>
        </div>
      </div>
    </div>
  );
}
