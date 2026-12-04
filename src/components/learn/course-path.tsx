"use client";
import Link from "next/link";
import { modules } from "@/content/modules";
import { useProgress } from "@/lib/progress";
import { Icon } from "@/components/site/icon";

export function CoursePath() {
  const progress = useProgress();
  return (
    <>
      {modules.map((mod) => {
        const done = mod.lessons.filter(
          (l) => progress.lessons[`${mod.slug}/${l.slug}`],
        ).length;
        return (
          <section
            className="course-grid"
            key={mod.slug}
            aria-label={mod.title}
          >
            <aside className="course-overview">
              <span className="icon-tile">
                <Icon name="book" size={24} />
              </span>
              <h2>{mod.title}</h2>
              <p>{mod.blurb}</p>
              <div className="progress-label">
                <span>Your progress</span>
                <span>
                  {done} / {mod.lessons.length}
                </span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label={`${mod.title} progress`}
                aria-valuemin={0}
                aria-valuemax={mod.lessons.length}
                aria-valuenow={done}
              >
                <span
                  style={{ width: `${(done / mod.lessons.length) * 100}%` }}
                />
              </div>
              <div className="course-note">
                <Icon name="shield" size={17} />
                <span>
                  Pick up where you left off. Progress is saved on this device.
                </span>
              </div>
            </aside>
            <div className="lesson-list">
              {mod.lessons.map((lesson, i) => {
                const complete =
                  !!progress.lessons[`${mod.slug}/${lesson.slug}`];
                return (
                  <Link
                    className="lesson-card"
                    key={lesson.slug}
                    href={`/learn/${mod.slug}/${lesson.slug}`}
                  >
                    <span className={`lesson-number ${complete ? "done" : ""}`}>
                      {complete ? (
                        <Icon name="check" size={17} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    <div>
                      {i === 0 && !complete && (
                        <span className="badge">Start here</span>
                      )}
                      {complete && <span className="badge">Completed</span>}
                      <h3>{lesson.title}</h3>
                      <p>{lesson.blurb}</p>
                    </div>
                    <Icon name="chevron" size={18} />
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
