// Turns the Markdown posts into two virtual modules, so Markdown and YAML are parsed in Node at
// build time and the browser only gets finished HTML:
//   virtual:posts         the published posts without bodies, and loadPostHtml(slug)
//   virtual:posts/<slug>  one post's HTML, as a lazy chunk
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { markdownToHtml } from "../src/blog/markdown.ts";
import { publishedPosts, toMeta, type SourceFile } from "../src/blog/posts.ts";
import { missingImageErrors } from "../src/blog/images.ts";

const LIST_ID = "virtual:posts";
const POST_PREFIX = `${LIST_ID}/`;
// Vite's convention: a leading \0 marks an id as virtual, so other plugins leave it alone.
const resolved = (id: string) => `\0${id}`;

/** publicDir is Vite's public folder, where images linked from the posts must exist. */
export function postsPlugin(postsDir: string, publicDir: string): Plugin {
  function readPosts(addWatchFile: (file: string) => void) {
    const fileNames = existsSync(postsDir) ? readdirSync(postsDir).filter((name) => name.endsWith(".md")) : [];
    const files: SourceFile[] = fileNames.map((fileName) => {
      const path = join(postsDir, fileName);
      addWatchFile(path);
      return { fileName, source: readFileSync(path, "utf8") };
    });
    const result = publishedPosts(files);
    const errors = result.ok ? missingImageErrors(result.value, (sitePath) => existsSync(join(publicDir, sitePath))) : result.error;
    if (!result.ok || errors.length > 0) throw new Error(`Blog posts in ${postsDir} need fixing:\n- ${errors.join("\n- ")}`);
    return result.value;
  }

  return {
    name: "orjans-posts",
    resolveId: (id) => (id === LIST_ID || id.startsWith(POST_PREFIX) ? resolved(id) : undefined),
    load(id) {
      if (id === resolved(LIST_ID)) {
        const posts = readPosts((file) => this.addWatchFile(file));
        const loaders = posts.map((post) => `${JSON.stringify(post.slug)}: () => import(${JSON.stringify(POST_PREFIX + post.slug)})`);
        return [
          `export const posts = ${JSON.stringify(posts.map(toMeta))};`,
          `const loaders = { ${loaders.join(", ")} };`,
          "export const loadPostHtml = (slug) => loaders[slug]().then((module) => module.default);",
        ].join("\n");
      }
      if (id.startsWith(resolved(POST_PREFIX))) {
        const slug = id.slice(resolved(POST_PREFIX).length);
        const post = readPosts((file) => this.addWatchFile(file)).find((p) => p.slug === slug);
        if (!post) throw new Error(`No published post with the slug «${slug}»`);
        return `export default ${JSON.stringify(markdownToHtml(post.body, post.lang))};`;
      }
      return undefined;
    },
  };
}
