import type { PageData } from "./types";
import { UI, paragraphs } from "./i18n";
import { Logo } from "./components/Logo";
import { EmailReveal } from "./components/EmailReveal";
import { SiteHeader } from "./components/SiteHeader";
import { SiteFooter } from "./components/SiteFooter";
import { BackToTop } from "./components/BackToTop";
import { LatestPosts } from "./components/LatestPosts";
import { pagePath } from "./routes";
import { CV_PATHS } from "./cv.ts";

const isExternal = (url: string) => /^https?:\/\//.test(url);
const externalProps = (url: string) => (isExternal(url) ? { target: "_blank", rel: "noopener" } : {});

// A short, stable "commit hash" for each row in the experience log (decoration only).
function shortHash(s: string) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

export default function App({ lang, shared, text, portrait, games, posts }: PageData) {
  const ui = UI[lang];
  const cvPath = CV_PATHS[lang];
  const [firstName, ...rest] = shared.name.split(" ");
  const lastName = rest.join(" ");

  return (
    <>
      <SiteHeader lang={lang} page="home" />

      <main id="content" className="container main">
        <section className="hero" aria-labelledby="name">
          <figure className="portrait">
            {portrait ? (
              <img src={portrait.large} srcSet={`${portrait.small} 360w, ${portrait.large} 720w`} sizes="(max-width: 700px) 160px, 300px" width={300} height={300} alt={ui.portraitAlt(shared.name)} />
            ) : (
              <Logo title={shared.name} className="portrait-logo" />
            )}
          </figure>
          <div className="hero-text">
            {shared.openToWork && text.status && <p className="status"><span aria-hidden="true" />{text.status}</p>}
            <h1 id="name">{firstName} <em>{lastName}</em><span className="cursor" aria-hidden="true">_</span></h1>
            <p className="role">{text.role}{text.roleDetail && <span> · {text.roleDetail}</span>}</p>
            {text.intro && <p className="intro">{text.intro}</p>}
            <div className="actions">
              {cvPath && <a className="button filled" href={cvPath} download>{ui.downloadCv}</a>}
              <a className={cvPath ? "button outline" : "button filled"} href="#projects">{ui.seeProjects}</a>
              <a className="button outline" href={pagePath({ page: "games", lang })}>{ui.playGames}</a>
            </div>
          </div>
        </section>

        {text.now && text.now.length > 0 && (
          <section className="section" aria-labelledby="now-heading">
            <div className="section-head"><h2 id="now-heading">{ui.now}</h2></div>
            <ul className="now">
              {text.now.map((n) => (
                <li key={n.title}>
                  <span className="label">{n.label}</span>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {text.projects && text.projects.length > 0 && (
          <section className="section" id="projects" aria-labelledby="projects-heading">
            <div className="section-head"><h2 id="projects-heading">{ui.projects}</h2></div>
            <ul className="projects">
              {text.projects.map((p) => (
                <li key={p.title} className="card">
                  <p className="meta">{[p.company, p.note].filter(Boolean).join(" · ")}</p>
                  <h3>{p.title}</h3>
                  {p.highlights && <ul className="highlights">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                  {p.tags && (
                    <ul className="tags" aria-label={ui.techLabel}>
                      {p.tags.split(",").map((t) => t.trim()).filter(Boolean).map((t) => <li key={t}>{t}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <BackToTop label={ui.backToTop} />
          </section>
        )}

        {text.experience && text.experience.length > 0 && (
          <section className="section" id="experience" aria-labelledby="experience-heading">
            <div className="section-head"><h2 id="experience-heading">{ui.experience}</h2><span className="command" aria-hidden="true">git log --oneline</span></div>
            <ol className="log">
              {text.experience.map((e, i) => (
                <li key={e.period + e.place + e.role}>
                  <span className="hash" aria-hidden="true">{shortHash(e.place + e.role)}</span>
                  <span className="period">{e.period}</span>
                  <span className="what"><b>{e.place}</b> · {e.role}{i === 0 && e.current && <span className="head"> (HEAD)</span>}</span>
                </li>
              ))}
            </ol>
            <BackToTop label={ui.backToTop} />
          </section>
        )}

        <section className="section" id="about" aria-labelledby="about-heading">
          <div className="section-head"><h2 id="about-heading">{ui.about}</h2></div>
          <div className="about">
            <div className="story">
              {paragraphs(text.about).map((p) => <p key={p}>{p}</p>)}
              {text.lookingFor && <p className="looking-for">{text.lookingFor}</p>}
            </div>
            {text.beforeCode && (
              <aside className="before-code" aria-labelledby="before-code-heading">
                <h3 id="before-code-heading">{ui.beforeCode}</h3>
                {paragraphs(text.beforeCode).map((p) => <p key={p}>{p}</p>)}
              </aside>
            )}
          </div>
          <BackToTop label={ui.backToTop} />
        </section>

        {text.stack && text.stack.length > 0 && (
          <section className="section" aria-labelledby="stack-heading">
            <div className="section-head"><h2 id="stack-heading">{ui.stack}</h2></div>
            <dl className="stack">
              {text.stack.map((s) => (
                <div key={s.group}><dt>{s.group}</dt><dd>{s.tools}</dd></div>
              ))}
            </dl>
          </section>
        )}

        {games.length > 0 && (
          <section className="section" id="games" aria-labelledby="games-heading">
            <div className="section-head"><h2 id="games-heading">{ui.games}</h2>{text.gamesIntro && <span className="command">{text.gamesIntro}</span>}</div>
            <ul className="games">
              {games.filter((g) => g.available).map((g) => (
                <li key={g.id}>
                  <a className="game-card" href={g.url}>
                    <span className="pixel-badge">{g.languages}</span>
                    <h3 lang="nb">{g.title}</h3>
                    <p className="skills">{g.skills}</p>
                    <span className="play-now">{ui.playNow} →</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="actions">
              <a className="button outline" href={pagePath({ page: "games", lang })}>{ui.seeAllGames} →</a>
            </div>
            <BackToTop label={ui.backToTop} />
          </section>
        )}

        <LatestPosts lang={lang} posts={posts} />

        <section className="contact" id="contact" aria-labelledby="contact-heading">
          <div className="contact-text">
            <h2 id="contact-heading">{text.contactTitle}</h2>
            {text.lookingFor && <p>{text.lookingFor}</p>}
            {text.contactText && <p>{text.contactText}</p>}
          </div>
          <div className="actions">
            {shared.links?.map((l) => (
              <a key={l.url} className={`button ${l.label.toLowerCase().includes("linkedin") ? "filled" : "outline"}`} href={l.url} {...externalProps(l.url)}>
                {l.label}{isExternal(l.url) && <span aria-hidden="true"> ↗</span>}
              </a>
            ))}
            {shared.emailUser && shared.emailDomain && (
              <EmailReveal user={shared.emailUser} domain={shared.emailDomain} showLabel={ui.showEmail} copyLabel={ui.copy} copiedLabel={ui.copied} />
            )}
          </div>
        </section>
      </main>

      <SiteFooter lang={lang} name={shared.name} location={shared.location} />
    </>
  );
}
