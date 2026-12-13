import test from "node:test";
import assert from "node:assert/strict";
import { validatePlaces, visiblePlaces, tiers } from "../public/catalog.js";
import places from "../public/places.json" with { type: "json" };

test("the shipped island is valid", () =>
  assert.equal(validatePlaces(places), places));
for (const [field, value] of Object.entries({
  id: places[1].id,
  number: places[1].number,
  x: -1,
  y: 1.04,
  tier: "D",
  chapters: [0],
  items: [null],
  cash: -1,
  unknown: "extra",
})) {
  test("reject invalid " + field, () => {
    const rows = structuredClone(places);
    rows[0][field] = value;
    assert.throws(() => validatePlaces(rows), TypeError);
  });
}
test("chapter, category and progress filters compose without changing the catalog", () => {
  const filters = {
    chapter: 2,
    enabled: new Set([...tiers, "vehicle"]),
    hideVisited: true,
    visited: new Set(["market"]),
  };
  const ids = () => visiblePlaces(places, filters).map((place) => place.id);
  assert.deepEqual(ids(), ["station", "van"]);
  filters.enabled.delete("vehicle");
  assert.deepEqual(ids(), ["station"]);
  filters.hideVisited = false;
  assert.deepEqual(ids(), ["market", "station"]);
  filters.chapter = 0;
  assert.equal(ids().length, 5);
  assert.equal(places.length, 6);
});
