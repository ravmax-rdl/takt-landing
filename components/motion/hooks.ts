"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const onVisibility = (change: () => void) => {
  document.addEventListener("visibilitychange", change);
  return () => document.removeEventListener("visibilitychange", change);
};

const REDUCED = "(prefers-reduced-motion: reduce)";
const onReduced = (change: () => void) => {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/**
 * Whether the system asks for less motion. Motion's own hook already knows on
 * the first client render, which then differs from the server's HTML.
 */
export const useStill = () =>
  useSyncExternalStore(
    onReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

/** A ref, and whether its element is on screen in a tab that is being looked at. */
export function useOnScreen<T extends Element>(amount = 0.25) {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { amount });
  const visible = useSyncExternalStore(
    onVisibility,
    () => document.visibilityState === "visible",
    () => true,
  );
  return [ref, inView && visible] as const;
}

export type Typing = {
  index: number;
  line: string;
  /** "read" holds the finished line; "done" follows once it was entered. */
  phase: "typing" | "read" | "pressed" | "done";
};

/**
 * Types `lines` one after the other, over and over, while `active`. With
 * reduced motion it stays on the first line, already typed.
 */
export function useTypedLines(lines: readonly string[], active: boolean): Typing {
  const still = useStill();
  const [state, setState] = useState({ index: 0, count: 0, phase: "typing" as Typing["phase"] });
  const line = lines[state.index];

  useEffect(() => {
    if (!active || still) return;
    const { count, phase, index } = state;
    let wait = 0;
    let next = state;
    if (phase === "typing" && count < line.length) {
      const typed = line[count - 1];
      // A hand pauses between words, and before it starts.
      wait = count === 0 ? 700 : typed === " " ? 95 : 38 + ((count * 7) % 5) * 9;
      next = { ...state, count: count + 1 };
    } else if (phase === "typing") {
      wait = 500;
      next = { ...state, phase: "read" };
    } else if (phase === "read") {
      wait = 1100;
      next = { ...state, phase: "pressed" };
    } else if (phase === "pressed") {
      wait = 160;
      next = { ...state, phase: "done" };
    } else {
      wait = 2200;
      next = { index: (index + 1) % lines.length, count: 0, phase: "typing" };
    }
    const timer = setTimeout(() => setState(next), wait);
    return () => clearTimeout(timer);
  }, [state, active, still, line, lines.length]);

  if (still) return { index: 0, line: lines[0], phase: "read" };
  return { index: state.index, line: line.slice(0, state.count), phase: state.phase };
}
