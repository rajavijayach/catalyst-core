---
name: catalyst
description: Expert in building SSR and Universal applications with the Catalyst framework. Use when building routes, components, implementing data fetching, or integrating native APIs in Catalyst projects.
---

# Catalyst Skill

This skill provides expert guidance and reusable templates for building server-side rendered (SSR) and native Universal applications using the Catalyst framework.

## Core Workflows

### 1. Creating a New Route
When adding a new page:
1. Create the page component in `src/js/pages/`. Use `assets/page-template.js`.
2. Define the route in `src/js/routes/index.js`.
3. If data is needed, implement `serverFetcher` and `clientFetcher` on the component.

### 2. Implementing Data Fetching
Catalyst uses `serverFetcher` (SSR) and `clientFetcher` (SPA navigation) attached to components.
- Access data via the `useCurrentRouteData` hook.
- Fetchers receive `{ route, location, params, searchParams, navigate }` and `{ store }`.

### 3. Layouts and Shell
- **App Shell**: Found in `src/js/containers/App`, wraps all pages.
- **Outlet**: Used for rendering child routes in layouts.

### 4. Styling
- **Global**: Import in `client/styles.js`.
- **CSS Modules**: Enabled by default for all files outside `src/static/css/base`.
- **Sass**: Supported out-of-the-box.

### 5. Advanced Customization
- **Server Middleware**: Add in `server/server.js` via `addMiddlewares(app)`.
- **SSR Lifecycle**: Hook into `preServerInit`, `onRenderError`, etc., in `server/index.js`.
- **Webpack**: Add plugins via `webpackConfig.js`.

### 6. Universal Apps
- **Native Hooks**: Use `useCamera`, `useFilePicker`, `useHapticFeedback` for native features.
- **Config**: Manage app name, whitelisting, and build optimizations in `config.json`.

## Reference Materials
- [Core Concepts](references/core-concepts.md): Routing, Styling, CLI.
- [Data Fetching](references/data-fetching.md): Guides on `serverFetcher`, `clientFetcher`, and hooks.
- [Navigation](references/navigation.md): Detailed routing and navigation patterns.
- [Configuration](references/configuration.md): Environment variables, App Shell, and Aliases.
- [Lifecycle](references/lifecycle-and-shell.md): SSR hooks and custom Documents.
- [Universal Apps](references/universal-apps.md): Native app setup and optimization.
- [Native APIs](references/native-apis.md): Hooks for Camera, Files, and Haptics.
- [Advanced Features](references/advanced-features.md): Middleware and Webpack details.

## Templates
- `assets/page-template.js`: Boilerplate for a new Catalyst page.
