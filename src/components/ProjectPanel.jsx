import { useEffect, useRef } from "react";
import { projects } from "../data/portfolio";
import { getState, setState, useStore } from "../store";

// Slide-in case study panel. Esc or the backdrop closes it; arrows step through projects.
export default function ProjectPanel() {
  const index = useStore((s) => s.openProject);
  const open = index !== null;
  const closeBtn = useRef();
  const returnTo = useRef(null);
  const p = open ? projects[index] : null;

  useEffect(() => {
    if (!open) return;
    returnTo.current ??= document.activeElement;
    document.documentElement.classList.add("is-locked");
    closeBtn.current?.focus();
    const onKey = (e) => {
      if (getState().terminalOpen) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setState({ openProject: null });
    document.documentElement.classList.remove("is-locked");
    returnTo.current?.focus?.();
    returnTo.current = null;
  }
  function step(d) {
    setState((s) => ({ openProject: (s.openProject + d + projects.length) % projects.length }));
  }

  return (
    <div className={`panel-wrap${open ? " is-open" : ""}`} aria-hidden={!open}>
      <div className="panel-backdrop" onClick={close} />
      <aside
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        style={p ? { "--c": p.color } : undefined}
        inert={!open}
      >
        {p && (
          <>
            <div className="panel-bar">
              <p className="panel-count">Project {index + 1} of {projects.length}</p>
              <button ref={closeBtn} type="button" className="panel-close" onClick={close}>Close</button>
            </div>
            <h2 id="panel-title" className="panel-title">{p.title}</h2>
            <p className="panel-sub">{p.subtitle}</p>
            <dl className="panel-meta">
              {p.year && <div><dt>Year</dt><dd>{p.year}</dd></div>}
              <div><dt>Built with</dt><dd>{p.stack}</dd></div>
            </dl>
            {p.image && <img className="panel-img" src={p.image} alt={`${p.title} — ${p.subtitle}`} />}
            <p className="panel-summary">{p.summary}</p>
            {p.highlights?.length > 0 && (
              <ul className="panel-highlights">
                {p.highlights.map((h, i) => <li key={i}>{h}</li>)}
              </ul>
            )}
            {p.link && (
              <a className="panel-link" href={p.link} target="_blank" rel="noopener noreferrer">Visit project</a>
            )}
            <div className="panel-nav">
              <button type="button" onClick={() => step(-1)}>Previous</button>
              <button type="button" onClick={() => step(1)}>Next</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
