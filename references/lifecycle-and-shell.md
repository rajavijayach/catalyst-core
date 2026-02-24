# Catalyst SSR Lifecycle

Catalyst provides several methods in `server/index.js` to hook into different stages of the Server-Side Rendering (SSR) process.

## Lifecycle Methods

| Method | Trigger Point |
| :--- | :--- |
| `preServerInit` | Before the server starts. |
| `onServerError` | If the SSR server fails to start. |
| `onRouteMatch` | After route matching (successful or failed). |
| `onFetcherSuccess` | After `serverFetcher` completes (runs for both success and failure). |
| `onRenderError` | When an error occurs during component rendering. |
| `onRequestError` | Outer-most catch block for the document request. |

### Usage Example
In `server/index.js`:
```javascript
export const preServerInit = () => {
  console.log("Starting Catalyst Server...");
};

export const onRenderError = (error) => {
  console.error("Render failed:", error);
};
```

## Custom Document
You can customize the base HTML structure in `server/document.js`.

```javascript
import { Head, Body } from "catalyst";

function Document(props) {
  return (
    <html lang={props.lang}>
      <Head {...props} />
      {/* Custom tags can go here */}
      <Body {...props} />
    </html>
  );
}
export default Document;
```
*Note: Passing `props` to `Head` and `Body` is mandatory.*
