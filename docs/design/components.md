# Components

Every shared component. Check here before building anything. shadcn
primitives live in `components/ui/`; the only one installed is `tooltip`. Add
more with `npx shadcn add <name>` (fix a `"cn"` import to `@/lib/utils` and
uninstall `cn`) rather than hand-writing a primitive, then document it here.

Links (`TextLink`, `ThemeTextToggle`, and the other link treatments) are in [links.md](links.md).
`Container` is in [layout.md](layout.md). Motion components are in
[motion.md](motion.md).

## SectionLabel (Decided)

`components/section-label.tsx`. Heading for a home-page section: sans,
20px medium (`text-xl leading-[1.3] font-medium tracking-[-0.034em]`), the
same size and weight as the intro's main line, in sentence case as written ("Selected work"), with a trailing
24px Phosphor icon — about 1.2× the text, so the icon sits with the words
instead of dwarfing them. Renders an `h2`.

Its row — the label and anything beside it (the stepper in `WorkStrip`, the
"Open blog" link) — carries `border-border border-b-[0.5px] pb-3`: a faint
hairline across the row. The hairline is on the row, not in `SectionLabel`, so
it spans the whole width. A new section row adds the same classes.

Use it for every home section heading. Footer columns don't use it: their
labels are plain mono uppercase text with no icon (see `SiteFooter`).

Icon picks so far: `CrownIcon` (Selected work), `PenNibIcon` (Writing),
`HandHeartIcon` (Archive). Pick icons with
character — these are chosen for personality, not literal meaning.

```tsx
// Correct
<SectionLabel icon={PenNibIcon}>Writing</SectionLabel>

// Incorrect — rebuilt by hand, loses the h2 and the icon size
<p className="text-xl font-medium">Writing</p>
```

## WorkStrip + WorkCard (Decided, home only)

`components/work-strip.tsx`. Horizontal snap-scrolling row of 570px cards with a
4:3 `bg-muted rounded-xl` image slot and text `mt-5` below, under a row
with the section heading left and a tick stepper right (spec in
[layout.md](layout.md#horizontal-strips-decided)). Client component. Pass
`heading` (the section's `SectionLabel` — the strip renders it, so don't add
one above), `name` (the stepper's group label, usually the section
name) and `labels` (one screen-reader label per card, in card order). Use for rows of
work on the home page. Layout details in [layout.md](layout.md). `WorkStrip` needs an
`@container overflow-x-clip` ancestor spanning the viewport, and its gutter
assumes it sits in `Container size="home"`.

`dimOnHover` (optional): while a card is hovered, every other card fades
to `opacity-50`, telling the hovered one apart. Keyed on a hovered `li`, so
the gaps don't dim anything; un-dimming waits 100ms so crossing a gap
doesn't flash. Hovering devices only. "Selected work" sets it; "Archive"
doesn't.

Card text: company in home metadata style, then the title. In "Archive",
titles are `muted` or not per the Figma — that flag is data, not a variant.

## Playground (Provisional, home only)

`components/playground.tsx`. The pinned section between "Selected work" and
"Writing", after davidtheophine.com: 15 `bg-muted` card slots orbit a
large "Playground" word. Client component; no props. Placeholders until there
is real playground work (`cards` at the top of the file is the list of slot
ratios). It spans the viewport, so home is two `Container`s with
the Playground between them: the first (intro, Selected work) ends `pb-20`,
the second (Writing, Archive) starts `pt-20`, keeping the 80px section gap on
both sides.
Motion spec in [motion.md](motion.md#playground). The ring can be dragged to
spin and tilt it, and flung. The word itself links nowhere.

**Explore button**, after the one on davidtheophine.com: an "Explore the
Playground" pill with a Phosphor `ArrowRightIcon` (`size-3.5`), linking to
`/playground` — which doesn't exist yet, so it hits the 404 like `/about`.
`bg-foreground/[0.06]`, `hover:bg-foreground/10`, `rounded-full`, `h-11`,
`pl-5 pr-[18px]`, `gap-2`, 15px medium with `tracking-[-0.01em]` (the
`FloatingNav` tab type). Centred, 96px above the bottom of the pinned view, so
it sits between the ring and `FloatingNav`; the ring's fit keeps 180px clear
below it (72px above), so there is always 40px between the nearest card and
the pill. It's a sibling of the drag surface, so
pressing it never starts a drag. On hover the fill deepens and the arrow
nudges 2px right; press scales to 0.96.

## FloatingNav (Provisional, home only)

`components/floating-nav.tsx`, after the nav island on davidtheophine.com.
A pill fixed 24px above the bottom of the screen, rendered last in
`app/page.tsx`. Client component; no props.

- **Tabs:** Work, Playground, About, Resumé (15px medium words, 14px each
  side), 44px targets in a 4px inset, 26px radius. Work scrolls to the top
  and Playground to the open ring (`#playground`); About is a `Link`; Resumé
  opens `site.resume` in a new tab and ends in a 14px bold
  `ArrowUpRightIcon` that folds away with its letters. The current tab is `text-foreground` with a
  filled icon, the others `muted-foreground`. Playground is current while its
  section crosses the middle of the screen, Work otherwise.
- **Theme toggle:** after a 1px `foreground/15` rule, a 44px icon button
  showing the theme it switches *to* (`MoonIcon` on light, `SunIcon` on
  dark), swapped with `dark:` like `ThemeTextToggle`. Always an icon, so it
  always has its tooltip.
- **Collapsed:** after 14px of scrolling down (past 72px) the words become
  Phosphor icons (`BriefcaseIcon`, `CirclesFourIcon`, `UserIcon`,
  `FileTextIcon`), and hovering or focusing one shows its name above it.
  14px of scrolling up brings the words back.
- **Colour:** `.inverted` `bg-background`, `ring-foreground/10`, `shadow-lg`,
  so it's dark on a light page and light on a dark one. A masked
  `backdrop-blur` band (no tint) sits under it.

Motion spec in [motion.md](motion.md#floatingnav).

## ProfessionPill (Decided)

`components/profession-pill.tsx`. The one-off cycling pill that was in the home
intro. **Not on any page since 2026-12-14** (removed from home, from Yash);
kept because `/design` shows it and `motion.md` uses it as the reference for
label swaps and press feedback.
Not a general pill or badge — don't reuse it or copy its styling for tags.
After the first full lap of five it shows one extra label, "that’s all of
me" (winking smiley), then wraps to "product designer"; later laps skip it.
Motion spec in [motion.md](motion.md).

## Figure + Gallery (Decided from Figma "Blog")

`components/content/figure.tsx`. Async Server Components. In MDX they are
pre-bound to the entry — write `<Figure src="hero.jpg" />` with a bare
filename. In TSX pass `collection` and `slug`.

- `Figure` — one image. Props: `src`, `alt`, `caption` (text, or a JSX
  fragment when it needs a link — `<a>` inside still gets the prose link
  style), `bleed` (default
  `prose`), `priority` (first above-the-fold image only).
- `Gallery` — 2 or 3 images side by side. `columns`: `2` (default) | `3`.
  `bleed` defaults to `wide`.

Rendered inside MDX entries in `content/`, on `/blog/[slug]`. Bleed widths
are in [layout.md](layout.md#image-bleed-decided-for-prose-and-wide).

Alt text: always pass `alt` for images that carry information. `caption`
doubles as alt when `alt` is absent. Decorative images pass `alt=""`
deliberately. Images are always `rounded-xl` on `bg-muted` with a blur
placeholder — never override with `className`.

```mdx
<!-- Correct -->
<Figure src="flow.png" alt="Old vs new checkout flow" bleed="wide" />

<!-- Incorrect — bypasses the loader: no blur, no dimensions, layout shift -->
![Old vs new checkout flow](./images/flow.png)
```

## IconCircle (Decided)

`components/icon-circle.tsx`. A 48px `bg-muted rounded-full` circle around a
24px Phosphor icon, from the Figma "Blog" back and prev/next controls. Visual
only — wrap it in the `Link`, and give an icon-only link an `aria-label`.

```tsx
// Correct — app/blog/[slug]/page.tsx
<Link href="/" aria-label="Back to home" className="inline-flex rounded-full …">
  <IconCircle icon={ArrowLeftIcon} />
</Link>

// Incorrect — a hand-rolled circle, and no accessible name
<Link href="/" className="bg-muted rounded-full p-3"><ArrowLeftIcon /></Link>
```

## PostNav (Decided)

`components/content/post-nav.tsx`. The older/newer row at the foot of a post:
older on the left with `ArrowLeftIcon`, newer on the right with
`ArrowRightIcon`, each one quiet link around an `IconCircle` and the title.
Feed it `getAdjacentPosts(slug)` from `lib/content.ts`; a missing side is left
empty, and it renders nothing when both are missing.

## Home writing rows

Inline in `app/page.tsx`: date left (home metadata style), title right,
`py-3` on the row, no dividers. Linked rows get the `bg-muted` hover panel and
arrow (see linked rows in [links.md](links.md)); the arrow is `sm`+ only,
because below that the title is left-aligned and there's no hover. A row with an `href` is one `Link` (the linked-row pattern in
[links.md](links.md)); rows without one stay plain text until their post
exists. Use this row, not a new one, for any dated list on the home page.
Linked rows carry `data-cursor-text="Read"` for the `CustomCursor` label.
"Selected work" cards pass `cursorText="Open case study"` to `WorkCard`.

## CustomCursor (Decided)

`components/custom-cursor.tsx`, mounted once in `app/layout.tsx`, after
rachelchen.tech. A sharp `bg-link` square replaces the system cursor
(`html.has-custom-cursor` in `globals.css` sets `cursor: none` everywhere):

- Resting: 14×14, centred on the pointer.
- Over anything clickable (`a[href]`, `button`, `[role=button]`, form
  controls, `[data-cursor-text]`): 8×8. Size changes ease over 120ms.
- Over selectable text or a text field: a 3×20 caret, snapping in. Leaving
  text waits 90ms so the gaps between words don't flicker it.
- Pressed: `scale(0.75)` over 100ms, unless a label is showing.
- `data-cursor-text="…"` on an element types that label out beside the square
  (`text-link`, mono, uppercase, `text-sm`, 10px gap) on an ease-out over at most 160ms,
  and deletes it the same way on exit. Keep labels to one short verb.
- Over an `.inverted` band (the footer) it inverts too: the dark-mode blue
  on a light page, the light-mode blue on a dark one.

Only for `(hover: hover) and (pointer: fine)` wider than 768px. On touch,
narrow screens, or reduced motion it renders nothing and the system cursor
stays. Rachel's link-preview cards (OG images on external links) were not
ported. It is link blue — one of the two non-link uses (see
[color.md](color.md)).

## NoidaTime

`components/noida-time.tsx`. Live Asia/Kolkata clock, `tabular-nums`,
lowercase `10:25pm`, plus a muted guess at what Yash is doing, from the
`weekday` / `weekend` schedules in the file. `SiteFooter` only.

## SiteFooter (Decided)

`components/site-footer.tsx`. A full-bleed band after the last home `Container`,
modelled on emmiwu.com's footer: three columns at `sm` (one stacked column
below) inside `Container size="home"` — `NoidaTime`, then "Say hi" (Email,
LinkedIn, Resumé) and "Page" (Work, Writing, About) as labelled `nav`s, all
`text-sm`. The clock and the column labels are mono uppercase; the links are
sans (`font-sans normal-case`), capitalised as written. Labels are foreground; links are muted and go to
foreground on hover (the quiet link, inverted — see
[links.md](links.md#quiet-link-decided)).

It is always the opposite of the page: the `inverted` class on the `<footer>`
gives the band the other theme's tokens (dark on a light page, light on a
dark one), so it uses `bg-background` / `text-foreground` with no raw colour
and needs no border in either theme. Home only for now; when inner
pages get a footer, use this one.

```tsx
// Correct — app/page.tsx, after the Container
</Container>
<SiteFooter />

// Incorrect — a second footer, or the band rebuilt with raw colours
<footer className="bg-neutral-950 text-white">…</footer>
```

## CopyEmail + Tooltip

`components/copy-email.tsx`. The footer's "Email": a quiet-link button, not
`mailto:`. Hover: "Click to copy"; click copies `site.social.email` and the
same bubble morphs (the `ProfessionPill` label swap, 200ms colour fade) into a
green `bg-success` "✓ Copied" until the pointer leaves (1.5s on touch).
Falls back to the mail app if copying fails. Bubble: shadcn
`components/ui/tooltip.tsx` plus an `arrowClassName` prop; wrap each use in a
`TooltipProvider` and add `motion-reduce:animate-none` to `TooltipContent`.
`className` replaces the default hover treatment (the footer passes the
inverted quiet link plus `uppercase`, since Preflight resets
`text-transform` on buttons).

## Lists

Every `ul`/`ol` without bullets gets `role="list"` — Tailwind removes
`list-style`, and Safari then stops announcing it as a list. `RevealGroup`
adds it automatically; hand-written lists (the `SiteFooter` columns) set it
explicitly. Prose lists keep their bullets and don't need it.

```tsx
// Correct — app/page.tsx
<ul role="list">

// Incorrect — announced as plain text in Safari
<ul>
```

## Focus

Custom focusable elements use
`focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none`
(add `focus-visible:ring-offset-4` on image cards; a row that is one link
gets `-mx-3 px-3 rounded-lg` so the ring clears the text while the text stays
on the column edge). Never remove focus styling
without replacing it.
