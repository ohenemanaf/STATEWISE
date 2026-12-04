import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { mistakes } from "@/content/mistakes";
import { Icon } from "@/components/site/icon";
import { RichText } from "@/components/site/rich-text";
export function generateStaticParams() {
  return mistakes.map((m) => ({ slug: m.slug }));
}
type Params = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: mistakes.find((m) => m.slug === slug)?.title ?? "Mistake" };
}
export default async function MistakePage({ params }: Params) {
  const { slug } = await params,
    m = mistakes.find((x) => x.slug === slug);
  if (!m) notFound();
  return (
    <div className="container">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link href="/mistakes">Mistakes</Link>
        <Icon name="chevron" size={13} />
        <span>Untangle an idea</span>
      </nav>
      <div className="lesson-layout">
        <article className="lesson-article">
          <p className="eyebrow">
            <Icon name="bulb" />A common misconception
          </p>
          <h1>{m.title}</h1>
          <p className="article-intro">
            Let’s look at the intuition, then follow what the machine actually
            does.
          </p>
          <div className="lesson-body">
            <section className="correction-box tempting">
              <h2>
                <Icon name="close" size={19} />
                The tempting reasoning
              </h2>
              <p>{m.intuition}</p>
            </section>
            <section className="correction-box correct">
              <h2>
                <Icon name="check" size={19} />
                What’s really happening
              </h2>
              <p>
                <RichText text={m.correction} />
              </p>
            </section>
            <section className="try-box">
              <h2>
                <Icon name="lab" />
                See it for yourself
              </h2>
              <p>
                Open an example machine and step through a string. Watch the
                states and transitions as you test the idea.
              </p>
              <Link className="button primary" href="/experiment">
                Try it in the sandbox
              </Link>
            </section>
          </div>
        </article>
        <aside className="lesson-aside">
          <h2>More things to untangle</h2>
          <nav aria-label="Other mistakes">
            {mistakes.map((item) => (
              <Link
                key={item.slug}
                href={`/mistakes/${item.slug}`}
                aria-current={item.slug === slug ? "page" : undefined}
              >
                <Icon name="bulb" size={16} />
                {item.title}
              </Link>
            ))}
          </nav>
          <div className="course-note">
            <Link className="text-link" href="/cheats">
              Look up a concept
              <Icon name="grid" size={16} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
