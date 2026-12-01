import { useEffect, useState } from "react";

export function useMedia(query) {
  const [match, setMatch] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const NARROW = "(max-width: 760px)";
