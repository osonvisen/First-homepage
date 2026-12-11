import { UI } from "../i18n";
import { formatPostDate } from "../blog/formatDate";
import type { PostMeta } from "../blog/posts";
import { postPath } from "../routes";
import type { Lang } from "../types";

/** headingLevel follows the page: h2 on the blog list, h3 inside a section on the front page. */
interface Props { post: PostMeta; pageLang: Lang; headingLevel: 2 | 3 }

/** One post in a list. A post in the other language is marked, and its text gets its own lang. */
export function PostListItem({ post, pageLang, headingLevel }: Props) {
  const isOtherLanguage = post.lang !== pageLang;
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="post-item" lang={isOtherLanguage ? post.lang : undefined}>
      <p className="meta">
        <time dateTime={post.date}>{formatPostDate(post.date, UI[post.lang].dateLocale)}</time>
        {isOtherLanguage && <span className="post-lang">{UI[pageLang].otherLang.name}</span>}
      </p>
      <Heading><a href={postPath(post)} hrefLang={post.lang}>{post.title}</a></Heading>
      <p>{post.summary}</p>
    </article>
  );
}
