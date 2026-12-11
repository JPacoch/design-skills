---
applyTo: "skills/**"
---
# Skill authoring rules

- Every `SKILL.md` must have valid YAML frontmatter with `name` matching its parent directory and a narrow `description` that explicitly states when to use and when not to use the skill.
- Follow progressive disclosure: keep `SKILL.md` under 200 lines and place detailed checklists, rubrics, scale tables and token templates under `references/`.
- Avoid redundant agent handholding; specify concrete rules, commands and clear completion criteria instead.
- Do not introduce third-party npm packages in `scripts/`; use Node.js built-in modules only.
