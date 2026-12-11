#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const SCAN_EXTS = new Set([".css", ".scss", ".less", ".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);

function parseArgs(argv) {
  let json = false;
  let scale = null;
  const targets = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--scale" && argv[i + 1] && argv[i + 2]) {
      scale = { basePx: Number(argv[i + 1]), ratio: Number(argv[i + 2]) };
      i += 2;
    } else if (arg === "-h" || arg === "--help") {
      console.log("Usage:");
      console.log("  node audit-typography.mjs [--json] <file-or-dir>");
      console.log("  node audit-typography.mjs --scale <basePx> <ratio> [--json]");
      process.exit(0);
    } else {
      targets.push(arg);
    }
  }
  return { json, scale, targets };
}

function generateModularScale(basePx, ratio) {
  if (!Number.isFinite(basePx) || basePx < 16) {
    throw new Error(`Base size must be >= 16px (received "${basePx}").`);
  }
  if (!Number.isFinite(ratio) || ratio <= 1 || ratio > 2) {
    throw new Error(`Ratio must be between 1.0 and 2.0 (received "${ratio}").`);
  }
  const roles = [
    { token: "--text-body", exp: 0, lineHeight: 1.5, role: "Body copy (minimum 16px)" },
    { token: "--text-lg", exp: 1, lineHeight: 1.45, role: "Lead / card title" },
    { token: "--text-h3", exp: 2, lineHeight: 1.25, role: "Subsection heading (h3)" },
    { token: "--text-h2", exp: 3, lineHeight: 1.2, role: "Section heading (h2)" },
    { token: "--text-h1", exp: 4, lineHeight: 1.15, role: "Page title (h1)" },
    { token: "--text-display", exp: 5, lineHeight: 1.1, role: "Display hero headline" }
  ];

  return roles.map(({ token, exp, lineHeight, role }) => {
    const rawPx = basePx * Math.pow(ratio, exp);
    const px = Math.round(rawPx);
    const rem = Number((px / 16).toFixed(4));
    return { token, step: exp, px, rem: `${rem}rem`, lineHeight, role };
  });
}

function collectFiles(target) {
  const resolved = path.resolve(target);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path not found: "${target}"`);
  }
  const stat = fs.statSync(resolved);
  if (stat.isFile()) return [resolved];

  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (SCAN_EXTS.has(path.extname(entry.name).toLowerCase())) {
        found.push(full);
      }
    }
  };
  walk(resolved);
  return found.sort();
}

function stripCssComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
}

function lineOfIndex(text, index) {
  return text.slice(0, index).split(/\r?\n/).length;
}

function parseSizePx(value) {
  const pxMatch = value.match(/^(\d+(?:\.\d+)?)px$/i);
  if (pxMatch) return Number(pxMatch[1]);
  const remMatch = value.match(/^(\d+(?:\.\d+)?)rem$/i);
  if (remMatch) return Number(remMatch[1]) * 16;
  return null;
}

function parseEmTracking(value) {
  const emMatch = value.match(/^(-?\d+(?:\.\d+)?)em$/i);
  if (emMatch) return Number(emMatch[1]);
  if (/^0(?:px|em|rem)?$/i.test(value.trim())) return 0;
  return null;
}

function auditFile(filePath, baseDir) {
  const relPath = path.relative(baseDir, filePath) || path.basename(filePath);
  const raw = fs.readFileSync(filePath, "utf8");
  const clean = stripCssComments(raw);
  const findings = {
    smallBodyText: [],
    justifiedText: [],
    untrackedUppercase: [],
    bodyPositiveTracking: [],
    bodyLineHeightOutOfRange: [],
    looseHeadingLineHeight: [],
    centeredParagraphs: [],
    missingTabularNums: [],
    excessiveFontWeights: []
  };

  for (const m of clean.matchAll(/text-align\s*:\s*justify\b|\btext-justify\b/gi)) {
    findings.justifiedText.push({ file: relPath, line: lineOfIndex(clean, m.index), match: m[0].trim() });
  }

  const blockRe = /([^{}@]+)\{([^{}]+)\}/g;
  const distinctWeights = new Set();
  const numericSelectorsWithoutTabular = [];

  for (const m of clean.matchAll(blockRe)) {
    const selector = m[1].trim();
    const body = m[2];
    const line = lineOfIndex(clean, m.index);

    const isBodySelector = /(?:^|[\s,>])(?:body|p|\.prose|\.body)(?:$|[\s,.:>])/i.test(selector);
    const isParagraphSelector = /(?:^|[\s,>])(?:p|\.prose)(?:$|[\s,.:>])/i.test(selector);
    const isHeadingSelector = /(?:^|[\s,>])(?:h1|h2|h3|\.heading-display)(?:$|[\s,.:>])/i.test(selector);
    const isNumericSelector = /(?:^|[\s,>])(?:table|td|\.price|\.metric|\.kpi|\.timer|\.counter)(?:$|[\s,.:>])/i.test(selector);

    const sizeMatch = body.match(/font-size\s*:\s*([^;]+)/i);
    if (isBodySelector && sizeMatch) {
      const px = parseSizePx(sizeMatch[1].trim());
      if (px !== null && px < 16) {
        findings.smallBodyText.push({ file: relPath, line, selector, fontSize: sizeMatch[1].trim(), px });
      }
    }

    const lhMatch = body.match(/line-height\s*:\s*(\d+(?:\.\d+)?)\s*(?:;|$)/i);
    if (lhMatch) {
      const lh = Number(lhMatch[1]);
      if (isBodySelector && (lh < 1.4 || lh > 1.6)) {
        findings.bodyLineHeightOutOfRange.push({ file: relPath, line, selector, lineHeight: lh });
      }
      if (isHeadingSelector && lh > 1.3) {
        findings.looseHeadingLineHeight.push({ file: relPath, line, selector, lineHeight: lh });
      }
    }

    const lsMatch = body.match(/letter-spacing\s*:\s*([^;]+)/i);
    const hasUppercase = /text-transform\s*:\s*uppercase\b/i.test(body);
    if (hasUppercase) {
      const em = lsMatch ? parseEmTracking(lsMatch[1].trim()) : 0;
      if (em === null || em < 0.05) {
        findings.untrackedUppercase.push({
          file: relPath,
          line,
          selector,
          letterSpacing: lsMatch ? lsMatch[1].trim() : "none"
        });
      }
    }

    if (isBodySelector && lsMatch && !hasUppercase) {
      const em = parseEmTracking(lsMatch[1].trim());
      if (em !== null && em > 0) {
        findings.bodyPositiveTracking.push({ file: relPath, line, selector, letterSpacing: lsMatch[1].trim() });
      }
    }

    if (isParagraphSelector && /text-align\s*:\s*center\b/i.test(body)) {
      findings.centeredParagraphs.push({ file: relPath, line, selector });
    }

    for (const w of body.matchAll(/font-weight\s*:\s*(\d{3}|normal|bold)\b/gi)) {
      const normalized = w[1].toLowerCase() === "normal" ? "400" : w[1].toLowerCase() === "bold" ? "700" : w[1];
      distinctWeights.add(normalized);
    }

    if (isNumericSelector && !/tabular-nums/i.test(body)) {
      numericSelectorsWithoutTabular.push({ file: relPath, line, selector });
    }
  }

  if (distinctWeights.size > 3) {
    findings.excessiveFontWeights.push({
      file: relPath,
      weights: Array.from(distinctWeights).sort()
    });
  }

  if (numericSelectorsWithoutTabular.length > 0 && !/tabular-nums/i.test(clean)) {
    findings.missingTabularNums.push(...numericSelectorsWithoutTabular);
  }

  return findings;
}

function main() {
  const { json, scale, targets } = parseArgs(process.argv.slice(2));

  if (scale) {
    const steps = generateModularScale(scale.basePx, scale.ratio);
    if (json) {
      console.log(JSON.stringify({ basePx: scale.basePx, ratio: scale.ratio, steps }, null, 2));
    } else {
      for (const s of steps) {
        console.log(`${s.token.padEnd(16)}  ${String(s.px).padStart(2)}px (${s.rem.padEnd(9)})  lh ${s.lineHeight}  ${s.role}`);
      }
    }
    return;
  }

  const scanTargets = targets.length > 0 ? targets : ["."];
  const baseDir = process.cwd();
  const files = scanTargets.flatMap((t) => collectFiles(t));

  const totals = {
    filesScanned: files.length,
    smallBodyText: [],
    justifiedText: [],
    untrackedUppercase: [],
    bodyPositiveTracking: [],
    bodyLineHeightOutOfRange: [],
    looseHeadingLineHeight: [],
    centeredParagraphs: [],
    missingTabularNums: [],
    excessiveFontWeights: []
  };

  for (const file of files) {
    const f = auditFile(file, baseDir);
    for (const key of Object.keys(f)) {
      totals[key].push(...f[key]);
    }
  }

  if (json) {
    console.log(JSON.stringify(totals, null, 2));
    return;
  }

  console.log(`Scanned ${totals.filesScanned} file(s).`);
  console.log(`- Body font-size < 16px: ${totals.smallBodyText.length}`);
  console.log(`- Justified web text: ${totals.justifiedText.length}`);
  console.log(`- Untracked uppercase labels (< 0.05em): ${totals.untrackedUppercase.length}`);
  console.log(`- Positive tracking on body text: ${totals.bodyPositiveTracking.length}`);
  console.log(`- Body line-height outside 1.4-1.6: ${totals.bodyLineHeightOutOfRange.length}`);
  console.log(`- Loose heading line-height (> 1.3): ${totals.looseHeadingLineHeight.length}`);
  console.log(`- Centered paragraphs: ${totals.centeredParagraphs.length}`);
  console.log(`- Numeric selectors missing tabular-nums: ${totals.missingTabularNums.length}`);
  console.log(`- Stylesheets exceeding 3 font weights: ${totals.excessiveFontWeights.length}`);
}

main();
