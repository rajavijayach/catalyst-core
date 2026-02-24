# Catalyst Configuration & App Shell

## Environment Variables

Catalyst projects use a `config/config.json` file in the root directory for configuration.

### config.json Structure
```json
{
  "API_URL": "https://api.example.com",
  "CLIENT_ENV_KEYS": ["API_URL", "THEME"]
}
```

-   **Access**: Variables are accessible via `process.env[VARIABLE_NAME]`.
-   **Security**: Only keys listed in `CLIENT_ENV_KEYS` are exposed to the client bundle. Be careful not to expose sensitive server-only keys.

## App Shell

The App Shell is a wrapper for all pages, typically found in `src/js/containers/App`. It is the parent component for all page renders.

### Structure
```javascript
import React from "react";
import { Outlet } from "@tata1mg/router";

const App = () => {
  return (
    <div className="app-container">
      <Outlet />
    </div>
  );
};

// Global server-side logic
App.serverSideFunction = ({ store, req, res }) => {
  return new Promise((resolve) => resolve());
};

export default App;
```

### serverSideFunction
Unlike `serverFetcher` (page-specific), `serverSideFunction` on the App Shell runs on **every** page request.

## Module Aliases

Pre-configured aliases (can be customized in `package.json` under `_moduleAliases`):
- `@api`: `api.js`
- `@containers`: `src/js/containers`
- `@server`: `server`
- `@config`: `config`
- `@css`: `src/static/css`
- `@routes`: `src/js/routes/`
- `@store`: `src/js/store/index.js`
