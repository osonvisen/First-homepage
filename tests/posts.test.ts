import { describe, expect, it } from "vitest";
import { publishedPosts, toMeta } from "../src/blog/posts.ts";

const post = (fileName: string, date: string, extra = "") => ({
  fileName,
  source: `---\ntitle: ${fileName}\ndate: ${date}\nlang: nb\nsummary: S\n${extra}\n---\nBody`,
});

describe("publishedPosts", () => {
  it("leaves out drafts and puts the newest first", () => {
    const result = publishedPosts([post("old.md", "2026-01-01"), post("new.md", "2026-06-01"), post("draft.md", "2026-12-01", "draft: true")]);
    expect(result.ok && result.value.map((p) => p.slug)).toEqual(["new", "old"]);
  });

  it("stops on two files with the same slug, also when one is a draft", () => {
    const result = publishedPosts([post("Lære.md", "2026-01-01"), post("laere.md", "2026-01-02", "draft: true")]);
    expect(result).toEqual({ ok: false, error: ["Lære.md, laere.md: share the URL slug «laere», rename one of them"] });
  });

  it("collects the errors from every file", () => {
    const result = publishedPosts([{ fileName: "a.md", source: "no front matter" }, { fileName: "b c.md", source: "no front matter" }]);
    expect(result.ok ? [] : result.error).toHaveLength(3);
  });

  it("gives no posts when there are no files", () => {
    expect(publishedPosts([])).toEqual({ ok: true, value: [] });
  });
});

describe("toMeta", () => {
  it("drops the body and the draft flag", () => {
    const result = publishedPosts([post("a.md", "2026-01-01")]);
    expect(result.ok && Object.keys(toMeta(result.value[0])).sort()).toEqual(["date", "lang", "link", "slug", "summary", "tags", "title"]);
  });
});
