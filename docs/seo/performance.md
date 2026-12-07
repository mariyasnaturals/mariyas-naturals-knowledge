# Performance — before and after, measured the same way

These are **laboratory** observations from one machine, one Chromium build and a
simulated mobile profile. They are not field Core Web Vitals, and nothing in this
document should be reported as real-user data.

Method

- same host, same network, same browser for both runs;
- mobile profile: 390 × 844, 4× CPU throttling, 1.6 Mbps down / 750 kbps up,
  150 ms latency; desktop profile unthrottled at 1440 × 900;
- three samples per page per profile, median reported;
- LCP and CLS from PerformanceObserver, `load` + fonts + 1.2 s settle;
- INP is **not measured**. The "interaction probe" column is a single synthetic
  click's latency, reported only to catch a regression — it is not INP;
- script: `npm run measure:pages` (`scripts/measure-purchase-pages.mjs`), raw
  output in `test-results/performance/{before,after}.json`.

## Results

| Page                   | Profile | LCP before | LCP after | Δ              | CLS  | Bytes before → after |
| ---------------------- | ------- | ---------- | --------- | -------------- | ---- | -------------------- |
| Home `/en/`            | mobile  | 2468 ms    | 2484 ms   | +16 ms (+0.6%) | 0.00 | 463 → 464 KB         |
| Home `/en/`            | desktop | 168 ms     | 156 ms    | −12 ms         | 0.00 | 3192 → 3193 KB       |
| Pillar `/en/hair-oil/` | mobile  | 1556 ms    | 1632 ms   | +76 ms (+4.9%) | 0.00 | 212 → 213 KB         |
| Pillar `/en/hair-oil/` | desktop | 72 ms      | 84 ms     | +12 ms         | 0.00 | 212 → 213 KB         |
| 200 ml product         | mobile  | 2008 ms    | 2036 ms   | +28 ms (+1.4%) | 0.00 | 400 → 401 KB         |
| 200 ml product         | desktop | 68 ms      | 72 ms     | +4 ms          | 0.00 | 553 → 554 KB         |

Interpretation: this round added price lines, purchase steps and a buying-guide
block to three page families. The cost is 12–76 ms of LCP in the throttled mobile
profile — 1–5 % — and 1 KB of transfer. Every page stays inside the LCP ≤ 2.5 s
budget, CLS stays at 0.00, and no new image, font or script was added (the
analytics component adds a ~1.5 KB inline script and no request).

The homepage is the closest to the budget (≈2.48 s at 4× CPU / slow 4G). Its LCP
element is the hero poster. If the owner wants headroom there, the cheap moves are
a smaller mobile poster and dropping the hero video preload — both are design
decisions, so neither was taken unilaterally.

## What was preserved

Design, animation, film, gallery, type scale and the mobile call-to-action
placement are unchanged. The new blocks use the existing scale and colours; the
only new CSS is the tagline, price/purchase block, purchase steps, catalogue lede
and collection guide.
