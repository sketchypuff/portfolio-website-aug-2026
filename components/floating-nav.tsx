"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { useTheme } from "next-themes";
import { ArrowUpRightIcon, BriefcaseIcon, CirclesFourIcon, FileTextIcon, MoonIcon, SunIcon, UserIcon, type Icon } from "@phosphor-icons/react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Floating nav island for the home page, after davidtheophine.com: a pill
 * fixed to the bottom of the screen with Work, Playground, About and Resumé
 * as words, then a light / dark toggle icon.
 *
 * Scrolling down (14px, once past 72px) collapses each word letter by letter
 * into its icon; scrolling up 14px brings the words back. Collapsed, hovering
 * an icon shows its name above it. The theme toggle is always an icon, so it
 * always has its tooltip.
 *
 * Work scrolls home to the top and Playground to the open playground ring;
 * Playground is the current tab while that section fills the middle of the
 * screen, Work otherwise. About is a page; Resumé opens the PDF in a new tab.
 * Colours come from `.inverted`, so the island is dark on a light page and
 * light on a dark one.
 */

type TabKey = "work" | "playground" | "about" | "resume";
type Tab = { key: TabKey; label: string; icon: Icon; href: string };

const tabs: Tab[] = [
  { key: "work", label: "Work", icon: BriefcaseIcon, href: "/" },
  { key: "playground", label: "Playground", icon: CirclesFourIcon, href: "#playground" },
  { key: "about", label: "About", icon: UserIcon, href: "/about" },
  { key: "resume", label: "Resumé", icon: FileTextIcon, href: site.resume },
];

// Sizes: 44px buttons inside a 4px inset make a 52px pill with a 26px radius.
const TAB_PAD = 14;
const BUTTON = 44;
/** Scroll needed in one direction before the bar collapses or expands. */
const SCROLL_INTENT = 14;
/** The bar stays full above this scroll position. */
const TOP_ZONE = 72;

const pressable =
  "outline-offset-[-3px] focus-visible:outline-2 motion-safe:active:scale-95 motion-safe:active:duration-100";

/** Scroll to the playground with its ring open, not at the top of the pin. */
function scrollToPlayground(smooth: boolean) {
  const section = document.getElementById("playground");
  if (!section) return;
  const top = section.getBoundingClientRect().top + window.scrollY;
  const pinned = section.offsetHeight > window.innerHeight * 1.5;
  window.scrollTo({ top: pinned ? top + window.innerHeight * 0.6 : top, behavior: smooth ? "smooth" : "auto" });
}

/** Letters fold into the centre one after another; they unfold in reading order. */
function letterStyle(i: number, n: number, mini: boolean, reduced: boolean): React.CSSProperties {
  if (reduced) return { opacity: mini ? 0 : 1, transition: "opacity 0.14s" };
  const fromCentre = i - (n - 1) / 2;
  return mini
    ? {
        transform: `translateX(${fromCentre * -0.55}em) scale(0.3)`,
        opacity: 0,
        filter: "blur(2px)",
        transitionProperty: "transform, opacity, filter",
        transitionDuration: "0.28s, 0.17s, 0.17s",
        transitionTimingFunction: "cubic-bezier(0.65, 0, 0.35, 1), ease-out, ease-out",
        transitionDelay: `${(n - 1 - i) * 12}ms`,
      }
    : {
        transform: "none",
        opacity: 1,
        filter: "blur(0px)",
        transitionProperty: "transform, opacity, filter",
        transitionDuration: "0.32s, 0.2s, 0.2s",
        transitionTimingFunction: "ease-out",
        transitionDelay: `${30 + i * 16}ms`,
      };
}

/** Name above an icon, on hover (fine pointers) or keyboard focus. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className="bg-background text-foreground pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-md px-2 py-1 text-sm whitespace-nowrap opacity-0 shadow-md transition-[opacity,translate] duration-150 ease-out group-focus-visible/tab:translate-y-0 group-focus-visible/tab:opacity-100 pointer-fine:group-hover/tab:translate-y-0 pointer-fine:group-hover/tab:opacity-100"
    >
      {children}
    </span>
  );
}

function TabLink({ tab, mini, active, reduced }: { tab: Tab; mini: boolean; active: boolean; reduced: boolean }) {
  const wordRef = useRef<HTMLSpanElement>(null);
  // Until measured, guess from the letter count, as a 15px word runs ~0.6em a letter.
  const [wordWidth, setWordWidth] = useState(tab.label.length * 9);
  useLayoutEffect(() => {
    if (wordRef.current) setWordWidth(wordRef.current.offsetWidth);
  }, []);

  const Glyph = tab.icon;
  const external = tab.key === "resume";
  const folds = tab.label.length + (external ? 1 : 0);
  const className = cn(
    "group/tab relative flex h-11 shrink-0 items-center justify-center rounded-full text-[15px] leading-none font-medium tracking-[-0.01em]",
    pressable,
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );
  const style: React.CSSProperties = {
    width: mini ? BUTTON : wordWidth + 2 * TAB_PAD,
    transition: reduced
      ? "color 150ms ease-out"
      : mini
        ? "color 150ms ease-out, scale 0.15s ease-out, width 0.42s cubic-bezier(0.65, 0, 0.35, 1)"
        : "color 150ms ease-out, scale 0.15s ease-out, width 0.34s cubic-bezier(0.32, 0.72, 0, 1)",
  };

  const inner = (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 inline-flex -translate-1/2"
        style={
          reduced
            ? { opacity: mini ? 1 : 0, transition: "opacity 0.14s" }
            : {
                opacity: mini ? 1 : 0,
                filter: mini ? "blur(0px)" : "blur(4px)",
                transform: mini ? "none" : "scale(0.4)",
                transitionProperty: "transform, opacity, filter",
                transitionDuration: mini ? "0.28s, 0.22s, 0.22s" : "0.18s, 0.17s, 0.17s",
                transitionTimingFunction: "ease-out",
                transitionDelay: mini ? "0.1s" : "0s",
              }
        }
      >
        <Glyph className="size-5" weight={active ? "fill" : "regular"} />
      </span>
      <span
        ref={wordRef}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 inline-flex -translate-1/2 whitespace-nowrap"
      >
        {[...tab.label].map((letter, i) => (
          <span key={i} className="inline-block" style={letterStyle(i, folds, mini, reduced)}>
            {letter}
          </span>
        ))}
        {/* Resumé leaves the site: a trailing arrow, folding away with the letters. */}
        {external && (
          <span
            className="ml-0.5 inline-flex items-center"
            style={letterStyle(tab.label.length, folds, mini, reduced)}
          >
            <ArrowUpRightIcon className="size-3.5" weight="bold" />
          </span>
        )}
      </span>
      {mini && <Tip>{tab.label}</Tip>}
    </>
  );

  if (tab.key === "about") {
    return (
      <Link href={tab.href} aria-label={tab.label} className={className} style={style}>
        {inner}
      </Link>
    );
  }
  if (external) {
    return (
      <a
        href={tab.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${tab.label} (opens in a new tab)`}
        className={className}
        style={style}
      >
        {inner}
      </a>
    );
  }

  const onClick = (e: React.MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (tab.key === "work") window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    else scrollToPlayground(!reduced);
  };
  return (
    <a
      href={tab.href}
      aria-label={tab.label}
      aria-current={active ? "location" : undefined}
      onClick={onClick}
      className={className}
      style={style}
    >
      {inner}
    </a>
  );
}

/**
 * Icon-only theme switch. Like `ThemeTextToggle` it shows the theme it switches
 * *to*, and both states are rendered and swapped with the `dark:` variant, so
 * the server render needs no theme and nothing shifts on hydration.
 */
function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={cn(
        "group/tab text-muted-foreground hover:text-foreground relative flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-[color,scale] duration-150 ease-out",
        pressable,
      )}
    >
      <MoonIcon aria-hidden className="size-5 dark:hidden" />
      <SunIcon aria-hidden className="hidden size-5 dark:block" />
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:inline">Switch to light mode</span>
      <Tip>
        <span className="dark:hidden">Dark mode</span>
        <span className="hidden dark:inline">Light mode</span>
      </Tip>
    </button>
  );
}

export function FloatingNav() {
  const reduced = !!useReducedMotion();
  const [mini, setMini] = useState(false);
  const [current, setCurrent] = useState<TabKey>("work");

  // Collapse on a deliberate scroll down, expand on one up.
  useEffect(() => {
    let last = window.scrollY;
    let travel = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - last;
      last = y;
      if (!delta) return;
      if (delta > 0 !== travel > 0) travel = 0;
      travel += delta;
      if (travel > SCROLL_INTENT && y > TOP_ZONE) setMini(true);
      else if (travel < -SCROLL_INTENT) setMini(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Playground is current while its section crosses the middle of the screen.
  useEffect(() => {
    const section = document.getElementById("playground");
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setCurrent(entry.isIntersecting ? "playground" : "work"),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Softens whatever scrolls under the island. Blur only: a tint would
          band across the inverted footer. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 h-24 backdrop-blur-[2px] [mask-image:linear-gradient(to_top,black_40%,transparent)]"
      />
      <nav aria-label="Primary" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.62, delay: 0.12, ease: [0.2, 1.22, 0.32, 1] }}
          className="inverted pointer-events-auto"
        >
          <div className="bg-background text-foreground ring-foreground/10 flex items-center rounded-[26px] p-1 shadow-lg ring-1 ring-inset">
            {tabs.map((tab) => (
              <TabLink key={tab.key} tab={tab} mini={mini} active={tab.key === current} reduced={reduced} />
            ))}
            <span aria-hidden className="bg-foreground/15 mx-1 h-5 w-px shrink-0" />
            <ThemeToggle />
          </div>
        </motion.div>
      </nav>
    </>
  );
}
