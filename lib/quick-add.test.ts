import { describe, expect, test } from "bun:test";
import { dayOf, TODAY, weekStart } from "./days";
import { daysInWeek, readLine } from "./quick-add";

const kinds = (line: string) => readLine(line).tokens.map((t) => t.kind);

describe("quick add", () => {
  test("reads the line in the hero", () => {
    const draft = readLine("Coffee with Priya tomorrow 1pm for 45m at Blue Bottle");
    expect(draft).toMatchObject({
      title: "Coffee with Priya",
      day: TODAY + 1,
      start: 13 * 60,
      minutes: 45,
      place: "Blue Bottle",
      calendar: "personal",
    });
    expect(kinds("Coffee with Priya tomorrow 1pm for 45m at Blue Bottle")).toEqual([
      "day",
      "time",
      "length",
      "place",
    ]);
  });

  test("reads the README's first example", () => {
    expect(
      readLine("Lunch with Sam tomorrow at 12:30 for 1h at Café Nero /work !10m gmeet"),
    ).toMatchObject({
      title: "Lunch with Sam",
      day: TODAY + 1,
      start: 750,
      minutes: 60,
      place: "Café Nero",
      calendar: "work",
      reminder: "10m before",
      call: true,
    });
  });

  test("a repeat falls on its weekdays, from the first one on", () => {
    const draft = readLine("Standup every weekday 9:30 for 15m");
    // 9:30 has passed on Thursday, so it starts on Friday.
    expect(draft.day).toBe(TODAY + 1);
    expect(daysInWeek(draft, weekStart(TODAY))).toEqual([TODAY + 1]);
    expect(daysInWeek(draft, weekStart(TODAY) + 7)).toHaveLength(5);
    expect(readLine("Gym every mon and wed 7am").repeat?.weekdays).toEqual([0, 2]);
  });

  test("times", () => {
    expect(readLine("Call at 3").start).toBe(15 * 60);
    expect(readLine("Call 3-4pm")).toMatchObject({ start: 900, minutes: 60 });
    expect(readLine("Call 9:00 to 10:30")).toMatchObject({ start: 540, minutes: 90 });
    expect(readLine("Call noon").start).toBe(720);
    expect(readLine("Call 25:00").start).toBeNull();
    // 9:00 has passed at 12:40, 15:00 has not.
    expect(readLine("Call 9:00").day).toBe(TODAY + 1);
    expect(readLine("Call 15:00").day).toBe(TODAY);
  });

  test("days", () => {
    expect(readLine("Trip 28 dec").day).toBe(dayOf(2026, 12, 28));
    expect(readLine("Trip jan 4").day).toBe(dayOf(2027, 1, 4));
    expect(readLine("Trip fri").day).toBe(TODAY + 1);
    expect(readLine("Trip next fri").day).toBe(TODAY + 8);
    expect(readLine("Trip in 3 days").day).toBe(TODAY + 3);
    expect(readLine("Trip 31 feb").day).toBeNull();
  });

  test("leaves ordinary words in the title", () => {
    expect(readLine("Sunny walk with Monica").title).toBe("Sunny walk with Monica");
    expect(readLine('"Friday" drinks').title).toBe("Friday drinks");
    expect(readLine("").tokens).toEqual([]);
    expect(readLine("at ").place).toBeNull();
  });

  test("a task takes a day but no time", () => {
    expect(readLine("task Buy milk friday")).toMatchObject({
      isTask: true,
      title: "Buy milk",
      day: TODAY + 1,
      start: null,
    });
  });
});
