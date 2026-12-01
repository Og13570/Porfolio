import { useEffect, useRef } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>*";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Text that scrambles and re-forms when its parent link/button is hovered or focused.
export default function Scramble({ text, as: Tag = "span", className }) {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    const host = el.closest("a, button") || el;
    let raf = 0;
    const run = () => {
      if (reduced()) return;
      cancelAnimationFrame(raf);
      let frame = 0;
      const total = 16;
      const tick = () => {
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          const reveal = (i / text.length) * total * 0.65 + total * 0.35;
          out += ch === " " || frame >= reveal ? ch : CHARS[(Math.random() * CHARS.length) | 0];
        }
        el.textContent = out;
        if (frame++ < total) raf = requestAnimationFrame(tick);
        else el.textContent = text;
      };
      tick();
    };
    const reset = () => {
      cancelAnimationFrame(raf);
      el.textContent = text;
    };
    host.addEventListener("pointerenter", run);
    host.addEventListener("focus", run);
    host.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointerenter", run);
      host.removeEventListener("focus", run);
      host.removeEventListener("pointerleave", reset);
    };
  }, [text]);
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text}
    </Tag>
  );
}
