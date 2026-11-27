// DealHound's wiring: controls, hash routes and rendering. The deals live in
// data.js, the filtering in filters.js and the HTML in views.js; this file only
// connects them to the page.
//
//   #/            the deal list, with search and filters
//   #/deal/<id>   one deal, with a same-product comparison
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CHECKED_LABEL, deals } from "./data.js";
import { applyFilters, discountPercent, distinctValues } from "./filters.js";
import { dealDetail, dealGrid, notFound, usd } from "./views.js";

const app = document.getElementById("app");
const countLine = document.getElementById("count-line");

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  verdict: "All",
  sort: "best",
};

const SORT_LABELS = {
  best: "best deals first",
  discount: "biggest discount",
  saving: "biggest saving",
  price: "lowest price",
};

const categories = distinctValues(deals, "category");
const stores = distinctValues(deals, "store");

function statsHTML() {
  const newLows = deals.filter((d) => d.verdict === "NEW LOW").length;
  const totalSaving = deals.reduce((sum, d) => sum + (d.was - d.price), 0);
  return `<p class="stats"><strong>${deals.length} deals</strong> &middot; <strong>${newLows} new lows</strong> &middot; <strong>${usd(
    Math.round(totalSaving),
  )} total saving</strong> &middot; ${stores.length} stores &middot; all prices checked ${CHECKED_LABEL}</p>`;
}

function controlsHTML() {
  const options = (values, allLabel) =>
    `<option value="All">${allLabel}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join("");
  return `<section class="controls" aria-label="Search and filter deals">
  <label class="search-label">Search <input id="search" type="search" placeholder="Try AirPods, TV, LEGO&hellip;"></label>
  <label>Category <select id="category">${options(categories, "All categories")}</select></label>
  <label>Store <select id="store">${options(stores, "All stores")}</select></label>
  <label>Min. discount <select id="min-discount">
    <option value="0">Any discount</option>
    <option value="20">20% off or more</option>
    <option value="30">30% off or more</option>
    <option value="40">40% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Verdict <select id="verdict">
    <option value="All">Any verdict</option>
    <option value="NEW LOW">New lows only</option>
    <option value="STRONG">Strong deals</option>
    <option value="ROUTINE">Routine sales</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="best">Best deals first</option>
    <option value="discount">Biggest discount</option>
    <option value="saving">Biggest saving</option>
    <option value="price">Lowest price</option>
  </select></label>
  <button id="clear-filters" type="button">Clear filters</button>
</section>`;
}

function refreshGrid() {
  const shown = applyFilters(deals, state);
  const grid = document.getElementById("deal-grid");
  if (grid) grid.innerHTML = dealGrid(shown);
  countLine.textContent = `Showing ${shown.length} of ${deals.length} deals — sorted: ${SORT_LABELS[state.sort]}`;
}

function bindControls() {
  const search = document.getElementById("search");
  search.value = state.query;
  document.getElementById("category").value = state.category;
  document.getElementById("store").value = state.store;
  document.getElementById("min-discount").value = String(state.minDiscount);
  document.getElementById("verdict").value = state.verdict;
  document.getElementById("sort").value = state.sort;
  search.addEventListener("input", () => {
    state.query = search.value;
    refreshGrid();
  });
  document.getElementById("category").addEventListener("change", (event) => {
    state.category = event.target.value;
    refreshGrid();
  });
  document.getElementById("store").addEventListener("change", (event) => {
    state.store = event.target.value;
    refreshGrid();
  });
  document.getElementById("min-discount").addEventListener("change", (event) => {
    state.minDiscount = Number(event.target.value);
    refreshGrid();
  });
  document.getElementById("verdict").addEventListener("change", (event) => {
    state.verdict = event.target.value;
    refreshGrid();
  });
  document.getElementById("sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    refreshGrid();
  });
  document.getElementById("clear-filters").addEventListener("click", () => {
    state.query = "";
    state.category = "All";
    state.store = "All";
    state.minDiscount = 0;
    state.verdict = "All";
    state.sort = "best";
    render();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | DealHound`;
    app.innerHTML = found ? dealDetail(deals, found) : notFound();
    countLine.textContent = found
      ? `${found.store} · ${found.category} · -${discountPercent(found)}% · checked ${CHECKED_LABEL}`
      : "";
  } else {
    document.title = "DealHound — Black Friday Deal Finder";
    app.innerHTML = `${statsHTML()}${controlsHTML()}<div id="deal-grid"></div>`;
    bindControls();
    refreshGrid();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
