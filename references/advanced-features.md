# Catalyst Advanced Features

## Server Middleware

Catalyst allows you to extend the underlying server (Express) with custom middleware. This is useful for logging, security headers, CORS, or any request-level logic.

### Implementation
Middleware should be added to the server configuration. (Note: Specific location depends on project version, usually in a server-entry or specialized middleware directory).

```javascript
// Example Middleware Pattern
const customMiddleware = (req, res, next) => {
  // Logic here
  console.log(`${req.method} ${req.url}`);
  next(); // Mandatory to continue execution
};

// Application
app.use(customMiddleware);
```

### Best Practices
- **Order**: Define security and logging middleware early.
- **Hanging Requests**: Ensure `next()` is called or a response is sent.
- **Performance**: Keep logic lightweight to avoid blocking the event loop.

## Webpack Customization

Catalyst supports custom Webpack plugins through a `webpackConfig.js` file at the project root.

### Configuration Structure
The file should export an object with specific keys for different build environments.

```javascript
// webpackConfig.js
module.exports = {
  developmentPlugins: [], // Plugins for development
  ssrPlugins: [],         // Plugins for production SSR build
  clientPlugins: []       // Plugins for production client build
};
```

### Example: Adding a Build Monitor
```javascript
const StatoscopeWebpackPlugin = require("@statoscope/webpack-plugin").default;

module.exports = {
  developmentPlugins: [new StatoscopeWebpackPlugin()],
  ssrPlugins: [],
  clientPlugins: []
};
```

### Constraints
- Custom plugins are **appended** to Catalyst's internal list.
- Avoid plugins that modify core optimization strategies (minification, splitting) unless verified compatible.
- Useful for: Asset uploading (S3), bundle analysis, and environment-specific injections.
