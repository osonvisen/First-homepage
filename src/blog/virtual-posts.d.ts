// Made by scripts/postsPlugin.ts at build time from src/content/posts/*.md.
declare module "virtual:posts" {
  import type { PostMeta } from "./posts";
  import type { PostSlug } from "./post";
  /** Published posts, newest first. */
  export const posts: PostMeta[];
  /** The post body as HTML, in its own chunk so a page only downloads the post it shows. */
  export function loadPostHtml(slug: PostSlug): Promise<string>;
}
