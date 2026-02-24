# Catalyst Core Concepts

## Project Structure

A typical Catalyst project follows this structure:
- `src/js/pages/`: Page components.
- `src/js/routes/index.js`: Route configuration.
- `src/js/components/`: Reusable React components.
- `src/static/css/`: Global and component-specific styles.
- `client/styles.js`: Entry point for style imports.
- `webpackConfig.js`: Optional custom Webpack configuration.

## Key CLI Commands

- `npx create-catalyst-app@latest`: Scaffold a new project.
- `npm run start`: Start the development server (default port: 3005).
- `npm run build`: Build for production.

## Routing

Catalyst uses a configuration-based routing system. Routes are typically defined in `src/js/routes/index.js`.

### Basic Route Structure
```javascript
import Home from '../pages/Home';

const routes = [
  {
    path: "/",
    index: true,
    component: Home
  }
];

export default routes;
```

### Nested Routes and Layouts
Use the `children` property and the `Outlet` component for nested routing.

```javascript
import MainLayout from '../components/MainLayout';
import Home from '../pages/Home';
import About from '../pages/About';

const routes = [
  {
    path: "/",
    component: MainLayout,
    children: [
      { path: "", index: true, component: Home },
      { path: "about", component: About }
    ]
  }
];
```

In `MainLayout.js`:
```javascript
import { Outlet } from '@tata1mg/router';

const MainLayout = () => (
  <div>
    <header>Header</header>
    <Outlet />
    <footer>Footer</footer>
  </div>
);
```

### Navigation
Use the `Link` component from `@tata1mg/router` for client-side navigation.

```javascript
import { Link } from '@tata1mg/router';

<Link to="/about">Go to About</Link>
```

## Styling

Catalyst supports standard CSS. Styles should be registered in `client/styles.js`.

1. Create a CSS file: `src/static/css/base/styles.css`.
2. Import it in `client/styles.js`:
   ```javascript
   import "@css/base/styles.css";
   ```

## Asset Loading

- Images: Typically placed in `src/static/images/`.
- Fonts: Configure font loading in the project setup.
