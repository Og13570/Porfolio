import { useEffect, useRef } from "react";

// A soft ring that trails the pointer and says "Open" over project shards.
export default function Cursor() {
  const ring = useRef();
  const label = useRef();
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const cur = { ...pos };
    let raf;
    const move = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const interactive = e.target.closest?.("a, button, [role=button]");
      const mode = document.body.dataset.cursor || (interactive ? "link" : "");
      ring.current.dataset.mode = mode;
      label.current.textContent = mode === "open" ? "Open" : mode === "touch" ? "Touch" : "";
    };
    const loop = () => {
      cur.x += (pos.x - cur.x) * 0.2;
      cur.y += (pos.y - cur.y) * 0.2;
      ring.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move);
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);
  return (
    <div className="cursor" ref={ring} aria-hidden="true">
      <span className="cursor-label" ref={label} />
    </div>
  );
}
