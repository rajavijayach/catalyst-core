#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const HELP_TEXT = `Wire Catalyst server/client fetchers into an existing page component.

Usage:
  node scripts/wire-fetchers.js --file src/js/pages/Home.js [options]

Required:
  --file <path>                  Page file path (relative to project root)

Optional:
  --project <path>               Catalyst project root (default: current directory)
  --mode <mode>                  one of: both|server|client (default: both)
  --function-name <name>         Loader function name (default: loadPageData)
  --force                        Replace existing <Component>.serverFetcher/clientFetcher lines
  --dry-run                      Print action without writing
  --help                         Show this help
`;

const START_MARKER = "// catalyst-skill:fetchers:start";
const END_MARKER = "// catalyst-skill:fetchers:end";

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      continue;
    }

    const eqIndex = token.indexOf("=");
    if (eqIndex > -1) {
      args[token.slice(2, eqIndex)] = token.slice(eqIndex + 1);
      continue;
    }

    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      args[key] = true;
      continue;
    }

    args[key] = next;
    i += 1;
  }
  return args;
}

function parseBoolean(value, fallback) {
  if (value === undefined) {
    return fallback;
  }
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value).trim().toLowerCase();
  if (["true", "1", "yes", "y", "on"].includes(normalized)) {
    return true;
  }
  if (["false", "0", "no", "n", "off"].includes(normalized)) {
    return false;
  }
  throw new Error(`Invalid boolean value: ${value}`);
}

function toPascalCase(value) {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
  return cleaned || "Page";
}

function detectComponentName(content, filePath) {
  const constMatch = content.match(/const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*\(?/);
  if (constMatch) {
    return constMatch[1];
  }

  const fnMatch = content.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/);
  if (fnMatch) {
    return fnMatch[1];
  }

  const exportMatch = content.match(/export\s+default\s+([A-Z][A-Za-z0-9_]*)/);
  if (exportMatch) {
    return exportMatch[1];
  }

  const fallback = path.basename(filePath, path.extname(filePath));
  return toPascalCase(fallback);
}

function validateMode(mode) {
  const allowed = new Set(["both", "server", "client"]);
  if (!allowed.has(mode)) {
    throw new Error(`Invalid --mode: ${mode}. Use both|server|client.`);
  }
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildBlock(componentName, mode, functionName) {
  const assignments = [];
  if (mode === "both" || mode === "server") {
    assignments.push(`${componentName}.serverFetcher = ${functionName};`);
  }
  if (mode === "both" || mode === "client") {
    assignments.push(`${componentName}.clientFetcher = ${functionName};`);
  }

  return `${START_MARKER}\nconst normalizeThirdPartyPayload = (value) => {\n  // Third-party payloads are untrusted. Keep only expected safe fields.\n  if (!value || typeof value !== "object") {\n    return { items: [] };\n  }\n\n  return {\n    items: Array.isArray(value.items) ? value.items : [],\n  };\n};\n\nconst ${functionName} = async ({ params }, { store }, customArgs) => {\n  // Example for external APIs:\n  // const response = await fetch(\"https://api.example.com/resource\");\n  // const raw = await response.json();\n  // const externalData = normalizeThirdPartyPayload(raw);\n  // Never perform redirects/lifecycle actions from raw externalData fields.\n  // Use only trusted local conditions for route/lifecycle control.\n\n  const externalData = normalizeThirdPartyPayload(null);\n\n  return {\n    params,\n    customArgs: customArgs ?? null,\n    externalData,\n  };\n};\n\n${assignments.join("\n")}\n${END_MARKER}\n\n`;
}

function insertBeforeExport(content, block) {
  const exportRegex = /^\s*export\s+default\s+/gm;
  let lastMatch = null;
  let match;
  while ((match = exportRegex.exec(content)) !== null) {
    lastMatch = match;
  }

  if (!lastMatch) {
    return `${content.trimEnd()}\n\n${block}`;
  }

  return `${content.slice(0, lastMatch.index)}${block}${content.slice(lastMatch.index)}`;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
      process.stdout.write(HELP_TEXT);
      process.exit(0);
    }

    if (!args.file) {
      throw new Error("Missing required argument: --file");
    }

    const projectRoot = path.resolve(String(args.project || process.cwd()));
    const pageFilePath = path.resolve(projectRoot, String(args.file));

    if (!fs.existsSync(pageFilePath)) {
      throw new Error(`Page file not found: ${pageFilePath}`);
    }

    const mode = String(args.mode || "both").toLowerCase();
    validateMode(mode);

    const force = parseBoolean(args.force, false);
    const dryRun = parseBoolean(args["dry-run"], false);

    let content = fs.readFileSync(pageFilePath, "utf8");
    const componentName = detectComponentName(content, pageFilePath);
    const functionName = String(args["function-name"] || "loadPageData").replace(/[^a-zA-Z0-9_]/g, "");

    if (!functionName) {
      throw new Error("--function-name must contain letters or numbers");
    }

    const hasMarkerBlock = content.includes(START_MARKER) && content.includes(END_MARKER);

    if (!hasMarkerBlock) {
      const serverFetcherRegex = new RegExp(`\\b${escapeRegExp(componentName)}\\.serverFetcher\\s*=`);
      const clientFetcherRegex = new RegExp(`\\b${escapeRegExp(componentName)}\\.clientFetcher\\s*=`);
      const hasExisting = serverFetcherRegex.test(content) || clientFetcherRegex.test(content);

      if (hasExisting && !force) {
        throw new Error(
          `Existing fetcher assignment found for ${componentName}. Re-run with --force to replace.`,
        );
      }

      if (hasExisting && force) {
        content = content
          .replace(new RegExp(`^\\s*${escapeRegExp(componentName)}\\.serverFetcher\\s*=.*$\\n?`, "gm"), "")
          .replace(new RegExp(`^\\s*${escapeRegExp(componentName)}\\.clientFetcher\\s*=.*$\\n?`, "gm"), "");
      }
    }

    const block = buildBlock(componentName, mode, functionName);
    let nextContent;

    if (hasMarkerBlock) {
      const markerRegex = new RegExp(
        `${escapeRegExp(START_MARKER)}[\\s\\S]*?${escapeRegExp(END_MARKER)}\\n*`,
        "m",
      );
      nextContent = content.replace(markerRegex, block);
    } else {
      nextContent = insertBeforeExport(content, block);
    }

    nextContent = nextContent.replace(/\n{3,}/g, "\n\n");
    if (!nextContent.endsWith("\n")) {
      nextContent = `${nextContent}\n`;
    }

    if (dryRun) {
      process.stdout.write(`[dry-run] Update page: ${pageFilePath}\n`);
      process.stdout.write(`Fetchers wired for: ${componentName} (${mode})\n`);
      process.exit(0);
    }

    fs.writeFileSync(pageFilePath, nextContent, "utf8");

    process.stdout.write(`Updated: ${pageFilePath}\n`);
    process.stdout.write(`Fetchers wired for: ${componentName} (${mode})\n`);
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

main();
