# Retail AI ChatGPT App 3.0

Retail AI is a chat-first product-discovery and recommendation app. ChatGPT supplies the conversation and voice interface; this package supplies the verified catalogue, deterministic recommendation engine, multilingual explanations, and native product cards.

The app is independent and is not presented as an official app of any retailer. Product links open the public source listing so users can confirm the latest price and availability.

## What is included

- 16,832 deduplicated products across 10 departments.
- 11,557 recommendation-ready products.
- English, Italian, and Farsi/Persian responses and app pages.
- Native product cards with image, price, size, verified reasons, usage, and source link.
- A complete hair-routine flow with multi-select hair/scalp/goals/preferences, optional curl-pattern detail, budget, hairstyle, and shower-stage support.
- General recommendations for makeup, fragrance, skincare/body, personal care, household cleaning, home, wellness, pet care, and curated collections.
- Search and exact product lookup.
- Privacy, terms, support, starter prompts, submission metadata, and automated tests.

## Chat-first architecture

```text
ChatGPT text or voice
        ↓
Retail AI MCP tools
        ↓
verified catalogue + recommendation rules
        ↓
native recommendation cards + product links
```

A separate website is optional. It can later be used for marketing, retailer dashboards, or people who do not use ChatGPT, but it is not required for the core experience.

## Tools

- `search` — catalogue search.
- `fetch` — exact product details by stable product ID.
- `list_departments` — available departments and coverage.
- `recommend_products` — ranked general product recommendations.
- `show_product_recommendations` — native ChatGPT product cards.
- `recommend_hair_routine` — verified hair-routine results.
- `show_hair_routine` — native ChatGPT hair-routine cards.

All tools are read-only. Missing or unverified product claims remain blank and are never treated as true.

## Public routes

- `/mcp` — Streamable HTTP MCP endpoint.
- `/health` — server status.
- `/privacy` — privacy notice in EN/IT/FA.
- `/terms` — terms in EN/IT/FA.
- `/support` — support information in EN/IT/FA.
- `/app-metadata.json` — public app metadata.
- `/logo.svg` — neutral Retail AI logo.
- `/widget-preview?lang=en|it|fa&view=hair` — card preview.

## Run and test

From the `server` folder with Node.js 20 or newer:

```powershell
node --test
node src/http.mjs
```

Then open `http://127.0.0.1:3000/health`.

## Deployment

Use the separate `retail-ai-chatgpt-app-render-upload-3.0.2.zip` package for GitHub and Render. After Render is live, add the final `/mcp` address in ChatGPT under **Settings → Plugins → Add MCP server**. Full steps are in `DEPLOYMENT.md`.

## Submission

- `chatgpt-app-submission.json` contains the review information and exactly five positive test cases.
- `APP-LISTING-EN-IT-FA.md` contains the app name, description, starter prompts, privacy, and support copy.
- `SUBMISSION-CHECKLIST.md` contains the remaining Partner Portal checks.

## Italiano

Retail AI è un'app conversazionale per cercare e confrontare prodotti reali. ChatGPT gestisce testo e voce; questo pacchetto fornisce catalogo verificato, regole di raccomandazione, schede prodotto native e spiegazioni in italiano, inglese e persiano. Il sito web separato è facoltativo.

## فارسی

Retail AI یک برنامه گفت‌وگومحور برای جست‌وجو و پیشنهاد محصولات واقعی است. ChatGPT گفت‌وگوی متنی و صوتی را انجام می‌دهد و این بسته کاتالوگ تأییدشده، منطق پیشنهاد، کارت‌های محصول و توضیحات انگلیسی، ایتالیایی و فارسی را فراهم می‌کند. وب‌سایت جداگانه اختیاری است.
