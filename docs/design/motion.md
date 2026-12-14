# Motion

Alive, but the content stays the star. Motion confirms; it never performs.

## House curve and defaults (Decided)

- Easing: `cubic-bezier(0.22, 1, 0.36, 1)` (`EASE` in
  `components/motion/reveal.tsx`) for anything entering.
- Reveals: 12px of travel, 500ms, once. Anything louder reads as decoration on
  a minimal layout.
- Exits: shorter than enters, `ease-in` — they get out of the way.
- No animation plays on page load except reveals, the route fade, and the
  `FloatingNav` rising in.

## Which component?

```
Is it a route change?
 └── PageTransition — already in app/layout.tsx; never add another
Is it content scrolling into view?
 ├── A list or grid of siblings → RevealGroup + RevealItem (0.06s stagger)
 └── A single block → Reveal (as="header" | "section" | "footer" | …)
Is it a response to hover or press?
 └── CSS transition, see the table below — not motion/react
Is it stateful UI (content swapping, size changing)?
 └── motion/react with a spring for size, the house curve for opacity/position,
     and a reduced-motion branch. ProfessionPill is the reference.
```

```tsx
// Correct — app/page.tsx
<RevealGroup as="ul">
  {writing.map((post) => <RevealItem as="li" key={post.title}>…</RevealItem>)}
</RevealGroup>

// Incorrect — each row triggers on its own, stagger is uneven
{writing.map((post) => <Reveal key={post.title}>…</Reveal>)}
```

All three take `as`. A list of siblings is `RevealGroup as="ul"` (or `"ol"`)
with `RevealItem as="li"` — a `div` list isn't announced as a list by screen
readers. `RevealGroup` adds `role="list"` itself for `ul`/`ol`. Keep the
default `div` only when the group isn't a list (e.g. a header row).

Don't raise `distance` above 12 or add delays beyond `0.05` to a `Reveal`.

## Route transitions

`PageTransition`: opacity only, 250ms, `easeOut`, enter-only. Animating the
outgoing page holds stale content on screen and reads as lag.

## Hover and press (CSS)

| Effect | Classes | Where |
| --- | --- | --- |
| Color shift | `transition-colors` (150ms default) | all text links, cards |
| Opacity dim | `transition-opacity hover:opacity-70` | `TextLink` |
| Icon nudge | `transition-transform duration-300 ease-out group-hover:translate-x-0.5` | `TextLink` trailing icon |
| Image zoom | `transition-transform duration-500 ease-out group-hover:scale-[1.02]` | reserved for linked image cards; none exist yet |
| Stepper | pill `transition-transform duration-500` house curve; tick `transition-[height,background-color] duration-300` | `WorkStrip` |
| Sibling dim | inner wrapper `transition-opacity duration-200 ease-out`; others `opacity-50` at once, back to full after `delay-100` | `WorkStrip dimOnHover` |
| Press | `transition-[scale] duration-150 ease-out active:scale-[0.96]` | `ProfessionPill` |

Never `transition-all` — name the property. Never scale above 1.02 on hover.
Hover-as-a-system is still open (see Pending in `DESIGN.md`): don't invent a
new hover effect; reuse a row from this table.

## ProfessionPill spec (Decided)

Interactive UI, so faster than reveals. Label swap: 10px vertical travel +
4px blur; enter 300ms house curve, exit 180ms ease-in. Width follows on a
zero-bounce spring (0.4s) because people click repeatedly and a spring
retargets mid-resize without a jolt.

## Playground

`Playground` is scroll-driven, so it's not built on `Reveal`. Its behaviour
follows the playground on davidtheophine.com; the numbers are constants at the top of
`components/playground.tsx`. The section is `200svh` tall with a sticky `100svh`
view. Progress runs from the section's top meeting the viewport bottom (0)
to its end meeting it (1).

- **Ring:** 15 cards on a 3D ring (600 × 300px, perspective 1800px, tilted
  -58° so the far side sits up the screen), scaled to fit the viewport with
  72px clear above and 180px below (the Explore button plus 40px clear
  above it); the ring's centre sits 54px above the middle of the view to
  match. The near side is drawn larger, so each half of the ring is fitted
  to its own room, not the whole ring to the total. Far cards dim to 62% unless tilt brings them back.
- **Open:** between 0.25 and 0.75 (ease-out cubic) the ring spreads from a
  stack at the centre and unwinds 0.6 rad; cards fade in one after another.
  It drifts once round every 40s while on screen (rAF loop gated by an
  IntersectionObserver).
- **Word:** past 0.55 the letters come in one by one: blur 8px → 0, 0.32em
  rise, opacity, 460ms house curve, 34ms stagger. Scrolling back above that point
  reverses them in 200ms. Near cards pass in front of it.
- **Drag** (from 0.7): a press becomes a drag after 6px. Horizontal travel
  spins the ring 0.006 rad/px; the side you grabbed (the card under the
  pointer, else above or below the centre) follows the pointer. Vertical
  mouse travel tilts the ring 0.25°/px within ±70°, and the tilt stays. On touch,
  a mostly vertical swipe is left to scroll the page.
- **Fling:** release speed is smoothed over the last moves and decays 6% per
  60fps frame back to the drift; a pause over 80ms before letting go means no
  fling.
- **Trackpad:** a mostly horizontal wheel scroll spins the ring 0.004 rad/px
  and doesn't scroll the page.
- **Explore button:** past 0.78 (ring open, word in) it comes in: blur 4px → 0,
  8px rise, opacity, 500ms house curve; scrolling back reverses it. Hidden, it
  takes no pointer events, but tabbing to it shows it.
- `CustomCursor` shows "Drag" over the ring.

Reduced motion: one screen tall, not pinned, ring drawn once and still, word
and Explore button already in. Dragging still spins and tilts it, without the fling.

## FloatingNav

Numbers from the nav island on davidtheophine.com.

- **Rise on load:** 24px up and fade in, 620ms, `cubic-bezier(0.2, 1.22, 0.32,
  1)` (a slight overshoot), 120ms delay.
- **Collapse:** each tab narrows to 44px over 420ms `cubic-bezier(0.65, 0,
  0.35, 1)`. Its letters fold into the centre (0.55em per letter from the
  centre, scale 0.3, 2px blur, fade) over 280ms, last letter first, 12ms
  apart. Then the icon comes in from scale 0.4 and 4px blur, 280ms, 100ms
  delay.
- **Expand:** tabs widen over 340ms `cubic-bezier(0.32, 0.72, 0, 1)`; letters
  unfold in reading order, 30ms + 16ms each; the icon leaves in 180ms.
- **Press:** tabs and the theme toggle `active:scale-95`, 100ms.
- **Tooltip:** 4px rise and fade, 150ms.

Reduced motion: no rise; tabs change width at once; letters and icons
cross-fade in 140ms.

## Sound

`cuelume` synthesizes UI sounds with Web Audio (no audio files). The only one
on the site is `play("tick")` in `WorkStrip`, taken from rithvika.work: on
pointer down on a stepper tick, and whenever a user scroll moves the strip to
a new card (one tick per card, like a detent). The scroll after a tick press
stays silent so it doesn't tick twice. Call `play()` where the sound belongs;
don't call the global `bind()`. Sound is feedback for something the user
did — never for hover, page scroll, or page load.

## Reduced motion (non-negotiable)

Every component in `components/motion/` early-returns a static version under
`useReducedMotion()`. Anything new using `motion/react` must do the same. CSS
transforms on press add `motion-reduce:transition-none`.
