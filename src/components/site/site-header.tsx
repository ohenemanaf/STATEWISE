import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/experiment", label: "Experiment" },
  { href: "/mistakes", label: "Mistakes" },
  { href: "/cheats", label: "Cheat codes" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
        <Link href="/" className="text-slate-900">
          <Logo />
        </Link>
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-md px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
