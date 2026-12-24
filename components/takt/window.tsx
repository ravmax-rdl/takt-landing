import {
  ChartColumn,
  ChevronLeft,
  ChevronRight,
  ListTodo,
  Minus,
  PanelLeft,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Square,
  Timer,
  UserPlus,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { dateOf, dayOf, MONTHS, TODAY, weekStart } from "@/lib/days";
import { CALENDARS, type CalendarId } from "@/lib/theme";

const ACCOUNTS: [string, CalendarId[]][] = [
  ["you@example.com", ["personal", "birthdays", "family"]],
  ["you@work.example", ["work"]],
];

function MiniCalendar() {
  const start = weekStart(dayOf(2026, 12, 1));
  return (
    <div className="mt-5">
      <div className="flex items-center px-1.5 text-t-secondary">
        <span className="mr-auto font-medium">December 2026</span>
        <ChevronLeft className="size-4" />
        <ChevronRight className="ml-1.5 size-4" />
      </div>
      <div className="mt-1.5 grid grid-cols-7 text-center text-[11px] text-t-tertiary">
        {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
          <span key={i} className="leading-6">
            {day}
          </span>
        ))}
      </div>
      {Array.from({ length: 6 }, (_, week) => {
        const monday = start + week * 7;
        const current = monday === weekStart(TODAY);
        return (
          <div
            key={week}
            className={`grid grid-cols-7 rounded-md text-center text-[11px] ${current ? "bg-t-hover" : ""}`}
          >
            {Array.from({ length: 7 }, (_, i) => {
              const day = monday + i;
              const { date, month } = dateOf(day);
              return (
                <span
                  key={i}
                  className={`mx-auto grid size-[25px] place-items-center rounded-full font-medium ${
                    day === TODAY
                      ? "bg-t-accent text-t-on-accent"
                      : month === 12
                        ? "text-t-text"
                        : "text-t-tertiary opacity-60"
                  }`}
                >
                  {date}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function Sidebar() {
  return (
    <div className="hidden w-[232px] shrink-0 flex-col px-3 pb-3 lg:flex">
      <div className="flex h-[30px] items-center gap-2 rounded-[7px] border border-t-line bg-t-control pr-1.5 pl-2 font-medium">
        <Plus className="size-4 text-t-secondary" />
        New event
        <span className="ml-auto rounded-[4px] bg-t-selected px-1.5 font-mono text-[10px] leading-[18px] text-t-secondary">
          C
        </span>
      </div>
      <MiniCalendar />
      {ACCOUNTS.map(([email, calendars]) => (
        <div key={email} className="mt-5 px-1.5">
          <p className="text-[12px] text-t-tertiary">{email}</p>
          {calendars.map((id) => (
            <p
              key={id}
              className={`mt-1.5 flex items-center gap-2.5 ${id === "birthdays" ? "text-t-tertiary" : "text-t-secondary"}`}
            >
              <span
                className="size-2.5 rounded-[3px]"
                style={
                  id === "birthdays"
                    ? { boxShadow: `inset 0 0 0 1px var(--t-${id}-bar)` }
                    : { background: `var(--t-${id}-bar)` }
                }
              />
              {CALENDARS[id].name}
            </p>
          ))}
        </div>
      ))}
      <p className="mt-5 flex items-center gap-2 px-1.5 text-t-tertiary">
        <UserPlus className="size-3.5" /> Add account
      </p>
      <p className="mt-auto flex items-center gap-3 px-1.5 text-[12px] text-t-tertiary">
        <span className="mr-auto">Synced 5s ago</span>
        <RefreshCw className="size-3.5" />
        <Settings className="size-3.5" />
      </p>
    </div>
  );
}

/** takt's window: title bar, sidebar and the inset calendar panel. */
export function TaktWindow({
  monday,
  sidebar = true,
  pill,
  children,
}: {
  monday: number;
  sidebar?: boolean;
  /** The event on now, in the title bar. */
  pill?: ReactNode;
  children: ReactNode;
}) {
  const { month, year } = dateOf(monday + 3);
  return (
    <div className="takt flex h-full flex-col bg-t-app transition-colors duration-500">
      <div className="flex h-11 shrink-0 items-center gap-3 px-3.5">
        {sidebar && (
          <div className="hidden w-[214px] text-t-tertiary lg:block">
            <PanelLeft className="size-4" />
          </div>
        )}
        <span className="text-[14px] font-semibold whitespace-nowrap">
          {MONTHS[month - 1]} {year}
        </span>
        <ChevronLeft className="size-4 text-t-secondary max-sm:hidden" />
        <ChevronRight className="size-4 text-t-secondary max-sm:hidden" />
        <span className="rounded-full border border-t-line bg-t-control px-3 leading-[26px] font-medium">
          Today
        </span>
        {pill && <div className="hidden xl:block">{pill}</div>}
        <div className="ml-auto flex items-center text-[12px] font-medium text-t-secondary max-md:hidden">
          {["Day", "Week", "Month", "Agenda"].map((view) => (
            <span
              key={view}
              className={`rounded-full px-2.5 leading-6 ${view === "Week" ? "bg-t-selected text-t-text" : ""}`}
            >
              {view}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-4 pl-1 text-t-secondary max-lg:hidden">
          <Search className="size-4" />
          <ListTodo className="size-4" />
          <Timer className="size-4" />
          <ChartColumn className="size-4" />
          <Minus className="ml-2 size-4" />
          <Square className="size-3" />
          <X className="size-4" />
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        {sidebar && <Sidebar />}
        <div
          className={`mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-t-line bg-t-surface transition-colors duration-500 ${sidebar ? "max-lg:ml-2" : "ml-2"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
