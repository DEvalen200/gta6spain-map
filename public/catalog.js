export const tiers = ["S", "A", "B", "C"];
const fields = new Set([
  "id",
  "name",
  "kind",
  "x",
  "y",
  "chapters",
  "tier",
  "number",
  "cash",
  "items",
  "description",
]);
const isLabel = (value) => typeof value === "string" && value.trim().length > 0;
const isCoordinate = (value) =>
  Number.isFinite(value) && value >= 0 && value <= 1;
const isPositive = (value) => Number.isSafeInteger(value) && value > 0;

export function validatePlaces(places) {
  if (!Array.isArray(places) || !places.length)
    throw new TypeError("Expected a non-empty array of places");
  const ids = new Set(),
    numbers = new Set();
  for (const [index, place] of places.entries()) {
    const check = (valid, field) => {
      if (!valid)
        throw new TypeError(`places[${index}]: invalid or duplicate ${field}`);
    };
    check(
      place &&
        typeof place === "object" &&
        Object.keys(place).every((key) => fields.has(key)),
      "fields",
    );
    check(
      typeof place.id === "string" &&
        /^[a-z0-9_-]+$/i.test(place.id) &&
        !ids.has(place.id),
      "id",
    );
    ids.add(place.id);
    check(
      isLabel(place.name) && isLabel(place.description),
      "name or description",
    );
    check(isCoordinate(place.x) && isCoordinate(place.y), "coordinates");
    check(
      Array.isArray(place.chapters) &&
        place.chapters.length &&
        place.chapters.every(isPositive),
      "chapters",
    );
    check(Array.isArray(place.items) && place.items.every(isLabel), "items");
    check(Number.isSafeInteger(place.cash) && place.cash >= 0, "cash");
    if (place.kind === "vehicle") {
      check(
        place.number === undefined && place.tier === undefined,
        "vehicle attributes",
      );
      continue;
    }
    check(place.kind === "building", "kind");
    check(tiers.includes(place.tier), "tier");
    check(isPositive(place.number) && !numbers.has(place.number), "number");
    numbers.add(place.number);
  }
  return places;
}

export function visiblePlaces(
  places,
  { chapter, enabled, hideVisited, visited },
) {
  return places.filter(
    (place) =>
      (chapter === 0 || place.chapters.includes(chapter)) &&
      enabled.has(place.tier ?? place.kind) &&
      !(hideVisited && visited.has(place.id)),
  );
}

const storageKey = "gta6spain-map:visited:v1";
export function loadProgress(places) {
  try {
    const ids = JSON.parse(localStorage.getItem(storageKey));
    const known = new Set(places.map((place) => place.id));
    return new Set(Array.isArray(ids) ? ids.filter((id) => known.has(id)) : []);
  } catch {
    return new Set();
  }
}
export function saveProgress(visited) {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...visited]));
    return true;
  } catch {
    return false;
  }
}
