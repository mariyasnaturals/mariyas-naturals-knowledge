# Deploy instructions — `mariyasnaturals.in` on Hostinger

Release candidate: commit `8ea0b9e`, round 12 (MN-SEO-002).

- Archive: `release/mariyas-in-seo-002-8ea0b9e.zip` — 43 MB
  SHA-256 `7c4d9556390c5692f67f682862ef0cace1f6c1fd46ceffab2c372e22a6037343`
- Archive: `release/mariyas-in-seo-002-8ea0b9e.tar.gz` — 41 MB
  SHA-256 `79057d75d2b2e7a4f7210e082e49667478c9bce7405b1cfdb0323732d0fb46db`
- Payload: 909 files, `dist/` content digest (sorted `sha256sum` of every file,
  hashed) `6fd7e9be125ccf31938c4439ed6bc26a632641f8076ea4b4c53e77f37c892c88`

**This archive is the complete deployable site. Nothing else is required: it is
static HTML, CSS, JavaScript, images and fonts.**

> Nothing in this document has been executed. No file has been uploaded to
> Hostinger, and no DNS, WordPress, WooCommerce or `.com` change has been made.

## 1. What is inside, and where it goes

The archive contents sit at the **root of the archive** — `index.html`,
`robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`, `_astro/`, `brand/`,
`images/`, `videos/`, and one directory per language (`en/`, `ml/`, `hi/`,
`ta/`, `kn/`).

**Extraction root: `public_html`.** Extract _into_ it, so that
`public_html/index.html` is this file — do not create
`public_html/mariyas-in-seo-002-8ea0b9e/`. There is no application server, no
`node_modules`, no build step and no database on the host: upload the files and
the site is live.

`.htaccess` is **not** in the archive. The existing one on the host stays as it is;
this release does not add, replace or remove any redirect rule.

## 2. Before uploading: take a backup

Do not skip this. Steps and the rollback procedure are in
[`BACKUP-AND-ROLLBACK.md`](BACKUP-AND-ROLLBACK.md).

## 3. Upload, one of two ways

### A. hPanel → Files → File Manager (simplest)

1. Log in to Hostinger hPanel, open **Websites → mariyasnaturals.in → File
   Manager**.
2. Confirm the document root is `public_html`.
3. Upload `mariyas-in-seo-002-8ea0b9e.zip` into `public_html`.
4. Select it → **Extract** → extract into `public_html` (not a subfolder).
   Overwrite when asked.
5. Delete the `.zip` from the server afterwards. It must not be reachable at
   `/mariyas-in-seo-002-8ea0b9e.zip`.
6. Confirm `public_html/index.html` exists and that no directory named
   `mariyas-in-seo-002-8ea0b9e` was created. If one was, move its contents up one
   level and delete the folder.

### B. SFTP

Host, port, username and password come from hPanel → **Files → FTP Accounts**;
use port 65002 for SSH/SFTP if that is what the account shows.

```bash
# 1. verify the archive you downloaded
shasum -a 256 mariyas-in-seo-002-8ea0b9e.zip
#    expected: 7c4d9556390c5692f67f682862ef0cace1f6c1fd46ceffab2c372e22a6037343

# 2. upload and extract on the host (adjust user@host and the domain path)
scp -P 65002 mariyas-in-seo-002-8ea0b9e.zip USER@HOST:~/domains/mariyasnaturals.in/public_html/
ssh -p 65002 USER@HOST
cd ~/domains/mariyasnaturals.in/public_html
unzip -o mariyas-in-seo-002-8ea0b9e.zip
rm mariyas-in-seo-002-8ea0b9e.zip
```

If the host path differs, use the one shown in hPanel next to **Public_html**.

## 4. Verify after upload (five minutes, in this order)

1. `https://mariyasnaturals.in/` loads, redirects to `/en/`, header and footer
   render.
2. `https://mariyasnaturals.in/en/hair-oil/` shows **₹540** and **₹1,350** with
   "official store price, recorded 16 Nov 2026", the three purchase steps, and
   two "Open the official store" buttons.
3. `https://mariyasnaturals.in/en/products/mariyas-hair-oil-200-ml/` shows a
   **Buy on Official Store** button, the price line, the three steps, and a
   `₹540` that matches the button's destination.
4. Click the buy button: it must land on
   `https://www.mariyasnaturals.com/product/mariyas-herbal-hair-care-oil-200-ml/`
   and show the same product and pack.
5. `https://mariyasnaturals.in/ml/`, `/hi/`, `/ta/`, `/kn/` — home H1 is in the
   local script, and the page titles end with the local brand name.
6. `https://mariyasnaturals.in/robots.txt` still lists the sitemap, and
   `/sitemap-0.xml` returns 200 with 340 `<loc>` entries.
7. A view-source of the product page shows `"@type": "Offer"` with
   `"price": "540.00"` and the store URL.
8. Google Search Console → URL Inspection on the 200 ml URL, then **Request
   indexing**. Do not resubmit the sitemap as a new property; the existing one is
   unchanged.

If any of 1–4 fails, roll back per `BACKUP-AND-ROLLBACK.md` before doing anything
else.

## 5. What this release does not do

- No DNS change, no nameserver change, no Change of Address.
- No WordPress, WooCommerce, database, `.com` or checkout change.
- No new redirect; the existing `.htaccess` is untouched.
- No analytics request: measurement stays off until a Measurement ID is approved
  (see `docs/seo/analytics.md`).
- No payment or advertising change.

## 6. After the upload — owner follow-up

1. Native-language review of the strings listed in `docs/seo/multilingual.md`.
2. Decide the analytics Measurement ID (or leave measurement off).
3. Re-capture store prices before the next release:
   `npm run media:import` — the printed price and the `Offer` both carry the
   capture date on purpose.
