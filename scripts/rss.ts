// The RSS feed at /rss.xml: every published post in both languages, newest first, like /blogg/.
import { pagePath, postPath } from "../src/routes.ts";
import type { PostMeta } from "../src/blog/posts.ts";
import { SITE } from "./head.ts";

export const RSS_PATH = "/rss.xml";

const escapeXml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** RSS wants RFC 822 dates. A post has no time of day, so midnight UTC. */
const rfc822 = (date: string) => new Date(`${date}T00:00:00Z`).toUTCString();

function item(post: PostMeta) {
  const url = `${SITE}${postPath(post)}`;
  return [
    "    <item>",
    `      <title>${escapeXml(post.title)}</title>`,
    `      <link>${url}</link>`,
    `      <guid isPermaLink="true">${url}</guid>`,
    `      <pubDate>${rfc822(post.date)}</pubDate>`,
    `      <description>${escapeXml(post.summary)}</description>`,
    // The feed mixes languages, so each item says its own.
    `      <dc:language>${post.lang}</dc:language>`,
    ...post.tags.map((tag) => `      <category>${escapeXml(tag)}</category>`),
    "    </item>",
  ].join("\n");
}

interface Channel { title: string; description: string }

/** lastBuildDate is the newest post, so the feed only changes when the posts do. */
export function buildRss(posts: readonly PostMeta[], channel: Channel): string {
  const newest = posts[0];
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(channel.title)}</title>
    <link>${SITE}${pagePath({ page: "blog", lang: "nb" })}</link>
    <description>${escapeXml(channel.description)}</description>
    <atom:link href="${SITE}${RSS_PATH}" rel="self" type="application/rss+xml" />${[
    ...(newest ? [`    <lastBuildDate>${rfc822(newest.date)}</lastBuildDate>`] : []),
    ...posts.map(item),
  ].map((line) => `\n${line}`).join("")}
  </channel>
</rss>
`;
}
