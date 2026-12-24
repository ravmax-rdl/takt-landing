"use client";

import { AnimatePresence, motion } from "motion/react";
import type { CSSProperties } from "react";
import { clock, dateOf, NOW, TODAY, WEEKDAYS, weekdayOf } from "@/lib/days";
import type { CalendarId } from "@/lib/theme";

export type CalEvent = {
  id: string;
  day: number;
  /** Minutes from midnight; null lasts all day. */
  start: number | null;
  minutes: number;
  title: string;
  calendar: CalendarId;
  /** Drawn while the line is still being typed. */
  ghost?: boolean;
  /** Put there by the visitor or the demo, so it arrives with a beat. */
  fresh?: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export const tintVars = (calendar: CalendarId, past = false) =>
  ({
    "--fill": `var(--t-${calendar}${past ? "-past" : ""}-fill)`,
    "--bar": `var(--t-${calendar}${past ? "-past" : ""}-bar)`,
    "--ink": `var(--t-${calendar}${past ? "-past" : ""}-text)`,
  }) as CSSProperties;

export function EventBlock({
  event,
  hour,
  group,
}: {
  event: CalEvent;
  /** Pixels in an hour. */
  hour: number;
  group: string;
}) {
  const { start, minutes, day, ghost, fresh, title } = event;
  if (start === null) return null;
  const past = day < TODAY || (day === TODAY && start + minutes <= NOW);
  const height = Math.max((minutes / 60) * hour - 2, 14);
  const oneLine = height < 34;
  const time = `${clock(start)}–${clock(start + minutes)}`;
  return (
    <motion.div
      layoutId={ghost ? `${group}-${event.id}` : undefined}
      initial={ghost ? { opacity: 0 } : fresh ? { scale: 1.04 } : false}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      transition={{ duration: 0.35, ease: EASE }}
      style={{
        ...tintVars(event.calendar, past && !ghost && !fresh),
        top: (start / 60) * hour + 1,
        height,
        zIndex: ghost ? 2 : fresh ? 1 : 0,
        borderRadius: 5,
      }}
      className={`absolute right-1.5 left-px overflow-hidden bg-(--fill) pl-[9px] text-(--ink) ${
        ghost ? "shadow-[inset_0_0_0_1px_var(--bar)]" : ""
      }`}
    >
      <span className="absolute inset-y-[2px] left-[2px] w-[3px] rounded-full bg-(--bar)" />
      <span
        className={`block truncate text-[12px] font-medium ${oneLine ? "leading-4" : "pt-[3px] leading-4"}`}
        style={oneLine ? { lineHeight: `${height}px` } : undefined}
      >
        {title || "New event"}
        {oneLine && <span className="font-normal">, {clock(start)}</span>}
      </span>
      {!oneLine && (
        <span className="block truncate text-[11px] leading-[14px]">{time}</span>
      )}
    </motion.div>
  );
}

export function WeekGrid({
  monday,
  events,
  hour = 46,
  top,
  group,
  focusDay = TODAY,
  allDayRows = 1,
  className = "",
}: {
  monday: number;
  events: CalEvent[];
  hour?: number;
  /** The minute at the top edge of the hours. */
  top: number;
  /** Keeps the moving blocks of two grids on one page apart. */
  group: string;
  /** On a narrow grid only three days fit: this one and its neighbours. */
  focusDay?: number;
  allDayRows?: number;
  className?: string;
}) {
  const days = Array.from({ length: 7 }, (_, i) => monday + i);
  const first = Math.min(Math.max(weekdayOf(focusDay) - 1, 0), 4);
  const narrow = (i: number) =>
    i < first || i > first + 2 ? "@max-2xl:hidden" : "";
  const showsToday = TODAY >= monday && TODAY < monday + 7;

  return (
    <div className={`@container flex min-h-0 flex-col overflow-hidden ${className}`}>
      <div className="flex shrink-0 pl-[52px]">
        {days.map((day, i) => {
          const today = day === TODAY;
          return (
            <div
              key={i}
              className={`flex h-10 min-w-0 flex-1 items-center justify-center gap-2 text-[13px] ${narrow(i)} ${
                today ? "text-t-accent-text" : "text-t-secondary"
              }`}
            >
              {WEEKDAYS[i]}
              <span
                className={`font-semibold ${
                  today
                    ? "grid size-6 place-items-center rounded-full bg-t-accent text-t-on-accent"
                    : "text-t-text"
                }`}
              >
                {dateOf(day).date}
              </span>
            </div>
          );
        })}
      </div>
      <div
        className="flex shrink-0 border-b border-t-line pl-[52px]"
        style={{ height: allDayRows * 24 + 6 }}
      >
        {days.map((day, i) => (
          <div
            key={i}
            className={`min-w-0 flex-1 space-y-0.5 border-l border-t-line-subtle pr-1.5 ${narrow(i)}`}
          >
            <AnimatePresence initial={false}>
              {events
                .filter((e) => e.day === day && e.start === null)
                .map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={tintVars(event.calendar)}
                    className={`h-[22px] truncate rounded-[4px] bg-(--fill) px-1.5 text-[12px] leading-[22px] font-medium text-(--ink) ${
                      event.ghost ? "shadow-[inset_0_0_0_1px_var(--bar)]" : ""
                    }`}
                  >
                    {event.title || "New event"}
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <motion.div
          initial={false}
          animate={{ y: -(top / 60) * hour }}
          transition={{ duration: 0.5, ease: EASE }}
          className="absolute inset-x-0 top-0 flex"
          style={{
            height: 24 * hour,
            backgroundImage: `linear-gradient(var(--t-line-subtle) 1px, transparent 1px)`,
            backgroundSize: `100% ${hour}px`,
            backgroundPosition: "52px 0",
            backgroundRepeat: "repeat-y",
          }}
        >
          <div className="relative w-[52px] shrink-0 text-right text-[11px] text-t-tertiary">
            {Array.from({ length: 23 }, (_, i) => (
              <span
                key={i}
                className="absolute right-2.5 -translate-y-1/2"
                style={{ top: (i + 1) * hour }}
              >
                {clock((i + 1) * 60)}
              </span>
            ))}
            {showsToday && (
              <span
                className="absolute right-2.5 -translate-y-1/2 bg-t-surface py-0.5 font-medium text-[color-mix(in_oklab,var(--t-danger)_75%,var(--t-text))]"
                style={{ top: (NOW / 60) * hour }}
              >
                {clock(NOW)}
              </span>
            )}
          </div>
          {days.map((day, i) => (
            <div
              key={i}
              className={`relative min-w-0 flex-1 border-l border-t-line-subtle ${narrow(i)} ${
                i > 4 ? "bg-t-weekend/60" : ""
              }`}
            >
              <AnimatePresence initial={false}>
                {events
                  .filter((e) => e.day === day && e.start !== null)
                  .map((event) => (
                    <EventBlock
                      key={event.id}
                      event={event}
                      hour={hour}
                      group={group}
                    />
                  ))}
              </AnimatePresence>
              {day === TODAY && (
                <div
                  className="absolute inset-x-0 z-[3] h-0.5 -translate-y-1/2 bg-t-danger"
                  style={{ top: (NOW / 60) * hour }}
                >
                  <span className="absolute top-1/2 -left-1 size-2 -translate-y-1/2 rounded-full bg-t-danger" />
                </div>
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
