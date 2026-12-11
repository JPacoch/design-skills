#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const SCAN_EXTS = new Set([".css", ".scss", ".less", ".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);
const APPEARANCE_TOKEN_RE = /--(red|blue|green|yellow|orange|purple|pink|grey|gray|white|black|teal|cyan|indigo)(?:-[a-z0-9-]+)?\s*:/gi;
const PURE_BLACK_BG_RE = /\bbackground(?:-color)?\s*:\s*(?:#000000\b|#000\b|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\)|rgb\(\s*0\s+0\s+0\s*\)|black\b)/gi;
const PURE_BLACK_SHADOW_RE = /(?:box-shadow|drop-shadow)\s*(?::|\()[^;)]*(?:rgba\(\s*0\s*,\s*0\s*,\s*0\s*,|rgb\(\s*0\s+0\s+0\s*\/)/gi;
const HEX_RE = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g;

function parseArgs(argv) {
  let json = false;
  let contrast = null;
  let scale = null;
  const targets = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") {
      json = true;
    } else if (arg === "--contrast") {
      if (!argv[i + 1] || !argv[i + 2]) {
        console.error("ERROR: --contrast requires two hex colors, e.g. --contrast '#0071E3' '#FFFFFF'");
        process.exit(1);
      }
      contrast = [argv[i + 1], argv[i + 2]];
      i += 2;
    } else if (arg === "--scale") {
      if (!argv[i + 1]) {
        console.error("ERROR: --scale requires a base hex color, e.g. --scale '#0071E3'");
        process.exit(1);
      }
      scale = argv[i + 1];
      i++;
    } else if (arg === "-h" || arg === "--help") {
      console.log("Usage:");
      console.log("  node audit-color.mjs [--json] <file-or-dir>");
      console.log("  node audit-color.mjs --contrast '#fg' '#bg' [--json]");
      console.log("  node audit-color.mjs --scale '#baseHex' [--json]");
      process.exit(0);
    } else {
      targets.push(arg);
    }
  }
  return { json, contrast, scale, targets };
}

function normalizeHex(input) {
  const raw = input.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return "#" + raw.split("").map((c) => c + c).join("").toUpperCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw)) {
    return "#" + raw.toUpperCase();
  }
  return null;
}

function hexToRgb(hex) {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  return [
    parseInt(norm.slice(1, 3), 16),
    parseInt(norm.slice(3, 5), 16),
    parseInt(norm.slice(5, 7), 16)
  ];
}

function rgbToHex([r, g, b]) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function relativeLuminance(rgb) {
  const linear = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(fgHex, bgHex) {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
}

function blendRgb(base, target, baseWeight) {
  return base.map((c, idx) => c * baseWeight + target[idx] * (1 - baseWeight));
}

function generateScale(baseHex) {
  const norm = normalizeHex(baseHex);
  if (!norm) {
    throw new Error(`Invalid hex color: "${baseHex}"`);
  }
  const baseRgb = hexToRgb(norm);
  const white = [255, 255, 255];
  const black = [0, 0, 0];

  // 20%-increment tint/shade draft anchored at 600.
  const weights = [
    { step: 50, target: white, weight: 0.08, role: "Lightest tint" },
    { step: 100, target: white, weight: 0.18, role: "Tint" },
    { step: 200, target: white, weight: 0.34, role: "Soft accent" },
    { step: 300, target: white, weight: 0.54, role: "Mid-light" },
    { step: 400, target: white, weight: 0.74, role: "Desaturated mid" },
    { step: 500, target: white, weight: 0.90, role: "Bright mid" },
    { step: 600, target: white, weight: 1.0, role: "Base" },
    { step: 700, target: black, weight: 0.80, role: "Hover (+1)" },
    { step: 800, target: black, weight: 0.60, role: "Pressed (+2)" },
    { step: 900, target: black, weight: 0.42, role: "Shade" }
  ];

  return weights.map(({ step, target, weight, role }) => {
    const hex = weight === 1.0 ? norm : rgbToHex(blendRgb(baseRgb, target, weight));
    return {
      step,
      role,
      hex,
      contrastOnWhite: contrastRatio(hex, "#FFFFFF"),
      contrastOnDarkCanvas: contrastRatio(hex, "#11161D")
    };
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

function auditFile(filePath, baseDir) {
  const relPath = path.relative(baseDir, filePath) || path.basename(filePath);
  const raw = fs.readFileSync(filePath, "utf8");
  const clean = stripCssComments(raw);
  const findings = {
    pureBlackBackgrounds: [],
    pureBlackShadows: [],
    appearanceNamedTokens: [],
    lowContrastPairs: [],
    rawHexOutsideTokens: [],
    missingInteractiveStates: []
  };

  for (const m of clean.matchAll(PURE_BLACK_BG_RE)) {
    findings.pureBlackBackgrounds.push({ file: relPath, line: lineOfIndex(clean, m.index), match: m[0].trim() });
  }
  for (const m of clean.matchAll(PURE_BLACK_SHADOW_RE)) {
    findings.pureBlackShadows.push({ file: relPath, line: lineOfIndex(clean, m.index), match: m[0].trim() });
  }
  for (const m of clean.matchAll(APPEARANCE_TOKEN_RE)) {
    findings.appearanceNamedTokens.push({ file: relPath, line: lineOfIndex(clean, m.index), token: m[0].replace(/:$/, "").trim() });
  }

  // Parse simple CSS rule blocks to check contrast pairs, raw hex outside tokens, and button states.
  const blockRe = /([^{}@]+)\{([^{}]+)\}/g;
  const buttonSelectors = new Set();
  const seenStates = { hover: false, active: false, focus: false, disabled: false };

  for (const m of clean.matchAll(blockRe)) {
    const selector = m[1].trim();
    const body = m[2];
    const line = lineOfIndex(clean, m.index);
    const isTokenBlock = /:root\b|\[data-theme|@theme\b|\.dark\b/.test(selector);

    // Same-block color + background hex pair check.
    const fgMatch = body.match(/(?:^|;)\s*color\s*:\s*(#[0-9a-fA-F]{3,6})\b/i);
    const bgMatch = body.match(/(?:^|;)\s*background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})\b/i);
    if (fgMatch && bgMatch) {
      const ratio = contrastRatio(fgMatch[1], bgMatch[1]);
      if (ratio !== null && ratio < 4.5) {
        findings.lowContrastPairs.push({
          file: relPath,
          line,
          selector,
          fg: normalizeHex(fgMatch[1]),
          bg: normalizeHex(bgMatch[1]),
          ratio
        });
      }
    }

    if (!isTokenBlock) {
      for (const hexMatch of body.matchAll(HEX_RE)) {
        findings.rawHexOutsideTokens.push({
          file: relPath,
          line: lineOfIndex(clean, m.index + m[1].length + 1 + hexMatch.index),
          selector,
          hex: normalizeHex(hexMatch[0])
        });
      }
    }

    if (/(?:^|[\s,>])(?:button|\.btn(?:-[a-z0-9-]+)?)(?::[a-z-]+)?/i.test(selector)) {
      const baseSel = selector.replace(/:(?:hover|active|focus-visible|focus|disabled|not\([^)]*\))+/gi, "").trim();
      if (baseSel) buttonSelectors.add(baseSel);
      if (/:hover\b/i.test(selector)) seenStates.hover = true;
      if (/:active\b/i.test(selector)) seenStates.active = true;
      if (/:focus(?:-visible)?\b/i.test(selector)) seenStates.focus = true;
      if (/:disabled\b|\[disabled\]/i.test(selector)) seenStates.disabled = true;
    }
  }

  if (buttonSelectors.size > 0) {
    const missing = Object.entries(seenStates)
      .filter(([, present]) => !present)
      .map(([state]) => state);
    if (missing.length > 0) {
      findings.missingInteractiveStates.push({
        file: relPath,
        selectors: Array.from(buttonSelectors),
        missing
      });
    }
  }

  return findings;
}

function main() {
  const { json, contrast, scale, targets } = parseArgs(process.argv.slice(2));

  if (contrast) {
    const fg = normalizeHex(contrast[0]);
    const bg = normalizeHex(contrast[1]);
    if (!fg || !bg) {
      console.error("ERROR: --contrast expects two valid 3- or 6-digit hex colors.");
      process.exit(1);
    }
    const ratio = contrastRatio(fg, bg);
    const result = {
      fg,
      bg,
      ratio,
      aaNormalText: ratio >= 4.5,
      aaLargeOrUi: ratio >= 3.0,
      aaaNormalText: ratio >= 7.0
    };
    if (json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`${fg} on ${bg}: ${ratio}:1 (AA text >=4.5: ${result.aaNormalText ? "PASS" : "FAIL"}, AA UI >=3.0: ${result.aaLargeOrUi ? "PASS" : "FAIL"})`);
    }
    return;
  }

  if (scale) {
    const steps = generateScale(scale);
    if (json) {
      console.log(JSON.stringify({ base: normalizeHex(scale), steps }, null, 2));
    } else {
      for (const s of steps) {
        console.log(`${String(s.step).padStart(3)}  ${s.hex}  ${s.role.padEnd(16)}  on #FFF: ${String(s.contrastOnWhite).padStart(5)}:1  on #11161D: ${String(s.contrastOnDarkCanvas).padStart(5)}:1`);
      }
    }
    return;
  }

  const scanTargets = targets.length > 0 ? targets : ["."];
  const baseDir = process.cwd();
  const files = scanTargets.flatMap((t) => collectFiles(t));

  const totals = {
    filesScanned: files.length,
    pureBlackBackgrounds: [],
    pureBlackShadows: [],
    appearanceNamedTokens: [],
    lowContrastPairs: [],
    rawHexOutsideTokens: [],
    missingInteractiveStates: []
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
  console.log(`- Low-contrast hex pairs (<4.5:1): ${totals.lowContrastPairs.length}`);
  console.log(`- Pure #000000 backgrounds: ${totals.pureBlackBackgrounds.length}`);
  console.log(`- Pure-black shadows: ${totals.pureBlackShadows.length}`);
  console.log(`- Appearance-named tokens: ${totals.appearanceNamedTokens.length}`);
  console.log(`- Raw hex literals outside tokens: ${totals.rawHexOutsideTokens.length}`);
  console.log(`- Controls missing interactive states: ${totals.missingInteractiveStates.length}`);
}

main();
