// A blog post is a Markdown file in src/content/posts/ with YAML front matter, written in Pages CMS.
// Parsed at build time only: the browser never sees the YAML or the Markdown parser.
import { parse } from "yaml";
import type { Lang } from "../types";
import { fail, ok, type Result } from "../result";

/** Part of the post's URL, so it is locked once published. */
export type PostSlug = string & { readonly __brand: "PostSlug" };
/** A real calendar date as YYYY-MM-DD, which also sorts correctly as text. */
export type PostDate = string & { readonly __brand: "PostDate" };

export interface Post {
  slug: PostSlug;
  title: string;
  date: PostDate;
  lang: Lang;
  summary: string;
  tags: string[];
  link?: string;
  draft: boolean;
  /** Markdown, turned into HTML by the build. */
  body: string;
}

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/;
const LANGS: readonly unknown[] = ["nb", "en"] satisfies Lang[];
const NORWEGIAN_LETTERS: Record<string, string> = { æ: "ae", ø: "o", å: "a" };

/** «Lærer-Kotlin.md» becomes «laerer-kotlin». Anything else outside a–z, 0–9 and hyphens is an error. */
export function slugFromFileName(fileName: string): Result<PostSlug, string> {
  // NFC first: a file name can store «å» as «a» plus a combining ring, which the regex below would not match.
  const slug = fileName.normalize("NFC").replace(/\.md$/, "").toLowerCase().replace(/[æøå]/g, (letter) => NORWEGIAN_LETTERS[letter]);
  return SLUG.test(slug) ? ok(slug as PostSlug) : fail(`${fileName}: the file name must use only a–z, 0–9 and single hyphens (got «${slug}»)`);
}

const isRealDate = (s: string) => DATE.test(s) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const isWebLink = (v: unknown): v is string => typeof v === "string" && /^https?:\/\/\S+$/.test(v);

/** Every problem in the file at once, so one build run shows everything that needs fixing. */
export function parsePost(fileName: string, source: string): Result<Post, string[]> {
  const slug = slugFromFileName(fileName);
  const parts = FRONT_MATTER.exec(source);
  if (!parts) return fail([...(slug.ok ? [] : [slug.error]), `${fileName}: missing front matter between --- lines`]);
  // An empty field in YAML («link:») is null. Treat it as left out, so the defaults below apply.
  const data = Object.fromEntries(Object.entries(parse(parts[1]) ?? {}).filter(([, value]) => value !== null));
  const { title, date, lang, summary, tags = [], link, draft = false } = data;

  const errors = [
    ...(slug.ok ? [] : [slug.error]),
    ...(isText(title) ? [] : [`${fileName}: title is required`]),
    ...(typeof date === "string" && isRealDate(date) ? [] : [`${fileName}: date must be a real date as YYYY-MM-DD`]),
    ...(LANGS.includes(lang) ? [] : [`${fileName}: lang must be nb or en`]),
    ...(isText(summary) ? [] : [`${fileName}: summary is required`]),
    ...(Array.isArray(tags) && tags.every(isText) ? [] : [`${fileName}: tags must be a list of words`]),
    ...(link === undefined || link === "" || isWebLink(link) ? [] : [`${fileName}: link must start with http:// or https://`]),
    ...(typeof draft === "boolean" ? [] : [`${fileName}: draft must be true or false`]),
  ];
  if (errors.length > 0 || !slug.ok) return fail(errors);

  return ok({
    slug: slug.value,
    title: (title as string).trim(),
    date: date as PostDate,
    lang: lang as Lang,
    summary: (summary as string).trim(),
    tags: (tags as string[]).map((tag) => tag.trim()),
    link: isWebLink(link) ? link : undefined,
    draft: draft as boolean,
    body: parts[2].trim(),
  });
}
