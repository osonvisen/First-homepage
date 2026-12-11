import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { BlogPage } from "../src/BlogPage.tsx";
import type { PostMeta } from "../src/blog/posts.ts";
import type { PostDate, PostSlug } from "../src/blog/post.ts";
import type { Lang } from "../src/types.ts";

const post = (slug: string, lang: Lang, date: string): PostMeta => ({
  slug: slug as PostSlug,
  title: `Title ${slug}`,
  date: date as PostDate,
  lang,
  summary: `Summary ${slug}`,
  tags: ["Kotlin"],
});

const posts = [post("newest", "en", "2026-12-10"), post("older", "nb", "2026-11-01")];
const render = (lang: Lang, list: PostMeta[] = posts) =>
  renderToString(<BlogPage lang={lang} shared={{ name: "Test Person" }} text={{ role: "Developer", blogPageIntro: "Short posts." }} games={[]} posts={list} />);

/** The post item for this slug, so markup from the other item does not count. */
const item = (html: string, slug: string) => html.match(new RegExp(`<article[^>]*>(?:(?!</article>)[\\s\\S])*?${slug}/"[\\s\\S]*?</article>`))?.[0] ?? "";

describe("BlogPage", () => {
  it("shows the title and the intro in the page language", () => {
    expect(render("nb")).toMatch(/<h1[^>]*>Blogg<\/h1>/);
    expect(render("en")).toMatch(/<h1[^>]*>Blog<\/h1>/);
    expect(render("nb")).toContain("Short posts.");
  });

  it("lists every post in both languages, in the order given", () => {
    for (const lang of ["nb", "en"] as const) {
      const html = render(lang);
      expect(html.indexOf("Title newest")).toBeLessThan(html.indexOf("Title older"));
    }
  });

  it("links each post to its address in its own language", () => {
    const html = render("nb");
    expect(html).toContain('href="/en/blog/newest/"');
    expect(html).toContain('href="/blogg/older/"');
  });

  it("marks a post in the other language and gives it its own lang", () => {
    const html = render("nb");
    expect(item(html, "newest")).toMatch(/^<article class="post-item" lang="en">/);
    expect(item(html, "newest")).toContain('<span class="post-lang">English</span>');
    expect(item(html, "older")).not.toContain("post-lang");
    expect(item(html, "older")).not.toContain("lang=\"nb\">");
  });

  it("writes the date in the language of the post", () => {
    const html = render("nb");
    expect(item(html, "newest")).toContain('<time dateTime="2026-12-10">10 December 2026</time>');
    expect(item(html, "older")).toContain("1. november 2026");
  });

  it("says so when there are no posts, without a back-to-top link", () => {
    const html = render("en", []);
    expect(html).toContain("No posts yet.");
    expect(html).not.toContain("back-to-top");
  });

  it("links to the RSS feed as a feed, in the page language", () => {
    expect(render("nb")).toContain('<a class="quiet-link" href="/rss.xml" type="application/rss+xml">Følg med via RSS</a>');
    expect(render("en", [])).toContain(">Follow via RSS</a>");
  });

  it("does not show tags in the list", () => {
    expect(render("nb")).not.toContain("Kotlin");
  });
});
