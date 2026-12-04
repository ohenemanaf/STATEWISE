"use client";
import Link from "next/link";
import { completeLesson, useProgress } from "@/lib/progress";
import { Icon } from "@/components/site/icon";

export function LessonComplete({
  lessonKey,
  next,
}: {
  lessonKey: string;
  next?: { href: string; title: string };
}) {
  const progress = useProgress();
  const done = !!progress.lessons[lessonKey];
  return (
    <div className="lesson-complete">
      <button
        className={`button ${done ? "pressed" : "primary"}`}
        disabled={done}
        onClick={() => completeLesson(lessonKey)}
      >
        <Icon name="check" size={18} />
        {done ? "Lesson completed" : "Mark lesson complete"}
      </button>
      {next ? (
        <Link className="text-link" href={next.href}>
          Next: {next.title}
          <Icon name="chevron" size={16} />
        </Link>
      ) : (
        <Link className="text-link" href="/experiment">
          Put it into practice
          <Icon name="lab" size={17} />
        </Link>
      )}
    </div>
  );
}
