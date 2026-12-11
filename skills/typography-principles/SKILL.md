---
name: typography-principles
description: Primary rulebook for UI and web typography, covering typeface anatomy, optical alignment, leading, tracking, line length, modular type scales, font pairing, and fine details like tabular numerals and widow control. Use when choosing or pairing typefaces, defining modular type scales, setting CSS/Tailwind/Figma typography tokens, styling hierarchy or numeric tables, or auditing web typography. Do not use for color palettes, dark mode surfaces, or color token architecture (use color-design).
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent.
metadata:
  author: JPacoch
  version: "1.0.0"
  repository: https://github.com/JPacoch/design-skills
  category: ui-design
  keywords: "typography, type-scale, fonts, pairing, line-height, readability, tabular-nums, css, tailwind, figma, ui-design"
---

# Typography rulebook

Apply these rules whenever designing, coding, tokenizing, or auditing web and product typography.

## References and tools

- Read `references/patterns-and-checklist.md` for concrete before/after UI patterns, the 1.25 modular scale table, CSS/Tailwind/Figma token maps, actionable CSS snippets, and the pre-handoff audit checklist.
- Read `references/type-scales-and-pairing.md` for modular ratio presets, curated font pairings, Display vs. Text optical cut guidance, fluid scale clamps, and Tailwind v4 `@theme` templates.
- Run `node scripts/audit-typography.mjs --scale 16 1.25` to generate a modular type scale, or `node scripts/audit-typography.mjs [--json] <path>` to scan CSS/HTML/JSX/TSX files for typography anti-patterns.

## Core principles

### 1. Anatomy and type selection
- **Distinguish typeface from font:** A *typeface* is the overall family design (e.g., Helvetica); a *font* is a specific weight or style cut (e.g., Helvetica Bold).
- **Choose serif vs. sans serif by tone, not myth:** Serifs (small strokes at letter ends) feel traditional or editorial; sans serifs (clean ends) feel modern and clean. Neither is inherently better.
- **Align to baseline or cap height, not bounding boxes:** Align text beside labels, inputs, or controls on the **baseline**, and align inline icons to **cap height** rather than raw line-box edges.
- **Prioritize taller x-height for small UI text:** Lowercase `x`-height determines perceived size. Taller x-heights read better at small UI sizes even at the exact same `px` value.
- **Respect ascenders and descenders:** Account for tall ascenders (`b, d, h`) and deep descenders (`g, p, y`) when tightening line height so adjacent lines never collide or feel cramped.

### 2. Spacing (highest-leverage fixes)
- **Track ALL CAPS only and leave body text at `0`:** Keep body `letter-spacing` at `0` (default). For short **ALL CAPS** labels, add **+5% to +10%** tracking (`0.05em`-`0.1em`) so capitals can breathe.
- **Kern display type by eye:** Check awkward letter pairs (`AV`, `To`, `Ty`) manually on logos and large display headlines; rely on built-in font metrics (`font-kerning: normal`) for body copy.
- **Set deliberate leading (`line-height`):**
  - Body text and paragraphs: **1.4-1.6x** font size (`1.5` / `150%` sweet spot).
  - Large display headlines: **1.1-1.2x** font size so multi-line headings stay connected.
- **Constrain line length (measure) to 45-75 characters:** Target ~`65ch` by capping container `max-width` on wide screens (`max-width: 65ch` / Tailwind `max-w-prose`). Lines under ~30 chars feel choppy; lines over ~95 chars cause the eye to lose its place.
- **Default to left-aligned text:** Left-align all paragraphs and UI copy. Center only short headlines, never paragraphs. Avoid justified text on the web (it creates awkward rivers and gaps).

### 3. Size, hierarchy and accessibility
- **Set body text to 16px minimum:** Never drop main web reading copy below `16px` (`1rem`).
- **Use a fixed modular type scale:** Derive every size from a fixed ratio (e.g., `1.25` from `16px` -> `16, 20, 25, 31, 39, 49px`) instead of arbitrary `px` values.
- **Limit to 2-3 weights per project:** Use Regular (`400`) for body copy, Medium/Semibold (`500`/`600`) for labels and UI controls, and Bold (`700`) for headlines.
- **Build hierarchy with the fewest levers needed:** Combine size, weight, color, and space deliberately. Often size alone establishes clear reading order (e.g., on a pricing card: subtle plan name, large price, muted description, clear CTA).
- **Enforce >= 4.5:1 contrast (WCAG AA):** Require at least `4.5:1` contrast on all body copy and UI labels; reject low-contrast light grey on white.

### 4. Choosing and pairing
- **Start with one versatile type family:** A single well-built family with multiple weights and styles can carry an entire product or brand.
- **Pair only with clear contrast:** When using two typefaces (headline + body), ensure distinct contrast (e.g., serif + sans serif). Never pair two near-identical sans serifs; it looks like a mistake.
- **Match optical cuts to size:** Use **Display** cuts only at large sizes (delicate hairlines fade when small). Use **Text** cuts (sturdier strokes, open spacing) for body and small UI reading.

### 5. Fine details
- **Prevent widows and orphans:** Avoid single trailing words on the last line (widows) or isolated lines at the top of a column (orphans), especially in headlines (`text-wrap: balance`, manual breaks, or copy edits).
- **Enable tabular figures for numeric UI:** Apply `font-variant-numeric: tabular-nums` (Tailwind `tabular-nums`) to prices, tables, timers, and dashboards so digits align vertically.
- **Use hanging punctuation on editorial quotes:** Hang quotation marks and bullets outside the text edge on pull quotes and editorial blocks (`hanging-punctuation: first last` when supported).
- **Apply optical edge alignment:** Nudge round letters (`O`, `C`) and punctuation slightly past mathematical edges when aligning display type.
- **Default to Sentence case:** Use **Sentence case** for UI labels, buttons, and headings. Use **Title Case** sparingly for formal contexts. Reserve **ALL CAPS** for short tracked labels, never paragraphs.

## Execution workflows

### Mode 1: Create - Type system and token generation
When asked to define a typography system, scale, or token set, output all five deliverables:
1. **Family and weight budget:** Specify 1 core typeface family (or 2 clearly contrasting families) and 2-3 explicit weights (`400`, `500`/`600`, `700`), noting Display vs. Text optical cuts.
2. **Modular type scale:** Provide a ratio-based scale anchored at `16px` (`1rem`, generated with `scripts/audit-typography.mjs --scale`) with paired `line-height` and `letter-spacing`.
3. **Measure and alignment rules:** Define container caps (`45-75ch` / `max-w-prose`), left-alignment default, and Sentence case rules.
4. **Semantic typography tokens:** Output role-based CSS custom properties, Tailwind utilities, or Figma text styles.
5. **Fine-detail rules:** Include `tabular-nums` for numeric components, `text-wrap: balance` for headings, and >= `4.5:1` contrast confirmation.

### Mode 2: Create - UI implementation (HTML/CSS/Tailwind/React)
1. Consume modular scale tokens (`rem`) instead of scattering ad-hoc `px` font sizes.
2. Cap every prose or description container at `45-75ch` (`max-w-prose`) with `1.4-1.6` line-height and left alignment.
3. Apply `1.1-1.2` line-height and `text-wrap: balance` to multi-line headings; keep body `letter-spacing` at `0` and add `0.05em-0.1em` tracking strictly to short ALL CAPS labels.
4. Apply `tabular-nums` to all prices, counters, timers, KPI cards, and table columns.
5. Align inline text and icons by baseline or cap height, use Sentence case by default, and keep all body and label contrast >= `4.5:1`.

### Mode 3: Audit - Design and code review
1. Run `node scripts/audit-typography.mjs <target>` when reviewing source files, then inspect against the 9-point cheatsheet and `references/patterns-and-checklist.md`.
2. Prioritize findings by reader impact:
   - **P0 (Readability and contrast failures):** Body copy `< 16px`, contrast `< 4.5:1`, unconstrained measure (`> 75ch` or `< 45ch`), or body leading outside `1.4-1.6x`.
   - **P1 (Hierarchy, spacing and pairing errors):** Random non-scale sizes, `> 3` weights, near-identical paired sans serifs, centered/justified paragraphs, untracked ALL CAPS labels, or loose headline leading (`> 1.25x`).
   - **P2 (Fine detail and optical gaps):** Missing `tabular-nums` on numbers, headline widows/orphans, bounding-box icon misalignment, Display cut at body size, or Title Case/ALL CAPS misuse.
3. Cite the exact selector, component, or token and provide a concrete CSS/Tailwind replacement.

## Anti-patterns (reject immediately)
- Body copy below `16px` or low-contrast light-grey text (`< 4.5:1`) on white backgrounds.
- Full-width paragraphs spanning 95+ characters without a `max-width` (`65ch`) cap.
- Multi-line paragraphs centered or justified on the web.
- Arbitrary one-off font sizes (`13px`, `15px`, `17px`, `22px`, `29px`) outside a modular scale.
- Four or more font weights, or two nearly identical sans serifs paired together.
- Positive tracking applied to body copy, or ALL CAPS labels left at `0` tracking.
- ALL CAPS used for sentences or paragraphs instead of short labels.
- Display cuts shrunk to `14px`-`16px` where hairline strokes fade.
- Proportional (non-tabular) numbers in pricing tables, dashboards, or live timers.

## Quick-reference cheatsheet
- 1 typeface family, 2-3 weights
- Body text >= 16px
- Line height: 1.4-1.6x (body), 1.1-1.2x (headlines)
- Line length: 45-75 characters (`max-width` capped)
- Modular type scale (no random sizes)
- Extra tracking (+5-10%) on ALL CAPS labels only
- Contrast >= 4.5:1 (WCAG AA)
- Left-align paragraphs
- `tabular-nums` for numbers in tables/UI
