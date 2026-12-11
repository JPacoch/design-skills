import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();
const AUDIT_COLOR = path.join(ROOT, "skills/color-design/scripts/audit-color.mjs");
const AUDIT_TYPOGRAPHY = path.join(ROOT, "skills/typography-principles/scripts/audit-typography.mjs");
const VALIDATE_SKILLS = path.join(ROOT, "scripts/validate-skills.mjs");

function runNode(script, args = []) {
  return execFileSync(process.execPath, [script, ...args], {
    cwd: ROOT,
    encoding: "utf8"
  });
}

test("audit-color computes exact WCAG 2.1 contrast ratios", () => {
  const pass = JSON.parse(runNode(AUDIT_COLOR, ["--contrast", "#0071E3", "#FFFFFF", "--json"]));
  assert.equal(pass.ratio, 4.7);
  assert.equal(pass.aaNormalText, true);
  assert.equal(pass.aaLargeOrUi, true);
  assert.equal(pass.aaaNormalText, false);

  const fail = JSON.parse(runNode(AUDIT_COLOR, ["--contrast", "#9CA3AF", "#FFFFFF", "--json"]));
  assert.equal(fail.ratio, 2.54);
  assert.equal(fail.aaNormalText, false);
  assert.equal(fail.aaLargeOrUi, false);
});

test("audit-color generates a 10-step 50-900 scale anchored at 600", () => {
  const result = JSON.parse(runNode(AUDIT_COLOR, ["--scale", "#0071E3", "--json"]));
  assert.equal(result.base, "#0071E3");
  assert.deepEqual(
    result.steps.map((s) => s.step),
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
  );
  const baseStep = result.steps.find((s) => s.step === 600);
  assert.equal(baseStep.hex, "#0071E3");
  assert.equal(baseStep.contrastOnWhite, 4.7);
});

test("audit-color flags color anti-patterns and stays quiet on compliant CSS", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "design-skills-color-"));
  try {
    const badFile = path.join(tmp, "bad.css");
    fs.writeFileSync(
      badFile,
      [
        ":root {",
        "  --grey-500: #9CA3AF;",
        "  --red-text: #FF0000;",
        "}",
        ".dark-panel {",
        "  background-color: #000000;",
        "  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);",
        "}",
        ".faint-card {",
        "  color: #9CA3AF;",
        "  background: #FFFFFF;",
        "}",
        ".btn-primary {",
        "  background: #0071E3;",
        "  color: #FFFFFF;",
        "}"
      ].join("\n")
    );

    const badReport = JSON.parse(runNode(AUDIT_COLOR, ["--json", badFile]));
    assert.equal(badReport.pureBlackBackgrounds.length, 1);
    assert.equal(badReport.pureBlackShadows.length, 1);
    assert.equal(badReport.appearanceNamedTokens.length, 2);
    assert.equal(badReport.lowContrastPairs.length, 1);
    assert.ok(badReport.rawHexOutsideTokens.length >= 4);
    assert.equal(badReport.missingInteractiveStates.length, 1);
    assert.deepEqual(badReport.missingInteractiveStates[0].missing, ["hover", "active", "focus", "disabled"]);

    const goodFile = path.join(tmp, "good.css");
    fs.writeFileSync(
      goodFile,
      [
        ":root {",
        "  --surface-canvas: #F9FBFE;",
        "  --action-primary: #0071E3;",
        "  --action-primary-hover: #005BB8;",
        "  --action-primary-pressed: #00468E;",
        "  --focus-ring: #ADCFF9;",
        "  --surface-disabled: #E8EDF4;",
        "  --text-disabled: #6B778C;",
        "  --text-on-action: #FFFFFF;",
        "  --shadow-sm: 0 1px 3px rgba(16, 40, 72, 0.08);",
        "}",
        ".btn-primary { background: var(--action-primary); color: var(--text-on-action); box-shadow: var(--shadow-sm); }",
        ".btn-primary:hover { background: var(--action-primary-hover); }",
        ".btn-primary:active { background: var(--action-primary-pressed); }",
        ".btn-primary:focus-visible { box-shadow: 0 0 0 3px var(--focus-ring); }",
        ".btn-primary:disabled { background: var(--surface-disabled); color: var(--text-disabled); }"
      ].join("\n")
    );

    const goodReport = JSON.parse(runNode(AUDIT_COLOR, ["--json", goodFile]));
    assert.equal(goodReport.pureBlackBackgrounds.length, 0);
    assert.equal(goodReport.pureBlackShadows.length, 0);
    assert.equal(goodReport.appearanceNamedTokens.length, 0);
    assert.equal(goodReport.lowContrastPairs.length, 0);
    assert.equal(goodReport.rawHexOutsideTokens.length, 0);
    assert.equal(goodReport.missingInteractiveStates.length, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("audit-typography generates the 1.25 modular scale from 16px", () => {
  const result = JSON.parse(runNode(AUDIT_TYPOGRAPHY, ["--scale", "16", "1.25", "--json"]));
  assert.deepEqual(
    result.steps.map((s) => s.px),
    [16, 20, 25, 31, 39, 49]
  );
  assert.equal(result.steps[0].rem, "1rem");
});

test("audit-typography flags typography anti-patterns and stays quiet on compliant CSS", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "design-skills-type-"));
  try {
    const badFile = path.join(tmp, "bad.css");
    fs.writeFileSync(
      badFile,
      [
        "body { font-size: 14px; line-height: 1.2; letter-spacing: 0.04em; font-weight: 300; }",
        "p { text-align: justify; font-weight: 400; }",
        ".prose { text-align: center; font-weight: 500; }",
        "h1 { line-height: 1.6; font-weight: 800; }",
        ".kicker { text-transform: uppercase; letter-spacing: 0; }",
        ".price { font-size: 39px; }"
      ].join("\n")
    );

    const badReport = JSON.parse(runNode(AUDIT_TYPOGRAPHY, ["--json", badFile]));
    assert.equal(badReport.smallBodyText.length, 1);
    assert.equal(badReport.justifiedText.length, 1);
    assert.equal(badReport.untrackedUppercase.length, 1);
    assert.equal(badReport.bodyPositiveTracking.length, 1);
    assert.equal(badReport.bodyLineHeightOutOfRange.length, 1);
    assert.equal(badReport.looseHeadingLineHeight.length, 1);
    assert.equal(badReport.centeredParagraphs.length, 1);
    assert.equal(badReport.missingTabularNums.length, 1);
    assert.equal(badReport.excessiveFontWeights.length, 1);

    const goodFile = path.join(tmp, "good.css");
    fs.writeFileSync(
      goodFile,
      [
        "body { font-size: 1rem; line-height: 1.5; letter-spacing: 0; font-weight: 400; }",
        ".prose { max-width: 65ch; text-align: left; }",
        "h1 { font-size: 2.4375rem; line-height: 1.15; font-weight: 700; text-wrap: balance; }",
        ".kicker { font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }",
        ".price { font-size: 2.4375rem; font-variant-numeric: tabular-nums; }"
      ].join("\n")
    );

    const goodReport = JSON.parse(runNode(AUDIT_TYPOGRAPHY, ["--json", goodFile]));
    assert.equal(goodReport.smallBodyText.length, 0);
    assert.equal(goodReport.justifiedText.length, 0);
    assert.equal(goodReport.untrackedUppercase.length, 0);
    assert.equal(goodReport.bodyPositiveTracking.length, 0);
    assert.equal(goodReport.bodyLineHeightOutOfRange.length, 0);
    assert.equal(goodReport.looseHeadingLineHeight.length, 0);
    assert.equal(goodReport.centeredParagraphs.length, 0);
    assert.equal(goodReport.missingTabularNums.length, 0);
    assert.equal(goodReport.excessiveFontWeights.length, 0);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("validate-skills succeeds on this repository and matches v1.0.0 release metadata", () => {
  const output = runNode(VALIDATE_SKILLS, ["--version", "v1.0.0"]);
  assert.match(output, /All 2 skills validated successfully\./);
});
