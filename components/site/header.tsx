"use client";

import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { LINKS } from "@/lib/site";
import { ButtonLink, Logo } from "./ui";

const NAV = [
  { label: "Quick add", href: "#quick-add" },
  { label: "Planning", href: "#planning" },
  { label: "Keyboard", href: "#keyboard" },
  { label: "Themes", href: "#themes" },
  { label: "Privacy", href: "#privacy" },
  { label: "Docs", href: LINKS.docs() },
  { label: "Changelog", href: LINKS.changelog },
];

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    wide.addEventListener("change", close);
    window.addEventListener("keydown", onKey);
    return () => {
      wide.removeEventListener("change", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 rounded-t-xl border-b border-line-soft bg-page/80 backdrop-blur-xl">
      <div className="frame flex h-[72px] items-center px-6 md:px-[30px]">
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-md text-[19px] font-[590] tracking-[-0.02em]"
        >
          <Logo />
          takt
        </a>
        <nav aria-label="Main" className="ml-auto hidden items-center lg:flex">
          {NAV.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="rounded-full px-3 py-1.5 text-[13px] text-muted transition-colors hover:text-ink"
            >
              {label}
            </a>
          ))}
          <span className="mx-4 h-4 w-px bg-white/10" />
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a
            href={LINKS.repo}
            className="hidden rounded-full px-3 py-1.5 text-[13px] text-muted transition-colors hover:text-ink sm:block"
          >
            GitHub
          </a>
          <ButtonLink size="sm" href="#download">
            Download
          </ButtonLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
            className="-mr-2 grid size-10 place-items-center rounded-full text-muted lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu"
            aria-label="Main"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full border-b border-line bg-page px-6 py-4 lg:hidden"
          >
            {[...NAV, { label: "GitHub", href: LINKS.repo }].map(
              ({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block py-3 text-[17px] text-soft"
                >
                  {label}
                </a>
              ),
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
