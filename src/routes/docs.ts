import { createFileRoute } from "@tanstack/react-router";

// Swagger UI from a CDN, pointed at /openapi.json. Same origin, so "Try it out" sends the device cookie.
const HTML = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Configurable Trees API</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
    <script>SwaggerUIBundle({ url: "/openapi.json", dom_id: "#swagger" });</script>
  </body>
</html>`;

export const Route = createFileRoute("/docs")({
  server: {
    handlers: { GET: () => new Response(HTML, { headers: { "content-type": "text/html" } }) },
  },
});
