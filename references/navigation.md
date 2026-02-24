# Catalyst Navigation

Navigation in Catalyst is handled by the `@tata1mg/router` package, which is a wrapper around `react-router-v6`.

## Components and Hooks

### useNavigate Hook
```javascript
import { useNavigate } from "@tata1mg/router";

const MyComponent = () => {
  const navigate = useNavigate();
  return <button onClick={() => navigate("/about")}>Go to About</button>;
};
```

### Link Component
```javascript
import { Link } from "@tata1mg/router";

<Link to="/about">About Us</Link>
```

## Navigation in Fetchers

Both `serverFetcher` and `clientFetcher` receive a `navigate` function in their arguments.

### clientFetcher Navigation
Used for client-side redirection during navigation.
```javascript
Page.clientFetcher = async ({ navigate }) => {
  navigate("/login");
};
```

### serverFetcher Navigation
Used for server-side redirection (wrapper around `res.send()`).
```javascript
Page.serverFetcher = async ({ navigate }) => {
  navigate("/error");
};
```

## Route Definitions
Routes are defined in `src/js/routes/index.js`.
```javascript
{
  path: "product/:id",
  end: false,
  component: ProductPage,
}
```
