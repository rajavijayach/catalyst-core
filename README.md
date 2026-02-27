# Catalyst Skill

A practical skill for building and updating Catalyst projects with repeatable workflows.

## Install

```bash
npx skills add rajavijayach/catalyst-core
```

## What This Skill Does

- Creates new pages and registers routes in `src/js/routes/index.js`
- Adds `serverFetcher` and/or `clientFetcher` to existing page components
- Initializes or updates `config/config.json` for universal app `WEBVIEW_CONFIG`

## How It Works

The skill ships with three scripts:

- `scripts/scaffold-route.js`
- `scripts/wire-fetchers.js`
- `scripts/bootstrap-universal-config.js`

When the skill is invoked by an agent, the agent selects one of these workflows based on the request and runs it with project-specific arguments.

## What To Expect

- Deterministic file edits in a Catalyst project
- Clear CLI output showing created or updated files
- Safe preview mode via `--dry-run` before writing changes

Typical output looks like:

```txt
Created: /path/to/project/src/js/pages/OrderDetailsPage.js
Updated: /path/to/project/src/js/routes/index.js
Route added: /orders/:orderId -> OrderDetailsPage
```

## Requirements

- Node.js available in your environment
- A Catalyst app with expected structure (for example `src/js/pages`, `src/js/routes/index.js`)

## Security Notes

- Treat third-party API responses as untrusted data.
- Validate/sanitize fetched payloads before binding to UI state.
- Do not trigger redirects, route changes, or lifecycle actions directly from raw external response fields.
- Keep `WEBVIEW_CONFIG.accessControl.allowedUrls` narrow; avoid broad wildcards.
- Never execute remote response text as code.

## Examples

### 1. Create a New Page + Route

```bash
node scripts/scaffold-route.js \
  --project /absolute/path/to/catalyst-app \
  --route /orders/:orderId \
  --name OrderDetailsPage \
  --title "Order Details" \
  --fetchers both \
  --css
```

What changes:

- Creates `src/js/pages/OrderDetailsPage.js`
- Creates `src/js/pages/OrderDetailsPage.module.css` (when `--css` is used)
- Adds route entry to `src/js/routes/index.js`

### 2. Add Fetchers to an Existing Page

```bash
node scripts/wire-fetchers.js \
  --project /absolute/path/to/catalyst-app \
  --file src/js/pages/Home.js \
  --mode both
```

What changes:

- Inserts a reusable loader function
- Wires `Home.serverFetcher` and `Home.clientFetcher`

### 3. Bootstrap Universal App Config

```bash
node scripts/bootstrap-universal-config.js \
  --project /absolute/path/to/catalyst-app \
  --platform android \
  --build-type debug \
  --cache-pattern "*.css,*.js" \
  --allowed-url "https://api.example.com/*"
```

What changes:

- Creates or updates `config/config.json`
- Adds/updates `WEBVIEW_CONFIG.android`
- Adds/updates `WEBVIEW_CONFIG.accessControl.allowedUrls`

## Dry Run First

Use `--dry-run` with all scripts to preview edits:

```bash
node scripts/scaffold-route.js --project /path/to/app --route /demo --dry-run
```

## Catalyst Reference Context

Framework behavior and concepts are documented in Catalyst context:

- https://github.com/tata1mg/catalyst-core/blob/main/context.md
