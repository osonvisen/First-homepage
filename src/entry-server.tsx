import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { posts, loadPostHtml } from "virtual:posts";
import { Page } from "./Page";
import { PostPage } from "./PostPage";
import { pageData } from "./content";
import type { PostMeta } from "./blog/posts";
import type { Route } from "./routes";

// Only used at build time, to render static HTML for every page in ROUTES and every post.
export function render({ page, lang }: Route) {
  return renderToString(
    <StrictMode>
      <Page page={page} {...pageData(lang)} />
    </StrictMode>
  );
}

/** The menu and labels follow the post's language. */
export async function renderPost(post: PostMeta) {
  const html = await loadPostHtml(post.slug);
  return renderToString(
    <StrictMode>
      <PostPage {...pageData(post.lang)} post={post} html={html} />
    </StrictMode>
  );
}

export { pageData, posts };
