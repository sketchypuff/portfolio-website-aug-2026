# Typography

Fonts: Slussen (`font-sans`, default) and Slussen Mono (`font-mono`), both
by Blaze Type, loaded with `next/font/local` from `app/fonts/` in
`app/layout.tsx`, with `antialiased` on `<html>`. No other families. Only the
weights in use are loaded: 400–700 for both, plus italics for Slussen (mono is
never italic).

**The files in `app/fonts/` are Blaze Type's trial OTFs.** The trial license
is for testing, not a live site: before this deploys, buy the web license and
replace them with the licensed WOFF2 files (same weights; update the paths in
`app/layout.tsx`).

Mono means "metadata or label" — dates, company names, the footer's column
labels and clock, code.
Never set prose or titles in mono.

## Home scale (Decided — from Figma)

Set once on the home `Container`: `text-base leading-snug font-medium`.
Children inherit; don't restate them.

| Role | Classes | Example |
| --- | --- | --- |
| Body, titles, links | inherited: 16px, medium, `leading-snug` | work card title |
| Intro (set on the `header`) | `text-xl leading-[1.3] tracking-[-0.034em]` (20/26, medium) | — |
| Intro main line | `h1`, inherits the above | "Hi, I’m Yash Shenai!" |
| Intro sublines | one `p`, `text-muted-foreground`, lines split with `<br />`, no gap | "Product Designer 2 at Microsoft" |
| Section label | `SectionLabel` (sans, `text-xl leading-[1.3] tracking-[-0.034em]`, medium, sentence case) | Selected work |
| Metadata | `text-muted-foreground font-mono text-sm uppercase` | MICROSOFT, 14 AUG 2025 |

The intro (headline and paragraph) is set to match the intro on
omnagarkar.com, which also uses Slussen: medium 20px, 26px leading, −0.034em
tracking (−0.68px at 20px). The headline is told apart from the paragraph by
color only (`foreground` vs `muted-foreground`), not weight. Like Om's, the
lines stack with no gap between them. Section labels are set exactly like the
intro's main line: 20px medium, same leading and tracking. Everything else on home is
16px or 14px; hierarchy there comes from weight and case, not size. Do not
add any other larger size to home. The one
exception is the `Playground` word (`text-[clamp(56px,11vw,120px)]`,
semibold, `tracking-[-0.04em]`), a display word, not a heading level.

## Post page (Decided — Figma "Blog", node `1132:2209`)

The page wrapper in `app/blog/[slug]/page.tsx` sets `font-medium`; every size
below is medium unless it says bold or regular. The header lives in that page; the body
comes from the `prose` map in `components/content/mdx.tsx`. Tune the body there;
never restyle prose elements at a call site.

| Element | Classes | Notes |
| --- | --- | --- |
| Title `h1` | `text-2xl font-bold` | 24px at every width (from Yash; Figma had 36/40). No `text-balance` |
| Subtitle (`summary`) | `text-2xl text-muted-foreground` | Figma black 40% → muted. No `text-pretty` |
| Meta | `text-2xl` | `6 min. read • 15 Aug, 2026` |
| `p`, `ul`, `ol` | `text-xl leading-8 font-normal` (20/32, regular) | `my-6`; consecutive `p` get `mt-8` (one blank line) |
| `ol` numbers | `font-mono text-muted-foreground` | hang 2px left of the text, text at `pl-[50px]` |
| `h2` | `text-2xl font-bold` | `mt-20 mb-6` — 80px before a section, 24px inside. No `text-balance` |
| `strong` | `font-semibold` | not in Figma; semibold against the regular body (from Yash) |
| `blockquote` | `text-xl leading-8 italic text-muted-foreground` | matches body size |
| `h3`, `code`, `pre`, `table` | — | **Provisional**: not in the frame; only re-scaled to sit with 20px body |
| `figcaption` | `text-sm` | muted, `leading-relaxed`, centered (`text-center text-balance`, from Yash) |

Figma sets body and meta at black 80%; they use `foreground` instead, so the
site keeps two text levels (decided 2026-09-27).

## Rules

- **Floor is 12px** (`text-xs`). Never use `text-[11px]` or smaller.
- **Sizes in use:** `text-xs`, `text-sm`, `text-base` (home), `text-xl` (home
  intro and `SectionLabel`), and on the post page `text-xl` (body, `h3`), `text-2xl` (`h2`, title, subtitle,
  meta). Nothing else exists.
- **Weights in use:** medium (500) default, regular (400) only for post
  paragraphs and lists, semibold (600) for post `strong`,
  bold (700) for post headings. Never `font-light` or `font-black`.
- Site pages use default tracking. No `tracking-tight` on page content. The
  exceptions are `tracking-[-0.034em]` on 20px home text (the intro and
  `SectionLabel`) and the `Playground` display word.
- Numbers that update in place (the clock) use `tabular-nums`.
- Use real typographic characters in copy: `’` `“ ”` `—` `é` (as in "resumé").

```tsx
// Correct — home metadata, from app/page.tsx
<time className="text-muted-foreground shrink-0 font-mono text-sm uppercase">…</time>

// Incorrect — smaller size and no uppercase: not the home metadata style
<time className="text-muted-foreground font-mono text-xs">…</time>
```
