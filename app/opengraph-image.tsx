import { ImageResponse } from "next/og";
import { hex } from "@/lib/color";
import { CALENDARS, eventTint, palette, TAKT_DARK, type CalendarId } from "@/lib/theme";

export const alt = "takt: Google Calendar, run from the keyboard";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Column, top, height and calendar of the events under the title. */
const BLOCKS: [number, number, number, CalendarId, string][] = [
  [0, 30, 100, "work", "Sprint planning"],
  [0, 170, 90, "work", "Pairing"],
  [1, 80, 80, "personal", "Lunch with Sam"],
  [2, 40, 70, "work", "Interview"],
  [2, 180, 80, "family", "Swimming lesson"],
  [3, 20, 110, "work", "Quarterly review"],
  [3, 170, 90, "family", "School play"],
  [4, 100, 80, "personal", "Coffee with Priya"],
  [5, 50, 130, "family", "Family lunch"],
];

export default function Image() {
  const p = palette(TAKT_DARK);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#08090a",
        color: "#f7f8f8",
        padding: "64px 72px 0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", flexShrink: 0, gap: 18, fontSize: 36 }}>
        <svg width="52" height="52" viewBox="0 0 24 24">
          <rect width="24" height="24" rx="6.5" fill="#5e6ad2" />
          <path
            d="M4.2 12.4h3.5l2.9-6.1 3 11.4 2.2-5.3h4"
            fill="none"
            stroke="#fff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        takt
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          marginTop: 36,
          fontSize: 76,
          lineHeight: 1.05,
          letterSpacing: "-0.03em",
        }}
      >
        <span>Google Calendar,</span>
        <span>run from the keyboard</span>
      </div>
      <div
        style={{
          display: "flex",
          position: "relative",
          flexShrink: 0,
          marginTop: 48,
          height: 320,
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.12)",
          background: hex(p.surface),
        }}
      >
        {BLOCKS.map(([column, top, height, calendar, title]) => {
          const tint = eventTint(CALENDARS[calendar].color, p);
          return (
            <div
              key={title}
              style={{
                position: "absolute",
                display: "flex",
                left: 14 + column * 172,
                top,
                width: 160,
                height,
                borderRadius: 8,
                borderLeft: `5px solid ${hex(tint.bar)}`,
                background: hex(tint.fill),
                color: hex(tint.text),
                fontSize: 17,
                padding: "8px 10px",
              }}
            >
              {title}
            </div>
          );
        })}
      </div>
    </div>,
    size,
  );
}
