import { profile, projects, about, socials } from "../data/portfolio";
import { setState, useStore } from "../store";
import Scramble from "./Scramble";

export function Hero({ ready }) {
  const letters = [...profile.name];
  return (
    <section className="hero" id="top" aria-labelledby="hero-name">
      <h1 id="hero-name" className={`hero-name${ready ? " is-in" : ""}`} aria-label={profile.name}>
        {letters.map((ch, i) => (
          <span key={i} aria-hidden="true" style={{ "--i": i }}>
            {ch === " " ? " " : ch}
          </span>
        ))}
      </h1>
      <div className={`hero-foot${ready ? " is-in" : ""}`}>
        <p className="hero-role">{profile.role}</p>
        <p className="hero-intro">{profile.intro}</p>
        <div className="hero-side">
          <p className="hero-hint">Click the crystal or the snow.<span className="hint-keys"> Press <kbd>`</kbd> for a terminal.</span></p>
          <a className="hero-cue" href="#work">Scroll to descend</a>
        </div>
      </div>
    </section>
  );
}

export function Work() {
  const focused = useStore((s) => s.focusedProject);
  const hovered = useStore((s) => s.hoveredProject);
  const open = useStore((s) => s.openProject);
  const active = open ?? hovered ?? focused;
  return (
    <section className="work" id="work" style={{ "--count": projects.length }} aria-labelledby="work-title">
      <div className="work-sticky">
        <div className="work-panel">
          <h2 id="work-title" className="section-title">Selected work</h2>
          <p className="section-note">
            {projects.length} projects frozen in the ice. Scroll to turn the ring, then select a shard or a title to open it.
          </p>
          <ol className="work-list">
            {projects.map((p, i) => (
              <li key={p.id} className={i === active ? "is-active" : ""}>
                <button
                  type="button"
                  onClick={() => setState({ openProject: i })}
                  onPointerEnter={() => setState({ hoveredProject: i })}
                  onPointerLeave={() => setState((s) => (s.hoveredProject === i ? { hoveredProject: null } : {}))}
                  onFocus={() => setState({ hoveredProject: i })}
                  onBlur={() => setState({ hoveredProject: null })}
                  style={{ "--c": p.color }}
                >
                  <span className="work-title"><Scramble text={p.title} /></span>
                  <span className="work-sub">{p.subtitle}</span>
                  {p.year && <span className="work-year">{p.year}</span>}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="glass about-panel">
        <h2 id="about-title" className="section-title">About</h2>
        {about.paragraphs.map((p, i) => (
          <p key={i} className={i === 0 ? "about-lede" : "about-p"}>{p}</p>
        ))}

        <div className="about-grid">
          {about.groups.map((g, gi) => (
            <div key={g.title}>
              <h3 className="about-h">{g.title}</h3>
              <ul className={`chips${gi % 2 ? " chips--quiet" : ""}`}>
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          ))}
        </div>

        {about.timeline?.length > 0 && (
          <>
            <h3 className="about-h">{about.timelineTitle}</h3>
            <ol className="timeline">
              {about.timeline.map((e) => (
                <li key={e.period + e.org}>
                  <span className="timeline-period">{e.period}</span>
                  <span className="timeline-body">
                    <span className="timeline-role">{e.title}</span>
                    <span className="timeline-org">{e.org}</span>
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-inner">
        <h2 id="contact-title" className="section-title">Say hello</h2>
        <p className="contact-status">{profile.availability}</p>
        <a className="contact-email" href={`mailto:${profile.email}`}>
          <Scramble text={profile.email} />
        </a>
        <ul className="contact-links">
          {socials.map((s) => (
            <li key={s.label}>
              <a href={s.url} target="_blank" rel="noopener noreferrer"><Scramble text={s.label} /></a>
            </li>
          ))}
          {profile.resumeUrl && (
            <li><a href={profile.resumeUrl} target="_blank" rel="noopener"><Scramble text="Résumé" /></a></li>
          )}
        </ul>
      </div>
      <footer className="footer">
        <p>© {new Date().getFullYear()} {profile.name}</p>
        <p>{profile.location}</p>
      </footer>
    </section>
  );
}
