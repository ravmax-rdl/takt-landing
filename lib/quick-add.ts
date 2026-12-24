/**
 * A small version of takt's quick-add reader. It knows the common forms of
 * days, times, lengths, repeats, places, calendars and reminders; the app's
 * reader (`crates/takt/src/ui/composer`) knows many more.
 */
import { CALENDARS, type CalendarId } from "./theme";
import { dateOf, dayOf, NOW, TODAY, WEEKDAYS, weekdayOf } from "./days";

export type TokenKind =
  | "day"
  | "time"
  | "length"
  | "repeat"
  | "place"
  | "calendar"
  | "reminder"
  | "call"
  | "guest";

export type Token = { start: number; end: number; kind: TokenKind };

export type Draft = {
  title: string;
  tokens: Token[];
  isTask: boolean;
  /** Null when the line names neither a day nor a time. */
  day: number | null;
  /** Minutes from midnight; null for an event that lasts all day. */
  start: number | null;
  minutes: number;
  /** The weekdays a repeating event falls on, 0 being Monday. */
  repeat: { label: string; weekdays: number[] } | null;
  place: string | null;
  calendar: CalendarId;
  reminder: string | null;
  call: boolean;
  guest: string | null;
};

const DAY = "(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*";
const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*";
const CLOCK = "(?:\\d{1,2}:\\d{2}|\\d{1,2}(?::\\d{2})?\\s?[ap]m|noon)";
const LOOSE = `(?:${CLOCK}|\\d{1,2})`;

const weekdayNamed = (text: string) =>
  WEEKDAYS.findIndex((day) => text.toLowerCase().startsWith(day.toLowerCase()));

const monthNamed = (text: string) =>
  "janfebmaraprmayjunjulaugsepoctnovdec".indexOf(
    text.slice(0, 3).toLowerCase(),
  ) /
    3 +
  1;

/** Minutes from midnight, or null when the clock has no such time. */
function readClock(text: string, afternoon?: boolean): number | null {
  const t = text.trim().toLowerCase();
  if (t === "noon") return 720;
  const m = /^(\d{1,2})(?::(\d{2}))?\s?([ap]m)?$/.exec(t);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2] ?? 0);
  if (m[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (m[3] === "pm" ? 12 : 0);
  } else if (!m[2] && (afternoon ?? (hour >= 1 && hour <= 7)) && hour < 12) {
    // "at 3" means the afternoon.
    hour += 12;
  }
  return hour < 24 && minute < 60 ? hour * 60 + minute : null;
}

function readDay(text: string): number | null {
  const t = text.toLowerCase().trim();
  if (t === "today" || t === "tonight") return TODAY;
  if (/^(tomorrow|tmr)$/.test(t)) return TODAY + 1;
  let m = /^in (\d{1,3}) days?$/.exec(t);
  if (m) return TODAY + Number(m[1]);
  m = /^(\d{1,2}) ([a-z]+)$/.exec(t) ?? /^([a-z]+) (\d{1,2})$/.exec(t);
  if (m && /\d/.test(t)) {
    const [date, name] = /^\d/.test(t) ? [m[1], m[2]] : [m[2], m[1]];
    const month = monthNamed(name);
    const { year } = dateOf(TODAY);
    const day = dayOf(year, month, Number(date));
    if (dateOf(day).date !== Number(date)) return null;
    return day < TODAY ? dayOf(year + 1, month, Number(date)) : day;
  }
  const next = t.startsWith("next ");
  const weekday = weekdayNamed(t.replace(/^(next|on) /, ""));
  if (weekday < 0) return null;
  const ahead = (weekday - weekdayOf(TODAY) + 7) % 7;
  return TODAY + ahead + (next && ahead < 7 - weekdayOf(TODAY) ? 7 : 0);
}

export function readLine(line: string): Draft {
  const tokens: Token[] = [];
  const free = (start: number, end: number) =>
    tokens.every((t) => end <= t.start || start >= t.end);

  /** Takes the first match nothing else has taken; `accept` may turn it down. */
  const take = (
    kind: TokenKind,
    source: string,
    accept: (m: RegExpExecArray) => boolean,
    boundary = "(?!\\w)",
  ) => {
    const re = new RegExp(`(?<![\\w/#!])${source}${boundary}`, "gi");
    for (let m = re.exec(line); m; m = re.exec(line)) {
      const end = m.index + m[0].length;
      if (m[0] && !quoted(m.index) && free(m.index, end) && accept(m)) {
        tokens.push({ start: m.index, end, kind });
        return;
      }
    }
  };
  // Text in "quotes" is always title.
  const quoted = (at: number) =>
    (line.slice(0, at).match(/"/g)?.length ?? 0) % 2 === 1;

  const draft: Draft = {
    title: "",
    tokens,
    isTask: /^(task|todo)\s/i.test(line),
    day: null,
    start: null,
    minutes: 60,
    repeat: null,
    place: null,
    calendar: "personal",
    reminder: null,
    call: false,
    guest: null,
  };
  let end: number | null = null;
  let evening = false;

  take("calendar", "[/#][a-z]+", (m) => {
    const id = (Object.keys(CALENDARS) as CalendarId[]).find(
      (id) => id !== "birthdays" && id.startsWith(m[0].slice(1).toLowerCase()),
    );
    if (id) draft.calendar = id;
    return !!id;
  });
  take("reminder", "(?:!|remind me )(\\d{1,3})\\s?(m|h)[a-z]*(?: before)?", (m) => {
    draft.reminder = `${m[1]}${m[2].toLowerCase()} before`;
    return true;
  });
  take("call", "(?:gmeet|meet link|video call)", () => (draft.call = true));
  take("guest", "[\\w.+-]+@[\\w-]+\\.[\\w.]+", (m) => {
    draft.guest = m[0];
    return true;
  });
  take(
    "repeat",
    `(?:daily|every day|every weekday|weekly|every ${DAY}(?:(?:,| and|, and) ${DAY})*)`,
    (m) => {
      const t = m[0].toLowerCase();
      if (t === "daily" || t === "every day") {
        draft.repeat = { label: "Every day", weekdays: [0, 1, 2, 3, 4, 5, 6] };
      } else if (t === "every weekday") {
        draft.repeat = { label: "Every weekday", weekdays: [0, 1, 2, 3, 4] };
      } else if (t === "weekly") {
        draft.repeat = { label: "Weekly", weekdays: [] };
      } else {
        const names = t.replace("every ", "").split(/,? and |, ?/);
        const weekdays = names.map(weekdayNamed);
        if (weekdays.some((day) => day < 0)) return false;
        draft.repeat = {
          label: `Every ${weekdays.map((day) => WEEKDAYS[day]).join(", ")}`,
          weekdays,
        };
      }
      return true;
    },
  );
  take(
    "length",
    "for (?:(\\d{1,2})\\s?h(?:ours?|r)?\\s?(\\d{1,2})?m?|(\\d{1,3})\\s?m(?:in(?:ute)?s?)?)",
    (m) => {
      const minutes = Number(m[1] ?? 0) * 60 + Number(m[2] ?? m[3] ?? 0);
      if (minutes) draft.minutes = minutes;
      return minutes > 0;
    },
  );
  take(
    "time",
    `(?:from |at )?(${LOOSE})\\s?(?:-|–| to )\\s?(${CLOCK}|\\d{1,2}(?! ?${MONTH}))`,
    (m) => {
      const to = readClock(m[2]);
      // In "3-4pm" the first hour is of the same half of the day.
      const half = /[ap]m/i.exec(m[2])?.[0];
      const from = readClock(/^\d{1,2}$/.test(m[1]) && half ? m[1] + half : m[1]);
      if (from === null || to === null || to <= from) return false;
      draft.start = from;
      end = to;
      return true;
    },
  );
  if (draft.start === null) {
    take("time", `(?:at |@ ?)?(${CLOCK})`, (m) => {
      draft.start = readClock(m[1]);
      return draft.start !== null;
    });
  }
  if (draft.start === null) {
    take("time", "at (\\d{1,2})", (m) => {
      draft.start = readClock(m[1]);
      return draft.start !== null;
    });
  }
  take(
    "day",
    `(?:today|tonight|tomorrow|tmr|in \\d{1,3} days?|(?:on |next )?${DAY}|\\d{1,2} ${MONTH}|${MONTH} \\d{1,2})`,
    (m) => {
      // "sunny" is not a Sunday.
      const word = m[0].toLowerCase().replace(/^(on|next) /, "");
      const named = weekdayNamed(word);
      const full = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
      if (named >= 0 && !/\d/.test(word)) {
        const short = ["tues", "weds", "thur", "thurs"];
        if (word.length !== 3 && word !== full[named] && !short.includes(word)) return false;
      }
      draft.day = readDay(m[0]);
      evening = word === "tonight";
      return draft.day !== null;
    },
  );
  if (evening && draft.start === null) draft.start = 19 * 60;

  // A place runs from "at" to whatever was understood next.
  const readPlace = (m: RegExpExecArray) => {
    const from = m.index + m[0].length;
    const next = Math.min(
      line.length,
      ...tokens.filter((t) => t.start >= from).map((t) => t.start),
    );
    const place = line.slice(from, next).trimEnd();
    if (!place || /^\d+$/.test(place)) return false;
    draft.place = place;
    return true;
  };
  take("place", "(?:at |@ ?)", readPlace, "(?=\\S)");
  const place = tokens.find((t) => t.kind === "place");
  if (place && draft.place) {
    place.end = line.indexOf(draft.place, place.start) + draft.place.length;
  }

  if (end !== null && draft.start !== null) draft.minutes = end - draft.start;
  if (draft.isTask) draft.start = null;
  if (draft.day === null && draft.repeat) {
    const { weekdays } = draft.repeat;
    const passed = draft.start !== null && draft.start < NOW;
    let day = TODAY + (passed ? 1 : 0);
    while (weekdays.length && !weekdays.includes(weekdayOf(day))) day++;
    draft.day = day;
  }
  if (draft.day === null && draft.start !== null) {
    // A time that has passed today means tomorrow.
    draft.day = TODAY + (draft.start < NOW ? 1 : 0);
  }
  if (draft.repeat && !draft.repeat.weekdays.length && draft.day !== null) {
    draft.repeat.weekdays = [weekdayOf(draft.day)];
  }

  tokens.sort((a, b) => a.start - b.start);
  let title = "";
  let at = 0;
  for (const token of tokens) {
    title += line.slice(at, token.start);
    at = token.end;
  }
  title += line.slice(at);
  draft.title = title
    .replace(/^(task|todo)\s/i, "")
    .replace(/"/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return draft;
}

/** The days of the week starting at `monday` the draft falls on. */
export function daysInWeek(draft: Draft, monday: number): number[] {
  const { day, repeat } = draft;
  if (day === null) return [];
  const week = Array.from({ length: 7 }, (_, i) => monday + i);
  return week.filter((d) =>
    repeat ? d >= day && repeat.weekdays.includes(weekdayOf(d)) : d === day,
  );
}
