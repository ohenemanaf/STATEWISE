"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icon";
import { Logo } from "./logo";

const links: { href: string; label: string; icon: IconName }[] = [
  { href: "/learn", label: "Learn", icon: "book" },
  { href: "/experiment", label: "Sandbox", icon: "lab" },
  { href: "/mistakes", label: "Mistakes", icon: "bulb" },
  { href: "/cheats", label: "Cheat codes", icon: "grid" },
];
export function SiteHeader() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" aria-label="Statewise home" className="brand-link">
          <Logo />
        </Link>
        <nav aria-label="Main navigation" className="main-nav">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname.startsWith(l.href) ? "page" : undefined}
            >
              <Icon name={l.icon} size={18} />
              <span>{l.label}</span>
            </Link>
          ))}
        </nav>
        <a
          className="source-link"
          href="https://github.com/ohenemanaf/STATEWISE"
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="code" size={17} />
          Source<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </header>
  );
}
