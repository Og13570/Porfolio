import { useEffect, useState } from "react";
import { profile } from "../data/portfolio";

// Intro: a counter runs to 100 while the scene compiles, then the veil lifts.
export default function Loader({ sceneReady, reduced, onDone }) {
  const [n, setN] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (reduced) return setN(100);
    let raf, start;
    const dur = 1700;
    const tick = (t) => {
      start ??= t;
      const p = Math.min(1, (t - start) / dur);
      // ease out, and hold at 92 until the scene reports ready
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * 92));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  useEffect(() => {
    if (n >= 92 && sceneReady) {
      setN(100);
      const t1 = setTimeout(() => {
        setLeaving(true);
        onDone();
      }, reduced ? 0 : 350);
      const t2 = setTimeout(() => setGone(true), reduced ? 0 : 1500);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
  }, [n, sceneReady, reduced, onDone]);

  if (gone) return null;
  return (
    <div className={`loader${leaving ? " is-leaving" : ""}`} role="status" aria-live="polite">
      <div className="loader-inner">
        <p className="loader-count" aria-label={`Loading ${n} percent`}>
          {String(n).padStart(3, "0")}
        </p>
        <p className="loader-name">{profile.name}</p>
        <div className="loader-bar">
          <span style={{ transform: `scaleX(${n / 100})` }} />
        </div>
      </div>
    </div>
  );
}
