# AGENTS.md

Repository instructions for agents working on `design-skills`.

## Layout

- `skills/<skill-name>/SKILL.md`: Skill entry points conforming to the Agent Skills spec (`name` must match parent folder name, lowercase alphanumeric + hyphens, <= 64 chars; `description` <= 1,024 chars with narrow, non-overlapping triggers).
- `skills/<skill-name>/references/`: Deep reference checklists, token maps, scale tables and before/after patterns loaded on demand.
- `skills/<skill-name>/scripts/`: Zero-dependency ESM Node.js 22+ helper scripts.
- `scripts/validate-skills.mjs`: Repository manifest, reference link, syntax and release version validator.
- `tests/`: Node.js built-in test runner suite (`node --test`).

## Verification

Run these checks after editing skills or scripts:

```bash
node scripts/validate-skills.mjs
node --test tests/*.test.mjs
node skills/color-design/scripts/audit-color.mjs --contrast '#0071E3' '#FFFFFF'
node skills/typography-principles/scripts/audit-typography.mjs --scale 16 1.25
npx skills add . --list
```

## Editing standards

- Keep `SKILL.md` bodies concise (under 200 lines) and procedural; move long catalogs, token maps and templates into `references/`.
- Keep trigger descriptions mutually exclusive across skills so agents activate only the skill matching the user's request.
- Keep repository prose plain and direct: sentence-case headings, no em dashes, no brochure puffery, no emoji bullets and no tacked-on summary paragraphs.
- Keep helper scripts free of external npm dependencies so they run cleanly wherever `npx skills` runs.
