# Contributing

Issues and pull requests are welcome in English or Spanish. Include the steps to reproduce the issue, expected behavior, browser and viewport. Use fictional examples and artwork you can distribute.

## Working on the viewer

- **public/catalog.js** validates the dataset, applies filters and stores progress by stable ID.
- **public/map.js** translates normalized coordinates into Leaflet positions and manages markers.
- **public/app.js** connects the catalog, sidebar and map. Keep identifiers in English and interface text in Spanish.
- **server.js** serves the local preview. New public files must be added explicitly.

Use comments for decisions that would be hard to infer from the code. Keep formatting changes separate from behavior changes when possible.

## Before opening a pull request

Install dependencies with **npm ci --ignore-scripts**. Run **npm run check** with Google Chrome installed. This runs ESLint, Prettier, the Node test suite and browser checks at three viewport widths. To run individual checks use **npm run lint**, **npm run format:check**, **npm test** or **npm run test:browser**.

For a new feature, add a test for its observable behavior. For a layout change, include desktop and mobile screenshots. Never include personal data, credentials, production exports or game files.
