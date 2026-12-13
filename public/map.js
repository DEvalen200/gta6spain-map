const L = window.L;
const width = 680,
  height = 880;
const bounds = [
  [-height, 0],
  [0, width],
];
// Image coordinates grow downwards while Leaflet's simple CRS grows northwards.
const position = (place) => [-place.y * height, place.x * width];

export function createMap(onSelect) {
  const map = L.map("map", {
    crs: L.CRS.Simple,
    zoomSnap: 0,
    zoomDelta: 0.5,
    minZoom: -5,
    maxZoom: 3,
    zoomControl: false,
    attributionControl: false,
  });
  L.control
    .zoom({
      position: "topright",
      zoomInTitle: "Acercar",
      zoomOutTitle: "Alejar",
    })
    .addTo(map);
  L.imageOverlay("/island.svg", bounds, { alt: "Isla del Puerto" }).addTo(map);
  const markers = new Map();
  const fit = () =>
    map.fitBounds(bounds, { padding: [16, 16], animate: false });
  fit();
  map.on("resize", fit);
  map.setMaxBounds(L.latLngBounds(bounds).pad(0.35));

  function addMarker(place) {
    const pin = document.createElement("span");
    pin.className = "badge";
    pin.dataset.tier = place.tier ?? "vehicle";
    const icon = L.divIcon({ className: "pin", html: pin, iconSize: [34, 34] });
    const marker = L.marker(position(place), {
      icon,
      title: place.name,
      riseOnHover: true,
    }).addTo(map);
    marker.getElement().setAttribute("aria-label", place.name);
    marker.on("click", () => onSelect(place));
    const entry = { marker, pin };
    markers.set(place.id, entry);
    return entry;
  }

  function draw(places, visited, selected) {
    const visible = new Set(places.map((place) => place.id));
    for (const [id, { marker }] of markers) {
      if (visible.has(id)) continue;
      marker.remove();
      markers.delete(id);
    }
    for (const place of places) {
      const { marker, pin } = markers.get(place.id) ?? addMarker(place);
      pin.textContent = visited.has(place.id)
        ? "✓"
        : String(place.number ?? "V");
      const active = selected?.id === place.id;
      marker.getElement().classList.toggle("selected", active);
      marker.setZIndexOffset(active ? 500 : 0);
    }
  }
  return {
    draw,
    fit,
    focus(place) {
      map.setView(position(place), Math.max(map.getZoom(), 1), {
        animate: false,
      });
    },
  };
}
