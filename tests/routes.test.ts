import { describe, expect, it } from "vitest";
import { findPost, findRoute, pagePath, postPath, ROUTES } from "../src/routes.ts";
import type { PostSlug } from "../src/blog/post.ts";

describe("findRoute", () => {
  it.each([
    ["/", { page: "home", lang: "nb" }],
    ["/en/", { page: "home", lang: "en" }],
    ["/spill/", { page: "games", lang: "nb" }],
    ["/en/games/", { page: "games", lang: "en" }],
    ["/blogg/", { page: "blog", lang: "nb" }],
    ["/en/blog/", { page: "blog", lang: "en" }],
  ])("finds the page for %s", (path, route) => {
    expect(findRoute(path)).toEqual(route);
  });

  it.each(["/spill", "/spill/", "/spill/index.html"])("treats %s as the games page", (path) => {
    expect(findRoute(path)).toEqual({ page: "games", lang: "nb" });
  });

  it.each(["/fjordglimt/", "/games/", "/en/spill/", "/nope"])("does not know %s", (path) => {
    expect(findRoute(path)).toBeUndefined();
  });

  it("finds every route again from its own path", () => {
    for (const route of ROUTES) expect(findRoute(pagePath(route))).toEqual(route);
  });

  it("has a page for every language", () => {
    expect(ROUTES).toHaveLength(6);
  });
});

describe("posts", () => {
  const kotlin = { lang: "nb" as const, slug: "laerer-kotlin" as PostSlug };
  const spring = { lang: "en" as const, slug: "spring-boot" as PostSlug };

  it("puts a post under the blog list in its own language", () => {
    expect(postPath(kotlin)).toBe("/blogg/laerer-kotlin/");
    expect(postPath(spring)).toBe("/en/blog/spring-boot/");
  });

  it.each(["/blogg/laerer-kotlin", "/blogg/laerer-kotlin/", "/blogg/laerer-kotlin/index.html"])("finds the post at %s", (path) => {
    expect(findPost(path, [spring, kotlin])).toBe(kotlin);
  });

  it.each(["/en/blog/laerer-kotlin/", "/blogg/", "/blogg/spring-boot/", "/laerer-kotlin/"])("does not find a post at %s", (path) => {
    expect(findPost(path, [spring, kotlin])).toBeUndefined();
  });
});
