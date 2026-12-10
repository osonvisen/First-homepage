import { UI } from "../i18n";
import { formatPostDate } from "../blog/formatDate";
import type { PostMeta } from "../blog/posts";
import { postPath } from "../routes";
import type { Lang } from "../types";

interface Props { post: PostMeta; pageLang: Lang }

/** One post in a list. A post in the other language is marked, and its text gets its own lang. */
export function PostListItem({ post, pageLang }: Props) {
  const isOtherLanguage = post.lang !== pageLang;
  return (
    <article className="post-item" lang={isOtherLanguage ? post.lang : undefined}>
      <p className="meta">
        <time dateTime={post.date}>{formatPostDate(post.date, UI[post.lang].dateLocale)}</time>
        {isOtherLanguage && <span className="post-lang">{UI[pageLang].otherLang.name}</span>}
      </p>
      <h2><a href={postPath(post)} hrefLang={post.lang}>{post.title}</a></h2>
      <p>{post.summary}</p>
    </article>
  );
}
