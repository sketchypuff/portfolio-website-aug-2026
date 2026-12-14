"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Card slots on the ring, as width / height ratios. Placeholders until there
 * is real playground work: each becomes an image or a looping video.
 */
const cards = [
  4 / 3, 16 / 10, 4 / 3, 3 / 2, 4 / 3, 16 / 10, 4 / 3, 3 / 2, 4 / 3, 16 / 10, 4 / 3, 3 / 2, 4 / 3, 16 / 10, 3 / 2,
];

const WORD = "Playground";

// Ring geometry, in px before the ring is scaled to fit the viewport.
const RING_X = 600; // half the ring's width
const RING_Z = 300; // half its depth
const PERSPECTIVE = 1800;
const CARD_HEIGHT = 240;
/** Resting tilt, in degrees: negative tips the back of the ring up the screen. */
const TILT = -58;
const MAX_TILT = 70;
/** Room kept clear above the ring, below it, and at the sides. The bottom
 * room holds the "Explore" pill (CTA_BOTTOM up, 44px tall) clear of the cards
 * and above FloatingNav. */
const ROOM_TOP = 72;
const CTA_BOTTOM = 96;
/** Clear space between the nearest card and the top of the pill. */
const CTA_GAP = 40;
const ROOM_BOTTOM = CTA_BOTTOM + 44 + CTA_GAP;
/** How far the ring's centre sits above the middle of the view, so the two rooms differ. */
const CENTRE_SHIFT = (ROOM_BOTTOM - ROOM_TOP) / 2;
const ROOM_X = 16;
const MIN_FIT = 0.2;
const MAX_FIT = 2;
/** How dim the far side of the ring gets, before tilt brings it back up. */
const BACK_FADE = 0.62;

// Motion.
/** Seconds per trip round the ring while it drifts. */
const REVOLUTION = 40;
/** Extra turn, in radians, the ring unwinds while it spreads open. */
const WIND = 0.6;
/** Pointer travel before a press becomes a drag. */
const DRAG_THRESHOLD = 6;
/** Radians of spin per px of horizontal drag. */
const SPIN_PER_PX = 0.006;
/** Degrees of tilt per px of vertical mouse drag. */
const TILT_PER_PX = 0.25;
/** Radians of spin per px of horizontal wheel or trackpad scroll. */
const SPIN_PER_WHEEL_PX = 0.004;
/** A fling keeps this share of its speed each 60fps frame. */
const FLING_DECAY = 0.94;
/** A pause this long (ms) before letting go means no fling. */
const FLING_WINDOW = 80;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const clamp01 = (n: number) => clamp(n, 0, 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (n: number) => 1 - (1 - n) ** 3;
const smoothstep = (n: number) => n * n * (3 - 2 * n);

/** Where a point on the ring lands on screen, in unscaled px from the centre. */
function project(t: number, tiltDeg: number) {
  const tilt = clamp(tiltDeg, -MAX_TILT, MAX_TILT) * (Math.PI / 180);
  const x = RING_X * Math.sin(t);
  const z = -RING_Z * Math.cos(t); // negative is the far side
  const depth = Math.min(PERSPECTIVE * 0.8, z * Math.cos(tilt));
  const scale = PERSPECTIVE / (PERSPECTIVE - depth);
  return { x: x * scale, y: -z * Math.sin(tilt) * scale, scale, depth, z };
}

/** The scale at which the whole ring, cards included, fits the viewport at this tilt. */
function fitFor(tiltDeg: number, width: number, height: number) {
  let side = 0;
  let up = 0;
  let down = 0;
  for (let i = 0; i < 48; i++) {
    const p = project((i / 48) * Math.PI * 2, tiltDeg);
    const halfH = (CARD_HEIGHT * p.scale) / 2;
    const halfW = halfH * (3 / 2);
    side = Math.max(side, Math.abs(p.x) + halfW);
    up = Math.max(up, -p.y + halfH);
    down = Math.max(down, p.y + halfH);
  }
  // The near side is drawn larger, so the ring reaches further down than up:
  // fit each half to its own room rather than the total to the total.
  const half = (height - ROOM_TOP - ROOM_BOTTOM) / 2;
  return clamp(Math.min((width / 2 - ROOM_X) / side, half / up, half / down), MIN_FIT, MAX_FIT);
}

type Press = {
  id: number;
  type: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  t: number;
  /** +1 when the press is on the far side of the ring, -1 on the near side, so the part you grab follows the pointer. */
  side: 1 | -1;
  dragging: boolean;
};

/**
 * Pinned "Playground" section: a ring of cards orbiting the word, after
 * davidtheophine.com. The section is two screens tall; its inner view sticks
 * while you scroll through it. As it rises into view the cards spread from a
 * stack in the centre out to a tilted ring seen in perspective, then the
 * word's letters sharpen in one by one. The ring drifts while on screen.
 *
 * Once the ring is open: drag sideways to spin it (the part you grabbed
 * follows the pointer), drag up or down with a mouse to tilt it, or scroll
 * sideways on a trackpad. Let go mid-drag and it keeps spinning, slowing back
 * to the drift. On touch, a mostly vertical swipe scrolls the page instead.
 *
 * Under reduced motion the section is one screen tall, not pinned, and the
 * ring is drawn open and still, with the word already in.
 *
 * Below the ring, an "Explore the Playground" pill blurs and rises in once the
 * ring is open (always shown under reduced motion). It is a sibling of the
 * drag surface, so pressing it never starts a drag. Dragging still
 * turns and tilts it, without the fling.
 */
export function Playground() {
  const reduced = useReducedMotion();
  const runRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const centreRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const wordRef = useRef<HTMLHeadingElement>(null);
  const [wordIn, setWordIn] = useState(false);
  const [live, setLive] = useState(false);
  const [ctaIn, setCtaIn] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Ring state lives in refs: it changes every frame and only the DOM reads it.
  const angle = useRef(0);
  const shownAngle = useRef(0); // angle as drawn, wind included
  const tilt = useRef(0); // degrees added to TILT by vertical drags; it stays where it's left
  const fling = useRef(0); // radians per 60fps frame
  const press = useRef<Press | null>(null);
  const redraw = useRef<() => void>(() => {});
  const canDrag = live || !!reduced;
  const canDragRef = useRef(canDrag);
  useEffect(() => {
    canDragRef.current = canDrag;
  }, [canDrag]);

  // 0 when the section's top meets the bottom of the viewport, 1 when its end
  // meets the bottom: the first screen is the rise, the second is the pin.
  const { scrollYProgress } = useScroll({ target: runRef, offset: ["start end", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setWordIn(p > 0.55);
    setLive(p > 0.7); // the ring is ~90% open here
    setCtaIn(p > 0.78); // once the ring is open and the word is in
  });

  useEffect(() => {
    const run = runRef.current;
    if (!run) return;

    let frame = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;

      if (!reduced && !press.current?.dragging) {
        angle.current += ((Math.PI * 2) / REVOLUTION) * dt;
        angle.current += fling.current * dt * 60;
        fling.current *= FLING_DECAY ** (dt * 60);
        if (Math.abs(fling.current) < 2e-4) fling.current = 0;
      }

      // Spread from 25% of the way in to 75%, so the ring is open a little
      // before the pin starts and holds open for the rest of it.
      const open = reduced ? 1 : easeOut(clamp01((scrollYProgress.get() - 0.25) / 0.5));
      const tiltDeg = TILT + tilt.current;
      const tiltShare = Math.min(1, Math.abs(tiltDeg) / MAX_TILT);
      const fit = fitFor(tiltDeg, window.innerWidth, window.innerHeight);
      const restingFit = fitFor(TILT, window.innerWidth, window.innerHeight);
      const at = angle.current + (1 - open) * WIND;
      shownAngle.current = at;

      const size = fit * (0.7 + 0.3 * open);

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const p = project((i / cards.length) * Math.PI * 2 + at, tiltDeg);
        // 0 at the far side, 1 at the near side.
        const near = clamp01((p.z / RING_Z + 1) / 2);
        const backFade = lerp(BACK_FADE + (1 - BACK_FADE) * smoothstep(Math.min(1, near / 0.3)), 1, tiltShare);
        // Each card fades in slightly after the one before it.
        const fadeIn = reduced ? 1 : clamp01(open * 1.6 - (i / cards.length) * 0.6);
        card.style.transform = `translate(-50%, -50%) translate(${p.x * open * size}px, ${p.y * open * size}px) scale(${p.scale * size})`;
        card.style.opacity = String(fadeIn * backFade);
        card.style.zIndex = String(Math.round(500 + clamp(p.depth / (2 * RING_Z), -1, 1) * 1000));
      });

      if (wordRef.current) {
        const s = (0.92 + 0.08 * open) * (fit / restingFit);
        wordRef.current.style.transform = `translate(-50%, -50%) scale(${s})`;
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    };

    redraw.current = () => {
      if (reduced) draw(performance.now());
    };

    if (reduced) {
      draw(performance.now());
      return;
    }

    // Only animate while the section is on screen.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    });
    observer.observe(run);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduced, scrollYProgress]);

  // Sideways wheel and trackpad scrolls spin the ring. Native listener because
  // React's wheel handler is passive and can't stop the page scrolling sideways.
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const onWheel = (e: WheelEvent) => {
      if (!canDragRef.current || Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 1) return;
      e.preventDefault();
      angle.current += (e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX) * SPIN_PER_WHEEL_PX;
      redraw.current();
    };
    surface.addEventListener("wheel", onWheel, { passive: false });
    return () => surface.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canDrag || (e.pointerType === "mouse" && e.button !== 0)) return;
    // Which side of the ring was grabbed: the card under the pointer, else
    // whether the press is above the ring's centre (the far side is up).
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card]");
    const index = card ? Number(card.dataset.card) : -1;
    const far =
      index >= 0
        ? Math.cos((index / cards.length) * Math.PI * 2 + shownAngle.current) > 0.2
        : e.clientY < (centreRef.current?.getBoundingClientRect().top ?? 0);
    press.current = {
      id: e.pointerId,
      type: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      side: far ? 1 : -1,
      dragging: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;

    if (!p.dragging) {
      const dx = e.clientX - p.startX;
      const dy = e.clientY - p.startY;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      // A mostly vertical touch swipe is a page scroll: let it go.
      if (p.type === "touch" && Math.abs(dy) > Math.abs(dx)) {
        press.current = null;
        return;
      }
      p.dragging = true;
      fling.current = 0;
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragging(true);
    }

    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    // Time since the last move, in 60fps frames.
    const frames = Math.max(0.5, (e.timeStamp - p.t) / (1000 / 60));
    const spin = dx * SPIN_PER_PX * p.side;
    angle.current += spin;
    // Smoothed so the release speed reflects the last few moves, not one.
    fling.current = 0.6 * (spin / frames) + 0.4 * fling.current;
    if (p.type !== "touch") {
      tilt.current = clamp(TILT + tilt.current + dy * TILT_PER_PX, -MAX_TILT, MAX_TILT) - TILT;
    }
    p.x = e.clientX;
    p.y = e.clientY;
    p.t = e.timeStamp;
    redraw.current();
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    if (!p.dragging) return;
    if (reduced || e.timeStamp - p.t > FLING_WINDOW) fling.current = 0;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    setDragging(false);
  };

  return (
    <section
      ref={runRef}
      id="playground"
      aria-labelledby="playground-heading"
      className={cn("relative", reduced ? "h-svh" : "h-[200svh]")}
    >
      <div className={cn("h-svh overflow-clip", !reduced && "sticky top-0")}>
        <div
          ref={surfaceRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          // CustomCursor hides the system cursor on desktop, so the label
          // says what the grab cursor would have.
          data-cursor-text={canDrag ? "Drag" : undefined}
          className={cn(
            "absolute inset-0 touch-pan-y select-none",
            canDrag ? (dragging ? "cursor-grabbing" : "cursor-grab") : "pointer-events-none",
          )}
        >
          {/* Cards and word share one stacking context, so near cards (z-index
              above 500) pass in front of the word and far ones behind it. */}
          <div
            ref={centreRef}
            style={{ top: `calc(50% - ${CENTRE_SHIFT}px)` }}
            className="absolute left-1/2 isolate size-0"
          >
            {cards.map((ratio, i) => (
              <div
                key={i}
                data-card={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                aria-hidden
                style={{ aspectRatio: ratio, height: CARD_HEIGHT, opacity: 0 }}
                className="bg-muted border-border absolute top-0 left-0 rounded-[28px] border will-change-transform"
              />
            ))}
            <h2
              ref={wordRef}
              id="playground-heading"
              aria-label={WORD}
              data-in={wordIn || reduced ? "" : undefined}
              className="group pointer-events-none absolute top-0 left-0 z-[500] text-[clamp(56px,11vw,120px)] leading-none font-semibold tracking-[-0.04em] whitespace-nowrap"
            >
              {[...WORD].map((letter, i) => (
                <span
                  key={i}
                  aria-hidden
                  style={{ transitionDelay: wordIn ? `${i * 34}ms` : "0ms" }}
                  className="inline-block translate-y-[0.32em] opacity-0 blur-[8px] transition-[opacity,translate,filter] duration-200 ease-out group-data-in:translate-y-0 group-data-in:opacity-100 group-data-in:blur-none group-data-in:duration-[460ms] group-data-in:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                >
                  {letter}
                </span>
              ))}
            </h2>
          </div>
        </div>
        <Link
          href="/playground"
          style={{ bottom: CTA_BOTTOM }}
          // Hidden until the ring opens, but a keyboard user tabbing to it still sees it.
          className={cn(
            "group/cta bg-foreground/[0.06] hover:bg-foreground/10 focus-visible:ring-ring absolute left-1/2 flex h-11 -translate-x-1/2 items-center gap-2 rounded-full pr-[18px] pl-5 text-[15px] leading-5 font-medium tracking-[-0.01em] whitespace-nowrap focus-visible:ring-2 focus-visible:outline-none active:scale-[0.96]",
            "transition-[opacity,translate,filter,scale,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
            ctaIn || reduced
              ? "translate-y-0 opacity-100 blur-none"
              : "pointer-events-none translate-y-2 opacity-0 blur-[4px] focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100 focus-visible:blur-none",
          )}
        >
          Explore the Playground
          <ArrowRightIcon
            aria-hidden
            className="size-3.5 shrink-0 transition-transform duration-150 ease-out group-hover/cta:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </div>
    </section>
  );
}
