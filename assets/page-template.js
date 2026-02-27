import React from "react";
import { useCurrentRouteData } from "@tata1mg/router";
{{cssImport}}

const {{componentName}} = () => {
  const { data, error, isFetching } = useCurrentRouteData();

  if (isFetching) return <div>Loading...</div>;
  if (error) return <div>Something went wrong.</div>;

  return (
    <section{{wrapperProps}}>
      <h1>{{title}}</h1>
      {/* Render untrusted API data as plain text only. */}
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </section>
  );
};

{{fetchersBlock}}
export default {{componentName}};
