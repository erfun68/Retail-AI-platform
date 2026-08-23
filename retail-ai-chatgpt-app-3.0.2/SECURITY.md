# Security notes

- All seven tools are read-only and idempotent.
- The app does not ask for names, email addresses, contact details, passwords, payment data, or precise location.
- The app does not persist chat requests or user profiles. The hosting provider may keep normal short-term infrastructure logs.
- No OpenAI API key or retailer credential is required.
- HTTP request bodies are limited to 1 MB.
- Browser origins are restricted to ChatGPT and localhost by default.
- The widget CSP permits only the required product-image host and retailer redirect host.
- Product facts come from the embedded snapshot; missing claims are not inferred.
- Prices and availability can change, so users are directed to the source page before purchase.
- The app provides product guidance, not medical diagnosis or treatment.

For a wide public launch, add gateway rate limiting, privacy-preserving monitoring, automated price refresh, and an incident-response contact. Never set `ALLOWED_ORIGINS=*` permanently.
