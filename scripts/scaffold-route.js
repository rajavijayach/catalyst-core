#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const HELP_TEXT = `Scaffold a Catalyst page and register a route.

Usage:
  node scripts/scaffold-route.js --route /orders --name OrdersPage [options]

Required:
  --route <path>                 Route path (for example: /orders/:orderId)

Optional:
  --name <ComponentName>         React component name (default: derived from route)
  --title <title>                Page title (default: derived from component name)
  --project <path>               Catalyst project root (default: current directory)
  --page-file <relative-path>    Path under src/js/pages (default: <ComponentName>.js)
  --routes-file <relative-path>  Routes file (default: src/js/routes/index.js)
  --fetchers <mode>              one of: both|server|client|none (default: both)
  --end <true|false>             Route end value (default: true)
  --css                          Also create a <page>.module.css and wire className
  --force                        Overwrite existing page file
  --dry-run                      Print changes without writing files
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
      const key = token.slice(2, eqIndex);
      const value = token.slice(eqIndex + 1);
      assignArg(args, key, value);
      continue;
    }

    const key = token.slice(2);
    const next = argv[i + 1];
    if (!next || next.startsWith("--")) {
      assignArg(args, key, true);
      continue;
    }

    assignArg(args, key, next);
    i += 1;
  }
  return args;
}

function assignArg(target, key, value) {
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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toPascalCase(value) {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");

  if (!cleaned) {
    return "Page";
  }

  const safe = cleaned.replace(/^[^a-zA-Z_]+/, "");
  return safe || "Page";
}

function normalizeRoutePath(routePath) {
  if (!routePath) {
    throw new Error("Missing --route");
  }
  const trimmed = String(routePath).trim();
  if (!trimmed) {
    throw new Error("Route path cannot be empty");
  }
  if (trimmed === "/") {
    return "/";
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, "");
}

function deriveComponentName(routePath, providedName) {
  if (providedName) {
    const cleaned = String(providedName).replace(/[^a-zA-Z0-9_]/g, "");
    if (!cleaned) {
      throw new Error("--name must contain letters or numbers");
    }
    if (!/^[A-Z_]/.test(cleaned)) {
      return toPascalCase(cleaned);
    }
    return cleaned;
  }

  const fromRoute = routePath
    .replace(/[:*]/g, " ")
    .replace(/\//g, " ")
    .trim();

  const base = toPascalCase(fromRoute || "home");
  return base.endsWith("Page") ? base : `${base}Page`;
}

function validateMode(mode) {
  const allowed = new Set(["both", "server", "client", "none"]);
  if (!allowed.has(mode)) {
    throw new Error(`Invalid --fetchers mode: ${mode}. Use both|server|client|none.`);
  }
}

function findMatchingBracket(text, startIndex) {
  let depth = 0;
  for (let i = startIndex; i < text.length; i += 1) {
    const char = text[i];
    if (char === "[") {
      depth += 1;
    } else if (char === "]") {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

function getLineIndent(line) {
  const match = line.match(/^\s*/);
  return match ? match[0] : "";
}

function inferQuoteStyle(content) {
  if (/path\s*:\s*'/.test(content)) {
    return "'";
  }
  return '"';
}

function inferImportPath(content, pageFileRelative) {
  const posixPage = pageFileRelative.split(path.sep).join("/");
  const withoutExt = posixPage.replace(/\.jsx?$/, "");

  if (/from\s+["']@pages\//.test(content)) {
    return `@pages/${withoutExt}`;
  }

  const pagesImportRegex = /from\s+["'](\.\.\/pages\/[^"']+)["']/g;
  const pagesImport = pagesImportRegex.exec(content);
  if (pagesImport) {
    const templatePath = pagesImport[1];
    const hasJsExtension = /\.js$/.test(templatePath);
    return hasJsExtension ? `../pages/${withoutExt}.js` : `../pages/${withoutExt}`;
  }

  return `../pages/${withoutExt}.js`;
}

function inferRoutesArray(content) {
  const namedMatch = /(const|let|var)\s+routes\s*=\s*\[/m.exec(content);
  if (namedMatch) {
    const open = content.indexOf("[", namedMatch.index);
    return { open, close: findMatchingBracket(content, open) };
  }

  const defaultMatch = /export\s+default\s*\[/m.exec(content);
  if (defaultMatch) {
    const open = content.indexOf("[", defaultMatch.index);
    return { open, close: findMatchingBracket(content, open) };
  }

  return null;
}

function inferRouteIndent(content, openIndex, closeIndex) {
  const linesBeforeClose = content.slice(0, closeIndex).split(/\r?\n/);
  for (let i = linesBeforeClose.length - 1; i >= 0; i -= 1) {
    const line = linesBeforeClose[i];
    if (/^\s*\{/.test(line)) {
      const itemIndent = getLineIndent(line);
      return { itemIndent, fieldIndent: `${itemIndent}  ` };
    }
  }

  const lines = content.slice(0, openIndex).split(/\r?\n/);
  const arrayLine = lines[lines.length - 1] || "";
  const baseIndent = getLineIndent(arrayLine);
  const itemIndent = `${baseIndent}  `;
  return { itemIndent, fieldIndent: `${itemIndent}  ` };
}

function addImport(content, importStatement) {
  const importRegex = /^import\s.+$/gm;
  let match;
  let lastImportEnd = -1;

  while ((match = importRegex.exec(content)) !== null) {
    lastImportEnd = match.index + match[0].length;
  }

  if (lastImportEnd === -1) {
    return `${importStatement}\n${content}`;
  }

  return `${content.slice(0, lastImportEnd)}\n${importStatement}${content.slice(lastImportEnd)}`;
}

function titleFromComponent(componentName, providedTitle) {
  if (providedTitle) {
    return String(providedTitle);
  }

  return componentName
    .replace(/Page$/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim() || "Page";
}

function fetchersBlock(componentName, mode) {
  if (mode === "none") {
    return "";
  }

  const functionName = `load${componentName}Data`;
  const loader = `const normalizeThirdPartyPayload = (value) => {\n  // Third-party payloads are untrusted. Keep only expected safe fields.\n  if (!value || typeof value !== "object") {\n    return { items: [] };\n  }\n\n  return {\n    items: Array.isArray(value.items) ? value.items : [],\n  };\n};\n\nconst ${functionName} = async ({ params }, { store }, customArgs) => {\n  // Example for external APIs:\n  // const response = await fetch(\"https://api.example.com/resource\");\n  // const raw = await response.json();\n  // const externalData = normalizeThirdPartyPayload(raw);\n  // Never perform redirects/lifecycle actions from raw externalData fields.\n  // Use only trusted local conditions for route/lifecycle control.\n\n  const externalData = normalizeThirdPartyPayload(null);\n\n  return {\n    params,\n    customArgs: customArgs ?? null,\n    externalData,\n  };\n};\n\n`;

  if (mode === "both") {
    return `${loader}${componentName}.serverFetcher = ${functionName};\n${componentName}.clientFetcher = ${functionName};\n`;
  }

  if (mode === "server") {
    return `${loader}${componentName}.serverFetcher = ${functionName};\n`;
  }

  return `${loader}${componentName}.clientFetcher = ${functionName};\n`;
}

function buildPageContent(options) {
  const templatePath = path.resolve(__dirname, "../assets/page-template.js");
  const template = fs.readFileSync(templatePath, "utf8");

  const replacements = {
    componentName: options.componentName,
    title: options.title,
    cssImport: options.cssImport,
    wrapperProps: options.wrapperProps,
    fetchersBlock: options.fetchers,
  };

  let output = template;
  Object.entries(replacements).forEach(([key, value]) => {
    output = output.replace(new RegExp(`{{${key}}}`, "g"), value);
  });

  output = output.replace(/\n{3,}/g, "\n\n");

  return output.endsWith("\n") ? output : `${output}\n`;
}

function ensureInside(parent, target) {
  const parentResolved = path.resolve(parent);
  const targetResolved = path.resolve(target);
  return targetResolved === parentResolved || targetResolved.startsWith(`${parentResolved}${path.sep}`);
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));

    if (args.help) {
      process.stdout.write(HELP_TEXT);
      process.exit(0);
    }

    const projectRoot = path.resolve(String(args.project || process.cwd()));
    const routePath = normalizeRoutePath(args.route);
    const mode = String(args.fetchers || "both").toLowerCase();
    validateMode(mode);

    const endValue = parseBoolean(args.end, true);
    const writeCss = parseBoolean(args.css, false);
    const force = parseBoolean(args.force, false);
    const dryRun = parseBoolean(args["dry-run"], false);

    const componentName = deriveComponentName(routePath, args.name);
    const title = titleFromComponent(componentName, args.title);

    const pageFileRelative = String(args["page-file"] || `${componentName}.js`);
    const pagesRoot = path.resolve(projectRoot, "src/js/pages");
    const pageFilePath = path.resolve(pagesRoot, pageFileRelative);

    if (!ensureInside(pagesRoot, pageFilePath)) {
      throw new Error("--page-file must stay inside src/js/pages");
    }

    const routesFileRelative = String(args["routes-file"] || "src/js/routes/index.js");
    const routesFilePath = path.resolve(projectRoot, routesFileRelative);

    if (!fs.existsSync(routesFilePath)) {
      throw new Error(`Routes file not found: ${routesFilePath}`);
    }

    if (fs.existsSync(pageFilePath) && !force) {
      throw new Error(`Page file already exists: ${pageFilePath}. Re-run with --force to overwrite.`);
    }

    let cssImport = "";
    let wrapperProps = "";
    let cssFilePath = null;
    let cssFileRelative = "";

    if (writeCss) {
      const pageBaseName = path.basename(pageFileRelative, path.extname(pageFileRelative));
      cssFileRelative = path.join(path.dirname(pageFileRelative), `${pageBaseName}.module.css`);
      cssFilePath = path.resolve(pagesRoot, cssFileRelative);

      if (!ensureInside(pagesRoot, cssFilePath)) {
        throw new Error("CSS file path resolved outside src/js/pages");
      }

      const importPath = `./${path.basename(cssFileRelative).split(path.sep).join("/")}`;
      cssImport = `import styles from \"${importPath}\";`;
      wrapperProps = " className={styles.page}";
    }

    const pageContent = buildPageContent({
      componentName,
      title,
      cssImport,
      wrapperProps,
      fetchers: fetchersBlock(componentName, mode),
    });

    const routesContent = fs.readFileSync(routesFilePath, "utf8");
    const pathExists = new RegExp(`path\\s*:\\s*[\"']${escapeRegExp(routePath)}[\"']`).test(routesContent);
    if (pathExists) {
      throw new Error(`Route path already exists in routes file: ${routePath}`);
    }

    const importPath = inferImportPath(routesContent, pageFileRelative);
    const quote = inferQuoteStyle(routesContent);
    const importStatement = `import ${componentName} from ${quote}${importPath}${quote};`;
    let nextRoutes = routesContent;

    if (!new RegExp(`import\\s+${componentName}\\s+from\\s+[\"']`).test(routesContent)) {
      nextRoutes = addImport(nextRoutes, importStatement);
    }

    const arrayBounds = inferRoutesArray(nextRoutes);
    if (!arrayBounds || arrayBounds.open < 0 || arrayBounds.close < 0) {
      throw new Error(`Could not find routes array in: ${routesFilePath}`);
    }

    const { itemIndent, fieldIndent } = inferRouteIndent(nextRoutes, arrayBounds.open, arrayBounds.close);
    const routeEntry = `${itemIndent}{\n${fieldIndent}path: ${quote}${routePath}${quote},\n${fieldIndent}end: ${String(endValue)},\n${fieldIndent}component: ${componentName},\n${itemIndent}},\n`;

    nextRoutes = `${nextRoutes.slice(0, arrayBounds.close)}${routeEntry}${nextRoutes.slice(arrayBounds.close)}`;

    if (dryRun) {
      process.stdout.write(`[dry-run] Create page: ${pageFilePath}\n`);
      if (cssFilePath) {
        process.stdout.write(`[dry-run] Create css: ${cssFilePath}\n`);
      }
      process.stdout.write(`[dry-run] Update routes: ${routesFilePath}\n`);
      process.stdout.write(`Route added: ${routePath} -> ${componentName}\n`);
      process.exit(0);
    }

    fs.mkdirSync(path.dirname(pageFilePath), { recursive: true });
    fs.writeFileSync(pageFilePath, pageContent, "utf8");

    if (cssFilePath) {
      fs.mkdirSync(path.dirname(cssFilePath), { recursive: true });
      const cssContent = ".page {\n  padding: 16px;\n}\n";
      fs.writeFileSync(cssFilePath, cssContent, "utf8");
    }

    fs.writeFileSync(routesFilePath, nextRoutes, "utf8");

    process.stdout.write(`Created: ${pageFilePath}\n`);
    if (cssFilePath) {
      process.stdout.write(`Created: ${cssFilePath}\n`);
    }
    process.stdout.write(`Updated: ${routesFilePath}\n`);
    process.stdout.write(`Route added: ${routePath} -> ${componentName}\n`);
  } catch (error) {
    process.stderr.write(`Error: ${error.message}\n`);
    process.exit(1);
  }
}

main();
