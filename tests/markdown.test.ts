import { describe, expect, it } from "vitest";
import { imagePaths, markdownToHtml } from "../src/blog/markdown.ts";

describe("markdownToHtml", () => {
  it("turns Markdown into HTML", () => {
    expect(markdownToHtml("## Title\n\nSome **bold** text.", "nb")).toBe("<h2>Title</h2>\n<p>Some <strong>bold</strong> text.</p>\n");
  });

  it("shows raw HTML as text, both as a block and inline", () => {
    const html = markdownToHtml('<script>alert(1)</script>\n\nA <img src=x onerror="alert(1)"> here.', "nb");
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });

  it("keeps web links and images but drops javascript: links", () => {
    expect(markdownToHtml("[GitHub](https://github.com)", "nb")).toContain('href="https://github.com"');
    expect(markdownToHtml("![Screenshot](/media/blog/a.png)", "nb")).toContain('src="/media/blog/a.png" alt="Screenshot"');
    expect(markdownToHtml("[x](javascript:alert(1))", "nb")).toContain('href="#"');
  });
});

describe("wide blocks", () => {
  it("lets the keyboard reach and scroll a code block, named with its language", () => {
    expect(markdownToHtml("```kotlin\nval x = 1\n```", "nb")).toBe(
      '<pre class="scroll-area" tabindex="0" role="region" aria-label="Kodeeksempel (kotlin)"><code class="language-kotlin">val x = 1\n</code></pre>\n',
    );
  });

  it("names a code block without a language, in the post's language", () => {
    expect(markdownToHtml("```\nplain\n```", "en")).toContain('<pre class="scroll-area" tabindex="0" role="region" aria-label="Code example"><code>');
  });

  it("wraps a table in an area that scrolls sideways", () => {
    const html = markdownToHtml("| a | b |\n|---|---|\n| 1 | 2 |", "nb");
    expect(html).toMatch(/^<div class="scroll-area" tabindex="0" role="region" aria-label="Tabell"><table>[\s\S]*<\/table><\/div>\n$/);
  });

  it("leaves inline code alone", () => {
    expect(markdownToHtml("Use `val`.", "nb")).toBe("<p>Use <code>val</code>.</p>\n");
  });
});

describe("underline from Pages CMS", () => {
  it("shows ++text++ as plain text, without plus signs and without <u>", () => {
    expect(markdownToHtml("Can we ++underline this++? Yes.", "nb")).toBe("<p>Can we underline this? Yes.</p>\n");
  });

  it("keeps other formatting inside it", () => {
    expect(markdownToHtml("++very **bold**++", "nb")).toBe("<p>very <strong>bold</strong></p>\n");
  });

  it("leaves a lone ++ and C++ alone", () => {
    expect(markdownToHtml("I write C++ and ++ alone.", "nb")).toBe("<p>I write C++ and ++ alone.</p>\n");
  });
});

describe("images", () => {
  it("loads images lazily and decodes them off the main thread, with the alt text", () => {
    expect(markdownToHtml("![A bear in the woods](/media/blog/bear.jpeg)", "nb")).toBe(
      '<p><img src="/media/blog/bear.jpeg" alt="A bear in the woods" loading="lazy" decoding="async"></p>\n',
    );
  });

  it("escapes the alt text and keeps a title", () => {
    expect(markdownToHtml('![a "quote" <b>](/a.png "Title")', "nb")).toContain('alt="a &quot;quote&quot; &lt;b&gt;" title="Title"');
  });

  it("lists every image path in a post, also inside other formatting", () => {
    expect(imagePaths("![a](/media/blog/a.jpeg)\n\n- **![b](/media/blog/b.png)**\n\n[link](/x)")).toEqual(["/media/blog/a.jpeg", "/media/blog/b.png"]);
  });
});
