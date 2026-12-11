import type { Lang } from "./types";
import type { PostMeta } from "./blog/posts";

export type PageKind = "home" | "games" | "blog";
export interface Route { page: PageKind; lang: Lang }

/** The RSS feed with every published post, in both languages. */
export const RSS_PATH = "/rss.xml";

/** The blog list in each language. Every post lives under the list for its own language. */
export const BLOG_PATHS: Record<Lang, string> = { nb: "/blogg/", en: "/en/blog/" };

/** Where each page is published, per language. The prerender writes <path>index.html. */
export const PAGE_PATHS: Record<PageKind, Record<Lang, string>> = {
  home: { nb: "/", en: "/en/" },
  games: { nb: "/spill/", en: "/en/games/" },
  blog: BLOG_PATHS,
};

const PAGE_KINDS = Object.keys(PAGE_PATHS) as PageKind[];
const LANGS: readonly Lang[] = ["nb", "en"];

export const ROUTES: readonly Route[] = PAGE_KINDS.flatMap((page) => LANGS.map((lang) => ({ page, lang })));

export const pagePath = ({ page, lang }: Route) => PAGE_PATHS[page][lang];

// GitHub Pages and Cloudflare both serve /spill/ for /spill and /spill/index.html.
const normalise = (pathname: string) => pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");

/** "/spill", "/spill/" and "/spill/index.html" are the same page. Unknown paths give undefined. */
export function findRoute(pathname: string): Route | undefined {
  const path = normalise(pathname);
  return ROUTES.find((route) => pagePath(route) === path);
}

type PostAddress = Pick<PostMeta, "lang" | "slug">;

export const postPath = ({ lang, slug }: PostAddress) => `${BLOG_PATHS[lang]}${slug}/`;

/** The post published at this path. Unknown paths, and posts under the other language's list, give undefined. */
export function findPost<T extends PostAddress>(pathname: string, posts: readonly T[]): T | undefined {
  const path = normalise(pathname);
  return posts.find((post) => postPath(post) === path);
}
