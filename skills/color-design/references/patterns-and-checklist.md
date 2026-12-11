# Color design patterns, scales and audit checklist

Reference companion to [SKILL.md](../SKILL.md). Use these verified scales, semantic tokens, before/after patterns, state matrices, and audit checks when generating palettes, writing UI code, or reviewing designs.

## 1. Concrete before / after UI patterns

### Pattern A: Mute saturated dashboards (60-30-10)
| Before (Avoid) | After (Use) |
| :--- | :--- |
| Blue-tinted page canvas, purple revenue card, teal user card, orange warning card, and bright blue CTA all competing at high saturation. | **60%** quiet tinted-white canvas (`#F9FBFE`), **30%** crisp white metric cards (`#FFFFFF`) with subtle borders (`#DCE4EE`) and dark neutral numbers (`#101828`), **10%** vivid brand accent (`#0071E3`) reserved strictly for the single primary CTA (`Export Report`). |

### Pattern B: Pass the greyscale hierarchy test
| Element | Before (Fails in greyscale) | After (Passes in greyscale) |
| :--- | :--- | :--- |
| Category badge | Saturated teal pill with white text (same luminance as the CTA button). | Light neutral surface (`#EEF2F7`) with dark neutral text (`#475467`). |
| Card title | Medium brand blue (`#0071E3`), competing with body and CTA. | High-contrast near-black (`#101828`, 17.75:1 on white). |
| Body copy | Faint grey (`#9CA3AF`, 2.54:1) that washes out on real screens. | Readable slate (`#475467`, 7.69:1 on white). |
| Primary CTA | Low-contrast pastel fill. | Anchor brand step (`#0071E3`) with `#FFFFFF` label (4.70:1), clearly ranked by luminance and shape even in black and white. |

### Pattern C: One color means clickable
- **Before:** Brand blue (`#0071E3`) used on the page `<h1>`, a `"New"` status pill, decorative feature icons, and the `"Save changes"` button. Users click static badges expecting links.
- **After:** Brand blue (`#0071E3`) appears **only** on the `"Save changes"` button and inline `"Learn more"` links. Headings use `var(--text-primary)`, `"New"` uses a neutral pill (`var(--surface-subtle)` + `var(--text-secondary)`), and static icons use `var(--text-secondary)`.

### Pattern D: Never rely on color alone (forms and charts)
- **Before (Form):** `<input class="border-red-500" />` with no icon or message; users with color-vision deficiency cannot tell why submission failed.
- **After (Form):** Red border (`var(--status-error)`) **+** exclamation alert icon **+** explicit helper copy (`"Enter a full email address"`), linked via `aria-invalid="true"` and `aria-describedby`.
- **Before (Chart):** Four colored lines with only a bottom color-swatch legend.
- **After (Chart):** Direct inline data labels at line endpoints (or above bars) paired with distinct dash patterns or markers where lines overlap.

### Pattern E: Intentional dark mode (never invert)
- **Before:** Pure `#000000` background, `#111111` flat cards with harsh `#FFFFFF` borders, and full-saturation `#0071E3` / `#FF2D20` accents that vibrate on dark pixels.
- **After:**
  - Base canvas: cool dark grey `#11161D` (never pure `#000000`).
  - Card surface: elevated lighter grey `#18202A`.
  - Popover / modal: further elevated grey `#212B38`.
  - Primary action: dialed-back blue `#4E97E6` with dark ink `#0B121B` (6.17:1) so accents stay calm and legible.

### Pattern F: Brand-tinted neutrals, tinted shadows and context evaluation
- **Before:** Sterile achromatic `#808080` text, `#F5F5F5` canvas, and muddy `box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25)`.
- **After:** Cool blue-tinted neutrals (`#F9FBFE` canvas, `#475467` secondary text) and a surface/brand-tinted shadow: `box-shadow: 0 8px 24px -4px rgba(16, 40, 72, 0.12), 0 2px 6px rgba(16, 40, 72, 0.06)`.
- **Context check:** Because of simultaneous contrast (a mid-grey reads lighter on dark charcoal than on white; orange shifts cooler next to yellow and warmer next to blue), test every token inside a full component layout rather than approving isolated swatches.

## 2. Sample 50-900 tonal scale and neutral ramp

### Reference brand scale (anchor blue at `600`)
Never invent ad-hoc hover or tint hex codes outside these 10 steps.

| Step | Role | Hex | Typical usage |
| :--- | :--- | :--- | :--- |
| `50` | Lightest tint | `#EEF5FE` | Subtle selected-row highlight, light callout tint |
| `100` | **Tint** | `#D6E7FC` | Outer focus ring fill, soft interactive hover surface |
| `200` | Soft accent | `#ADCFF9` | Secondary focus ring halo, subtle active borders |
| `300` | Mid-light | `#7AB2F4` | Dark-mode subtle highlights, secondary chart series |
| `400` | Desaturated mid | `#4693EC` | Dark-mode accent base candidate (lower visual vibration) |
| `500` | Bright mid | `#1A7AE8` | Large graphical accents, dark-mode hover highlight |
| `600` | **Base** | `#0071E3` | Light-mode primary CTA default and links (4.70:1 vs `#FFFFFF`, 4.53:1 vs `#F9FBFE`) |
| `700` | Dark step +1 | `#005BB8` | Light-mode primary CTA hover (6.59:1 vs `#FFFFFF`); links on `50`/`100` tints (>= 5.24:1) |
| `800` | Dark step +2 | `#00468E` | Light-mode primary CTA pressed/active (9.26:1 vs `#FFFFFF`) |
| `900` | **Shade** | `#003166` | High-contrast ink on `50`/`100` brand surfaces |

### Practical scale generation and perceptual lightness
1. **Quick 20% opacity method:** Place the `600` Base color over pure white (`#FFFFFF`) and step opacity in 20% increments (80%, 60%, 40%, 20%, plus 10% for `50`) to draft tints (`500` to `50`). Place the `600` Base over black (`#000000`) in 20% steps to draft shades (`700` to `900`). Or run `node scripts/audit-color.mjs --scale '#0071E3'`.
2. **Optical / OKLCH refinement:** Never trust raw HSL lightness (yellow at `L=50%` looks far brighter than blue at `L=50%`). Refine steps in OKLCH so perceptual lightness progresses evenly and chroma tapers at the extremes.

### Matching cool brand-tinted neutral ramp
Subtly shifted toward the brand blue hue (~215-220 deg) so surfaces and text feel cohesive.

| Token primitive | Hex | Role |
| :--- | :--- | :--- |
| `neutral-0` | `#FFFFFF` | Light card surface, text on dark primary buttons |
| `neutral-50` | `#F9FBFE` | Light page canvas (60% dominant) |
| `neutral-100` | `#EEF2F7` | Subtle surface / neutral badge fill |
| `neutral-200` | `#E8EDF4` | Disabled fill (light), soft dividers |
| `neutral-300` | `#DCE4EE` | Card and structural borders (light) |
| `neutral-400` | `#7E8FA6` | Input borders (3.30:1 vs `#FFFFFF`; 4.98:1 vs `#18202A`) |
| `neutral-500` | `#6B778C` | Disabled text (light) |
| `neutral-600` | `#5A677A` | Muted helper text (5.74:1 vs `#FFFFFF`) |
| `neutral-700` | `#475467` | Secondary body text (7.69:1 vs `#FFFFFF`, 7.29:1 vs `#F9FBFE`) |
| `neutral-800` | `#212B38` | Dark elevated surface (popovers, dropdowns, modals) |
| `neutral-850` | `#18202A` | Dark card surface (30% secondary) |
| `neutral-900` | `#11161D` | Dark canvas (60% dominant, avoids pure `#000000`) |
| `neutral-950` | `#101828` | Primary headings and body text in light mode (17.75:1 vs `#FFFFFF`) |

## 3. Semantic token map (light and dark mode)

Name tokens by **UI role**, never by visual color (`--surface-card`, not `--white`; `--status-error`, not `--red`). Reserve red strictly for errors and green strictly for success.

### CSS custom properties reference
```css
:root {
  /* 60% Dominant & 30% Secondary: Surfaces & Text */
  --surface-canvas: #F9FBFE;
  --surface-card: #FFFFFF;
  --surface-elevated: #FFFFFF;
  --surface-subtle: #EEF2F7;
  --surface-disabled: #E8EDF4;

  --text-primary: #101828;        /* 17.75:1 on card */
  --text-secondary: #475467;      /* 7.69:1 on card */
  --text-muted: #5A677A;          /* 5.74:1 on card */
  --text-disabled: #6B778C;
  --text-on-action: #FFFFFF;      /* 4.70:1 on action-primary */

  --border-subtle: #DCE4EE;
  --border-input: #7E8FA6;        /* 3.30:1 non-text contrast */

  /* 10% Accent: Clickable Interactive Elements Only */
  --action-primary: #0071E3;          /* Brand 600 */
  --action-primary-hover: #005BB8;    /* Brand 700 */
  --action-primary-pressed: #00468E;  /* Brand 800 */
  --focus-ring: #ADCFF9;              /* Brand 200 outer halo */

  /* Semantic Status: Never Used for Decoration */
  --status-error: #C92A2A;            /* 5.46:1 on card */
  --status-error-surface: #FEF2F2;    /* 4.99:1 with status-error */
  --status-success: #157347;          /* 5.87:1 on card */
  --status-success-surface: #ECFDF3;  /* 5.57:1 with status-success */
  --status-warning: #9A5B00;          /* 5.23:1 on warning-surface */
  --status-warning-surface: #FFFBEB;

  /* Brand-Tinted Elevation Shadows (No Pure Black) */
  --shadow-sm: 0 1px 3px rgba(16, 40, 72, 0.08), 0 1px 2px rgba(16, 40, 72, 0.05);
  --shadow-md: 0 8px 24px -4px rgba(16, 40, 72, 0.12), 0 2px 6px rgba(16, 40, 72, 0.06);
}

[data-theme="dark"] {
  /* Elevation via Progressively Lighter Dark Greys (Never #000000) */
  --surface-canvas: #11161D;
  --surface-card: #18202A;
  --surface-elevated: #212B38;
  --surface-subtle: #1D2734;
  --surface-disabled: #232D3B;

  --text-primary: #F1F5FA;        /* 16.59:1 on canvas */
  --text-secondary: #A3B1C6;      /* 7.55:1 on card */
  --text-muted: #8D9CB2;          /* 5.89:1 on card */
  --text-disabled: #64748B;
  --text-on-action: #0B121B;      /* 6.17:1 on action-primary */

  --border-subtle: #283444;
  --border-input: #7E8FA6;        /* 4.98:1 on card */

  /* Desaturated Accent to Prevent Visual Vibration */
  --action-primary: #4E97E6;
  --action-primary-hover: #67A8EC;
  --action-primary-pressed: #3B82D4;
  --focus-ring: rgba(122, 178, 244, 0.45);

  /* Calm Dark-Mode Status Tokens */
  --status-error: #F07178;            /* 5.74:1 on card, 5.95:1 on error-surface */
  --status-error-surface: #2B161B;
  --status-success: #52C488;          /* 7.51:1 on card, 7.12:1 on success-surface */
  --status-success-surface: #13281E;
  --status-warning: #EAB354;
  --status-warning-surface: #2B2212;

  /* Deep Tinted Shadows */
  --shadow-sm: 0 2px 6px rgba(5, 10, 18, 0.45);
  --shadow-md: 0 12px 28px -4px rgba(5, 10, 18, 0.65);
}
```

### Semantic role cross-walk (CSS / Tailwind / Figma)
| Semantic role | CSS variable | Tailwind token | Figma variable |
| :--- | :--- | :--- | :--- |
| Primary canvas | `--surface-canvas` | `bg-surface-canvas` | `Surface / Canvas` |
| Card container | `--surface-card` | `bg-surface-card` | `Surface / Card` |
| Primary text | `--text-primary` | `text-primary` | `Text / Primary` |
| Secondary text | `--text-secondary` | `text-secondary` | `Text / Secondary` |
| Primary clickable | `--action-primary` | `bg-action-primary` | `Action / Primary / Default` |
| Error state | `--status-error` | `text-status-error` | `Status / Error` |
| Success state | `--status-success` | `text-status-success` | `Status / Success` |

## 4. Interactive state matrix (all 5 states)

Define all five states for every interactive control before handoff or implementation.

### Primary button
| State | Light mode fill / ink | Dark mode fill / ink | Extra visual cue |
| :--- | :--- | :--- | :--- |
| **Default** | `Brand 600` (`#0071E3`) / `#FFFFFF` | `#4E97E6` / `#0B121B` | Standard elevation (`--shadow-sm`) |
| **Hover** | `Brand 700` (`#005BB8`) / `#FFFFFF` | `#67A8EC` / `#0B121B` | One tonal step shift; pointer cursor |
| **Pressed** | `Brand 800` (`#00468E`) / `#FFFFFF` | `#3B82D4` / `#0B121B` | Two tonal steps darker; flattened shadow |
| **Focused** | Base fill (`--action-primary`) / base ink | Base fill / base ink | Distinct light-tinted outer ring: `0 0 0 3px var(--focus-ring)` |
| **Disabled** | `--surface-disabled` (`#E8EDF4`) / `--text-disabled` (`#6B778C`) | `#232D3B` / `#64748B` | No shadow; `cursor: not-allowed` |

### Text input
| State | Border | Surface / text | Extra visual cue |
| :--- | :--- | :--- | :--- |
| **Default** | `1px solid var(--border-input)` | `var(--surface-card)` / `var(--text-primary)` | Readable placeholder (`var(--text-muted)`, >= 4.5:1) |
| **Hover** | `1px solid var(--text-secondary)` | `var(--surface-card)` | Subtle border darkening |
| **Pressed / Active** | `1px solid var(--action-primary-pressed)` | `var(--surface-card)` | Active text caret in `var(--action-primary)` |
| **Focused** | `1px solid var(--action-primary)` | `var(--surface-card)` | Outer tinted halo `0 0 0 3px var(--focus-ring)` |
| **Disabled** | `1px solid var(--border-subtle)` | `var(--surface-disabled)` / `var(--text-disabled)` | Non-editable, muted contrast |
| **Error** | `1.5px solid var(--status-error)` | `var(--surface-card)` | **Must pair** with alert icon + explicit helper text (e.g., `"Enter a full email address"`) |

### Reference button implementation
```css
.btn-primary {
  background: var(--action-primary);
  color: var(--text-on-action);
  border: 1px solid transparent;
  box-shadow: var(--shadow-sm);
}
.btn-primary:hover:not(:disabled) {
  background: var(--action-primary-hover);
}
.btn-primary:active:not(:disabled) {
  background: var(--action-primary-pressed);
  box-shadow: none;
}
.btn-primary:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--focus-ring);
}
.btn-primary:disabled {
  background: var(--surface-disabled);
  color: var(--text-disabled);
  box-shadow: none;
  cursor: not-allowed;
}
```

## 5. Pre-handoff and design audit checklist

Run this checklist before shipping a design, token file, or UI PR. Fix **P0** issues first.

### P0: Accessibility and readability (blockers)
- [ ] **Body text contrast >= 4.5:1:** Every paragraph, label, caption, badge label, and button label meets WCAG AA against its actual background surface (check tinted surfaces, not just `#FFFFFF`).
- [ ] **No color-only communication:** Every form error pairs a red border with an alert icon and actionable helper text; every chart labels data directly rather than relying solely on color keys.
- [ ] **Greyscale test passes:** Desaturating the full screen (`filter: grayscale(1)`) preserves clear reading order across badges, titles, body copy, and primary CTAs.

### P1: Interaction clarity and restraint
- [ ] **60-30-10 balance holds:** Dominant neutral canvas (~60%), secondary surfaces/text (~30%), and vivid accent strictly limited to ~10% for high-priority actions.
- [ ] **One color means clickable:** The brand accent is absent from static headings, decorative badges, and non-interactive icons.
- [ ] **Status hues strictly reserved:** Red is used only for errors/destructive actions and green only for success, with zero decorative usage.
- [ ] **All 5 states defined:** Buttons and inputs include `Default`, `Hover`, `Pressed`, `Focused` (with visible tinted outer focus ring), and `Disabled`.

### P2: System architecture and visual craft
- [ ] **Single 50-900 scale enforced:** No ad-hoc one-off hex codes exist outside the tonal scale.
- [ ] **Semantic token naming:** Components reference role tokens (`--surface-card`, `--text-primary`, `--action-primary`), never appearance names (`--grey-500`, `--red`).
- [ ] **Intentional dark mode:** Canvas uses dark grey (not `#000000`), elevated surfaces step progressively lighter, and dark-mode accents are desaturated to prevent vibration.
- [ ] **Perceptual lightness verified:** Bright hues (especially yellow and cyan) are optically adjusted or built in OKLCH rather than raw HSL.
- [ ] **Cohesive neutrals and shadows:** Greys carry a subtle brand-hue tint, and elevation shadows use tinted rgba instead of muddy pure black (`rgba(0,0,0,0.25)`).
- [ ] **Judged in context:** Every color was evaluated inside real layout mockups to verify simultaneous contrast effects rather than approved on isolated swatch sheets.
