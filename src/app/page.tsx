import Link from "next/link";
import { MachinePreview } from "@/components/home/machine-preview";
import { Icon, type IconName } from "@/components/site/icon";
import { modules } from "@/content/modules";
import { mistakes } from "@/content/mistakes";
import { cheats } from "@/content/cheats";

const modes: {
  href: string;
  title: string;
  body: string;
  meta: string;
  icon: IconName;
}[] = [
  {
    href: "/learn",
    title: "Learn the essentials",
    body: "Start with a state. Build up to a whole machine, with something to try in every lesson.",
    meta: `${modules.reduce((n, m) => n + m.lessons.length, 0)} short lessons`,
    icon: "book",
  },
  {
    href: "/experiment",
    title: "Make it your own",
    body: "Draw states, connect transitions, and watch your string move through the machine.",
    meta: "An open sandbox",
    icon: "lab",
  },
  {
    href: "/mistakes",
    title: "Untangle a mistake",
    body: "Trap states, epsilon, nondeterminism. Understand the little things that trip us up.",
    meta: `${mistakes.length} common misconceptions`,
    icon: "bulb",
  },
  {
    href: "/cheats",
    title: "Find that one thing",
    body: "A clear reference for the symbols, definitions, and connections you need.",
    meta: `${cheats.length} searchable concepts`,
    icon: "grid",
  },
];
export default function HomePage() {
  return (
    <div className="container">
      <section className="hero">
        <div>
          <p className="eyebrow">
            <Icon name="connect" />
            Finite automata, made visible
          </p>
          <h1>
            See the string.
            <br />
            <span>Understand the machine.</span>
          </h1>
          <p className="lede">
            States and arrows make more sense when you can see them work. Build
            a machine, follow every symbol, and discover why a string is
            accepted.
          </p>
          <div className="hero-actions">
            <Link
              className="button primary"
              href="/learn/drawing-automata/states-and-start"
            >
              <Icon name="book" size={18} />
              Start learning
            </Link>
            <Link className="button" href="/experiment">
              <Icon name="lab" size={18} />
              Try the sandbox
            </Link>
          </div>
          <p className="hero-assurance">
            <Icon name="shield" size={15} />
            Free. No sign-up. Everything runs in your browser.
          </p>
        </div>
        <MachinePreview />
      </section>
      <section className="pathways" aria-labelledby="choose-path">
        <div className="section-heading">
          <div>
            <h2 id="choose-path">A way in, wherever you are.</h2>
            <p>Follow a lesson, experiment freely, or look something up.</p>
          </div>
          <span className="badge">Built for understanding</span>
        </div>
        <div className="pathway-grid">
          {modes.map((m) => (
            <Link href={m.href} className="pathway-card" key={m.href}>
              <span className="icon-tile">
                <Icon name={m.icon} size={23} />
              </span>
              <div>
                <h3>{m.title}</h3>
                <p>{m.body}</p>
              </div>
              <span className="card-meta">
                {m.meta}
                <Icon name="chevron" size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="concept-strip" aria-label="The three building blocks">
        <div>
          <h2>
            Just a few marks.
            <br />A whole new way to think.
          </h2>
          <p>You already have everything you need to begin.</p>
        </div>
        <div className="concept-item">
          <Icon name="circle" size={26} />
          <div>
            States<small>Where the machine can be</small>
          </div>
        </div>
        <div className="concept-item">
          <Icon name="connect" size={26} />
          <div>
            Transitions<small>What happens on a symbol</small>
          </div>
        </div>
        <div className="concept-item">
          <Icon name="accept" size={26} />
          <div>
            Accepting states<small>Where a string says yes</small>
          </div>
        </div>
      </section>
    </div>
  );
}
