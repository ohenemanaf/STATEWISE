import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { modules } from "@/content/modules";
import { Icon } from "@/components/site/icon";
import { RichText } from "@/components/site/rich-text";
import { LessonComplete } from "@/components/learn/lesson-complete";

export function generateStaticParams() {
  return modules.flatMap((m) =>
    m.lessons.map((l) => ({ module: m.slug, lesson: l.slug })),
  );
}
type Params = { params: Promise<{ module: string; lesson: string }> };
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  return {
    title:
      modules
        .find((m) => m.slug === moduleSlug)
        ?.lessons.find((l) => l.slug === lessonSlug)?.title ?? "Lesson",
  };
}
export default async function LessonPage({ params }: Params) {
  const { module: moduleSlug, lesson: lessonSlug } = await params;
  const mod = modules.find((m) => m.slug === moduleSlug);
  const lesson = mod?.lessons.find((l) => l.slug === lessonSlug);
  if (!mod || !lesson) notFound();
  const index = mod.lessons.indexOf(lesson),
    next = mod.lessons[index + 1];
  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/learn">Learn</Link>
        <Icon name="chevron" size={13} />
        <span>{mod.title}</span>
      </nav>
      <div className="lesson-layout">
        <article className="lesson-article">
          <p className="eyebrow">
            Lesson {index + 1} of {mod.lessons.length}
          </p>
          <h1>{lesson.title}</h1>
          <p className="article-intro">{lesson.blurb}</p>
          <div className="lesson-body">
            {lesson.blocks.map((block, i) =>
              block.kind === "text" ? (
                <p key={i}>
                  <RichText text={block.body} />
                </p>
              ) : block.kind === "note" ? (
                <aside className="try-box" key={i}>
                  <RichText text={block.body} />
                </aside>
              ) : (
                <section className="try-box" key={i}>
                  <h2>
                    <Icon name="lab" />
                    Your turn to try it
                  </h2>
                  <p>{block.prompt}</p>
                  <Link className="button primary" href="/experiment">
                    <Icon name="lab" size={17} />
                    Open the sandbox
                  </Link>
                </section>
              ),
            )}
          </div>
          <LessonComplete
            lessonKey={`${mod.slug}/${lesson.slug}`}
            next={
              next
                ? { href: `/learn/${mod.slug}/${next.slug}`, title: next.title }
                : undefined
            }
          />
        </article>
        <aside className="lesson-aside">
          <h2>In this module</h2>
          <nav aria-label="Module lessons">
            {mod.lessons.map((l, i) => (
              <Link
                key={l.slug}
                href={`/learn/${mod.slug}/${l.slug}`}
                aria-current={l.slug === lesson.slug ? "page" : undefined}
              >
                <span className="lesson-number">{i + 1}</span>
                {l.title}
              </Link>
            ))}
          </nav>
          <div className="course-note">
            <Icon name="info" size={17} />
            <span>
              Try the exercise before moving on. Understanding comes from doing.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
