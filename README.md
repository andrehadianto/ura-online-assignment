# Configurable Trees

To run the app:

```sh
> pnpm install
> pnpm run dev
```

This is a simple web mapping application that visualizes the open Landscape Trees data available on ArcGIS Online's Living Atlas (https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Landscape_Trees/FeatureServer/0).

You can visit the link above to explore the feature service and its fields.

A function to configure the attribute table and visualization from a fixed data format has been provided in `configuration.ts`, along with the schema. A sample usage is found in `App.tsx`.

The map is rendered using the [ArcGIS Maps SDK for Javascript](https://developers.arcgis.com/javascript/latest/), using the `@arcgis/core` and `@arcgis/map-components` web components.

# Thought Processes

1. Assignment requires me to have a backend and maybe a local db to support creating-custom-config/sharing-custom-config/default-config-for-each-user
2. Vite SPA doesnt support backend. doesnt make sense to spin a new backend for a small scale API.
3. Refactor Vite SPA to tanstack-start fullstack framework.

- tanstack-start is client-first framework. seeing configurable-map, i'm imagining an app product a company bought. i dont need to prioritise SEO, and should be prioritising smooth and seamless experience to the users

4. Enforcing linting and formatting for better multi-dev experience. uses oxc rather than prettier/eslint for its blazing speed performance (since it's written in Rust)
5. Added tailwind since that's what I'm used to.
6. This sets my coding environment.
