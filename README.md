# Catalyst Skill

An agent skill for building server-side rendered (SSR) and Universal applications with the [Catalyst framework](https://github.com/tata1mg/catalyst-core).

Skills follow the [skills.sh](https://skills.sh) format.

## Available Skills

### catalyst

Expert guidance for building SSR and Universal applications with Catalyst — covering routing, data fetching, layouts, styling, native APIs, and advanced server customization.

**Use when:**
- Creating new routes or page components
- Implementing `serverFetcher` or `clientFetcher` for data loading
- Setting up layouts, the App Shell, or nested routes
- Integrating native features (camera, file picker, haptics) in Universal apps
- Customizing the server, webpack, or SSR lifecycle hooks
- Configuring environment variables or path aliases

**Reference guides included:**
- **Core Concepts** — project structure, CLI commands, routing basics, styling
- **Data Fetching** — `serverFetcher`, `clientFetcher`, `useCurrentRouteData` hook
- **Navigation** — `useNavigate`, `Link`, redirects in fetchers, route definitions
- **Configuration** — environment variables, App Shell, path aliases
- **Lifecycle & Shell** — SSR hooks (`preServerInit`, `onRenderError`), custom Document
- **Universal Apps** — native app setup, `config.json`, build optimizations
- **Native APIs** — `useCamera`, `useFilePicker`, `useHapticFeedback`
- **Advanced Features** — custom server middleware, webpack plugin integration

## Installation

```bash
npx skills add rajavijayach/catalyst-core
```

## Usage

Once installed, the agent will automatically apply this skill when working on Catalyst projects.

**Example prompts:**
```
Create a new product detail page with server-side data fetching
```
```
Add a nested route under /dashboard with a shared layout
```
```
How do I redirect from a serverFetcher?
```
```
Set up camera access in my Universal app
```
```
Add custom Express middleware to the Catalyst server
```

## Skill Structure

```
catalyst-core/
├── SKILL.md                          # Core workflows and reference index
├── catalyst.skill                    # Packaged distributable
├── assets/
│   └── page-template.js             # Boilerplate for new Catalyst pages
└── references/
    ├── core-concepts.md
    ├── data-fetching.md
    ├── navigation.md
    ├── configuration.md
    ├── lifecycle-and-shell.md
    ├── universal-apps.md
    ├── native-apis.md
    └── advanced-features.md
```

## License

MIT
