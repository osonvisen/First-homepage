import type { PageData } from "./types";
import type { PostMeta } from "./blog/posts";
import { UI } from "./i18n";
import { formatPostDate } from "./blog/formatDate";
import { pagePath } from "./routes";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { BackToTop } from "./components/BackToTop";

/** The page data is in the post's own language, so the menu and labels match the text. */
interface Props extends PageData { post: PostMeta; html: string }

export function PostPage({ lang, shared, post, html }: Props) {
  const ui = UI[lang];
  const linkHost = post.link ? new URL(post.link).hostname.replace(/^www\./, "") : undefined;

  return (
    <>
      <SiteHeader lang={lang} page="post" />

      <main id="content" className="container main">
        <article className="post" aria-labelledby="post-title">
          <header className="page-head">
            <a className="quiet-link" href={pagePath({ page: "blog", lang })}><span aria-hidden="true">← </span>{ui.blogPost.allPosts}</a>
            <h1 id="post-title" className="page-title">{post.title}</h1>
            <p className="meta"><time dateTime={post.date}>{formatPostDate(post.date, ui.dateLocale)}</time></p>
            <p className="intro">{post.summary}</p>
          </header>

          {/* Made from Markdown at build time, with raw HTML escaped (src/blog/markdown.ts). */}
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />

          {(post.tags.length > 0 || post.link) && (
            <footer className="post-footer">
              {post.tags.length > 0 && (
                <ul className="tags" aria-label={ui.blogPost.tags}>
                  {post.tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
              )}
              {post.link && linkHost && (
                <a className="button outline" href={post.link} target="_blank" rel="noopener">
                  {ui.blogPost.moreOn(linkHost)}<span aria-hidden="true"> ↗</span>
                </a>
              )}
            </footer>
          )}

          <BackToTop label={ui.backToTop} />
        </article>
      </main>

      <SiteFooter lang={lang} name={shared.name} location={shared.location} />
    </>
  );
}
