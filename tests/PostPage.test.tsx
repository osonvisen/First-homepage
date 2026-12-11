import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { PostPage } from "../src/PostPage.tsx";
import type { PostMeta } from "../src/blog/posts.ts";
import type { PostDate, PostSlug } from "../src/blog/post.ts";
import type { Lang } from "../src/types.ts";

const post = (overrides: Partial<PostMeta> = {}): PostMeta => ({
  slug: "laerer-kotlin" as PostSlug,
  title: "Jeg lærer Kotlin",
  date: "2026-12-10" as PostDate,
  lang: "nb",
  summary: "Fra C# til Kotlin.",
  tags: ["Kotlin", "Spring Boot"],
  link: "https://www.github.com/example/todo",
  ...overrides,
});

const render = (meta: PostMeta, lang: Lang = meta.lang) =>
  renderToString(<PostPage lang={lang} shared={{ name: "Test Person" }} text={{ role: "Developer" }} games={[]} posts={[]} post={meta} html="<p>Hello <strong>world</strong></p>" />);

describe("PostPage", () => {
  it("shows the title, the date in the page language and the summary", () => {
    const html = render(post());
    expect(html).toMatch(/<h1 id="post-title" class="page-title">Jeg lærer Kotlin<\/h1>/);
    expect(html).toContain('<time dateTime="2026-12-10">10. desember 2026</time>');
    expect(html).toContain("Fra C# til Kotlin.");
  });

  it("puts the HTML made at build time into the page", () => {
    expect(render(post())).toContain('<div class="prose"><p>Hello <strong>world</strong></p></div>');
  });

  it("links back to the blog list in the same language", () => {
    expect(render(post())).toMatch(/<a class="quiet-link" href="\/blogg\/">.*Alle innlegg<\/a>/);
    expect(render(post({ lang: "en" }))).toMatch(/<a class="quiet-link" href="\/en\/blog\/">.*All posts<\/a>/);
  });

  it("lists the tags with a label", () => {
    expect(render(post())).toContain('<ul class="tags" aria-label="Tagger"><li>Kotlin</li><li>Spring Boot</li></ul>');
  });

  it("names the site of the link and opens it in a new tab", () => {
    expect(render(post())).toMatch(/<a class="button outline" href="https:\/\/www\.github\.com\/example\/todo" target="_blank" rel="noopener">Mer på github\.com/);
  });

  it("leaves out the footer when there are no tags and no link", () => {
    expect(render(post({ tags: [], link: undefined }))).not.toContain("post-footer");
  });

  it("ends with a link back to the top", () => {
    expect(render(post())).toContain("Til toppen");
  });
});
