# Structured data report — after MN-SEO-002

## The Search Console item

On `/en/products/mariyas-hair-oil-200-ml/` Search Console reported:

> Either "offers", "review", or "aggregateRating" should be specified

Cause: the `Product` node carried identity only. The earlier build **forbade**
offers on purpose ("prices live on `.com` only"), which left the page with no
eligible rich-result data and produced the warning.

## The fix, and why it is truthful

Two dishonest shortcuts were available and were refused:

- publish a review or rating — this site has three genuine Google reviews, but
  they are opinions, they belong to the reviewer, and hiding them behind
  `aggregateRating` would turn three sentences into a rating the business does not
  have;
- publish a price without saying when it was read — a stale price presented as
  current is a misrepresentation.

What shipped instead is the offer that actually exists, taken from the store data
captured on **2026-11-16**:

```json
{
  "@type": "Product",
  "name": "Mariyas Herbal Hair Care Oil – 200 ml",
  "sku": "89552",
  "url": "https://mariyasnaturals.in/en/products/mariyas-hair-oil-200-ml/",
  "offers": {
    "@type": "Offer",
    "url": "https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/",
    "priceCurrency": "INR",
    "price": "540.00",
    "availability": "https://schema.org/InStock",
    "seller": {
      "@type": "Organization",
      "name": "Mariyas Naturals",
      "url": "https://www.mariyasnaturals.com/"
    }
  }
}
```

Rules that make it defensible:

- `offers.url` is the exact store listing for that pack — never the homepage,
  never another size, never the retired `…/product/mariyas-hair-oil-200ml/`.
- `price` and `availability` come from the same capture as the URL and the SKU.
- `seller` is the store. This site never presents itself as the merchant.
- the page prints the same number with the same date, so a reader sees exactly
  what the crawler reads: `₹540 · official store price, recorded 16 Nov 2026 · in
stock at the store on that date`.
- no `priceValidUntil`, no `aggregateRating`, no `review`, no invented identifiers.

When the store changes a price, the page and the markup go stale **together and
visibly**. `npm run media:import` refreshes the capture; the release checklist asks
for that refresh before packaging.

## Node inventory in the built site (351 pages)

| Type                    | Occurrences |
| ----------------------- | ----------- |
| `Organization`          | 351         |
| `WebSite`               | 351         |
| `BreadcrumbList`        | 340         |
| `ItemPage`              | 295         |
| `CollectionPage`        | 30          |
| `WebPage`               | 16          |
| `FAQPage`               | 5           |
| `WebApplication`        | 5           |
| `Product`               | 295         |
| `Offer`                 | 295         |
| `Question` / `Answer`   | 25 / 25     |
| `ItemList` / `ListItem` | 30 / 1590   |

`FAQPage` appears only on the hair-oil pillar, whose five questions and answers
are visible on the page and identical to the markup. There is no FAQ markup used
purely to chase a rich result.

## Enforcement

`scripts/validate-seo.mjs` fails the build when:

- a `Product` node has no offer;
- the offer URL is not a canonical `https://www.mariyasnaturals.com/product/<slug>/`;
- the offer URL differs from the captured listing for that SKU;
- the price differs from the captured price, or the currency is not INR;
- the seller is not the store, or its URL is not the store origin;
- the retired 200 ml address appears anywhere in the output.

`tests/browser/catalogue.spec.ts` additionally checks, in a real browser, that the
number in the markup is printed on the page.
