import { fail, ok, type Result } from "../result";
import { parsePost, slugFromFileName, type Post } from "./post";

/** What lists and the head need. The HTML is loaded separately, one post at a time. */
export type PostMeta = Omit<Post, "body" | "draft">;
export interface SourceFile { fileName: string; source: string }

/** The posts to publish: valid, unique slugs, no drafts, newest first. Any error stops the build. */
export function publishedPosts(files: readonly SourceFile[]): Result<Post[], string[]> {
  const results = files.map(({ fileName, source }) => parsePost(fileName, source));
  const errors = [...results.flatMap((result) => (result.ok ? [] : result.error)), ...duplicateSlugErrors(files)];
  if (errors.length > 0) return fail(errors);
  const posts = results.flatMap((result) => (result.ok ? [result.value] : []));
  return ok(posts.filter((post) => !post.draft).sort((a, b) => b.date.localeCompare(a.date)));
}

// Drafts count too: «Lære.md» and «laere.md» would share a URL as soon as both are published.
function duplicateSlugErrors(files: readonly SourceFile[]): string[] {
  const namesBySlug = new Map<string, string[]>();
  for (const { fileName } of files) {
    const slug = slugFromFileName(fileName);
    if (slug.ok) namesBySlug.set(slug.value, [...(namesBySlug.get(slug.value) ?? []), fileName]);
  }
  return [...namesBySlug]
    .filter(([, names]) => names.length > 1)
    .map(([slug, names]) => `${names.join(", ")}: share the URL slug «${slug}», rename one of them`);
}

export function toMeta(post: Post): PostMeta {
  const { body: _body, draft: _draft, ...meta } = post;
  return meta;
}
