## Summary

<!-- Describe what changed and why in 1-3 concise bullets. -->

## Checks

- [ ] `node scripts/validate-skills.mjs`
- [ ] `node --test tests/*.test.mjs`
- [ ] `node skills/color-design/scripts/audit-color.mjs --contrast '#0071E3' '#FFFFFF'`
- [ ] `node skills/typography-principles/scripts/audit-typography.mjs --scale 16 1.25`
- [ ] `npx skills add . --list`
- [ ] Updated `CHANGELOG.md` under `[Unreleased]` (if user-facing)
