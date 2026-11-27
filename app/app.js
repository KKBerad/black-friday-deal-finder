// TruePrice BF app logic: renders the deal cards and wires up the live
// search box, the category / store / discount filters and the sort control.
// Everything runs from local files; the only links out are the store links
// on each card.
import { DEALS, CHECKED_LABEL } from "./deals.js";

const grid = document.getElementById("grid");
const emptyNote = document.getElementById("empty");
const resultLine = document.getElementById("result-line");
const searchInput = document.getElementById("search");
const catSelect = document.getElementById("filter-cat");
const storeSelect = document.getElementById("filter-store");
const offSelect = document.getElementById("filter-off");
const sortSelect = document.getElementById("sort-by");
const statsBox = document.getElementById("stats");

function money(value) {
  return value % 1 === 0 ? "$" + value.toLocaleString("en-US") : "$" + value.toFixed(2);
}

function verdictClass(verdict) {
  if (verdict === "True low") return "v-true";
  if (verdict === "Strong price") return "v-strong";
  if (verdict === "Good price") return "v-good";
  return "v-routine";
}

function fillSelect(select, values) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
}

function renderStats() {
  const stores = new Set(DEALS.map((d) => d.store));
  const cats = new Set(DEALS.map((d) => d.cat));
  const halfOff = DEALS.filter((d) => d.off >= 50).length;
  const items = [
    "<b>" + DEALS.length + "</b>&nbsp;deals checked",
    "<b>" + stores.size + "</b>&nbsp;stores",
    "<b>" + cats.size + "</b>&nbsp;categories",
    "<b>" + halfOff + "</b>&nbsp;at 50% off or more",
    CHECKED_LABEL,
  ];
  statsBox.innerHTML = items.map((t) => '<span class="stat">' + t + "</span>").join("");
}

function cardHtml(deal) {
  const saving = deal.was - deal.price;
  const storeClass = "store-" + deal.store.toLowerCase().replace(/\s+/g, "");
  return (
    '<article class="card">' +
    '<div class="card-top"><span class="store ' + storeClass + '">' + deal.store + '</span>' +
    '<span class="cat">' + deal.cat + "</span></div>" +
    "<h2>" + deal.name + "</h2>" +
    '<div class="price-row"><span class="price">' + money(deal.price) + '</span>' +
    '<span class="was">' + money(deal.was) + '</span>' +
    '<span class="off">-' + deal.off + "%</span></div>" +
    '<div class="save">You save ' + money(Math.round(saving * 100) / 100) + " vs the usual price</div>" +
    '<div class="verdict ' + verdictClass(deal.verdict) + '"><b>' + deal.verdict + "</b>" +
    '<span class="evidence">' + deal.evidence + "</span></div>" +
    '<div class="meta"><div>Checked: ' + deal.checked + "</div>" +
    "<div>Source: " + deal.source + "</div></div>" +
    '<a class="buy" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + " →</a>" +
    "</article>"
  );
}

function currentList() {
  const query = searchInput.value.trim().toLowerCase();
  const cat = catSelect.value;
  const store = storeSelect.value;
  const minOff = Number(offSelect.value);
  let list = DEALS.filter((deal) => {
    if (cat && deal.cat !== cat) return false;
    if (store && deal.store !== store) return false;
    if (deal.off < minOff) return false;
    if (query) {
      const hay = (deal.name + " " + deal.store + " " + deal.cat).toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
  const mode = sortSelect.value;
  list = list.slice();
  if (mode === "off") list.sort((a, b) => b.off - a.off);
  if (mode === "save") list.sort((a, b) => b.was - b.price - (a.was - a.price));
  if (mode === "low") list.sort((a, b) => a.price - b.price);
  if (mode === "high") list.sort((a, b) => b.price - a.price);
  return list;
}

function render() {
  const list = currentList();
  grid.innerHTML = list.map(cardHtml).join("");
  emptyNote.hidden = list.length !== 0;
  const parts = ["Showing " + list.length + " of " + DEALS.length + " deals"];
  if (catSelect.value) parts.push("Category: " + catSelect.value);
  if (storeSelect.value) parts.push("Store: " + storeSelect.value);
  if (Number(offSelect.value) > 0) parts.push(offSelect.value + "% off or more");
  if (searchInput.value.trim()) parts.push('Search: "' + searchInput.value.trim() + '"');
  resultLine.textContent = parts.join(" · ");
}

function initFromHash() {
  const hash = new URLSearchParams(location.hash.replace(/^#/, ""));
  if (hash.get("cat")) catSelect.value = hash.get("cat");
  if (hash.get("store")) storeSelect.value = hash.get("store");
  if (hash.get("off")) offSelect.value = hash.get("off");
  if (hash.get("q")) searchInput.value = hash.get("q");
  if (hash.get("sort")) sortSelect.value = hash.get("sort");
}

fillSelect(catSelect, [...new Set(DEALS.map((d) => d.cat))].sort());
fillSelect(storeSelect, [...new Set(DEALS.map((d) => d.store))].sort());
initFromHash();
renderStats();
render();
for (const el of [searchInput, catSelect, storeSelect, offSelect, sortSelect]) {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
}
