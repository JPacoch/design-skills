# Dark mode elevation, optical craft and token templates

Deep-dive companion to [SKILL.md](../SKILL.md). Load when building dark themes, adjusting perceptual lightness across hues, or wiring Tailwind v4 and Figma variable collections.

## 1. Dark mode surface elevation ladder

In light mode, shadows carry depth. In dark mode, shadows lose contrast against dark canvases, so **progressive lightness steps** express elevation instead.

| Elevation level | Role | Recommended lightness (OKLCH `L`) | Example cool-tinted hex |
| :--- | :--- | :--- | :--- |
| Level 0 (Base) | Page canvas | `0.18` to `0.21` (never `#000000`) | `#11161D` |
| Level 1 (Card) | Cards, panels, sidebars | `0.23` to `0.26` | `#18202A` |
| Level 2 (Raised) | Popovers, menus, sticky headers | `0.28` to `0.31` | `#212B38` |
| Level 3 (Overlay) | Modals, command palettes, tooltips | `0.33` to `0.36` | `#2A3646` |

Rules for dark mode accents:
- Dial chroma down by ~15-25% compared to light mode to eliminate optical halation (vibration) on dark backgrounds.
- Shift the active button step up to `400` or a desaturated `450` midpoint and switch button ink to dark neutral (`#0B121B`) when lightened accents drop below 4.5:1 against pure white.
- Keep hairlines (`1px solid var(--border-subtle)`) visible at low contrast on raised cards to separate layers cleanly without harsh white outlines.

## 2. Perceptual lightness across hues (OKLCH vs. HSL)

Raw HSL treats `hsl(60, 100%, 50%)` (yellow) and `hsl(240, 100%, 50%)` (blue) as identical `50%` lightness, yet yellow has roughly 13x higher relative luminance.

| Brand hue family | Optical pitfall in HSL | Fix in OKLCH / visual tuning |
| :--- | :--- | :--- |
| **Yellow / Amber** | `600` looks neon or fails contrast with white text. | Shift `600` deeper toward ochre/amber (`L ~ 0.62`, slight hue shift toward orange) or pair with dark ink (`#101828`) on filled buttons. |
| **Cyan / Teal** | Mid-tones feel washed out on white backgrounds. | Lower `L` on `600`-`700` steps until white ink clears 4.5:1. |
| **Blue / Indigo** | Tints (`50`-`200`) turn muddy grey if chroma stays flat. | Keep slight hue warmth or clean chroma in `100`-`300`, taper chroma sharply below `L = 0.35`. |
| **Red / Rose** | Full-chroma red vibrates violently in dark mode. | Desaturate dark-mode error text (`#F07178` rather than `#FF1A1A`) and pair with a dark rose tint surface (`#2B161B`). |

## 3. Tinting neutrals by brand temperature

Add a subtle chroma (`OKLCH C = 0.006` to `0.014`) at the brand hue angle so neutrals harmonize with the brand accent:
- **Cool brands (blue, cyan, indigo):** Tint greys slightly cool (`H ~ 215-245`, e.g., `#F9FBFE`, `#475467`, `#11161D`).
- **Warm brands (orange, terracotta, gold):** Tint greys slightly warm (`H ~ 65-85`, e.g., `#FCFBF9`, `#57534E`, `#1A1816`).
- **Green / emerald brands:** Tint greys very subtly toward sage/slate (`H ~ 155-185`, low chroma `<= 0.008` so surfaces never look sickly green).

## 4. Tailwind CSS v4 `@theme` template

Map semantic CSS custom properties into Tailwind v4 utility classes so components stay mode-agnostic:

```css
@import "tailwindcss";

@theme inline {
  --color-surface-canvas: var(--surface-canvas);
  --color-surface-card: var(--surface-card);
  --color-surface-elevated: var(--surface-elevated);
  --color-surface-subtle: var(--surface-subtle);
  --color-surface-disabled: var(--surface-disabled);

  --color-text-primary: var(--text-primary);
  --color-text-secondary: var(--text-secondary);
  --color-text-muted: var(--text-muted);
  --color-text-disabled: var(--text-disabled);
  --color-text-on-action: var(--text-on-action);

  --color-border-subtle: var(--border-subtle);
  --color-border-input: var(--border-input);

  --color-action-primary: var(--action-primary);
  --color-action-primary-hover: var(--action-primary-hover);
  --color-action-primary-pressed: var(--action-primary-pressed);
  --color-focus-ring: var(--focus-ring);

  --color-status-error: var(--status-error);
  --color-status-error-surface: var(--status-error-surface);
  --color-status-success: var(--status-success);
  --color-status-success-surface: var(--status-success-surface);
  --color-status-warning: var(--status-warning);
  --color-status-warning-surface: var(--status-warning-surface);

  --shadow-sm: var(--shadow-sm);
  --shadow-md: var(--shadow-md);
}
```

## 5. Figma variable collection structure

Split Figma Variables into two collections so rebrands and dark mode work without touching component frames:
1. **`Primitives` collection** (single mode): `brand/50` through `brand/900`, `neutral/0` through `neutral/950`, `status/red/*`, `status/green/*`, `status/amber/*`. Hide from component publishers if your team enforces strict semantic usage.
2. **`Semantic` collection** (`Light` and `Dark` modes): `surface/*`, `text/*`, `border/*`, `action/*`, `status/*`, referencing `Primitives` aliases only.
