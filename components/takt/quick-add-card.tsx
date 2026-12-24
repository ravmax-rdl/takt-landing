"use client";

import {
  Bell,
  CalendarDays,
  Calendar,
  Clock,
  Hourglass,
  MapPin,
  Maximize2,
  Repeat,
  Users,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { ReactNode, Ref } from "react";
import { clock, dayLabel, span } from "@/lib/days";
import type { Draft } from "@/lib/quick-add";
import { CALENDARS } from "@/lib/theme";

const LINE =
  "min-h-7 w-full text-[17px] leading-7 font-medium tracking-[-0.01em] whitespace-pre-wrap break-words";

/** The line with the words takt took marked in it. */
function Marked({ line, draft }: { line: string; draft: Draft }) {
  const parts: ReactNode[] = [];
  let at = 0;
  for (const { start, end, kind } of draft.tokens) {
    parts.push(line.slice(at, start));
    parts.push(
      <mark
        key={`${kind}-${start}`}
        className="rounded-[3px] bg-t-accent-subtle text-t-accent-text shadow-[0_0_0_2px_var(--t-accent-subtle)]"
      >
        {line.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  parts.push(line.slice(at));
  return parts;
}

type Pill = { id: string; icon: LucideIcon; label: string | null };

function pills(draft: Draft): Pill[] {
  const { day, start, minutes, repeat, place, reminder, call, guest } = draft;
  const timed = day !== null && start !== null;
  const all: Pill[] = [
    { id: "day", icon: CalendarDays, label: day === null ? null : dayLabel(day) },
    {
      id: "time",
      icon: Clock,
      label: timed ? `${clock(start)}–${clock(start + minutes)}` : null,
    },
    { id: "length", icon: Hourglass, label: timed ? span(minutes) : null },
    { id: "repeat", icon: Repeat, label: repeat?.label ?? null },
    { id: "place", icon: MapPin, label: place },
    { id: "guests", icon: Users, label: guest },
    { id: "reminder", icon: Bell, label: reminder },
    { id: "call", icon: Video, label: call ? "Google Meet" : null },
  ];
  return draft.isTask ? all.slice(0, 1) : all;
}

export function QuickAddCard({
  line,
  draft,
  pressed = false,
  input,
  inputRef,
  onCreate,
  className = "",
}: {
  line: string;
  draft: Draft;
  /** Shows the button held down, for the demo that plays by itself. */
  pressed?: boolean;
  /** Given, the line can be typed in. */
  input?: {
    onChange: (line: string) => void;
    placeholder: string;
  };
  inputRef?: Ref<HTMLTextAreaElement>;
  onCreate?: () => void;
  className?: string;
}) {
  const verb = draft.isTask ? "Add task" : "Create event";
  const button = `rounded-full bg-t-accent px-3.5 text-[13px] font-medium leading-7 text-t-on-accent transition-transform duration-150 ${
    pressed ? "scale-95 brightness-90" : ""
  }`;
  return (
    <div className={`takt takt-glass @container rounded-xl has-[textarea:focus]:border-t-accent ${className}`}>
      <div className="flex items-center gap-1 px-3 pt-2.5 text-[12px] font-medium">
        {["Event", "Task"].map((tab) => (
          <span
            key={tab}
            className={`rounded-full px-2.5 leading-6 ${
              (tab === "Task") === draft.isTask
                ? "bg-t-selected text-t-text"
                : "text-t-secondary"
            }`}
          >
            {tab}
          </span>
        ))}
        <Maximize2 className="mr-3 ml-auto size-3.5 text-t-secondary" aria-hidden />
        <X className="mr-1 size-4 text-t-secondary" aria-hidden />
      </div>
      <div className="px-5 pt-3 pb-3">
        <div className="relative">
          <div className={LINE} aria-hidden={!!input}>
            {line ? (
              <Marked line={line} draft={draft} />
            ) : (
              <span className="text-t-tertiary">{input?.placeholder}</span>
            )}
            {!input && (
              <span className="ml-px inline-block h-5 w-px translate-y-1 animate-caret bg-t-text" />
            )}
            {/* Keeps the last line's height when the text ends in a space. */}
            {"\u200b"}
          </div>
          {input && (
            <textarea
              ref={inputRef}
              rows={1}
              value={line}
              maxLength={140}
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              enterKeyHint="done"
              aria-label="Describe an event or a task in one line"
              onChange={(e) => input.onChange(e.target.value.replace(/\n/g, " "))}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  onCreate?.();
                }
              }}
              className={`${LINE} absolute inset-0 resize-none overflow-hidden bg-transparent text-transparent caret-t-text outline-none`}
            />
          )}
        </div>
        <p className="mt-1 truncate text-[12px] text-t-secondary">
          {draft.title ? <>Saves as “{draft.title}”</> : "Name it, and say when"}
        </p>
      </div>
      <div className="flex items-end gap-4 border-t border-t-line px-4 py-3">
        <div className="flex min-h-7 min-w-0 flex-1 flex-wrap gap-1.5">
          {pills(draft).map(({ id, icon: Icon, label }) => (
            <motion.span
              key={id}
              layout="position"
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border text-[12px] font-medium transition-colors duration-200 ${
                label
                  ? "border-transparent bg-t-selected px-2.5 text-t-text"
                  : "border-t-line px-[7px] text-t-tertiary @max-md:hidden"
              }`}
            >
              <Icon className="size-3.5 shrink-0" aria-hidden />
              <AnimatePresence initial={false} mode="popLayout">
                {label && (
                  <motion.span
                    key={label}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="truncate"
                  >
                    {label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.span>
          ))}
          <motion.span
            layout="position"
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-t-line px-2.5 text-[12px] font-medium text-t-secondary"
          >
            <Calendar className="size-3.5" aria-hidden />
            <span
              className="size-2 rounded-full transition-colors"
              style={{ background: `var(--t-${draft.calendar}-bar)` }}
            />
            {draft.isTask ? "My tasks" : CALENDARS[draft.calendar].name}
          </motion.span>
        </div>
        {onCreate ? (
          <button
            type="button"
            onClick={onCreate}
            className={`${button} shrink-0 hover:brightness-110 active:scale-95`}
          >
            {verb}
          </button>
        ) : (
          <span className={`${button} shrink-0`}>{verb}</span>
        )}
      </div>
    </div>
  );
}
