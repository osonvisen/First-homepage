import { UI } from "../i18n";
import type { PostMeta } from "../blog/posts";
import { pagePath } from "../routes";
import type { Lang } from "../types";
import { PostListItem } from "./PostListItem";
import { BackToTop } from "./BackToTop";

/** How many of the newest posts the front page shows. The rest are on the blog page. */
const LATEST_POST_COUNT = 3;

interface Props { lang: Lang; posts: readonly PostMeta[] }

/** The newest posts in both languages, as on the blog page. Nothing at all when there are no posts. */
export function LatestPosts({ lang, posts }: Props) {
  if (posts.length === 0) return null;
  const ui = UI[lang];

  return (
    <section className="section" id="latest-posts" aria-labelledby="latest-posts-heading">
      <div className="section-head"><h2 id="latest-posts-heading">{ui.latestPosts}</h2></div>
      <ul className="post-list">
        {posts.slice(0, LATEST_POST_COUNT).map((post) => (
          <li key={post.slug}><PostListItem post={post} pageLang={lang} headingLevel={3} /></li>
        ))}
      </ul>
      <div className="actions">
        <a className="button outline" href={pagePath({ page: "blog", lang })}>{ui.blogPost.allPosts} →</a>
      </div>
      <BackToTop label={ui.backToTop} />
    </section>
  );
}
