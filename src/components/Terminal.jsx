import { useEffect, useRef, useState } from "react";
import { profile, projects, about, socials } from "../data/portfolio";
import { getState, live, setState, useStore, PALETTE, ripple, burst } from "../store";
import { setSound, chime, NOTES } from "../audio";

const PROMPT = "guest@portfolio:~$";
const INTRO = [
  { t: "out", s: `${profile.name} — portfolio shell` },
  { t: "out", s: "Type help to see what you can do. Esc closes." },
];

const COLORS = { cyan: 0, violet: 1, mint: 2, coral: 3 };

function goto(id) {
  setState({ terminalOpen: false });
  document.getElementById(id === "intro" ? "top" : id)?.scrollIntoView({ behavior: "smooth" });
}

function run(raw) {
  const [cmd = "", ...args] = raw.trim().split(/\s+/);
  const arg = args.join(" ").toLowerCase();
  switch (cmd.toLowerCase()) {
    case "":
      return [];
    case "help":
      return [
        "whoami            who built this",
        "about             a short story",
        "skills            what I work with",
        "projects          list my projects",
        "open <n>          open project n",
        "education         where I study",
        "contact           how to reach me",
        "email             copy my email",
        "github            open my GitHub",
        "goto <section>    intro, work, about or contact",
        "snow              start or stop a blizzard",
        "aurora            light up the sky",
        "color <name>      cyan, violet, mint or coral",
        "sound on|off      ambient sound",
        "clear             clear the screen",
        "exit              close the terminal",
      ];
    case "whoami":
      return [`${profile.name} — ${profile.role}, ${profile.location}.`];
    case "about":
      return about.paragraphs;
    case "skills":
      return about.groups.map((g) => `${g.title.padEnd(14)} ${g.items.join(", ")}`);
    case "ls":
      return ["about.txt  skills.txt  projects/  contact.txt"];
    case "cat":
      return run(arg.replace(/\.txt$|\/$/, ""));
    case "projects":
      return [
        ...projects.map((p, i) => `${String(i + 1).padStart(2)}  ${p.title.padEnd(24)} ${p.stack}`),
        "",
        "Type open 1 to read about the first one.",
      ];
    case "open": {
      const n = parseInt(arg, 10);
      const idx = Number.isFinite(n) ? n - 1 : projects.findIndex((p) => p.title.toLowerCase().includes(arg));
      if (idx < 0 || idx >= projects.length) return [`No project "${args.join(" ")}". Try projects to see the list.`];
      setTimeout(() => {
        setState({ terminalOpen: false });
        document.getElementById("work")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => setState({ openProject: idx }), 700);
      }, 250);
      return [`Opening ${projects[idx].title}…`];
    }
    case "education":
      return about.timeline.map((e) => `${e.period}  ${e.title}, ${e.org}`);
    case "contact":
      return [`Email   ${profile.email}`, ...socials.map((s) => `${s.label.padEnd(7)} ${s.url}`), "", profile.availability];
    case "email":
      navigator.clipboard?.writeText(profile.email).catch(() => {});
      return [`${profile.email} — copied to your clipboard.`];
    case "github": {
      const gh = socials.find((s) => s.label.toLowerCase() === "github");
      if (gh) window.open(gh.url, "_blank", "noopener");
      return [gh ? `Opening ${gh.url}` : "No GitHub link set."];
    }
    case "goto":
    case "cd": {
      const ok = ["intro", "work", "about", "contact"].includes(arg);
      if (ok) setTimeout(() => goto(arg), 200);
      return [ok ? `Going to ${arg}…` : "Sections: intro, work, about, contact."];
    }
    case "snow":
      live.snowBoost = live.snowBoost > 0.5 ? 0 : 1;
      return [live.snowBoost ? "Blizzard incoming. Type snow again to calm it." : "The snow settles."];
    case "aurora":
      live.flare = 2.5;
      [0, 2, 4, 6].forEach((n, i) => setTimeout(() => chime(NOTES[n], 0.5), i * 140));
      return ["The sky lights up."];
    case "color":
    case "colour": {
      if (!(arg in COLORS)) return ["Pick one: cyan, violet, mint, coral."];
      live.coreIndex = COLORS[arg];
      live.pulse = 1;
      ripple(0, 0, PALETTE[live.coreIndex]);
      burst([0, 0.6, 0], PALETTE[live.coreIndex], 20);
      return [`The monolith glows ${arg}.`];
    }
    case "sound": {
      const on = arg !== "off";
      setSound(on);
      setState({ sound: on });
      return [on ? "Sound on." : "Sound off."];
    }
    case "sudo":
      return ["Permission denied. Nice try though."];
    case "hello":
    case "hi":
      return [`Hi! I'm ${profile.name.split(" ")[0]}. Type contact to get in touch.`];
    case "date":
      return [new Date().toString()];
    case "exit":
      setTimeout(() => setState({ terminalOpen: false }), 100);
      return [];
    default:
      return [`command not found: ${cmd}. Type help for the list.`];
  }
}

const COMMANDS = ["help", "whoami", "about", "skills", "projects", "open", "education", "contact", "email", "github", "goto", "snow", "aurora", "color", "sound", "clear", "exit"];

// A small shell hidden behind the ` key (or the >_ button).
export default function Terminal() {
  const open = useStore((s) => s.terminalOpen);
  const [lines, setLines] = useState(INTRO);
  const [value, setValue] = useState("");
  const history = useRef([]);
  const hIndex = useRef(-1);
  const input = useRef();
  const body = useRef();
  const returnTo = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /INPUT|TEXTAREA/.test(document.activeElement?.tagName) && document.activeElement !== input.current;
      if ((e.key === "`" || e.key === "~") && !typing && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setState((s) => ({ terminalOpen: !s.terminalOpen }));
      } else if (e.key === "Escape" && getState().terminalOpen) {
        setState({ terminalOpen: false });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      returnTo.current = document.activeElement;
      setTimeout(() => input.current?.focus(), 60);
    } else if (returnTo.current && document.activeElement === input.current) {
      returnTo.current.focus?.();
    }
  }, [open]);

  useEffect(() => {
    if (body.current) body.current.scrollTop = body.current.scrollHeight;
  }, [lines]);

  const submit = (e) => {
    e.preventDefault();
    const cmd = value;
    setValue("");
    hIndex.current = -1;
    if (cmd.trim()) history.current.unshift(cmd);
    if (cmd.trim().toLowerCase() === "clear") return setLines([]);
    const out = run(cmd).map((s) => ({ t: "out", s }));
    setLines((l) => [...l, { t: "in", s: cmd }, ...out].slice(-200));
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const h = history.current;
      hIndex.current = Math.max(-1, Math.min(h.length - 1, hIndex.current + (e.key === "ArrowUp" ? 1 : -1)));
      setValue(hIndex.current >= 0 ? h[hIndex.current] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const match = COMMANDS.filter((c) => c.startsWith(value.trim().toLowerCase()));
      if (match.length === 1) setValue(match[0] + " ");
      else if (match.length > 1) setLines((l) => [...l, { t: "in", s: value }, { t: "out", s: match.join("  ") }]);
    } else if (e.key === "`") {
      e.preventDefault();
      setState({ terminalOpen: false });
    }
  };

  return (
    <section
      className={`terminal${open ? " is-open" : ""}`}
      aria-label="Terminal"
      aria-hidden={!open}
      inert={!open}
      onClick={() => input.current?.focus()}
    >
      <header className="terminal-bar">
        <span>{PROMPT.replace("$", "")}</span>
        <button type="button" onClick={() => setState({ terminalOpen: false })}>Close</button>
      </header>
      <div className="terminal-body" ref={body} aria-live="polite">
        {lines.map((l, i) => (
          <p key={i} className={l.t === "in" ? "t-in" : "t-out"}>
            {l.t === "in" && <span className="t-prompt">{PROMPT} </span>}
            {l.s || " "}
          </p>
        ))}
        <form onSubmit={submit} className="t-form">
          <label htmlFor="t-input" className="t-prompt">{PROMPT}</label>
          <input
            id="t-input"
            ref={input}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        </form>
      </div>
    </section>
  );
}
