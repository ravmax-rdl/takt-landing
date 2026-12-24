import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

/** takt's mark: one beat of a pulse. */
export function Logo({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect width="24" height="24" rx="6.5" fill="var(--color-accent)" />
      <path
        d="M4.2 12.4h3.5l2.9-6.1 3 11.4 2.2-5.3h4"
        fill="none"
        stroke="#fff"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const button = {
  base: "inline-flex items-center justify-center gap-2 rounded-full font-[510] whitespace-nowrap transition-[background-color,color,scale] duration-150 active:scale-[0.97]",
  light: "bg-[#e5e5e6] text-page hover:bg-white",
  dark: "bg-white/5 text-ink ring-1 ring-inset ring-white/5 hover:bg-white/10",
  md: "h-10 px-4 text-[15px]",
  sm: "h-8 px-3 text-[13px]",
};

export function ButtonLink({
  tone = "light",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"a"> & { tone?: "light" | "dark"; size?: "md" | "sm" }) {
  return (
    <a
      className={`${button.base} ${button[tone]} ${button[size]} ${className}`}
      {...props}
    />
  );
}

export function ArrowLink({
  className = "",
  children,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      className={`group inline-flex items-center gap-2 rounded text-[15px] text-muted transition-colors hover:text-ink ${className}`}
      {...props}
    >
      {children}
      <ArrowRight
        className="size-3.5 transition-transform duration-200 ease-out-quint group-hover:translate-x-0.5"
        aria-hidden
      />
    </a>
  );
}

/** A key cap in the size the app shows them. */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-white/10 bg-white/5 px-1 font-mono text-[10px] font-medium text-muted">
      {children}
    </kbd>
  );
}

/** A heading of two lines: the claim, then what it means. */
export function SectionHead({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <h2 className="section-title px-6 md:px-[30px]">
      {title}
      <span className="block text-muted">{children}</span>
    </h2>
  );
}

/** One cell of a framed row: a live figure with its caption below. */
export function Cell({
  name,
  text,
  href,
  className = "",
  children,
}: {
  name: string;
  text: string;
  href?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article className={`group/cell relative flex min-w-0 flex-col ${className}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden">{children}</div>
      <div className="flex items-end justify-between gap-6 px-6 pt-6 pb-7 md:px-8">
        <p className="max-w-[30rem] text-[17px] leading-7 text-pretty text-muted">
          <strong className="font-[510] text-soft">{name}.</strong> {text}
        </p>
        {href && (
          <a
            href={href}
            aria-label={`Read about ${name.toLowerCase()} in the README`}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-line text-muted transition-colors hover:border-white/20 hover:text-ink"
          >
            <ArrowRight className="size-4" aria-hidden />
          </a>
        )}
      </div>
    </article>
  );
}
