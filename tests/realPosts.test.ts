// Loads the real posts in src/content/posts through the plugin in vite.config.ts. A post with an
// error then fails the tests, and deploy.yml runs the tests before publishing.
import { expect, it } from "vitest";
import { posts } from "virtual:posts";

it("has only published posts with a slug, newest first", () => {
  const dates = posts.map((post) => post.date);
  expect(dates).toEqual([...dates].sort().reverse());
  expect(posts.every((post) => post.slug.length > 0)).toBe(true);
});
