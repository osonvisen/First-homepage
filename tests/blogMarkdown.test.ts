import { describe, expect, it } from "vitest";
import { blogMarkdown } from "../scripts/blogMarkdown.ts";
import type { PostDate, PostSlug } from "../src/blog/post.ts";
import type { PostMeta } from "../src/blog/posts.ts";
import type { PageData } from "../src/types.ts";

const post = (slug: string, lang: "nb" | "en", date: string): PostMeta =>
  ({ slug: slug as PostSlug, title: `Title ${slug}`, date: date as PostDate, lang, summary: `Summary ${slug}.`, tags: [] });

const page = (posts: PostMeta[]): PageData =>
  ({ lang: "en", shared: { name: "Test Person" }, text: { role: "Developer", blogPageIntro: "Short posts." }, games: [], posts });

describe("blogMarkdown", () => {
  const markdown = blogMarkdown(page([post("spring", "en", "2026-12-10"), post("kotlin", "nb", "2026-11-01")]));

  it("has a heading, the intro and links to the blog in both languages", () => {
    expect(markdown).toMatch(/^## Blog\n\nShort posts\.\n\n- All posts: https:\/\/orjans\.no\/en\/blog\/ \(Norwegian: https:\/\/orjans\.no\/blogg\/\)/);
  });

  it("lists the posts in the given order with date, link and summary, and marks those not in English", () => {
    expect(markdown).toContain(
      "- 2026-12-10: [Title spring](https://orjans.no/en/blog/spring/): Summary spring.\n" +
        "- 2026-11-01: [Title kotlin](https://orjans.no/blogg/kotlin/) (in Norwegian): Summary kotlin.",
    );
  });

  it("is empty when nothing is published", () => {
    expect(blogMarkdown(page([]))).toBe("");
  });
});
