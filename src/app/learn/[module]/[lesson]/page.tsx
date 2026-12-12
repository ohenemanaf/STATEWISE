import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { modules } from "@/content/modules";
import { LessonActions } from "@/components/teach/lesson-actions";

export function generateStaticParams() {
  return modules.flatMap((m) => m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}): Promise<Metadata> {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const lesson = modules.find((m) => m.slug === moduleSlug)?.lessons.find((l) => l.slug === lessonSlug);
  return { title: lesson?.title ?? "Lesson" };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ module: string; lesson: string }>;
}) {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const mod = modules.find((m) => m.slug === moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  if (!mod || !lesson) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/learn" className="text-sm text-slate-500 hover:text-slate-800">
        ← {mod.title}
      </Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">{lesson.title}</h1>
      <div className="mt-6 space-y-4">
        {lesson.blocks.map((b, i) => {
          if (b.kind === "text") {
            return (
              <p key={i} className="leading-relaxed text-slate-800">
                {b.body}
              </p>
            );
          }
          if (b.kind === "note") {
            return (
              <div key={i} className="rounded-lg border border-indigo-200 bg-indigo-50 p-4 text-indigo-900">
                {b.body}
              </div>
            );
          }
          return (
            <div key={i} className="rounded-lg border border-accent/30 bg-accent/5 p-4">
              <span className="font-semibold text-accent">Try it — </span>
              <span className="text-slate-800">{b.prompt}</span>
              <div className="mt-2">
                <Link href="/experiment" className="text-sm font-semibold text-accent hover:underline">
                  Open the sandbox →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <LessonActions lessonKey={`${mod.slug}/${lesson.slug}`} />
      </div>
    </div>
  );
}
