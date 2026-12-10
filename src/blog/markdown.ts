import { Marked, type Token } from "marked";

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

export function markdownToHtml(markdown: string): string {
  return marked.parse(markdown, { async: false });
}
