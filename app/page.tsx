import { ArrowRight } from "lucide-react";
import { Motion } from "@/components/motion/reveal";
import { Calls } from "@/components/sections/calls";
import { Download } from "@/components/sections/download";
import { Hero } from "@/components/sections/hero";
import { Keyboard } from "@/components/sections/keyboard";
import { Planning } from "@/components/sections/planning";
import { Privacy } from "@/components/sections/privacy";
import { QuickAdd } from "@/components/sections/quick-add";
import { Services } from "@/components/sections/services";
import { Themes } from "@/components/sections/themes";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { LINKS, VERSION } from "@/lib/site";

export default function Home() {
  return (
    <Motion>
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-page focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <aside aria-label="Announcement">
        <a
          href={LINKS.release}
          className="group block bg-white pb-3 text-[15px] text-page"
        >
          <span className="frame flex h-[52px] items-center gap-3 px-6 md:h-16 md:px-[30px]">
            <strong className="font-[510]">takt {VERSION} is out</strong>
            <span className="hidden text-[#62666d] sm:inline">
              The first release, for Windows, macOS and Linux.
            </span>
            <span className="ml-auto flex items-center gap-2 font-[450]">
              Release notes
              <ArrowRight
                className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden
              />
            </span>
          </span>
        </a>
      </aside>
      <div className="-mt-3 rounded-t-xl bg-page">
        <Header />
        <main id="main">
          <Hero />
          <Services />
          <QuickAdd />
          <Planning />
          <Keyboard />
          <Calls />
          <Themes />
          <Privacy />
          <Download />
        </main>
        <Footer />
      </div>
    </Motion>
  );
}
