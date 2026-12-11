// Covers the games section and the hero button on the front page, not the rest of it.
import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import App from "../src/App.tsx";
import type { GameCard, GameId, Lang, PageData } from "../src/types.ts";
import type { PostDate, PostSlug } from "../src/blog/post.ts";
import type { PostMeta } from "../src/blog/posts.ts";

const card = (id: string, available: boolean): GameCard => ({
  id: id as GameId,
  languages: "SQL",
  difficulty: 1,
  available,
  title: `Title ${id}`,
  description: `Long presentation of ${id}`,
  skills: `Skills ${id}`,
  studyFit: "Early",
  url: `/${id}/`,
});

const render = (lang: Lang) => {
  const page: PageData = {
    lang,
    shared: { name: "Test Person" },
    text: { role: "Developer" },
    games: [card("ready", true), card("later", false)],
    posts: [],
  };
  return renderToString(<App {...page} />);
};

/** The games section only, so links elsewhere on the page do not count. */
const gamesSection = (html: string) => html.match(/<section[^>]*id="games"[\s\S]*?<\/section>/)?.[0] ?? "";

describe("App games section", () => {
  it("links to the games page in the same language", () => {
    expect(gamesSection(render("nb"))).toContain('href="/spill/"');
    expect(gamesSection(render("en"))).toContain('href="/en/games/"');
  });

  it("shows a short card that links straight to the game", () => {
    const section = gamesSection(render("nb"));
    expect(section).toContain('href="/ready/"');
    expect(section).toContain("Skills ready");
    expect(section).not.toContain("Long presentation");
  });

  it("leaves a game that is not available to the games page", () => {
    expect(gamesSection(render("nb"))).not.toContain("Title later");
  });
});

describe("App hero", () => {
  it("offers the CV before the other buttons in Norwegian", () => {
    expect(render("nb")).toMatch(
      /<div class="actions"><a class="button filled" href="\/downloads\/CV_Orjan_Sonvisen_no\.pdf" download="">Last ned CV \(PDF\)<\/a>/,
    );
  });

  it("highlights the projects button only when there is no CV", () => {
    expect(render("nb")).toContain('<a class="button outline" href="#projects">');
    expect(render("en")).toContain('<a class="button filled" href="#projects">');
  });

  it("has no CV button in English, which has no CV yet", () => {
    expect(render("en")).not.toContain("Download CV");
  });

  it("sends «Prøv spillene» to the games page", () => {
    expect(render("nb")).toMatch(/<a class="button outline" href="\/spill\/">Prøv spillene<\/a>/);
    expect(render("en")).toMatch(/<a class="button outline" href="\/en\/games\/">Try the games<\/a>/);
  });
});

describe("App back to top", () => {
  /** The section with this id, so a link in a neighbouring section does not count. */
  const section = (html: string, id: string) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? "";

  it("ends the long sections with a link back to the top, in the page language", () => {
    expect(section(render("nb"), "games")).toContain("Til toppen");
    expect(section(render("en"), "games")).toContain("Back to top");
  });

  it("leaves it out of the contact section, which sits just above the footer", () => {
    expect(section(render("nb"), "contact")).not.toContain("back-to-top");
  });
});

describe("App latest posts", () => {
  const post = (slug: string, lang: Lang): PostMeta =>
    ({ slug: slug as PostSlug, title: `Post ${slug}`, date: "2026-12-10" as PostDate, lang, summary: "S", tags: [] });
  const withPosts = (lang: Lang, posts: PostMeta[]) => {
    const page: PageData = { lang, shared: { name: "Test Person" }, text: { role: "Developer" }, games: [], posts };
    return renderToString(<App {...page} />);
  };
  const latest = (html: string) => html.match(/<section[^>]*id="latest-posts"[\s\S]*?<\/section>/)?.[0] ?? "";

  it("shows the three newest posts, in the order given, with titles as h3", () => {
    const section = latest(withPosts("nb", [post("a", "nb"), post("b", "en"), post("c", "nb"), post("d", "nb")]));
    expect([...section.matchAll(/<h3><a href="[^"]+" hrefLang="\w+">Post (\w)<\/a><\/h3>/g)].map((m) => m[1])).toEqual(["a", "b", "c"]);
  });

  it("links to every post on the blog page in the same language", () => {
    // React puts <!-- --> between the label and the arrow, since they are two text nodes.
    expect(latest(withPosts("en", [post("a", "nb")]))).toMatch(/<a class="button outline" href="\/en\/blog\/">All posts(<!-- -->)? →<\/a>/);
  });

  it("sits after the games and before the contact section", () => {
    const html = withPosts("nb", [post("a", "nb")]);
    expect(html.indexOf('id="latest-posts"')).toBeLessThan(html.indexOf('id="contact"'));
    expect(html.indexOf('id="games"')).toBeLessThan(html.indexOf('id="latest-posts"'));
  });

  it("is left out when there are no posts", () => {
    expect(withPosts("nb", [])).not.toContain("latest-posts");
  });
});
