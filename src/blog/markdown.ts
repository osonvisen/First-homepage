import { Marked, type Token } from "marked";
import { UI } from "../i18n";
import type { Lang } from "../types";

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Relative paths, anchors and web or mail links. Blocks javascript: and data: links.
const SAFE_URL = /^(https?:\/\/|mailto:|\/|#|\.{0,2}\/)/i;

function dropUnsafeUrls(token: Token) {
  if ((token.type === "link" || token.type === "image") && !SAFE_URL.test(token.href)) token.href = "#";
}

// Raw HTML is shown as text: a post must not be able to add scripts or forms to orjans.no,
// even if someone takes over the CMS account.
const marked = new Marked({
  async: false,
  gfm: true,
  renderer: { html: ({ text }) => escapeHtml(text) },
  walkTokens: dropUnsafeUrls,
});

// Raw HTML is escaped above, so every <pre> and <table> left in the output was made by marked.
const CODE_BLOCK = /<pre><code(?: class="language-([^"]*)")?>/g;

/** Code and tables keep their width and scroll sideways, so the area must be reachable and named for keyboard users. */
function makeWideBlocksScrollable(html: string, lang: Lang): string {
  const labels = UI[lang].blogPost;
  const scrollArea = (label: string) => `class="scroll-area" tabindex="0" role="region" aria-label="${label}"`;
  return html
    .replace(CODE_BLOCK, (opening, language?: string) =>
      `<pre ${scrollArea(language ? `${labels.codeExample} (${language})` : labels.codeExample)}>${opening.slice("<pre>".length)}`)
    .replace(/<table>/g, `<div ${scrollArea(labels.table)}><table>`)
    .replace(/<\/table>/g, "</table></div>");
}

/** The labels on code blocks and tables are in the post's language. */
export function markdownToHtml(markdown: string, lang: Lang): string {
  return makeWideBlocksScrollable(marked.parse(markdown, { async: false }), lang);
}
