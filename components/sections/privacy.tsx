import { Reveal } from "@/components/motion/reveal";
import { ArrowLink, SectionHead } from "@/components/site/ui";
import { LINKS } from "@/lib/site";

const POINTS = [
  {
    title: "A copy on your disk",
    text: "Events are read from a local cache, so the week is there the moment takt opens, online or not. Suggestions and insights are worked out from it on your machine.",
    link: "Where files are kept",
    href: LINKS.docs("where-takt-keeps-its-files"),
  },
  {
    title: "Sign-ins in the keychain",
    text: "Each account’s token is kept by the operating system: the Windows Credential Manager, the macOS Keychain, or the Secret Service on Linux.",
    link: "How sign-in works",
    href: LINKS.docs("setting-up-google-access"),
  },
  {
    title: "Your own Google client",
    text: "takt has no server and no account of its own. You make an OAuth client once, and the app speaks to Google directly with it.",
    link: "Set up access",
    href: LINKS.docs("setting-up-google-access"),
  },
];

export function Privacy() {
  return (
    <section id="privacy" className="pt-32 md:pt-40">
      <div className="frame">
        <Reveal>
          <SectionHead title="Your calendar stays between you and Google.">
            There is no takt server.
          </SectionHead>
        </Reveal>
        <Reveal className="mt-12 grid gap-y-10 md:mt-20 md:grid-cols-3">
          {POINTS.map(({ title, text, link, href }) => (
            <div
              key={title}
              className="flex flex-col border-line px-6 md:border-l md:px-8 md:first:border-l-0"
            >
              <h3 className="text-[15px] leading-6 font-[510] text-soft">{title}</h3>
              <p className="mt-2 max-w-[24rem] text-[15px] leading-6 text-pretty text-muted">
                {text}
              </p>
              <ArrowLink href={href} className="mt-6 w-fit md:mt-auto md:pt-6">
                {link}
              </ArrowLink>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
