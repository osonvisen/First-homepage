// Checks the real content in src/content. It is edited in Pages CMS, which cannot enforce
// these rules itself, and deploy.yml runs the tests before publishing.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import shared from "../src/content/shared.json";
import nb from "../src/content/nb.json";
import en from "../src/content/en.json";
import { DIFFICULTY_LEVELS } from "../src/games/catalog.ts";
import type { Post } from "../src/blog/post.ts";

const DIFFICULTIES: readonly unknown[] = DIFFICULTY_LEVELS;
const LANGUAGES: unknown[] = ["SQL", "Python + SQL"];
// Must be a valid folder name under public/, since the game is served from /<id>/.
const FOLDER_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const gameIds = shared.games.map((g) => g.id);

// Only the parts of the Pages CMS config this test reads.
interface CmsField {
  name: string;
  type?: string;
  default?: unknown;
  fields?: CmsField[];
  pattern?: { regex: string };
  options?: { values?: (string | { name: string })[]; format?: string; media?: string };
}
interface CmsMedia { name: string; input: string; output: string }
interface CmsConfig { media: CmsMedia[]; content: { name: string; path?: string; filename?: string; fields?: CmsField[] }[] }

const cms = parse(readFileSync(new URL("../.pages.yml", import.meta.url), "utf8")) as CmsConfig;
const fieldNamed = (fields: CmsField[] | undefined, name: string) => fields?.find((f) => f.name === name);

const cmsOptionNames = (field: CmsField | undefined) => (field?.options?.values ?? []).map((v) => (typeof v === "string" ? v : v.name));

/** The ids the editor can choose from for a game text, in the given content entry. */
function cmsGameIdOptions(entry: string): string[] {
  const games = fieldNamed(cms.content.find((c) => c.name === entry)?.fields, "games");
  return cmsOptionNames(fieldNamed(games?.fields, "id"));
}

describe("games in shared.json", () => {
  it("has unique ids", () => {
    expect(new Set(gameIds).size).toBe(gameIds.length);
  });

  it.each(shared.games)("$id has an id that works as a folder name", (game) => {
    expect(game.id).toMatch(FOLDER_NAME);
  });

  it.each(shared.games)("$id has a difficulty of 1, 2 or 3", (game) => {
    expect(DIFFICULTIES).toContain(game.difficulty);
  });

  it.each(shared.games)("$id has a known language", (game) => {
    expect(LANGUAGES).toContain(game.languages);
  });

  it.each(shared.games)("$id says whether it is available", (game) => {
    expect(typeof game.available).toBe("boolean");
  });

  // Stops a game from being marked as ready in Pages CMS before its files are published.
  it("has published every game that is marked available", () => {
    const unpublished = shared.games
      .filter((game) => game.available)
      .filter((game) => !existsSync(new URL(`../public/${game.id}/index.html`, import.meta.url)))
      .map((game) => `public/${game.id}/index.html`);
    expect(unpublished).toEqual([]);
  });
});

describe.each([
  ["nb", nb],
  ["en", en],
])("game texts in %s.json", (_, content) => {
  const textIds = content.games.map((t) => t.id);

  it("has exactly one text for every game", () => {
    expect([...textIds].sort()).toEqual([...gameIds].sort());
  });

  it.each(content.games)("$id has every field filled in", (text) => {
    for (const field of [text.title, text.description, text.skills, text.studyFit]) {
      expect(field.trim()).not.toBe("");
    }
  });

  it("has an intro for the blog", () => {
    expect(content.blogPageIntro.trim()).not.toBe("");
  });

  it("has an intro and a note on where progress is saved", () => {
    expect(content.gamesPageIntro.trim()).not.toBe("");
    expect(content.progressNote.trim()).not.toBe("");
  });
});

describe.each(["norwegian", "english"])("game text select in .pages.yml (%s)", (entry) => {
  it("offers exactly the game ids in shared.json", () => {
    expect([...cmsGameIdOptions(entry)].sort()).toEqual([...gameIds].sort());
  });
});

describe("blog collection in .pages.yml", () => {
  const blog = cms.content.find((c) => c.name === "blog");
  const field = (name: string) => fieldNamed(blog?.fields, name);

  // Every field of a post except the slug, which comes from the file name. Typed against Post, so a new
  // field there does not compile until it is listed here, and then this test asks for it in .pages.yml.
  const POST_FIELDS: Record<Exclude<keyof Post, "slug">, true> = {
    title: true, date: true, lang: true, summary: true, tags: true, link: true, draft: true, body: true,
  };

  it("edits exactly the fields a post has", () => {
    expect((blog?.fields ?? []).map((f) => f.name).sort()).toEqual(Object.keys(POST_FIELDS).sort());
  });

  it("saves posts where the build reads them, named after the title only", () => {
    expect(blog?.path).toBe("src/content/posts");
    expect(blog?.filename).toBe("{primary}.md");
  });

  it("offers exactly the site's languages", () => {
    expect(cmsOptionNames(field("lang"))).toEqual(["nb", "en"]);
  });

  it("saves the date and the text in the formats the build reads", () => {
    expect(field("date")?.options?.format).toBe("yyyy-MM-dd");
    expect(field("body")).toMatchObject({ type: "rich-text", options: { format: "markdown" } });
  });

  it("starts a new post as a draft", () => {
    expect(field("draft")?.default).toBe(true);
  });

  it("accepts the same links as the build, and an empty one", () => {
    const pattern = new RegExp(field("link")?.pattern?.regex ?? "");
    for (const link of ["", "https://github.com/example/todo", "http://example.no"]) expect(pattern.test(link)).toBe(true);
    for (const link of ["javascript:alert(1)", "github.com/example", "https://a b"]) expect(pattern.test(link)).toBe(false);
  });

  it("puts blog images in their own library, with an absolute path that works from a post page", () => {
    expect(field("body")?.options?.media).toBe("blog");
    expect(cms.media.find((m) => m.name === "blog")).toMatchObject({ input: "public/media/blog", output: "/media/blog" });
  });

  it("keeps the portrait's library first, so the portrait field still uses it", () => {
    expect(cms.media[0]).toMatchObject({ input: "public/media", output: "media" });
  });
});
