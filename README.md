# design-skills

Portable [Agent Skills](https://agentskills.io/) for UI and product design craft, covering color systems and web typography. Works across Antigravity, Claude Code, Codex, Cursor, GitHub Copilot, Kiro and other agents that support `SKILL.md`.

## Skills included

| Skill | Scope | What it does |
| :--- | :--- | :--- |
| `color-design` | Palettes, tokens, themes, dark mode, contrast | Enforces 60-30-10 color restraint, 50-900 tonal scales, semantic design tokens, five-state interactive controls, intentional dark mode, WCAG >= 4.5:1 contrast and tinted neutrals/shadows. Includes a zero-dependency contrast, scale and stylesheet auditor (`audit-color.mjs`). |
| `typography-principles` | Typefaces, scales, spacing, hierarchy, pairing | Enforces >= 16px body text, fixed modular type scales, 1.4-1.6x body leading, 1.1-1.2x headline leading, 45-75ch measure caps, tracked ALL CAPS labels, left-aligned paragraphs and `tabular-nums`. Includes a zero-dependency modular scale generator and CSS auditor (`audit-typography.mjs`). |

The scopes are intentionally non-overlapping so agents load only the skill that matches the task.

## Installation

### Interactive install

Pick which skills and target agents to install to:

```bash
# Project-level (current repository)
npx skills add JPacoch/design-skills

# Global (available across all projects)
npx skills add JPacoch/design-skills -g
```

### Install for specific agents or all detected agents

```bash
# Target specific agents globally
npx skills add JPacoch/design-skills -g -a antigravity claude-code codex cursor kiro

# Install for every detected agent without prompts
npx skills add JPacoch/design-skills -g --all
```

### Install a single skill

```bash
npx skills add JPacoch/design-skills@color-design -g
npx skills add JPacoch/design-skills@typography-principles -g
```

### List or find skills

```bash
npx skills add JPacoch/design-skills --list
npx skills find design-skills
```

## Updating and managing skills

```bash
npx skills check
npx skills update -g
npx skills list -g
npx skills remove color-design -g
```

## Usage

Once installed, ask your agent naturally for the matching scope:

- *"Generate a 60-30-10 color system with light and dark semantic tokens and all five button states."* (`color-design`)
- *"Audit `src/styles/theme.css` for contrast issues, `#000000` dark mode backgrounds and raw hex leaks."* (`color-design`)
- *"Build a 1.25 modular type scale in Tailwind CSS and fix the typography hierarchy on our pricing card."* (`typography-principles`)
- *"Audit our landing page CSS for measure, line height, uppercase tracking and `tabular-nums`."* (`typography-principles`)

You can also run the bundled zero-dependency scripts directly:

```bash
node skills/color-design/scripts/audit-color.mjs --contrast '#0071E3' '#FFFFFF'
node skills/color-design/scripts/audit-color.mjs --scale '#0071E3'
node skills/color-design/scripts/audit-color.mjs src/styles/

node skills/typography-principles/scripts/audit-typography.mjs --scale 16 1.25
node skills/typography-principles/scripts/audit-typography.mjs src/styles/
```

## Security

All bundled scripts use Node.js 22+ built-ins only, run locally in read-only mode and make no network calls. See [`SECURITY.md`](SECURITY.md).

## References

- [Agent Skills specification](https://agentskills.io/), [AGENTS.md](https://agents.md/) and [Vercel Skills CLI](https://github.com/vercel-labs/skills)
- [WCAG 2.1 Contrast (Minimum) 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html) and [Non-text Contrast 1.4.11](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)
- [OKLCH perceptual color space](https://bottosson.github.io/posts/oklab/)

## License

MIT
