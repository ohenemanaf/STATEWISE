"use client";

import { completeLesson, useHydrated, useProgress } from "@/lib/progress";

export function LessonActions({ lessonKey }: { lessonKey: string }) {
  const hydrated = useHydrated();
  const progress = useProgress();
  const done = hydrated && !!progress.lessons[lessonKey];

  return (
    <button
      onClick={() => completeLesson(lessonKey)}
      disabled={!hydrated || done}
      className={`rounded-lg px-4 py-2 text-sm font-semibold ${
        done
          ? "cursor-default bg-green-100 text-green-700"
          : "bg-accent text-white hover:opacity-90 disabled:opacity-50"
      }`}
    >
      {done ? "✓ Completed" : "Mark complete"}
    </button>
  );
}
