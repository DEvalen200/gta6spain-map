import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { pathToFileURL } from "node:url";

const files = new Map(
  [
    "index.html",
    "app.js",
    "catalog.js",
    "map.js",
    "style.css",
    "island.svg",
    "places.json",
  ].map((file) => ["/" + file, "public/" + file]),
);
files.set("/", "public/index.html");
for (const file of ["leaflet.css", "leaflet.js"])
  files.set("/" + file, "node_modules/leaflet/dist/" + file);
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
};

export function createPreview() {
  return createServer(async (request, response) => {
    response.setHeader(
      "Content-Security-Policy",
      "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
    );
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (!["GET", "HEAD"].includes(request.method))
      return response.writeHead(405, { Allow: "GET, HEAD" }).end();
    const file = files.get(request.url.split("?")[0]);
    if (!file) return response.writeHead(404).end();
    try {
      const contents = await readFile(new URL(file, import.meta.url));
      response
        .writeHead(200, {
          "Content-Type": types[extname(file)] + "; charset=utf-8",
        })
        .end(contents);
    } catch (error) {
      console.error(error);
      response.writeHead(500).end();
    }
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  createPreview().listen(3081, "127.0.0.1", () =>
    console.log("http://127.0.0.1:3081/"),
  );
}
