// DealHound's HTML: every card and detail page, built from the deal data.
// Every value is escaped before it goes into the page.

import { discountPercent, sameProduct, savingDollars } from "./filters.js";

const escape = (value) =>
  String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function usd(amount) {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function checkLabel(iso) {
  const date = new Date(iso);
  return `${date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Jakarta",
  })} WIB`;
}

function verdictClass(verdict) {
  return verdict === "NEW LOW" ? "new-low" : verdict === "STRONG" ? "strong" : "routine";
}

export function dealCard(deal) {
  return `<article class="card">
  <div class="card-top"><span class="badge ${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span><span class="discount">-${discountPercent(deal)}%</span></div>
  <h3><a href="#/deal/${encodeURIComponent(deal.id)}">${escape(deal.title)}</a></h3>
  <p class="meta"><span class="store">${escape(deal.store)}</span> &middot; <span class="category">${escape(deal.category)}</span></p>
  <p class="prices"><span class="sale">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="save">save ${usd(savingDollars(deal))}</span></p>
  <p class="evidence"><span class="why">Why it's a deal:</span> ${escape(deal.evidence)}</p>
  <p class="checked">Checked ${checkLabel(deal.checked)} &middot; ${escape(deal.source)}</p>
  <p class="actions"><a class="store-link" href="${escape(deal.url)}" rel="noopener" target="_blank">View at ${escape(deal.store)} &rarr;</a> <a class="details-link" href="#/deal/${encodeURIComponent(deal.id)}">Details</a></p>
</article>`;
}

export function dealGrid(shown) {
  if (shown.length === 0) {
    return `<p class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</p>`;
  }
  return `<div class="grid">${shown.map(dealCard).join("")}</div>`;
}

export function dealDetail(deals, deal) {
  const others = sameProduct(deals, deal);
  const compare =
    others.length === 0
      ? ""
      : `<section class="compare"><h2>Same product, other stores</h2>
  <table><thead><tr><th>Store</th><th>Price</th><th>Usual</th><th>Discount</th><th></th></tr></thead><tbody>
  ${others
    .map(
      (other) => `<tr><td>${escape(other.store)}</td><td>${usd(other.price)}</td><td>${usd(other.was)}</td><td>-${discountPercent(other)}%</td><td><a href="${escape(other.url)}" rel="noopener" target="_blank">View at ${escape(other.store)}</a></td></tr>`,
    )
    .join("")}
  </tbody></table>
  <p class="compare-note">Best price here: <strong>${usd(Math.min(deal.price, ...others.map((o) => o.price)))}</strong> at ${escape(
    [...others, deal].reduce((best, d) => (d.price < best.price ? d : best)).store,
  )}.</p></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p><span class="badge ${verdictClass(deal.verdict)}">${escape(deal.verdict)}</span> <span class="discount">-${discountPercent(deal)}%</span></p>
  <h1>${escape(deal.title)}</h1>
  <p class="meta"><span class="store">${escape(deal.store)}</span> &middot; <span class="category">${escape(deal.category)}</span></p>
  <p class="prices big"><span class="sale">${usd(deal.price)}</span> <s class="was">${usd(deal.was)}</s> <span class="save">save ${usd(savingDollars(deal))}</span></p>
  <p class="evidence"><strong>Is it really a deal?</strong> ${escape(deal.evidence)}</p>
  <dl>
    <dt>Checked</dt><dd>${checkLabel(deal.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(deal.source)}</dd>
    <dt>Store link</dt><dd><a href="${escape(deal.url)}" rel="noopener" target="_blank">${escape(deal.url)}</a></dd>
  </dl>
  <p class="actions"><a class="store-link" href="${escape(deal.url)}" rel="noopener" target="_blank">Buy at ${escape(deal.store)} &rarr;</a></p>
</article>
${compare}`;
}

export function notFound() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
