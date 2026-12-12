import { describe, it, expect } from "vitest";
import { modules } from "./modules";
import { mistakes } from "./mistakes";
import { cheats } from "./cheats";

describe("content integrity", () => {
  it("module and lesson slugs are unique", () => {
    const mSlugs = modules.map((m) => m.slug);
    expect(new Set(mSlugs).size).toBe(mSlugs.length);
    const lSlugs = modules.flatMap((m) => m.lessons.map((l) => l.slug));
    expect(new Set(lSlugs).size).toBe(lSlugs.length);
  });

  it("every module and lesson has a title, blurb and non-empty blocks", () => {
    for (const m of modules) {
      expect(m.title.length).toBeGreaterThan(0);
      expect(m.blurb.length).toBeGreaterThan(0);
      expect(m.lessons.length).toBeGreaterThan(0);
      for (const l of m.lessons) {
        expect(l.title.length).toBeGreaterThan(0);
        expect(l.blurb.length).toBeGreaterThan(0);
        expect(l.blocks.length).toBeGreaterThan(0);
        for (const b of l.blocks) {
          if (b.kind === "text" || b.kind === "note") {
            expect(b.body.length).toBeGreaterThan(0);
          } else {
            expect(b.prompt.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("every 'try' prompt points at something the learner can do", () => {
    for (const m of modules) {
      for (const l of m.lessons) {
        for (const b of l.blocks) {
          if (b.kind === "try") {
            expect(b.prompt).toMatch(/sandbox|preset|draw|load|run|simulate|cheat/i);
          }
        }
      }
    }
  });

  it("mistakes have unique slugs and non-empty fields", () => {
    const slugs = mistakes.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const m of mistakes) {
      expect(m.title.length).toBeGreaterThan(0);
      expect(m.intuition.length).toBeGreaterThan(0);
      expect(m.correction.length).toBeGreaterThan(0);
    }
  });

  it("cheats have unique ids and terms and non-empty fields", () => {
    const ids = cheats.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    const terms = cheats.map((c) => c.term.toLowerCase());
    expect(new Set(terms).size).toBe(terms.length);
    for (const c of cheats) {
      expect(c.term.length).toBeGreaterThan(0);
      expect(c.definition.length).toBeGreaterThan(0);
    }
  });
});
