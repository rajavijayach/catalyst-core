#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const HELP_TEXT = `Bootstrap WEBVIEW_CONFIG defaults in Catalyst config/config.json.

Usage:
  node scripts/bootstrap-universal-config.js [options]

Optional:
  --project <path>               Catalyst project root (default: current directory)
  --config <path>                Config file path (default: config/config.json)
  --platform <value>             android|ios|both (default: android)
  --build-type <value>           debug|release (default: debug)
  --cache-pattern <value>        Comma-separated cache pattern (default: *.css,*.js)
  --build-optimisation <bool>    true|false
  --app-name <value>             Sets WEBVIEW_CONFIG.android.appName
  --use-https <bool>             Sets WEBVIEW_CONFIG.useHttps
  --access-control <bool>        Enable/disable WEBVIEW_CONFIG.accessControl.enabled
  --allowed-url <url>            May be repeated; appends to allowedUrls list
  --dry-run                      Print changes without writing
  --help                         Show this help
`;

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      continue;
    }

    const eqIndex = token.indexOf("=");
    if (eqIndex > -1) {
      setArg(args, token.slice(2, eqIndex), token.slice(eqIndex + 1));
      continue;
    }

    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      setArg(args, key, true);
      continue;
    }

    setArg(args, key, next);
    i += 1;
  }
  return args;
}

function setArg(target, key, value) {
  if (Object.prototype.hasOwnProperty.call(target, key)) {
    if (Array.isArray(target[key])) {
      target[key].push(value);
      return;
    }
    target[key] = [target[key], value];
    return;
  }
  target[key] = value;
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

function ensureObject(parent, key) {
  if (!parent[key] || typeof parent[key] !== "object" || Array.isArray(parent[key])) {
    parent[key] = {};
  }
  return parent[key];
}

function normalizeList(value) {
  if (value === undefined) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  return [String(value).trim()].filter(Boolean);
}

function applyDefaults(target, defaults) {
  Object.entries(defaults).forEach(([key, value]) => {
    if (target[key] === undefined) {
      target[key] = value;
    }
  });
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
      process.stdout.write(HELP_TEXT);
      process.exit(0);
    }

    const projectRoot = path.resolve(String(args.project || process.cwd()));
    const configPath = path.resolve(projectRoot, String(args.config || "config/config.json"));

    const platform = String(args.platform || "android").toLowerCase();
    if (!["android", "ios", "both"].includes(platform)) {
      throw new Error("--platform must be one of: android|ios|both");
    }

    const buildType = String(args["build-type"] || "debug").toLowerCase();
    if (!["debug", "release"].includes(buildType)) {
      throw new Error("--build-type must be debug or release");
    }

    const dryRun = parseBoolean(args["dry-run"], false);

    let config = {};
    if (fs.existsSync(configPath)) {
      const raw = fs.readFileSync(configPath, "utf8");
      if (raw.trim()) {
        config = JSON.parse(raw);
      }
    }

    const webview = ensureObject(config, "WEBVIEW_CONFIG");

    if (platform === "android" || platform === "both") {
      const android = ensureObject(webview, "android");
      applyDefaults(android, {
        buildType,
        cachePattern: String(args["cache-pattern"] || "*.css,*.js"),
        buildOptimisation: false,
      });

      android.buildType = buildType;

      if (args["cache-pattern"] !== undefined) {
        android.cachePattern = String(args["cache-pattern"]);
      }

      if (args["build-optimisation"] !== undefined) {
        android.buildOptimisation = parseBoolean(args["build-optimisation"], false);
      }

      if (args["app-name"] !== undefined) {
        android.appName = String(args["app-name"]);
      }
    }

    if (platform === "ios" || platform === "both") {
      const ios = ensureObject(webview, "ios");
      applyDefaults(ios, {
        buildType,
      });
      ios.buildType = buildType;
    }

    if (args["use-https"] !== undefined) {
      webview.useHttps = parseBoolean(args["use-https"], false);
    }

    const accessControl = ensureObject(webview, "accessControl");
    applyDefaults(accessControl, {
      enabled: false,
      allowedUrls: [],
    });

    if (!Array.isArray(accessControl.allowedUrls)) {
      accessControl.allowedUrls = [];
    }

    if (args["access-control"] !== undefined) {
      accessControl.enabled = parseBoolean(args["access-control"], false);
    }

    const allowedUrls = normalizeList(args["allowed-url"]);
    if (allowedUrls.length > 0) {
      const set = new Set(accessControl.allowedUrls);
      allowedUrls.forEach((url) => set.add(url));
      accessControl.allowedUrls = Array.from(set);
      accessControl.enabled = true;
    }

    const next = `${JSON.stringify(config, null, 2)}\n`;

    if (dryRun) {
      process.stdout.write(`[dry-run] Update config: ${configPath}\n`);
      process.stdout.write(`Platform: ${platform}\n`);
      process.stdout.write(`Build type: ${buildType}\n`);
      process.exit(0);
    }

    fs.mkdirSync(path.dirname(configPath), { recursive: true });
    fs.writeFileSync(configPath, next, "utf8");

    process.stdout.write(`Updated: ${configPath}\n`);
    process.stdout.write(`Platform: ${platform}\n`);
    process.stdout.write(`Build type: ${buildType}\n`);
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

main();
