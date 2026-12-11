import { describe, expect, it } from "vitest";
import { parsePost, slugFromFileName } from "../src/blog/post.ts";

const file = (frontMatter: string, body = "Hello **world**.") => `---\n${frontMatter}\n---\n${body}\n`;
const valid = `title: Learning Kotlin
date: 2026-12-10
lang: en
summary: A full-stack todo app.
tags: [Kotlin, Spring]
link: https://github.com/example/todo`;

describe("slugFromFileName", () => {
  it("turns æ, ø and å into ae, o and a", () => {
    expect(slugFromFileName("lærer-kotlin-på-høsten.md")).toEqual({ ok: true, value: "laerer-kotlin-pa-hosten" });
  });

  it("turns both a composed and a decomposed «å» into «a»", () => {
    const composed = "p\u00e5-tur.md";
    const decomposed = "pa\u030a-tur.md";
    expect(composed).not.toBe(decomposed);
    expect(slugFromFileName(composed)).toEqual({ ok: true, value: "pa-tur" });
    expect(slugFromFileName(decomposed)).toEqual({ ok: true, value: "pa-tur" });
  });

  it("turns capitals into small letters, also Æ, Ø and Å", () => {
    expect(slugFromFileName("Lærer-KOTLIN-ÆØÅ.md")).toEqual({ ok: true, value: "laerer-kotlin-aeoa" });
  });

  it("rejects spaces, other letters and double hyphens with the file name in the message", () => {
    for (const name of ["my post.md", "café.md", "a--b.md", "-a.md"]) {
      const result = slugFromFileName(name);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error).toContain(name);
    }
  });
});

describe("parsePost", () => {
  it("reads the front matter and keeps the Markdown body", () => {
    const result = parsePost("learning-kotlin.md", file(valid));
    expect(result).toEqual({
      ok: true,
      value: {
        slug: "learning-kotlin",
        title: "Learning Kotlin",
        date: "2026-12-10",
        lang: "en",
        summary: "A full-stack todo app.",
        tags: ["Kotlin", "Spring"],
        link: "https://github.com/example/todo",
        draft: false,
        body: "Hello **world**.",
      },
    });
  });

  it("treats tags, link and draft as optional", () => {
    const result = parsePost("a.md", file("title: T\ndate: 2026-01-31\nlang: nb\nsummary: S\nlink: ''"));
    expect(result.ok && result.value).toMatchObject({ tags: [], link: undefined, draft: false });
  });

  it("reads a file the way Pages CMS writes it, with quoted date, block list and empty fields", () => {
    const source = "---\ntitle: Jeg lærer Kotlin\ndate: '2026-12-10'\nlang: nb\nsummary: Fra C# til Kotlin.\ntags:\n  - Kotlin\n  - Spring Boot\nlink:\ndraft: false\n---\n## Første uke\n\nTekst.\n";
    const result = parsePost("jeg-laerer-kotlin.md", source);
    expect(result.ok && result.value).toMatchObject({ date: "2026-12-10", tags: ["Kotlin", "Spring Boot"], link: undefined, draft: false, body: "## Første uke\n\nTekst." });
  });

  it("treats empty tags as no tags", () => {
    const result = parsePost("a.md", file("title: T\ndate: 2026-01-31\nlang: nb\nsummary: S\ntags:"));
    expect(result.ok && result.value.tags).toEqual([]);
  });

  it("reads a draft", () => {
    const result = parsePost("a.md", file(`${valid}\ndraft: true`));
    expect(result.ok && result.value.draft).toBe(true);
  });

  it("reports every problem at once", () => {
    const result = parsePost("Bad Name.md", file("date: 2026-02-30\nlang: de\ntags: [ok, '']\nlink: javascript:alert(1)\ndraft: yes please"));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toHaveLength(8);
      expect(result.error.every((message) => message.startsWith("Bad Name.md"))).toBe(true);
    }
  });

  it("fails when the front matter is missing", () => {
    expect(parsePost("a.md", "Just text")).toEqual({ ok: false, error: ["a.md: missing front matter between --- lines"] });
  });
});
