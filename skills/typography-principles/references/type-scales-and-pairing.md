# Modular scales, pairings and optical size guide

Deep-dive companion to [SKILL.md](../SKILL.md). Load when selecting a modular scale ratio, pairing typefaces, configuring fluid responsive headings, or setting up Tailwind v4 typography tokens.

## 1. Choosing a modular scale ratio

Anchor every web scale at `16px` (`1rem`) minimum body size. Pick one ratio based on viewport density and content type, or run `node scripts/audit-typography.mjs --scale 16 <ratio>`.

| Ratio | Name | Steps from `16px` (`px`, rounded) | Best suited for |
| :--- | :--- | :--- | :--- |
| `1.125` | Major Second | `16, 18, 20, 23, 26, 29` | Dense dashboards, data tables, mobile-first tools |
| `1.200` | Minor Third | `16, 19, 23, 28, 33, 40` | General SaaS web apps, documentation, admin panels |
| `1.250` | Major Third | `16, 20, 25, 31, 39, 49` | Balanced default for product apps and marketing pages |
| `1.333` | Perfect Fourth | `16, 21, 28, 38, 51, 67` | Editorial sites, hero-driven landing pages |

## 2. Single-family vs. contrasting pairings

### Single-family systems (recommended default)
One multi-weight family eliminates visual clash and cuts font payload. Choose families with generous x-height and crisp tabular numerals:
- **Neutral product UI:** `Inter` (`400`, `600`, `700`) with `font-feature-settings: "cv02", "cv03", "cv04", "cv11"` optional.
- **Technical / developer tools:** `IBM Plex Sans` (`400`, `500`, `700`) + `IBM Plex Mono` for code blocks only.
- **Editorial / humanist clarity:** `Source Sans 3` (`400`, `600`, `700`).

### Two-family pairings (high structural contrast only)
Pair only when headline and body play visibly different roles. Never pair two near-identical sans serifs (e.g., Inter + Roboto, Open Sans + Lato).

| Headline typeface | Body typeface | Why it works |
| :--- | :--- | :--- |
| `Newsreader` (optical serif) | `Inter` (neo-grotesque sans) | Sharp serif vs. clean sans contrast; both carry strong legibility. |
| `Fraunces` (soft Display serif, `>= 31px`) | `Plus Jakarta Sans` or `Inter` | Expressive display warmth anchored by calm, readable UI body copy. |
| `IBM Plex Serif` | `IBM Plex Sans` | Shared proportions and x-height within a superfamily, distinct terminal contrast. |

## 3. Optical sizes (Display vs. Text cuts)

When a variable font supports `opsz` (`font-optical-sizing: auto`), keep it enabled so strokes thicken at small sizes and refine at large sizes. For static font files:
- **Display cuts (`>= 31px`):** Tighter default tracking, higher stroke contrast, refined hairlines. Never use below `24px`.
- **Text cuts (`12px`-`24px`):** Taller x-height, sturdier hairlines, wider sidebearings and open counters (`a`, `e`, `c`, `s`).

## 4. Responsive headings without breaking the scale

Use `clamp()` only on display/hero tiers (`h1`, `display`) so mobile viewports stay readable while desktop keeps impact. Never shrink body text below `16px` (`1rem`).

```css
:root {
  --text-body: 1rem;                           /* Fixed >= 16px */
  --text-h2: clamp(1.5625rem, 2.2vw, 1.9375rem); /* 25px -> 31px */
  --text-h1: clamp(1.9375rem, 3.2vw, 2.4375rem); /* 31px -> 39px */
  --text-display: clamp(2.4375rem, 4.5vw, 3.0625rem); /* 39px -> 49px */
}
```

## 5. Tailwind CSS v4 `@theme` template

```css
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-sans);
  --font-display: var(--font-display);

  --text-label-caps: var(--text-label-caps);
  --text-body: var(--text-body);
  --text-lg: var(--text-lg);
  --text-h3: var(--text-h3);
  --text-h2: var(--text-h2);
  --text-h1: var(--text-h1);
  --text-display: var(--text-display);
}
```
