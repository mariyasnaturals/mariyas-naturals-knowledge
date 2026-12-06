# Backup and rollback — `mariyasnaturals.in`

Take the backup **before** extracting the new archive, and keep it until the new
site has been checked. Nothing here has been executed; these are the steps the
owner runs in hPanel or over SSH.

## 1. Back up what is live now

### hPanel → Files → File Manager

1. Open **public_html**.
2. Select all (`Ctrl/Cmd + A`) → **Compress** → `zip` →
   name it `backup-public_html-YYYY-MM-DD.zip`.
3. Move that archive **out of `public_html`** (for example to
   `~/backups/` or your own computer). A backup inside the web root is
   downloadable by anyone who guesses the name.

### or SSH

```bash
cd ~/domains/mariyasnaturals.in
tar -czf backup-public_html-$(date +%F).tar.gz -C public_html .
ls -lh backup-public_html-*.tar.gz
mv backup-public_html-*.tar.gz ~/backups/     # outside the web root
```

Also record, before you touch anything:

```bash
du -sh public_html
find public_html -type f | wc -l
```

Write both numbers down. After extraction the file count should be **909** more
or less exactly (the new archive's count), and the size roughly 54 MB.

## 2. Roll back

If the site is broken (blank page, 500, wrong product links, missing CSS):

1. hPanel → File Manager → `public_html` → **Empty** (or delete the extracted
   files). Do not delete `public_html` itself.
2. Upload `backup-public_html-YYYY-MM-DD.zip`, extract into `public_html`, delete
   the archive from the server.
3. Reload `https://mariyasnaturals.in/en/` and confirm the previous site is back.

Over SSH:

```bash
cd ~/domains/mariyasnaturals.in
rm -rf public_html/*
tar -xzf ~/backups/backup-public_html-YYYY-MM-DD.tar.gz -C public_html
```

4. In Search Console, do **not** change anything during a rollback. The sitemap,
   property and verification are unchanged by either direction.

## 3. Partial rollback

Because this is a static site, a partial rollback is just re-uploading the files
that changed. If only one page is wrong, replace that one `index.html` from the
backup:

```bash
tar -xzf ~/backups/backup-public_html-YYYY-MM-DD.tar.gz \
  -C public_html en/products/mariyas-hair-oil-200-ml/index.html
```

## 4. Known-good reference

| Release  | Commit    | Payload digest                                                     | State                        |
| -------- | --------- | ------------------------------------------------------------------ | ---------------------------- |
| Round 11 | `655b692` | `8daf117d5c20f6a5e79ed6bc18c61ec002a4831b5a8602e52b25bf7c7d51e338` | deployed, verified live      |
| Round 12 | `8ea0b9e` | `6fd7e9be125ccf31938c4439ed6bc26a632641f8076ea4b4c53e77f37c892c88` | this candidate, not deployed |

Both can be rebuilt from source at any time:

```bash
git checkout <commit>
rm -rf dist
NODE_OPTIONS="--import data:text/javascript,process.versions.webcontainer='1'" \
  SITE_URL=https://mariyasnaturals.in SITE_ENV=production ALLOW_INDEXING=true \
  npm run build
```

Until round 11's archive is replaced on the owner's Drive folder, keep that file
too — it is a second independent way back.
