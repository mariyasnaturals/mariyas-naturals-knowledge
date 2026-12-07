# Privacy review — awards and certification media

Scope: the 32 files the owner supplied (17 award photographs, 1 video,
14 certificates). The repository is public, so every published derivative was
reviewed for personal data that the document does not need in order to mean what
it says.

## What the source files contain

- **EXIF:** none. Every supplied JPEG was checked for an `Exif` marker and has
  none (WhatsApp strips metadata on export), and every derivative is re-encoded
  by `sharp` without `withMetadata()`, so the published files carry no EXIF, GPS,
  device or timestamp data at all.
- **Orientation:** baked into the pixels, not stored as an EXIF flag. The GMP
  certificate is the only source that needed correction (90° clockwise).
- **Upload timestamps** in the WhatsApp filenames (`2026-12-07`) are not event
  dates and are not used anywhere in the content.

## Redactions — permanent, in the pixels

Only one document needed masking. Redactions are burned into the derivative by
`scripts/build-evidence-media.mjs` from rectangles recorded in
`src/data/evidence-media.json`; there is no CSS overlay and the originals are
untouched.

| Document                    | Masked                                                                                          | Why                                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `certs-municipality-form-2` | The applicant’s identity photograph (a portrait in the certificate header)                      | A face is not part of what the licence certifies                                                                        |
| `certs-municipality-form-2` | The applicant’s personal mobile number, twice (entrepreneur block and enterprise contact block) | Personal contact data on a public page invites scraping; the shop’s published business contact is elsewhere on the site |

Verified by inspecting the published 1130 px WebP after the build: the portrait
and both numbers are covered; the enterprise name, business address, licence
number, validity dates and business category remain readable.

## Deliberately **not** redacted

- **Official signatures and seals** of the Drugs Control Administration, the
  Municipality and the Trade Marks Registry. They attest the document; masking
  them would weaken the evidence and misrepresent a public record.
- **The proprietor’s name and registered premises.** These appear on all four
  government documents as the licence holder. Removing them would obscure who
  holds the licence, and they are already public registry data.
- **QR codes** on the Form 25D and the municipal licence. Both encode the issuing
  authority’s own verification link, not private data.
- **The 2023 UK/UAE letters’ printed product list**, including the “Eyebrow Oil”
  spelling, and the Bahrain letter’s “BAHARIN” — the page quotes the paper and
  explains the difference in words.

## Published copies vs originals

|          | Originals                                                  | Published                                                 |
| -------- | ---------------------------------------------------------- | --------------------------------------------------------- |
| Location | `google_drive/` (gitignored), and the owner’s Drive folder | `public/images/evidence/**`                               |
| Format   | JPEG, 0.1–2.4 MB                                           | WebP, 480 / 800–1200 / 1130–1600 px, ≤ 800 KB each        |
| Metadata | none                                                       | none                                                      |
| Altered  | no                                                         | rotation (GMP only) and the masks above                   |
| Served   | never                                                      | thumbnails in the grid, full-size only through the viewer |

Total published evidence media: 24 items, 68 derivatives, 8.5 MB.

## Manifest for review

`src/data/evidence-media.json` is the human-readable record (source file, status,
rotation, redaction rectangles and what each rectangle hides).
`src/data/evidence-assets.json` is generated and carries the SHA-256 of every
published byte; `scripts/validate-media-policy.mjs` fails the build if a
derivative’s bytes change.
