import type { Metadata } from "next";
import Link from "next/link";
import { mistakes } from "@/content/mistakes";
import { Icon, type IconName } from "@/components/site/icon";
export const metadata: Metadata = { title: "Learn from mistakes" };
const icons: IconName[] = ["accept", "connect", "step", "reset"];
export default function MistakesPage() {
  return (
    <div className="container">
      <header className="page-heading">
        <p className="eyebrow">
          <Icon name="bulb" />A different way to understand
        </p>
        <h1>Getting stuck is part of learning.</h1>
        <p className="lede">
          A few ideas sound right until you watch the machine. Let’s untangle
          the common ones, one misconception at a time.
        </p>
      </header>
      <div className="mistake-grid">
        {mistakes.map((m, i) => (
          <Link
            href={`/mistakes/${m.slug}`}
            key={m.slug}
            className="mistake-card"
          >
            <span className="icon-tile">
              <Icon name={icons[i % icons.length]} size={23} />
            </span>
            <h2 style={{ fontSize: "1.15rem" }}>{m.title}</h2>
            <p>{m.intuition}</p>
            <span className="text-link">
              See what’s really happening
              <Icon name="chevron" size={16} />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
