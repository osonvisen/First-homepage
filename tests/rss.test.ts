import { describe, expect, it } from "vitest";
import { buildRss } from "../scripts/rss.ts";
import type { PostDate, PostSlug } from "../src/blog/post.ts";
import type { PostMeta } from "../src/blog/posts.ts";

const post = (slug: string, lang: "nb" | "en", date: string, overrides: Partial<PostMeta> = {}): PostMeta =>
  ({ slug: slug as PostSlug, title: `Title ${slug}`, date: date as PostDate, lang, summary: `Summary ${slug}`, tags: [], ...overrides });

const channel = { title: "Blogg / Blog – Test Person", description: "Korte innlegg / Short posts" };
const feed = buildRss([post("spring", "en", "2026-12-10", { tags: ["Spring", "C# & .NET"] }), post("kotlin", "nb", "2026-11-01")], channel);

/** The <item> for a post, so markup from the other item does not count. */
const itemFor = (slug: string) => feed.match(new RegExp(`<item>(?:(?!</item>)[\\s\\S])*?/${slug}/</link>[\\s\\S]*?</item>`))?.[0] ?? "";

describe("buildRss", () => {
  it("is one RSS 2.0 channel that links to itself", () => {
    expect(feed.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"')).toBe(true);
    expect(feed).toContain("<title>Blogg / Blog – Test Person</title>");
    expect(feed).toContain('<atom:link href="https://orjans.no/rss.xml" rel="self" type="application/rss+xml" />');
  });

  it("lists the posts in the given order", () => {
    expect(feed.indexOf("/en/blog/spring/")).toBeLessThan(feed.indexOf("/blogg/kotlin/"));
  });

  it("gives each post its address as a permanent guid, an RFC 822 date and its own language", () => {
    const item = itemFor("kotlin");
    expect(item).toContain("<link>https://orjans.no/blogg/kotlin/</link>");
    expect(item).toContain('<guid isPermaLink="true">https://orjans.no/blogg/kotlin/</guid>');
    expect(item).toContain("<pubDate>Sun, 01 Nov 2026 00:00:00 GMT</pubDate>");
    expect(item).toContain("<dc:language>nb</dc:language>");
  });

  it("escapes text and lists the tags as categories", () => {
    expect(itemFor("spring")).toContain("<category>Spring</category>\n      <category>C# &amp; .NET</category>");
  });

  it("dates the feed by its newest post, not by the build", () => {
    expect(feed).toContain("<lastBuildDate>Thu, 10 Dec 2026 00:00:00 GMT</lastBuildDate>");
  });

  it("is a valid, empty channel when nothing is published", () => {
    const empty = buildRss([], channel);
    expect(empty).not.toContain("<item>");
    expect(empty).not.toContain("lastBuildDate");
    expect(empty.trimEnd().endsWith("</channel>\n</rss>")).toBe(true);
  });
});
