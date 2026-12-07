# GEO and AEO — extractable answers, not AI-only pages

GEO (generative-engine optimisation) and AEO (answer-engine optimisation) here
mean one thing: a page that states a fact plainly enough that a person — or a
machine reading on their behalf — can lift the answer without guessing. It does
not mean separate pages written for machines, and none were created.

## The ten customer questions, and where each is answered

| #   | Question                                                          | Answer on the site                                                                                                                                                                                              | Where                                                                 |
| --- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| 1   | What is Mariyas Herbal Hair Care Oil?                             | A cosmetic herbal hair oil for everyday scalp and hair care, made in Alappuzha district, Kerala                                                                                                                 | `/{l}/hair-oil/` — "What it is"                                       |
| 2   | What is in it?                                                    | The complete list is printed on the pack and published on the official store listing; this site deliberately does not paraphrase it, and publishes no ingredient count until the formulation record is verified | `/{l}/hair-oil/` — "What is in it"                                    |
| 3   | How do I use it?                                                  | Follow the directions on the pack and the official listing; cautions for pregnancy, infants, scalp conditions and allergies                                                                                     | `/{l}/hair-oil/` — "How to use it"                                    |
| 4   | How much does it cost?                                            | `₹540` for 200 ml and `₹1,350` for 500 ml, each printed with the date the store was read, and a statement that the store is the authority                                                                       | `/{l}/hair-oil/` (per pack), `/{l}/products/mariyas-hair-oil-200-ml/` |
| 5   | What sizes are there?                                             | 200 ml and 500 ml hold the same oil; the difference is volume                                                                                                                                                   | `/{l}/hair-oil/`, product pages, size switcher                        |
| 6   | Where can I buy it?                                               | `www.mariyasnaturals.com`, exact listing linked; this site never takes an order or a payment                                                                                                                    | every CTA, pillar, product pages                                      |
| 7   | Is it delivered, and can I return it?                             | Delivery and returns are the store's; the page says so and links the listing rather than inventing terms                                                                                                        | product page price note, purchase steps                               |
| 8   | Is it safe during pregnancy, for children, for a scalp condition? | Ask a qualified practitioner; read the cautions on the pack                                                                                                                                                     | pillar, product pages, care assistant                                 |
| 9   | Will it stop hair fall or grow hair?                              | No such claim is made; customer reviews are opinions, not evidence                                                                                                                                              | pillar FAQ and "What customers say"                                   |
| 10  | Is it for men, women, or both?                                    | The oil is for everyday scalp and hair care; no gender claim and no age claim is made                                                                                                                           | pillar, product page                                                  |

Each answer is a short, self-contained statement in the page's own language, with
the date or the limit attached where the fact is time-bound or unverified.

## Original, verified information

The site publishes facts that exist nowhere else in this combination and are all
traceable to a record:

- the two editions and what actually differs between them (volume, not
  formulation);
- the recorded store price, its date, and the availability observed on that date;
- the exact store listing, SKU and store product id for every one of the 59 public
  products (`docs/seo/product-links.csv`);
- a claim register: which claims the brand _could_ make, what evidence each needs,
  and who approves it (`src/data/knowledge-gates.ts`);
- three Google reviews, reproduced verbatim with attribution, and a statement that
  they are opinions.

## Organisation and social identity

`Organization` nodes carry a name, the site URL, a logo and a `sameAs` list that
resolves to the store, Instagram and Facebook. The Facebook entry is recorded but
its URL returns 403 to this environment — an open item, not a silent guess.

## Machine-readable access

`robots.txt` allows the whole site; there is no AI-crawler block, no
`noai`-style directive and no cloaking. `llms.txt` is **not** published: it would be
a page that exists only for machines, and the same sentences are already on the
pages humans read.

## What is deliberately absent

- No FAQ written for machine consumption only; the pillar's five questions are
  visible, and the `FAQPage` markup mirrors them exactly.
- No invented statistics, no "best in Kerala" superlative, no ingredient count, no
  purity promise, no testimonial beyond the three attributed reviews.
