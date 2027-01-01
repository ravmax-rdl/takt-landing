"use client";

import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useOnScreen, useStill } from "@/components/motion/hooks";
import { LINKS } from "@/lib/site";
import { ArrowLink } from "@/components/site/ui";

type Layer = "plain" | "shift" | "ctrl";

/** From the table of keys in takt's docs. */
const ACTIONS: Record<Layer, Record<string, string>> = {
  plain: {
    "1": "Day view",
    "2": "Week view",
    "3": "Month view",
    "4": "Agenda",
    d: "Day view",
    w: "Week view",
    m: "Month view",
    a: "Agenda",
    t: "Jump to today",
    j: "Next week",
    n: "Next week",
    k: "Previous week",
    p: "Previous week",
    h: "The day before",
    l: "The day after",
    c: "New event, in one line",
    e: "Edit the event",
    o: "Join the call",
    i: "Today at a glance",
    g: "Show the tasks",
    s: "Start or stop the timer",
    y: "Plan beside tracked time",
    f: "Share free time",
    b: "Block time for a task",
    "[": "The year before, in insights",
    "]": "The year after, in insights",
    Tab: "Next event",
    Enter: "Open the event",
    Esc: "Close",
    "⌫": "Delete the event",
    "←": "The day before",
    "→": "The day after",
    "↑": "Previous event",
    "↓": "Next event",
  },
  shift: {
    c: "New event, in the full editor",
    t: "Timesheet",
    i: "Insights",
    p: "Plan my day",
    "/": "Every shortcut on one sheet",
    Tab: "Previous event",
  },
  ctrl: {
    k: "Command palette",
    z: "Undo",
    d: "Duplicate the event",
    c: "Copy the event as text",
    b: "Show or hide the sidebar",
    r: "Sync now",
    ",": "Settings",
    "=": "Taller hours",
    "-": "Shorter hours",
    "0": "Hours at the usual height",
  },
};

const ROWS: [string, number?][][] = [
  [["Esc"], ["1"], ["2"], ["3"], ["4"], ["5"], ["6"], ["7"], ["8"], ["9"], ["0"], ["-"], ["="], ["⌫", 2]],
  [["Tab", 1.5], ["q"], ["w"], ["e"], ["r"], ["t"], ["y"], ["u"], ["i"], ["o"], ["p"], ["["], ["]"], ["\\", 1.5]],
  [["Caps", 1.8], ["a"], ["s"], ["d"], ["f"], ["g"], ["h"], ["j"], ["k"], ["l"], [";"], ["'"], ["Enter", 2.2]],
  [["Shift", 2.3], ["z"], ["x"], ["c"], ["v"], ["b"], ["n"], ["m"], [","], ["."], ["/"], ["Shift ", 2.7]],
  [["Ctrl", 1.5], ["Alt", 1.25], ["Space", 6.25], ["Alt ", 1.25], ["Ctrl ", 0.95], ["←"], ["↑"], ["↓"], ["→"]],
];

const TOUR: [Layer, string][] = [
  ["plain", "c"],
  ["plain", "w"],
  ["plain", "o"],
  ["shift", "p"],
  ["plain", "s"],
  ["ctrl", "k"],
  ["plain", "f"],
  ["shift", "i"],
  ["plain", "g"],
  ["ctrl", "z"],
];

const LAYERS: [Layer, string][] = [
  ["plain", "On its own"],
  ["shift", "With Shift"],
  ["ctrl", "With Ctrl"],
];

const NAMED: Record<string, string> = {
  Escape: "Esc",
  Backspace: "⌫",
  Delete: "⌫",
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  ArrowDown: "↓",
  "?": "/",
};

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

const STATEMENT = "Every action has a key, and the app shows you which.";

function Statement() {
  const ref = useRef<HTMLHeadingElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = STATEMENT.split(" ");
  return (
    <h2 ref={ref} className="big-title max-w-[13em]">
      {still
        ? STATEMENT
        : words.map((word, i) => (
            <Word
              key={i}
              progress={scrollYProgress}
              range={[i / words.length, (i + 1.5) / (words.length + 0.5)]}
            >
              {word}
            </Word>
          ))}
    </h2>
  );
}

export function Keyboard() {
  const [ref, onScreen] = useOnScreen<HTMLDivElement>(0.5);
  const still = useStill();
  const [layer, setLayer] = useState<Layer>("plain");
  const [active, setActive] = useState("c");
  const [tour, setTour] = useState(0);
  const [touched, setTouched] = useState(false);

  // Shows a key every two seconds until the visitor takes over.
  useEffect(() => {
    if (!onScreen || touched || still) return;
    const timer = setTimeout(() => {
      const next = (tour + 1) % TOUR.length;
      setTour(next);
      setLayer(TOUR[next][0]);
      setActive(TOUR[next][1]);
    }, 1900);
    return () => clearTimeout(timer);
  }, [onScreen, touched, still, tour]);

  // The visitor's own keyboard works too. Nothing is prevented, so the
  // browser's shortcuts and Tab keep doing what they do.
  useEffect(() => {
    if (!onScreen) return;
    const down = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select")) return;
      const to: Layer =
        event.ctrlKey || event.metaKey ? "ctrl" : event.shiftKey ? "shift" : "plain";
      const key = NAMED[event.key] ?? (event.key.length === 1 ? event.key.toLowerCase() : event.key);
      if (key === "Shift" || key === "Control" || key === "Meta") {
        setTouched(true);
        setLayer(key === "Shift" ? "shift" : "ctrl");
      } else if (ACTIONS[to][key]) {
        setTouched(true);
        setLayer(to);
        setActive(key);
      }
    };
    const up = (event: KeyboardEvent) => {
      if (["Shift", "Control", "Meta"].includes(event.key)) setLayer("plain");
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [onScreen]);

  const actions = ACTIONS[layer];
  const action = actions[active];
  const cap = active.length === 1 ? active.toUpperCase() : active;
  const held = { plain: "", shift: "Shift", ctrl: "Ctrl" }[layer];

  return (
    <section id="keyboard" className="pt-32 md:pt-40">
      <div className="frame px-6 md:px-[30px]">
        <Statement />
        <div ref={ref} className="mt-16 md:mt-24">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div aria-hidden className="h-[76px] min-w-0">
              <p className="font-mono text-[13px] text-accent-soft">
                {[held, action ? cap : ""].filter(Boolean).join(" + ") || "Pick a lit key"}
              </p>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.p
                  key={action ?? "none"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.08 } }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="section-title mt-1"
                >
                  {action ?? `${Object.keys(actions).length} keys ${held ? `with ${held}` : ""}`}
                </motion.p>
              </AnimatePresence>
            </div>
            <div
              role="group"
              aria-label="Keys to show"
              className="flex rounded-full bg-white/5 p-1 text-[13px]"
            >
              {LAYERS.map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={layer === id}
                  onClick={() => {
                    setTouched(true);
                    setLayer(id);
                    if (!ACTIONS[id][active]) setActive(Object.keys(ACTIONS[id])[0]);
                  }}
                  className={`rounded-full px-3 py-1.5 transition-colors ${layer === id ? "bg-white/10 text-ink" : "text-muted hover:text-ink"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div
            aria-hidden
            className="mt-8 space-y-1 rounded-2xl border border-line bg-white/[0.02] p-2 select-none sm:space-y-1.5 sm:p-3 md:space-y-2 md:p-4"
          >
            {ROWS.map((row, i) => (
              <div key={i} className="flex gap-1 sm:gap-1.5 md:gap-2">
                {row.map(([key, width = 1]) => {
                  const id = key.trim();
                  const has = !!actions[key];
                  const lit =
                    (has && key === active) ||
                    (id === "Shift" && layer === "shift" && key === "Shift") ||
                    (id === "Ctrl" && layer === "ctrl" && key === "Ctrl");
                  const show = () => {
                    if (!has) return;
                    setTouched(true);
                    setActive(key);
                  };
                  return (
                    <div
                      key={key}
                      onPointerEnter={show}
                      onPointerDown={show}
                      style={{ flex: `${width} 1 0` }}
                      className={`flex h-9 min-w-0 items-center justify-center rounded-[5px] border text-[11px] transition-[background-color,color,translate,box-shadow] duration-150 sm:h-11 sm:text-[13px] md:h-14 md:rounded-lg md:text-[15px] ${
                        lit
                          ? "translate-y-px border-transparent bg-accent text-white shadow-[0_0_48px_rgb(94_106_210/0.55)]"
                          : has
                            ? "border-line bg-white/[0.06] text-ink shadow-[inset_0_-2px_0_rgb(0_0_0/0.35)]"
                            : "border-line-soft text-white/20"
                      }`}
                    >
                      <span className={id.length > 1 && id !== "Esc" ? "max-sm:hidden" : ""}>
                        {id.length === 1 ? id.toUpperCase() : id === "Space" ? "" : id}
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[15px] text-muted">
              Point at a key, or press one on your own keyboard. On macOS, Ctrl is Cmd.
            </p>
            <ArrowLink href={LINKS.docs("using/keyboard")}>All shortcuts</ArrowLink>
          </div>
          <div className="sr-only">
            {LAYERS.map(([id, label]) => (
              <dl key={id} aria-label={label}>
                {Object.entries(ACTIONS[id]).map(([key, text]) => (
                  <div key={key}>
                    <dt>{key}</dt>
                    <dd>{text}</dd>
                  </div>
                ))}
              </dl>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
