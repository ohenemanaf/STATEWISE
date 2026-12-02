/** Shared content model for Statewise: lessons, mistakes and cheat codes. */

export type LessonBlock =
  | { kind: "text"; body: string }
  | { kind: "note"; body: string }
  | { kind: "try"; prompt: string };

export interface Lesson {
  slug: string;
  title: string;
  blurb: string;
  blocks: LessonBlock[];
}

export interface Module {
  slug: string;
  title: string;
  blurb: string;
  lessons: Lesson[];
}

export interface Mistake {
  slug: string;
  title: string;
  /** The tempting reasoning that leads students astray. */
  intuition: string;
  /** What is actually going on. */
  correction: string;
}

export interface Cheat {
  id: string;
  term: string;
  definition: string;
  /** Searchable aliases and symbols, e.g. "DFA", "deterministic". */
  aliases: string[];
}
