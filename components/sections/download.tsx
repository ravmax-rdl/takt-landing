"use client";

import { ArrowDown, Check, Copy } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState, useSyncExternalStore } from "react";
import { Reveal } from "@/components/motion/reveal";
import { ArrowLink } from "@/components/site/ui";
import { DOWNLOADS, LINKS, VERSION } from "@/lib/site";

const never = () => () => {};

/** The visitor's system, or null on the server and on phones. */
function system() {
  const agent = navigator.userAgent;
  if (/android|iphone|ipad/i.test(agent)) return null;
  if (/windows/i.test(agent)) return "windows";
  if (/mac/i.test(agent)) return "macos";
  return /linux/i.test(agent) ? "linux" : null;
}

const NOTES = [
  {
    title: "Bring a Google OAuth client",
    text: "You need one of your own before you can sign in. Making it is free and done once.",
    link: "Follow the steps",
    href: LINKS.docs("setting-up-google-access"),
  },
  {
    title: "The builds are not signed",
    text: "Windows and macOS will warn you before the first start.",
    link: "Build it yourself",
    href: LINKS.docs("building"),
  },
  {
    title: "It is an early version",
    text: "Creating and changing events has been tested against a stand-in for Google’s servers, not the real ones yet.",
    link: "Known limits",
    href: LINKS.docs("known-limits"),
  },
];

const DEMO = "cargo run -p takt --example demo";

function DemoCommand() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(DEMO);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
      className="group inline-flex max-w-full items-center gap-3 rounded-full border border-line py-2 pr-3 pl-4 font-mono text-[12px] text-soft transition-colors hover:border-white/20 sm:text-[13px]"
    >
      <span className="truncate">{DEMO}</span>
      {copied ? (
        <Check className="size-3.5 shrink-0" aria-hidden />
      ) : (
        <Copy className="size-3.5 shrink-0 text-muted group-hover:text-ink" aria-hidden />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied" : "Copy the command"}
      </span>
    </button>
  );
}

export function Download() {
  const own = useSyncExternalStore(never, system, () => null);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "end 0.5"],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="download" className="overflow-hidden pt-36 pb-32 md:pt-48 md:pb-40">
      <div ref={ref} className="relative">
        {/* takt's mark, one beat across the page. */}
        <svg
          aria-hidden
          viewBox="0 0 1440 160"
          preserveAspectRatio="xMidYMid slice"
          className="h-24 w-full mask-x-from-60% md:h-40"
        >
          <motion.path
            d="M0 86H648L692 14L752 146L784 86H1440"
            fill="none"
            stroke="var(--color-accent)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength }}
          />
        </svg>
        <div className="frame px-6 pt-10 text-center">
          <Reveal>
            <h2 className="big-title max-md:text-[34px]">
              takt {VERSION}
              <br />
              Free and open source.
            </h2>
          </Reveal>
        </div>
      </div>

      <div className="frame mt-16 md:mt-20">
        <Reveal className="grid border-y border-line md:rounded-lg md:border-x lg:grid-cols-3">
          {DOWNLOADS.map(({ id, name, detail, size, href, note }) => (
            <a
              key={id}
              href={href}
              className={`group flex items-center gap-4 border-line px-6 py-6 transition-colors not-first:border-t hover:bg-white/[0.04] md:px-8 lg:not-first:border-t-0 lg:not-first:border-l ${
                own === id ? "bg-white/[0.03]" : ""
              }`}
            >
              <span className="min-w-0">
                <span className="block text-[17px] font-[510] text-ink">
                  Download for {name}
                </span>
                <span className="mt-1 block text-[13px] text-muted">
                  {detail}, {size}
                </span>
                <span className="mt-1 block min-h-5 text-[13px] text-faint">{note}</span>
              </span>
              <span
                className={`ml-auto grid size-10 shrink-0 place-items-center rounded-full transition-colors ${
                  own === id
                    ? "bg-[#e5e5e6] text-page group-hover:bg-white"
                    : "border border-line text-muted group-hover:text-ink"
                }`}
              >
                <ArrowDown className="size-4" aria-hidden />
              </span>
            </a>
          ))}
        </Reveal>
        <Reveal className="mt-14 grid gap-y-10 md:grid-cols-3">
          {NOTES.map(({ title, text, link, href }) => (
            <div key={title} className="flex flex-col px-6 md:px-8">
              <h3 className="text-[15px] leading-6 font-[510] text-soft">{title}</h3>
              <p className="mt-1.5 text-[15px] leading-6 text-pretty text-muted">{text}</p>
              <ArrowLink href={href} className="mt-4 w-fit">
                {link}
              </ArrowLink>
            </div>
          ))}
        </Reveal>
        <Reveal className="mt-16 flex flex-col items-center gap-4 px-6 text-center">
          <p className="text-[15px] text-muted">
            No account at hand? With Rust installed, the source runs over made-up events.
          </p>
          <DemoCommand />
        </Reveal>
      </div>
    </section>
  );
}
