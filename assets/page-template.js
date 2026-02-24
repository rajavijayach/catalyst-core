import React from 'react';
import { useCurrentRouteData } from '@tata1mg/router';

const {{componentName}} = () => {
  const { data, error, isFetching } = useCurrentRouteData();

  if (isFetching) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div className="{{className}}">
      <h1>{{title}}</h1>
      <pre>{JSON.stringify(data, null, 2)}</pre>
    </div>
  );
};

const fetchData = async ({ params }) => {
  // Replace with your API call
  // const response = await fetch(`https://api.example.com/data/${params.id}`);
  // return response.json();
  return { message: "Hello from Catalyst!" };
};

{{componentName}}.serverFetcher = fetchData;
{{componentName}}.clientFetcher = fetchData;

export default {{componentName}};
