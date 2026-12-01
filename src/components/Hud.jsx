import { useEffect, useRef } from "react";
import { live, setState, useStore } from "../store";
import { setSound } from "../audio";
import { profile } from "../data/portfolio";
import Scramble from "./Scramble";

const CHAPTERS = ["Intro", "Work", "About", "Contact"];

// Fixed instrument overlay: mark, navigation, coordinates and a live depth readout.
export default function Hud() {
  const depth = useRef();
  const chapter = useRef();
  const bar = useRef();

  useEffect(() => {
    let raf;
    let last = -1;
    const loop = () => {
      const s = live.stage;
      if (Math.abs(s - last) > 0.001) {
        last = s;
        const metres = Math.round(s * 160);
        depth.current.textContent = `−${String(metres).padStart(4, "0")} m`;
        const i = Math.min(3, Math.round(s));
        chapter.current.textContent = `${i + 1}/4 ${CHAPTERS[i]}`;
        bar.current.style.transform = `scaleY(${s / 3})`;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <header className="hud-top">
        <a className="hud-mark" href="#top" aria-label={`${profile.name}, back to top`}>
          {profile.initials}
        </a>
        <nav className="hud-nav" aria-label="Sections">
          <a href="#work"><Scramble text="Work" /></a>
          <a href="#about"><Scramble text="About" /></a>
          <a href="#contact"><Scramble text="Contact" /></a>
        </nav>
        <div className="hud-tools">
          <SoundToggle />
          <button
            type="button"
            className="hud-tool"
            aria-label="Open terminal (shortcut: backtick key)"
            title="Terminal ( ` )"
            onClick={() => setState((s) => ({ terminalOpen: !s.terminalOpen }))}
          >
            <span aria-hidden="true">&gt;_</span>
          </button>
        </div>
      </header>
      <div className="hud-bottom" aria-hidden="true">
        <p className="hud-readout">
          <span>{profile.coordinates}</span>
          <span ref={depth}>−0000 m</span>
        </p>
        <p className="hud-chapter" ref={chapter}>1/4 Intro</p>
      </div>
      <div className="hud-rail" aria-hidden="true">
        <span ref={bar} />
      </div>
    </>
  );
}

function SoundToggle() {
  const on = useStore((s) => s.sound);
  return (
    <button
      type="button"
      className={`hud-tool sound${on ? " is-on" : ""}`}
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      title={on ? "Sound on" : "Sound off"}
      onClick={() => {
        setSound(!on);
        setState({ sound: !on });
      }}
    >
      <span aria-hidden="true" className="bars"><i /><i /><i /><i /></span>
    </button>
  );
}
