import Link from "next/link";
import { Logo } from "./logo";
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <Link href="/" aria-label="Statewise home">
            <Logo />
          </Link>
          <p>A little less abstract. A lot more understood.</p>
        </div>
        <div className="footer-links">
          <span>Explore the learning series</span>
          <div>
            <a
              href="https://branchwise-nine.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              Branchwise<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href="https://truthwise.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              Truthwise<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href="https://github.com/ohenemanaf/STATEWISE"
              target="_blank"
              rel="noreferrer"
            >
              GitHub<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </div>
      <div className="container footer-bottom">
        Free to explore. No account needed. Your learning progress stays on this
        device.
      </div>
    </footer>
  );
}
