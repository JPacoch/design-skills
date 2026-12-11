---
name: color-design
description: Primary rulebook for UI and product color design, covering 60-30-10 palettes, 50-900 tonal scales, semantic design tokens, interactive states, intentional dark mode, WCAG contrast, and visual craft. Use when generating UI layouts, building color palettes, defining CSS/Tailwind/Figma color tokens, designing dark mode, or auditing existing interface colors. Do not use for typefaces, type scales, line length, or typographic spacing (use typography-principles).
license: MIT
compatibility: Works with any Agent Skills-compatible coding agent.
metadata:
  author: JPacoch
  version: "1.0.0"
  repository: https://github.com/JPacoch/design-skills
  category: ui-design
  keywords: "color, palette, design-tokens, dark-mode, contrast, wcag, accessibility, css, tailwind, figma, ui-design"
---

# Color design rulebook

Apply these rules whenever designing, coding, theming, or auditing product interface colors.

## References and tools

- Read `references/patterns-and-checklist.md` for concrete before/after patterns, the verified 50-900 blue scale, semantic CSS/Tailwind/Figma tokens, the five-state matrix, and the pre-handoff audit checklist.
- Read `references/dark-mode-and-tokens.md` for dark-mode elevation steps, saturation dial-back, OKLCH perceptual lightness guidance, and Tailwind v4 / Figma token templates.
- Run `node scripts/audit-color.mjs --contrast <fg> <bg>` to compute exact WCAG 2.1 contrast ratios, `--scale <hex>` to draft a 50-900 tonal scale, or `node scripts/audit-color.mjs [--json] <path>` to scan CSS/HTML/JSX/TSX files for color anti-patterns.

## Core principles

### 1. Visual restraint and hierarchy
- **Mute most colors:** Keep most of the interface neutral and quiet. Reserve vivid, saturated color strictly for moments that demand attention (such as the primary CTA). Never let page backgrounds, metric tiles, and action buttons compete with high saturation.
- **Pass the greyscale test:** Desaturate the UI mentally (or via `filter: grayscale(1)`) to black and white. Hierarchy across badges, headings, body copy, and primary CTAs must remain readable and clearly ranked by lightness contrast alone.

### 2. Palette architecture
- **Use one brand color and plenty of neutrals:** Anchor the system on a single recognizable brand hue supported predominantly by whites, greys, and near-blacks.
- **Enforce the 60-30-10 split:**
  - **60% Dominant:** Neutral page backgrounds and whitespace.
  - **30% Secondary:** Text, cards, panels, borders, and structural surfaces.
  - **10% Accent:** Primary buttons and interactive links. The accent works because it is rare.
- **Build a fixed 10-step tonal scale (never invent ad-hoc shades):** Define `50, 100, 200, 300, 400, 500, 600, 700, 800, 900` from light tint (`100` = Tint) through the anchor (`600` = Base) to deep shade (`900` = Shade). Pull every lighter tint or darker hover shade from this scale instead of inventing one-off hex codes.
  - *Practical generation method:* Layer the base color over white (tints) and black (shades) in 20% opacity increments to establish consistent steps, then refine optically.

### 3. Interface semantics and states
- **Name colors by role, not appearance:** Map scale primitives to semantic tokens (`text-primary`, `text-secondary`, `surface-card`, `action-primary`, `error`, `success`) instead of raw names (`grey-500`, `red`). Semantic naming enables dark mode, rebrands, and clean dev handoff.
- **Reserve status hues strictly:** Use red exclusively for errors/destructive states and green exclusively for success, never for decoration.
- **Assign one color to everything clickable:** Reserve the brand accent exclusively for interactive controls (primary buttons, text links). Never reuse the accent on non-interactive headings, decorative badges, or static icons.
- **Define all five interactive states** for buttons and inputs:
  - `Default`: Base scale step (e.g., `600`).
  - `Hover`: One step darker (e.g., `700`).
  - `Pressed`: Two steps darker (e.g., `800`).
  - `Focused`: Base fill plus a distinct light-tinted outer focus ring.
  - `Disabled`: Muted neutral fill with low-contrast neutral text.
- **Design dark mode intentionally (never invert):** Replace pure `#000000` with dark greys, use progressively lighter surface greys to express elevation/depth, and reduce saturation on bright brand accents to prevent visual vibration.

### 4. Contrast and accessibility
- **Enforce readable contrast (>= 4.5:1):** Require at least a **4.5:1** contrast ratio (WCAG AA) for all body text, labels, and readable UI copy. Reject faint light-grey text that looks delicate in design tools but fails on real screens or in daylight.
- **Never rely on color alone:** Pair semantic color with redundant cues. Form errors require a red border **plus** an alert icon and explicit helper text (e.g., `"Enter a full email address"`). Label chart series directly instead of relying solely on color keys.

### 5. Optical and visual craft
- **Account for perceptual lightness:** Equal mathematical HSL lightness does not look equal across hues (yellow reads far brighter than blue). Adjust steps optically or work in a perceptual space such as OKLCH rather than trusting raw HSL numbers.
- **Tint neutrals toward the brand hue:** Pure achromatic grey looks sterile beside a strong brand color. Infuse surfaces, dividers, and text greys with a subtle warm or cool tint matching the brand hue so the interface feels cohesive.
- **Judge colors in context, not as swatches:** Simultaneous contrast shifts perception (grey reads lighter on black than on white; orange shifts beside blue vs. yellow). Always evaluate tokens inside realistic layouts.
- **Tint elevation shadows:** Replace muddy pure-black shadows (e.g., `rgba(0, 0, 0, 0.25)`) with shadows tinted slightly toward the surface or brand hue so elevation feels natural.

## Execution workflows

### Mode 1: Create - Palette and token generation
When asked to design a color system, theme, or token set, output all five deliverables:
1. **60-30-10 allocation:** State which roles occupy dominant (60%), secondary (30%), and accent (10%) surfaces.
2. **Brand-tinted neutral ramp:** Provide light-to-dark neutrals subtly shifted toward the brand hue.
3. **50-900 brand scale:** Output the full 10-step scale anchored at `600` (verified with `scripts/audit-color.mjs --scale`), plus minimal status ramps (`error`, `success`, `warning`) if needed.
4. **Semantic token map (Light + Dark):** Map role-based tokens (`surface-*`, `text-*`, `border-*`, `action-*`, `status-*`, `shadow-*`) for both modes using elevated dark greys and desaturated accents in dark mode.
5. **Five-state matrix:** Specify `Default`, `Hover`, `Pressed`, `Focused`, and `Disabled` tokens for buttons and inputs, verifying >= 4.5:1 contrast with `scripts/audit-color.mjs --contrast`.

### Mode 2: Create - UI implementation (HTML/CSS/Tailwind/React)
1. Define and consume semantic CSS custom properties or Tailwind theme tokens rather than hardcoding raw hex values inline.
2. Restrict the brand accent strictly to clickable elements (primary CTAs, links); keep headings, static icons, and neutral badges neutral.
3. Implement all five interactive states (`:hover`, `:active`, `:focus-visible` with light-tinted outer ring, `:disabled` with muted neutral fill/text).
4. Pair every validation error or status indicator with an icon and clear helper text, and add direct labels to data visualizations.
5. Apply brand- or surface-tinted shadows for elevated surfaces and verify readability in both light and dark modes (plus greyscale).

### Mode 3: Audit - Design and code review
1. Run `node scripts/audit-color.mjs <target>` when reviewing source files, then inspect against the 8-point cheatsheet and `references/patterns-and-checklist.md`.
2. Prioritize findings by user impact:
   - **P0 (Contrast and color-only failures):** Text below 4.5:1, errors or charts missing non-color cues.
   - **P1 (Accent overuse and missing states):** Non-interactive elements using the clickable accent; missing hover, pressed, focused, or disabled states; decorative red/green misuse.
   - **P2 (System and craft gaps):** Raw appearance-named tokens, ad-hoc off-scale shades, inverted `#000000` dark mode, pure-black shadows, or untinted sterile greys.
3. Cite the exact element, selector, or token and provide a concrete replacement value or CSS fix.

## Anti-patterns (reject immediately)
- Saturated dashboard tiles, colored card backgrounds, and bright CTAs competing for attention.
- Brand accent applied to static headings, decorative tags, or non-clickable icons.
- Raw appearance tokens (`--blue-btn`, `--grey-500`, `--red-text`) hardcoded across components.
- Ad-hoc hover or tint hex codes invented outside the 50-900 scale.
- Buttons or inputs shipped with only a default state.
- Inverted dark mode using `#000000` backgrounds and full-saturation light-mode accents.
- Faint grey body or placeholder copy falling below 4.5:1 contrast.
- Color-only form errors (red border without icon + text) or color-only chart legends.
- Pure-black `rgba(0, 0, 0, ...)` drop shadows and sterile untinted greys.

## Quick-reference cheatsheet
- One brand color, plenty of neutrals
- 60% dominant, 30% secondary, 10% accent
- Build a scale instead of inventing new shades
- Name colors by their role, not their appearance
- One color for everything clickable
- Check contrast on anything people read (>= 4.5:1)
- Never rely on color alone
- Judge colors in place, not as swatches
