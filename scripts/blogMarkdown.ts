import { pagePath, postPath } from "../src/routes.ts";
import type { PostMeta } from "../src/blog/posts.ts";
import type { Lang, PageData } from "../src/types.ts";
import { SITE } from "./head.ts";

// llms.txt is written in English, so a post in another language says which one.
const LANGUAGE_NAMES: Record<Lang, string> = { nb: "Norwegian", en: "English" };

function postLine(post: PostMeta) {
  const language = post.lang === "en" ? "" : ` (in ${LANGUAGE_NAMES[post.lang]})`;
  return `- ${post.date}: [${post.title}](${SITE}${postPath(post)})${language}: ${post.summary}`;
}

/** The blog section of llms.txt, newest first. Empty when nothing is published. */
export function blogMarkdown(page: PageData): string {
  if (page.posts.length === 0) return "";
  return [
    "## Blog",
    page.text.blogPageIntro ?? "",
    `- All posts: ${SITE}${pagePath({ page: "blog", lang: "en" })} (Norwegian: ${SITE}${pagePath({ page: "blog", lang: "nb" })})`,
    page.posts.map(postLine).join("\n"),
  ].filter(Boolean).join("\n\n");
}
