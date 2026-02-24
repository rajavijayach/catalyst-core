# Catalyst Data Fetching

Catalyst provides two primary mechanisms for data fetching: `serverFetcher` for server-side rendering and `clientFetcher` for client-side navigation.

## useCurrentRouteData Hook

The `useCurrentRouteData` hook is the primary way to access route data in your components. It is imported from `@tata1mg/router`.

```javascript
import { useCurrentRouteData } from '@tata1mg/router';

const MyComponent = () => {
  const { data, error, isFetching } = useCurrentRouteData();

  if (isFetching) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return <div>Data: {JSON.stringify(data)}</div>;
};
```

## serverFetcher

The `serverFetcher` is an `async` function attached to a React component. It is executed on the server before the component is rendered.

- **Usage**: Use for initial page load and data that must be available for SEO or performance.
- **Context**: Receives `params` (route parameters).

```javascript
const MyPage = () => {
  // Access data using useCurrentRouteData
};

MyPage.serverFetcher = async ({ params }) => {
  const response = await fetch(`https://api.example.com/data/${params.id}`);
  const data = await response.json();
  return data;
};

export default MyPage;
```

## clientFetcher

The `clientFetcher` is similar to `serverFetcher`, but it is executed on the client during navigation (using the `Link` component).

- **Usage**: Use to fetch data when navigating between routes without a full page reload.
- **Context**: Receives `params`.

```javascript
const MyPage = () => {
  // Access data using useCurrentRouteData
};

MyPage.clientFetcher = async ({ params }) => {
  const response = await fetch(`https://api.example.com/data/${params.id}`);
  const data = await response.json();
  return data;
};

export default MyPage;
```

## Patterns

### Sharing Fetcher Logic
It's common to define a single fetcher function and assign it to both `serverFetcher` and `clientFetcher`.

```javascript
const fetchData = async ({ params }) => {
  const response = await fetch(`https://api.example.com/data/${params.id}`);
  return response.json();
};

MyPage.serverFetcher = fetchData;
MyPage.clientFetcher = fetchData;
```

### Server-Only Fetching
If you only want to fetch data on the server, omit `clientFetcher`.

### Client-Only Fetching
If you want to fetch data only on the client, omit `serverFetcher`.
