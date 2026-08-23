# Changelog

## 3.0.2 — 2026-08-20

- Added strict filtering for explicit women/men product intent.
- Added verified core-product-type filtering so generic adjectives cannot pull in adjacent categories.
- Fixed `profumo donna` returning men’s deodorants and `garza sterile` returning sterile containers.
- Expanded the regression suite and recommendation-quality audit; all checks pass.

## 3.0.1 — 2026-08-16

- Repaired the official product URLs and display names for five Il Salone Professional Curl records (`P-TIGOTA-205871` through `P-TIGOTA-205875`).
- Excluded unavailable product `P-TIGOTA-842379` because no current official consumer product page could be verified.
- Added catalogue validation that rejects malformed HTTPS URLs and known encoding artifacts.
- Added regression tests for every repaired or excluded record.

## 3.0.0 — 2026-08-16

- Packaged the service as a complete chat-first ChatGPT App with native recommendation cards.
- Added English, Italian, and Farsi app pages, prompts, profile labels, and right-to-left rendering.
- Added public privacy, terms, support, logo, metadata, widget preview, and app-verification routes.
- Added explicit schemas and safety annotations for seven read-only tools.
- Added app-submission metadata, positive/negative review cases, and a submission checklist.
- Normalized malformed source characters at display time without inventing missing product facts.
- Expanded automated coverage to 25 passing tests.

## 2.0.0 — 2026-08-13

- Expanded from haircare to the complete deduplicated Retail AI catalogue.
- Added 16,833 products, ten department views and 11,558 recommendation-ready records.
- Added `list_departments` and `recommend_products` while preserving `search`, `fetch` and `recommend_hair_routine`.
- Kept retailer offers separate from reusable taxonomy; missing official data remains blank.

## 1.1.0 — 2026-08-12

- Reconciled the complete official hair-category catalogue: 1,794 unique SKUs, including 1,741 current public listings.
- Expanded the embedded recommendation dataset to 709 source-complete products and 2,397 evidence-backed taxonomy matches.
- Preserved separate verification statuses for manually reviewed and source-text-mapped products.
- Re-ran the full 14-test server, transport, safety, and recommendation suite successfully.

## 1.0.1 — 2026-08-12

- Kept the Windows test window open after completion.
- Added an unmistakable green success message and a red failure message.
- Kept the local server window open when startup fails so the error can be read.

## 1.0.0 — 2026-08-12

- Added complete 83-product verified catalogue snapshot with 378 taxonomy matches.
- Added standard MCP `search` and `fetch` tools.
- Added multilingual `recommend_hair_routine` tool.
- Added multi-select profile fields, oiliness degree, hairstyle support, shower-stage support, and €500 maximum budget.
- Kept curl pattern and gender profile-only.
- Added strict preference enforcement and separated near matches.
- Added Streamable HTTP and stdio transports.
- Added Docker deployment, Codex plugin metadata, skill guidance, and automated tests.
