import { useEffect, useRef } from "react";
import { UI } from "../i18n";
import { pagePath, type PageKind } from "../routes";
import type { Lang } from "../types";
import { TOP_ID } from "./goToTop";
import { trackHeaderHeight } from "./headerHeight";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

/** "post" is a single blog post: it belongs to the blog, but is not the blog list itself. */
interface Props { lang: Lang; page: PageKind | "post" }

// aria-current="page" marks the page you are on; "true" marks the section a post belongs to.
function currentMarker(page: Props["page"], linkTo: PageKind): "page" | "true" | undefined {
  if (page === linkTo) return "page";
  return page === "post" && linkTo === "blog" ? "true" : undefined;
}

export function SiteHeader({ lang, page }: Props) {
  const ui = UI[lang];
  const home = pagePath({ page: "home", lang });
  const gamesPage = pagePath({ page: "games", lang });
  const blogPage = pagePath({ page: "blog", lang });
  // A post exists in one language only, so the language switch goes to the other blog list.
  const pageWithOtherLanguage: PageKind = page === "post" ? "blog" : page;
  const other = ui.otherLang;
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => (headerRef.current ? trackHeaderHeight(headerRef.current) : undefined), []);
  return (
    <>
      <a className="skip-link" id={TOP_ID} href="#content">{ui.skipLink}</a>
      <header className="site-header" ref={headerRef}>
        <div className="container header-inner">
          <a className="brand" href={home}>
            <Logo className="brand-logo" />
            <span>orjans.no</span>
          </a>
          <nav aria-label={ui.mainNav} className="main-nav">
            <ul>
              <li><a href={`${home}#projects`}>{ui.nav.projects}</a></li>
              <li><a href={`${home}#experience`}>{ui.nav.experience}</a></li>
              <li><a href={`${home}#about`}>{ui.nav.about}</a></li>
              <li><a href={gamesPage} aria-current={currentMarker(page, "games")}>{ui.nav.games}</a></li>
              <li><a href={blogPage} aria-current={currentMarker(page, "blog")}>{ui.nav.blog}</a></li>
              <li><a href={`${home}#contact`}>{ui.nav.contact}</a></li>
            </ul>
          </nav>
          <div className="header-tools">
            <ThemeToggle labels={ui.theme} label={ui.themeLabel} />
            <a className="pill" href={pagePath({ page: pageWithOtherLanguage, lang: other.lang })} hrefLang={other.lang} lang={other.lang} aria-label={`${other.code} – ${other.name}`}>
              {other.code}
            </a>
          </div>
        </div>
      </header>
    </>
  );
}
