import { describe, expect, it } from "vitest";
import { markdownToHtml } from "../src/blog/markdown.ts";

describe("markdownToHtml", () => {
  it("turns Markdown into HTML", () => {
    expect(markdownToHtml("## Title\n\nSome **bold** text.")).toBe("<h2>Title</h2>\n<p>Some <strong>bold</strong> text.</p>\n");
  });

  it("shows raw HTML as text, both as a block and inline", () => {
    const html = markdownToHtml('<script>alert(1)</script>\n\nA <img src=x onerror="alert(1)"> here.');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });

  it("keeps web links and images but drops javascript: links", () => {
    expect(markdownToHtml("[GitHub](https://github.com)")).toContain('href="https://github.com"');
    expect(markdownToHtml("![Screenshot](/media/blog/a.png)")).toContain('src="/media/blog/a.png" alt="Screenshot"');
    expect(markdownToHtml("[x](javascript:alert(1))")).toContain('href="#"');
  });
});
