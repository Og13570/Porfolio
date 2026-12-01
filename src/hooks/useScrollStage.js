import { useEffect } from "react";
import { live, setState } from "../store";
import { projects } from "../data/portfolio";

// Turns page scroll into a continuous "stage" value for the camera rig,
// measured against the real DOM sections so content and scene stay in sync.
export function useScrollStage() {
  useEffect(() => {
    const ids = ["top", "work", "about", "contact"];
    let raf = 0;

    const measure = () => {
      raf = 0;
      const vh = window.innerHeight;
      const y = window.scrollY;
      const el = (id) => document.getElementById(id);
      const work = el("work"), aboutEl = el("about");
      if (!work || !aboutEl) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const workHold = Math.max(1, work.offsetHeight - vh);
      // Scroll positions (in px) at which the camera arrives at each chapter.
      const k1 = work.offsetTop; // work fills the screen
      const k1b = k1 + workHold; // ...and stays while the ring turns
      const k2 = aboutEl.offsetTop + Math.max(0, (aboutEl.offsetHeight - vh) / 2); // about panel centred
      const k3 = maxScroll; // bottom of the page
      const seg = (a, b) => Math.min(1, Math.max(0, (y - a) / Math.max(1, b - a)));
      let stage;
      if (y < k1) stage = seg(0, k1);
      else if (y < k1b) stage = 1;
      else if (y < k2) stage = 1 + seg(k1b, k2);
      else stage = 2 + seg(k2, k3);
      live.stage = stage;

      live.workProgress = seg(k1, k1b);
      const n = projects.length;
      setState({ focusedProject: Math.min(n - 1, Math.round(live.workProgress * (n - 1))) });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const onPointer = (e) => {
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      cancelAnimationFrame(raf);
    };
  }, []);
}
