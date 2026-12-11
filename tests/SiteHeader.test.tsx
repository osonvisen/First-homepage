import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { SiteHeader } from "../src/components/SiteHeader.tsx";

const languageLink = (html: string) => html.match(/<a class="pill" href="([^"]+)"/)?.[1];

describe("SiteHeader", () => {
  it("links the menu to the sections on the front page, also from the games page", () => {
    const html = renderToString(<SiteHeader lang="nb" page="games" />);
    expect(html).toContain('href="/#projects"');
    expect(html).toContain('href="/#contact"');
  });

  it("keeps English menu links on the English front page", () => {
    expect(renderToString(<SiteHeader lang="en" page="games" />)).toContain('href="/en/#projects"');
  });

  it("switches language to the same page", () => {
    expect(languageLink(renderToString(<SiteHeader lang="en" page="games" />))).toBe("/spill/");
    expect(languageLink(renderToString(<SiteHeader lang="nb" page="games" />))).toBe("/en/games/");
  });

  it("links «Spill» in the menu to the games page in the same language", () => {
    expect(renderToString(<SiteHeader lang="nb" page="home" />)).toMatch(/<a href="\/spill\/"[^>]*>Spill<\/a>/);
    expect(renderToString(<SiteHeader lang="en" page="home" />)).toMatch(/<a href="\/en\/games\/"[^>]*>Games<\/a>/);
  });

  it("marks the games link as the current page only on the games page", () => {
    expect(renderToString(<SiteHeader lang="nb" page="games" />)).toContain('<a href="/spill/" aria-current="page">');
    expect(renderToString(<SiteHeader lang="nb" page="home" />)).not.toContain("aria-current");
  });

  it("links «Blogg» in the menu to the blog in the same language", () => {
    expect(renderToString(<SiteHeader lang="nb" page="home" />)).toMatch(/<a href="\/blogg\/"[^>]*>Blogg<\/a>/);
    expect(renderToString(<SiteHeader lang="en" page="home" />)).toMatch(/<a href="\/en\/blog\/"[^>]*>Blog<\/a>/);
  });

  it("marks the blog as the current page on the list, and as the current section on a post", () => {
    expect(renderToString(<SiteHeader lang="nb" page="blog" />)).toContain('<a href="/blogg/" aria-current="page">');
    expect(renderToString(<SiteHeader lang="nb" page="post" />)).toContain('<a href="/blogg/" aria-current="true">');
    expect(renderToString(<SiteHeader lang="nb" page="post" />).match(/aria-current/g)).toHaveLength(1);
  });

  it("switches language from a post to the blog in the other language", () => {
    expect(languageLink(renderToString(<SiteHeader lang="nb" page="post" />))).toBe("/en/blog/");
    expect(languageLink(renderToString(<SiteHeader lang="en" page="blog" />))).toBe("/blogg/");
  });

  it("switches language between the front pages", () => {
    expect(languageLink(renderToString(<SiteHeader lang="nb" page="home" />))).toBe("/en/");
    expect(languageLink(renderToString(<SiteHeader lang="en" page="home" />))).toBe("/");
  });
});
