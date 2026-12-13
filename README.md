# GTA6Spain Map

[Español](README.es.md) · [Live project](https://gta6spain.es/) · [Contributing](CONTRIBUTING.md)

A standalone map viewer based on the chapter and progress features of GTA6Spain. The included island has five buildings and one vehicle. Pick a chapter, compare locations by reward and keep a checklist in your browser.

![Island with six markers and a list of buildings sorted by number](preview.png)

## Run locally

Use Node.js 22.13+ on the 22.x line or Node.js 24+. Leaflet is the only runtime dependency.

```sh
npm ci --ignore-scripts
npm start
```

Open [localhost on port 3081](http://127.0.0.1:3081/). Select **Todo el mapa**, open **Mercado** and choose **Marcar como visitado**. Reload to check your progress. The interface is in Spanish.

After installation, the preview works offline. It binds to the loopback interface and serves a fixed set of files. The demo uses a fictional island and local data. The live site's backend, editor, game assets, analytics and database are separate.

## Use your own artwork and data

Replace [island.svg](public/island.svg) with artwork you can distribute. If its proportions change, adjust the width and height in [map.js](public/map.js). Edit [places.json](public/places.json) and reload. The chapter list follows the data.

| Field             | Format                                                                                          |
| ----------------- | ----------------------------------------------------------------------------------------------- |
| id                | Unique, stable key using letters, digits, hyphens or underscores. Saved progress uses this key. |
| name, description | Nonempty text                                                                                   |
| x, y              | Coordinates from 0 to 1, measured from the top left                                             |
| kind              | building or vehicle                                                                             |
| chapters          | One or more positive integers                                                                   |
| number, tier      | Buildings only. Unique positive number and one of S, A, B, C                                    |
| cash, items       | Nonnegative whole dollars and an array of item names. Use an empty array for no items.          |

Run **npm test** after editing the catalog. See [CONTRIBUTING.md](CONTRIBUTING.md) for browser tests and style checks.

## Credits and license

The original GTA6Spain project was developed by DEvalen200 with contributions from gartnerleandro. This independent fan project is unaffiliated with Rockstar Games and Take-Two. The code and original examples here are available under the [MIT license](LICENSE). [Leaflet](https://github.com/Leaflet/Leaflet/blob/v1.9.4/LICENSE) is installed separately under BSD-2-Clause.
