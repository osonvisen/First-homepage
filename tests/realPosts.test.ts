// Loads the real posts in src/content/posts through the plugin in vite.config.ts. A post with an
// error then fails the tests, and deploy.yml runs the tests before publishing.
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { posts } from "virtual:posts";
import { parsePost } from "../src/blog/post.ts";

const POSTS_DIR = new URL("../src/content/posts/", import.meta.url);

/** Slugs of the real files marked as drafts, read without the plugin. */
function draftSlugs(): string[] {
  return readdirSync(POSTS_DIR)
    .filter((name) => name.endsWith(".md"))
    .map((name) => parsePost(name, readFileSync(new URL(name, POSTS_DIR), "utf8")))
    .flatMap((result) => (result.ok && result.value.draft ? [result.value.slug] : []));
}

it("has only published posts with a slug, newest first", () => {
  const dates = posts.map((post) => post.date);
  expect(dates).toEqual([...dates].sort().reverse());
  expect(posts.every((post) => post.slug.length > 0)).toBe(true);
});

// What is in virtual:posts is what the build, the sitemap, llms.txt and the RSS feed get.
it("leaves every draft out of what the build gets", () => {
  const published = posts.map((post) => post.slug);
  expect(draftSlugs().filter((slug) => published.includes(slug))).toEqual([]);
});
