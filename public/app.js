import { createMap } from "./map.js";
import {
  tiers,
  validatePlaces,
  visiblePlaces,
  loadProgress,
  saveProgress,
} from "./catalog.js";

const byId = (id) => document.getElementById(id);
const money = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function button(text, onClick) {
  const node = element("button", text);
  node.onclick = onClick;
  return node;
}
const sorters = {
  number: (a, b) => (a.number ?? 0) - (b.number ?? 0),
  name: (a, b) => a.name.localeCompare(b.name, "es"),
  cash: (a, b) => b.cash - a.cash,
};
const chapterLabel = (chapter) =>
  chapter === 0 ? "Todo el mapa" : "Capítulo " + chapter;
function start(places) {
  const categories = [...tiers, "vehicle"];
  const state = {
    chapter: null,
    view: "building",
    selected: null,
    enabled: new Set(categories),
    visited: loadProgress(places),
    hideVisited: false,
  };
  const map = createMap(selectPlace);
  const tabs = document.querySelectorAll("[data-view]");
  byId("status").textContent = "";

  function selectPlace(place) {
    state.selected = place;
    render();
    map.focus(place);
    byId("close").focus();
  }

  function showList() {
    state.selected = null;
    render();
    map.fit();
    if (state.chapter === null) byId("options").firstElementChild.focus();
    else byId("back").focus();
  }
  function chooseChapter(chapter) {
    state.chapter = chapter;
    state.view = "building";
    showList();
  }

  function renderDetail(place) {
    byId("name").textContent = place.name;
    byId("description").textContent = place.description;
    const items = [...place.items];
    if (place.cash) items.unshift(money.format(place.cash));
    byId("items").replaceChildren(...items.map((item) => element("li", item)));
    const visited = state.visited.has(place.id);
    byId("visit").textContent = visited
      ? "✓ Visitado · Desmarcar"
      : "Marcar como visitado";
    byId("visit").setAttribute("aria-pressed", visited);
  }
  function locationButton(place) {
    const row = button("", () => selectPlace(place));
    const badge = element(
      "span",
      state.visited.has(place.id) ? "✓" : (place.tier ?? "V"),
    );
    badge.className = "badge";
    badge.dataset.tier = place.tier ?? "vehicle";
    row.append(
      badge,
      element(
        "span",
        place.number ? place.number + ". " + place.name : place.name,
      ),
    );
    if (place.cash) row.append(element("small", money.format(place.cash)));
    return row;
  }

  function render() {
    byId("progress").max = places.length;
    byId("progress").value = state.visited.size;
    byId("count").textContent =
      state.visited.size + " de " + places.length + " visitados";
    byId("chapters").hidden = state.chapter !== null;
    byId("explorer").hidden = state.chapter === null || Boolean(state.selected);
    byId("detail").hidden = !state.selected;
    const visible = visiblePlaces(places, state);
    map.draw(visible, state.visited, state.selected);
    if (state.chapter === null) return;
    if (state.selected) return renderDetail(state.selected);
    byId("heading").textContent = chapterLabel(state.chapter);
    for (const tab of tabs)
      tab.setAttribute("aria-pressed", tab.dataset.view === state.view);
    byId("filters").hidden = state.view !== "filters";
    byId("list").hidden = state.view === "filters";
    const rows = visible
      .filter((place) => place.kind === state.view)
      .sort(sorters[byId("sort").value]);
    byId("results").replaceChildren(...rows.map(locationButton));
    if (!rows.length)
      byId("results").append(element("p", "No hay lugares con estos filtros."));
  }
  const chapters = new Set(places.flatMap((place) => place.chapters));
  for (const chapter of [0, ...Array.from(chapters).sort((a, b) => a - b)]) {
    const option = button(chapterLabel(chapter), () => chooseChapter(chapter));
    const count = places.filter(
      (place) => !chapter || place.chapters.includes(chapter),
    ).length;
    option.append(
      element("small", count === 1 ? "1 lugar" : count + " lugares"),
    );
    byId("options").append(option);
  }
  for (const category of categories) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = true;
    input.onchange = () => {
      if (input.checked) state.enabled.add(category);
      else state.enabled.delete(category);
      render();
    };
    const label = element(
      "label",
      category === "vehicle" ? "Vehículos" : "Nivel " + category,
    );
    label.prepend(input);
    document.querySelector("fieldset").append(label);
  }
  byId("hide").onchange = (event) => {
    state.hideVisited = event.target.checked;
    render();
  };
  byId("sort").onchange = render;
  for (const tab of tabs)
    tab.onclick = () => {
      state.view = tab.dataset.view;
      render();
    };
  byId("back").onclick = () => chooseChapter(null);
  byId("close").onclick = showList;
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.selected) showList();
  });
  byId("visit").onclick = () => {
    const { id } = state.selected;
    if (state.visited.has(id)) state.visited.delete(id);
    else state.visited.add(id);
    byId("status").textContent = saveProgress(state.visited)
      ? ""
      : "El progreso solo se conservará en esta pestaña.";
    if (state.hideVisited && state.visited.has(id)) showList();
    else render();
  };
  render();
}
try {
  const response = await fetch("/places.json");
  if (!response.ok) throw Error("HTTP " + response.status);
  start(validatePlaces(await response.json()));
} catch (error) {
  console.error(error);
  byId("status").textContent =
    "No se ha podido cargar el mapa. Revisa places.json.";
}
