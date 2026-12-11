# Typography patterns, scales and audit checklist

Reference companion to [SKILL.md](../SKILL.md). Use these concrete before/after patterns, modular scale tables, semantic CSS/Tailwind/Figma token maps, actionable CSS snippets, and prioritized audit checks when designing type systems, coding UI, or reviewing interfaces.

## 1. Concrete before / after UI patterns

### Pattern A: Establish hierarchy with minimal levers (pricing card)
| Element | Before (Flat and unstructured) | After (Clear reading order) |
| :--- | :--- | :--- |
| Plan name | `16px` bold ALL CAPS centered, competing with price. | `14px`-`16px` Semibold (`600`), Sentence case (`Pro plan`), secondary text color. |
| Price | `20px` regular proportional digits (`$49/mo`), barely larger than copy. | `39px` Bold (`700`), `line-height: 1.1`, `tabular-nums` (`$49`) + baseline-aligned muted `/month`. |
| Description | `14px` light grey (`#9CA3AF`, `< 4.5:1`), 95+ chars wide, justified. | `16px` Regular (`400`), `line-height: 1.5`, readable secondary neutral (`>= 4.5:1`), left-aligned, capped at `65ch`. |
| Primary CTA | `16px` ALL CAPS with default `0` tracking (`GET STARTED`). | `16px` Medium (`500`), Sentence case (`Start free trial`), high-contrast label. |

### Pattern B: Constrain measure and tune leading
| Before (Avoid) | After (Use) |
| :--- | :--- |
| Article paragraph spanning a `1440px` container (~120 chars/line) at `14px` with `line-height: 1.2` where the eye loses track on return sweep and ascenders/descenders crowd together. | Body copy at `16px` (`1rem`), `line-height: 1.5` (`24px`), capped via `max-width: 65ch` (45-75 chars/line) and `text-align: left`. |
| Narrow `24ch` sidebar blurb (~25-30 chars/line) forcing jagged breaks every 3 words. | Widen container to at least `45ch` or condense into scannable bullet items. |
| Multi-line `49px` hero headline inheriting `line-height: 1.6`, causing lines to float apart. | Tighten display headline to `line-height: 1.15` with `text-wrap: balance` so lines stay connected. |

### Pattern C: Tracking, alignment and case discipline
- **Before:** Body copy given `letter-spacing: 0.04em`; section kicker `FEATURES` left at `letter-spacing: 0`; multi-line onboarding paragraph centered (`text-align: center`) or justified (`text-align: justify`).
- **After:** Body text stays at `letter-spacing: 0`; short ALL CAPS label `FEATURES` gets `letter-spacing: 0.08em` (+8%); paragraphs are strictly `text-align: left` in Sentence case; centering is restricted to short 1-2 line hero titles.

### Pattern D: Intentional pairing and optical cuts
- **Before:** Pairing Inter for headings with Roboto or Open Sans for body copy (two near-identical sans serifs that look accidental), or shrinking a high-contrast Serif Display cut down to `14px` UI labels where hairlines fade.
- **After:** Run **one** strong multi-weight family (`Inter` or `IBM Plex Sans` in `400`, `600`, `700`) across the entire product, or pair with unmistakable contrast (e.g., `Newsreader` or `Fraunces` editorial serif for headlines + `Inter` Text cut for body). Use Display cuts only at `>= 31px` and Text cuts (sturdier strokes, taller x-height) for `16px` body and small UI.

### Pattern E: Fine details (tabular figures, widows, alignment and quotes)
- **Before:** Dashboard revenue column uses proportional numerals (`$1,111.00` vs `$8,888.00` misalign); hero heading ends with a single trailing word on line 3; inline icon centers to the full line box rather than cap height; pull quote aligns opening `"` flush with the text edge, indenting the first letter.
- **After:** Numeric cells use `font-variant-numeric: tabular-nums`; headings use `text-wrap: balance` (or copy edits) to eliminate widows/orphans; inline icons align optically to cap height and mixed-size text locks to `align-items: baseline`; pull quotes apply `hanging-punctuation: first last` and slight optical overhang on curved display glyphs (`O`).

## 2. Modular type scale and anatomy reference

### Fixed modular scale (`1.25` Major Third from `16px`)
Derive all sizes from the scale rather than inventing arbitrary sizes (`15px`, `17px`, `22px`, `29px`). Limit the system to **2-3 weights**: Regular (`400`), Medium/Semibold (`500`/`600`), and Bold (`700`).

| Token | Scale step | Size (`px` / `rem`) | Line height | Tracking | Weight | Role |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-label-caps` | Utility | `12px` / `0.75rem` | `1.3` | `+0.08em` | `600` (Semibold) | Short ALL CAPS kickers/eyebrows only (never body) |
| `--text-body` | `1.25^0` (Base) | `16px` / `1rem` | `1.5` | `0` | `400` (Regular) | Minimum web body copy, form inputs, descriptions |
| `--text-lg` | `1.25^1` | `20px` / `1.25rem` | `1.45` | `0` | `400` / `600` | Lead paragraphs, card titles (`h4`) |
| `--text-h3` | `1.25^2` | `25px` / `1.5625rem` | `1.25` | `-0.01em` | `600` (Semibold) | Subsection headings (`h3`) |
| `--text-h2` | `1.25^3` | `31px` / `1.9375rem` | `1.2` | `-0.015em` | `700` (Bold) | Section headings (`h2`) |
| `--text-h1` | `1.25^4` | `39px` / `2.4375rem` | `1.15` | `-0.02em` | `700` (Bold) | Page titles (`h1`), prominent pricing figures |
| `--text-display` | `1.25^5` | `49px` / `3.0625rem` | `1.1` | `-0.025em` | `700` (Bold) | Hero display headlines (manual kerning check on `AV`, `To`, `Ty`) |

> **Optical note:** Slight negative tracking (`-0.01em` to `-0.025em`) tightens large display cuts cleanly, while body copy always remains at `0`.

### Anatomy and alignment reference
| Metric | Definition | Practical UI rule |
| :--- | :--- | :--- |
| **Baseline** | Invisible line on which letters sit | Align mixed-size text (e.g., `$49` + `/month`, label + input text) using `align-items: baseline`, never bounding-box edges. |
| **Cap height** | Height of flat uppercase letters (`H`, `I`) | Size and vertically align inline icons relative to cap height (`1cap`), not full line-box height. |
| **X-height** | Height of lowercase `x` | Prefer typefaces with generous x-height (e.g., Inter, IBM Plex Sans, Source Sans) for dense UI and small labels. |
| **Ascenders / descenders** | Strokes above x-height (`b, d, h`) and below baseline (`g, p, y`) | Verify multi-line text never lets descenders collide with the next line's ascenders (keep headlines `>= 1.1` and body `>= 1.4`). |

## 3. Semantic typography token map (CSS / Tailwind / Figma)

### CSS custom properties reference
```css
:root {
  /* Families: 1 versatile family (or 2 clearly contrasting: serif + sans) */
  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-display: "Newsreader", Georgia, serif;

  /* Weight budget: strict 3-weight cap */
  --weight-regular: 400;
  --weight-semibold: 600;
  --weight-bold: 700;

  /* Modular type scale (1.25 ratio from 16px base) */
  --text-label-caps: 0.75rem;   /* 12px: short tracked labels only */
  --text-body: 1rem;            /* 16px: minimum body size */
  --text-lg: 1.25rem;           /* 20px */
  --text-h3: 1.5625rem;         /* 25px */
  --text-h2: 1.9375rem;         /* 31px */
  --text-h1: 2.4375rem;         /* 39px */
  --text-display: 3.0625rem;    /* 49px */

  /* Leading (line height) */
  --leading-display: 1.1;       /* 1.1-1.2x for large headlines */
  --leading-heading: 1.2;
  --leading-body: 1.5;          /* 1.4-1.6x for body copy */

  /* Tracking (letter spacing) */
  --tracking-body: 0;           /* Always 0 for body paragraphs */
  --tracking-caps: 0.08em;      /* +5% to +10% for short ALL CAPS labels */

  /* Measure (45-75ch comfortable reading width) */
  --measure-narrow: 45ch;
  --measure-prose: 65ch;
  --measure-max: 75ch;
}
```

### Semantic role cross-walk (CSS / Tailwind / Figma)
| Semantic role | CSS variable / property | Tailwind utility | Figma text style |
| :--- | :--- | :--- | :--- |
| Body paragraph | `--text-body` / `--leading-body` / `--measure-prose` | `text-base leading-normal max-w-prose text-left` | `Body / Regular` |
| Lead / Card title | `--text-lg` / `--weight-semibold` | `text-xl font-semibold leading-snug` | `Title / Card` |
| Section heading | `--text-h2` / `--leading-heading` / `--weight-bold` | `text-[1.9375rem] leading-[1.2] font-bold text-balance` | `Heading / H2` |
| Hero display | `--text-display` / `--leading-display` | `text-[3.0625rem] leading-[1.1] font-bold text-balance` | `Display / Hero` |
| Short ALL CAPS label | `--text-label-caps` / `--tracking-caps` | `text-xs font-semibold uppercase tracking-[0.08em]` | `Label / Caps` |
| Numeric UI / Table | `font-variant-numeric: tabular-nums` | `tabular-nums text-right` | `Body / Tabular` |

## 4. Actionable CSS implementation snippets

### Readable prose and balanced headlines
```css
.prose {
  font-family: var(--font-sans);
  font-size: var(--text-body);        /* >= 16px */
  font-weight: var(--weight-regular);
  line-height: var(--leading-body);   /* 1.5 (within 1.4-1.6x) */
  letter-spacing: var(--tracking-body);
  max-width: var(--measure-prose);    /* ~65ch (45-75 chars) */
  text-align: left;                   /* Never justified */
  font-kerning: normal;
}

.heading-display {
  font-family: var(--font-display);
  font-size: var(--text-display);
  font-weight: var(--weight-bold);
  line-height: var(--leading-display); /* 1.1-1.2x */
  text-wrap: balance;                  /* Prevents headline widows */
}
```

### Short ALL CAPS labels, tabular numbers and pull quotes
```css
.label-caps {
  font-size: var(--text-label-caps);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: var(--tracking-caps); /* +5% to +10% */
}

.numeric-cell {
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.pull-quote {
  hanging-punctuation: first last;
  max-width: var(--measure-narrow);
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 0.25rem;
}

.inline-label {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
}
.inline-label svg {
  width: 1cap;
  height: 1cap;
}
```

## 5. Pre-handoff and design audit checklist

Run this checklist before shipping a design, token file, or UI PR. Fix **P0** issues first.

### P0: Readability and accessibility (blockers)
- [ ] **Body text >= 16px:** All primary web reading text is at least `16px` (`1rem`).
- [ ] **Contrast >= 4.5:1 (WCAG AA):** Every paragraph, caption, label, and muted description meets `4.5:1` against its actual background surface.
- [ ] **Measure capped at 45-75 characters:** Every paragraph and text block has an explicit `max-width` (`~65ch` / `max-w-prose`) on wide viewports (no 95+ char lines and no choppy ~30 char columns).
- [ ] **Body line-height in 1.4-1.6x:** Paragraphs have comfortable leading (sweet spot `1.5`) with zero ascender/descender collisions.

### P1: Hierarchy, spacing and pairing
- [ ] **Modular type scale enforced:** All font sizes map to a fixed ratio scale (e.g., `1.25` from `16px`: `16, 20, 25, 31, 39, 49px`) with zero arbitrary sizes.
- [ ] **Family and weight budget respected:** Uses 1 versatile typeface family (or 2 clearly contrasting families like serif + sans serif, never two near-identical sans serifs) and at most 2-3 weights (`Regular`, `Medium/Semibold`, `Bold`).
- [ ] **Headline leading tightened to 1.1-1.2x:** Multi-line display and section headings stay visually connected.
- [ ] **Left-aligned paragraphs:** Body text is left-aligned (never justified; centering reserved strictly for short headlines).
- [ ] **Tracking discipline:** Body text `letter-spacing` is `0`; short ALL CAPS labels carry `+5%` to `+10%` (`0.05em`-`0.1em`) tracking.
- [ ] **Minimal hierarchy levers:** Clear reading order achieved with size, weight, color, and space without over-styling every element.

### P2: Optical craft and fine details
- [ ] **Tabular figures enabled:** Prices, tables, timers, and dashboard counters apply `font-variant-numeric: tabular-nums`.
- [ ] **No widows or orphans:** Headlines and editorial callouts avoid single trailing words (`text-wrap: balance`, manual breaks, or copy tweaks).
- [ ] **Baseline and optical alignment:** Mixed-size text locks to the baseline, icons align to cap height, and large display rounds (`O`) or quotes overhang slightly where appropriate.
- [ ] **Display vs. Text cuts and kerning:** Display cuts appear only at large sizes (with manual pair checks for `AV`, `To`, `Ty`); Text cuts with healthy x-height serve body and small UI.
- [ ] **Hanging punctuation and Sentence case:** Editorial pull quotes hang punctuation where supported; UI defaults to Sentence case (ALL CAPS never used for sentences or paragraphs).
