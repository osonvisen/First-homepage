import type { PageData } from "./types";
import { UI } from "./i18n";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { PostListItem } from "./components/PostListItem";
import { BackToTop } from "./components/BackToTop";
import { RSS_PATH } from "./routes";

/** Every post in both languages, newest first. Posts are written in one language, not translated. */
export function BlogPage({ lang, shared, text, posts }: PageData) {
  const ui = UI[lang];

  return (
    <>
      <SiteHeader lang={lang} page="blog" />

      <main id="content" className="container main">
        <div className="page-head">
          <h1 className="page-title">{ui.blogPage.title}</h1>
          {text.blogPageIntro && <p className="intro">{text.blogPageIntro}</p>}
          <a className="quiet-link" href={RSS_PATH} type="application/rss+xml">{ui.blogPage.rss}</a>
        </div>

        {posts.length > 0 ? (
          <div className="section">
            <ul className="post-list">
              {posts.map((post) => (
                <li key={post.slug}><PostListItem post={post} pageLang={lang} headingLevel={2} /></li>
              ))}
            </ul>
            <BackToTop label={ui.backToTop} />
          </div>
        ) : (
          <p>{ui.blogPage.noPosts}</p>
        )}
      </main>

      <SiteFooter lang={lang} name={shared.name} location={shared.location} />
    </>
  );
}
