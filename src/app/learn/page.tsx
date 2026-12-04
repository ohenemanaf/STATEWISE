import type { Metadata } from "next";
import { CoursePath } from "@/components/learn/course-path";
import { Icon } from "@/components/site/icon";
export const metadata: Metadata = { title: "Learn" };
export default function LearnPage() {
  return (
    <div className="container">
      <header className="page-heading">
        <p className="eyebrow">
          <Icon name="book" />
          The learning path
        </p>
        <h1>From a circle to a working machine.</h1>
        <p className="lede">
          One idea at a time, with room to try it yourself. Start at the
          beginning or jump to the part you need.
        </p>
      </header>
      <CoursePath />
    </div>
  );
}
