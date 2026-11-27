// DealHound's filtering and sorting: pure functions over the deal list, so the
// list view and the detail view always agree about what "best" means.

export const VERDICT_RANK = { "NEW LOW": 0, STRONG: 1, ROUTINE: 2 };

export function discountPercent(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savingDollars(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// state: { query, category, store, minDiscount, verdict, sort }
export function applyFilters(deals, state) {
  const query = state.query.trim().toLowerCase();
  const kept = deals.filter((deal) => {
    if (query !== "") {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountPercent(deal) < state.minDiscount) return false;
    if (state.verdict !== "All" && deal.verdict !== state.verdict) return false;
    return true;
  });
  return sortDeals(kept, state.sort);
}

export function sortDeals(deals, sort) {
  const list = [...deals];
  if (sort === "discount") {
    list.sort((a, b) => discountPercent(b) - discountPercent(a) || savingDollars(b) - savingDollars(a));
  } else if (sort === "saving") {
    list.sort((a, b) => savingDollars(b) - savingDollars(a) || discountPercent(b) - discountPercent(a));
  } else if (sort === "price") {
    list.sort((a, b) => a.price - b.price);
  } else {
    // "best": verdict first, then biggest discount, then biggest saving.
    list.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
        discountPercent(b) - discountPercent(a) ||
        savingDollars(b) - savingDollars(a),
    );
  }
  return list;
}

export function distinctValues(deals, field) {
  return [...new Set(deals.map((deal) => deal[field]))].sort();
}

export function sameProduct(deals, deal) {
  if (!deal.group) return [];
  return deals.filter((other) => other.group === deal.group && other.id !== deal.id);
}
