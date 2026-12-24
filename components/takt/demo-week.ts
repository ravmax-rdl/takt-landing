import { daysInWeek, type Draft } from "@/lib/quick-add";
import { TODAY, weekStart } from "@/lib/days";
import type { CalendarId } from "@/lib/theme";
import type { CalEvent } from "./week-grid";

export const MONDAY = weekStart(TODAY);

const event = (
  weekday: number,
  from: string | null,
  to: string | null,
  title: string,
  calendar: CalendarId,
): CalEvent => {
  const at = (text: string) => {
    const [h, m] = text.split(":").map(Number);
    return h * 60 + m;
  };
  const start = from ? at(from) : null;
  return {
    id: `${weekday}-${title}`,
    day: MONDAY + weekday,
    start,
    minutes: from && to ? at(to) - at(from) : 0,
    title,
    calendar,
  };
};

/** Made-up events, like those of the app's own demo. */
export const WEEK: CalEvent[] = [
  event(0, null, null, "Pay rent", "personal"),
  event(5, null, null, "Weekend trip", "personal"),
  event(6, null, null, "Weekend trip", "personal"),
  event(0, "9:00", "9:15", "Standup", "work"),
  event(0, "10:00", "11:30", "Sprint planning", "work"),
  event(0, "13:00", "14:30", "Pairing", "work"),
  event(0, "18:00", "19:00", "Gym", "personal"),
  event(1, "9:00", "9:15", "Standup", "work"),
  event(1, "10:30", "11:30", "Design review", "work"),
  event(1, "12:30", "13:30", "Lunch with Sam", "personal"),
  event(1, "14:30", "15:15", "1:1 with Maya", "work"),
  event(2, "9:00", "9:15", "Standup", "work"),
  event(2, "11:00", "12:00", "Interview", "work"),
  event(2, "15:00", "15:45", "Call with New York", "work"),
  event(2, "17:30", "18:30", "Swimming lesson", "family"),
  event(3, "9:00", "9:15", "Standup", "work"),
  event(3, "10:00", "11:45", "Quarterly review", "work"),
  event(3, "13:30", "14:00", "Team sync", "work"),
  event(3, "16:00", "16:45", "Demo", "work"),
  event(3, "18:00", "19:30", "School play", "family"),
  event(4, "9:00", "9:15", "Standup", "work"),
  event(4, "11:00", "12:15", "Offsite prep", "work"),
  event(4, "15:45", "16:45", "Retro", "work"),
  event(4, "19:00", "21:00", "Dinner", "personal"),
  event(5, "9:00", "10:30", "Long run", "personal"),
  event(5, "12:00", "14:00", "Family lunch", "family"),
  event(6, "10:00", "11:00", "Planning", "personal"),
];

/** What a line puts on the calendar in the week starting at `monday`. */
export function draftEvents(
  draft: Draft,
  monday: number,
  id: string,
  state: "ghost" | "fresh",
): CalEvent[] {
  if (draft.isTask) return [];
  return daysInWeek(draft, monday).map((day, i) => ({
    id: `${id}-${i}`,
    day,
    start: draft.start,
    minutes: draft.minutes,
    title: draft.title,
    calendar: draft.calendar,
    [state]: true,
  }));
}
