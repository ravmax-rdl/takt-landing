import { LINKS } from "@/lib/site";
import { Logo } from "./ui";

const COLUMNS = [
  {
    title: "On this page",
    links: [
      ["Quick add", "#quick-add"],
      ["Planning", "#planning"],
      ["Keyboard", "#keyboard"],
      ["Themes", "#themes"],
      ["Privacy", "#privacy"],
      ["Download", "#download"],
    ],
  },
  {
    title: "Guide",
    links: [
      ["Docs", LINKS.docs()],
      ["Google access", LINKS.docs("google-access")],
      ["Shortcuts", LINKS.docs("using/keyboard")],
      ["Time tracking", LINKS.docs("planning/time")],
      ["Insights", LINKS.docs("planning/insights")],
      ["Appearance", LINKS.docs("appearance")],
    ],
  },
  {
    title: "Project",
    links: [
      ["GitHub", LINKS.repo],
      ["Releases", `${LINKS.repo}/releases`],
      ["Changelog", LINKS.changelog],
      ["Known limits", LINKS.docs("limits")],
      ["Report a bug", LINKS.issues],
    ],
  },
  {
    title: "Built with",
    links: [
      ["Rust", "https://www.rust-lang.org/"],
      ["GPUI", "https://gpui.rs/"],
      ["gpui-kit", LINKS.gpui],
      ["MIT License", LINKS.license],
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line-soft">
      <div className="frame grid grid-cols-2 gap-x-8 gap-y-12 px-6 pt-16 pb-14 md:grid-cols-[1fr_repeat(4,auto)] lg:grid-cols-[1fr_repeat(4,160px)] md:px-[30px] lg:gap-x-16">
        <a
          href="#top"
          aria-label="Back to the top"
          className="col-span-2 size-fit rounded-md md:col-span-1"
        >
          <Logo />
        </a>
        {COLUMNS.map(({ title, links }) => (
          <div key={title}>
            <h3 className="text-[13px] font-[510]">{title}</h3>
            <ul className="mt-4 space-y-3">
              {links.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className="rounded text-[13px] text-muted transition-colors hover:text-ink"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="frame px-6 pb-12 text-[12px] text-faint md:px-[30px]">
        takt is an independent project, not made or endorsed by Google. Google
        Calendar and Google Tasks are trademarks of Google LLC.
      </p>
    </footer>
  );
}
