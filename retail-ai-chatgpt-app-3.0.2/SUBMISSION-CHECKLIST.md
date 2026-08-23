# Retail AI ChatGPT App submission checklist

- [x] Public MCP endpoint uses HTTPS: `https://retail-ai-catalogue-mcp.onrender.com/mcp`
- [x] Seven tools have explicit read-only, open-world, destructive and idempotent annotations.
- [x] Every tool declares an output schema.
- [x] Data tools and visual render tools are separated.
- [x] Widget resource uses `text/html;profile=mcp-app`.
- [x] Widget CSP allows only the product-image host and retailer redirect host it needs.
- [x] English, Italian and Farsi starter prompts are included.
- [x] Privacy, terms, support, logo and public app metadata routes are included.
- [x] Submission import file contains exactly five positive and three negative tests.
- [ ] Deploy version 3.0.2 to the public Render service.
- [ ] Set the OpenAI verification challenge token in Render when supplied during submission.
- [ ] Verify developer identity and domain in the OpenAI Platform dashboard.
- [ ] Capture final screenshots from the deployed ChatGPT App.
- [ ] Run all five positive and three negative tests against the deployed endpoint.
- [ ] Upload `chatgpt-app-submission.json` in the ChatGPT App submission form.
