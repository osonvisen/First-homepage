import { describe, expect, it } from "vitest";
import { missingImageErrors } from "../src/blog/images.ts";
import type { Post, PostDate, PostSlug } from "../src/blog/post.ts";

const post = (body: string): Post =>
  ({ slug: "bears" as PostSlug, title: "Bears", date: "2026-12-11" as PostDate, lang: "nb", summary: "S", tags: [], draft: false, body });

const existing = new Set(["/media/blog/bear.jpeg", "/media/blog/bjørn i skogen.jpeg"]);
const exists = (path: string) => existing.has(path);

describe("missingImageErrors", () => {
  it("accepts images that exist", () => {
    expect(missingImageErrors([post("![a](/media/blog/bear.jpeg)")], exists)).toEqual([]);
  });

  it("names the post and the missing image", () => {
    expect(missingImageErrors([post("![a](/media/blog/baer.jpeg)")], exists)).toEqual([
      "bears: the image /media/blog/baer.jpeg does not exist in public/media/blog/, check the file name",
    ]);
  });

  it("reads URL-encoded file names, and ignores a query or anchor", () => {
    expect(missingImageErrors([post("![a](/media/blog/bj%C3%B8rn%20i%20skogen.jpeg?v=2)")], exists)).toEqual([]);
  });

  it("only checks the blog image folder, not other sites or folders", () => {
    expect(missingImageErrors([post("![a](https://example.com/x.png)\n\n![b](/media/other.png)")], exists)).toEqual([]);
  });
});
