# Repository instructions

`design-skills` is a portable Agent Skills repository installable via `npx skills`.

## Standards

- Keep all documentation plain and direct: sentence-case headings, no em dashes, no AI filler vocabulary, no emoji bullets and no generic summary closings.
- Keep scripts in `skills/*/scripts/` zero-dependency Node.js 22+ ESM modules.
- Verify skill discovery with `npx skills add . --list` and run `node scripts/validate-skills.mjs` and `node --test tests/*.test.mjs` after edits.
