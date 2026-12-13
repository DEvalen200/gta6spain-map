# GTA6Spain Map

[English](README.md) · [Web de GTA6Spain](https://gta6spain.es/)

Visor independiente basado en los capítulos y el seguimiento de progreso de GTA6Spain. La isla ficticia incluye cinco edificios y un vehículo. Puedes ordenar los lugares por dinero, consultar los objetos de cada ficha y ocultar los sitios que ya has visitado.

![Isla del Puerto con seis marcadores](preview.png)

## Probar el visor

Usa Node.js 22.13 o superior de la rama 22, o Node.js 24 en adelante.

```sh
npm ci --ignore-scripts
npm start
```

Abre [el mapa local](http://127.0.0.1:3081/), elige **Todo el mapa**, entra en **Mercado** y pulsa **Marcar como visitado**. El progreso se guarda en ese navegador. Una vez instaladas las dependencias, el visor funciona sin conexión.

## Crear un mapa propio

1. Sustituye [la isla](public/island.svg) por una imagen que puedas distribuir. Si cambia la proporción, ajusta las dimensiones en [map.js](public/map.js).
2. Edita [places.json](public/places.json). Las coordenadas van de 0 a 1 desde la esquina superior izquierda. Conserva los identificadores de los lugares existentes para mantener el progreso.
3. Ejecuta **npm test** y recarga la página. Los capítulos se obtienen del catálogo.

El proyecto está disponible bajo [licencia MIT](LICENSE). El servidor real, las herramientas de edición, la base de datos y los recursos del juego quedan fuera de esta edición. Consulta la [guía de contribución](CONTRIBUTING.md) para proponer cambios.
