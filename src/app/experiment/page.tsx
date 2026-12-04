import type { Metadata } from "next";
import Link from "next/link";
import { AutomatonLab } from "@/components/experiment/automaton-lab";
import { Icon } from "@/components/site/icon";
export const metadata: Metadata = {
  title: "Automata sandbox",
  description: "Build a machine, then follow a string one symbol at a time.",
};
export default function ExperimentPage() {
  return (
    <div className="container">
      <header className="page-heading split">
        <div>
          <p className="eyebrow">
            <Icon name="lab" />
            Your space to experiment
          </p>
          <h1>Let’s build a little understanding.</h1>
          <p className="lede">
            Draw a machine. Give it a string. See what happens at every step.
          </p>
        </div>
        <Link className="button" href="/learn">
          <Icon name="book" size={17} />
          Need a starting point?
        </Link>
      </header>
      <div className="lab-intro" aria-label="How to use the sandbox">
        <span>
          <strong>1</strong>Add your states
        </span>
        <span>
          <strong>2</strong>Connect them with symbols
        </span>
        <span>
          <strong>3</strong>Run a string and follow along
        </span>
      </div>
      <AutomatonLab />
      <p className="lab-bottom-note">
        <Icon name="info" size={17} />
        Try an example first. Change one thing, then run the same string again.
      </p>
    </div>
  );
}
