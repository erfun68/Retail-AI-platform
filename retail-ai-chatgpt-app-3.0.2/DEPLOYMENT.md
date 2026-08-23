# Retail AI 3.0 deployment — EN / IT / FA

The deployable server is the chat/voice app backend. It is not the questionnaire website and it must go to Render or another Docker host, not Netlify Drop.

## English

### A. Upload to GitHub

1. Extract `retail-ai-chatgpt-app-render-upload-3.0.2.zip`.
2. Open your private GitHub repository.
3. Choose **Add file → Upload files**.
4. Upload the extracted contents. At the repository root you must see `Dockerfile`, `render.yaml`, and the `server` folder.
5. Commit the upload.

### B. Deploy on Render

1. In Render, choose **New → Blueprint**.
2. Connect the GitHub repository and choose the `main` branch.
3. Keep `render.yaml` as the Blueprint path.
4. Create the Blueprint and wait for **Deploy live**.
5. Open `https://YOUR-RENDER-DOMAIN/health`. It must return `"status":"ok"` and version `3.0.2`.
6. Open `/privacy`, `/terms`, `/support`, and `/widget-preview?lang=en` once to confirm the public pages.

If Render asks for `OPENAI_APPS_CHALLENGE_TOKEN`, leave it empty during private testing. Add the exact token supplied by OpenAI only when domain verification is requested.

### C. Connect to ChatGPT

1. In ChatGPT, open **Settings → Plugins**.
2. Select **Add → Add MCP server**.
3. Name: `Retail AI`.
4. URL: `https://YOUR-RENDER-DOMAIN/mcp`.
5. Authentication: none.
6. Enable the server and start a new chat.
7. Use one of the starter prompts below.

Private test:

```text
Use Retail AI to recommend three makeup products under €20. Answer in English and show product cards.
```

Hair test:

```text
Use Retail AI to build a complete hair routine for curly hair, an oily scalp, and strengthening. Maximum €20 per product. Answer in English and show the routine cards.
```

### D. Submit as a public ChatGPT App

1. Confirm the legal/support URLs and logo are public.
2. Review `chatgpt-app-submission.json` and `SUBMISSION-CHECKLIST.md`.
3. Add the production MCP endpoint in the Partner Portal.
4. Run all five positive cases and three negative cases.
5. Submit the app for review.

## Italiano

1. Estrai lo ZIP `retail-ai-chatgpt-app-render-upload-3.0.2.zip`.
2. Carica il contenuto nel repository GitHub privato: `Dockerfile`, `render.yaml` e `server` devono essere nella cartella principale.
3. In Render scegli **New → Blueprint**, collega il repository e avvia il deploy.
4. Controlla `https://TUO-DOMINIO/health`: deve mostrare `status: ok` e versione `3.0.2`.
5. In ChatGPT vai su **Impostazioni → Plugin → Aggiungi → Aggiungi server MCP**.
6. Inserisci `https://TUO-DOMINIO/mcp`, senza autenticazione, attiva il server e apri una nuova chat.

Prompt di prova:

```text
Usa Retail AI per consigliarmi tre prodotti make-up sotto i 20 €. Rispondi in italiano e mostra le schede prodotto.
```

## فارسی

1. فایل `retail-ai-chatgpt-app-render-upload-3.0.2.zip` را از حالت فشرده خارج کنید.
2. محتویات آن را در مخزن خصوصی GitHub بارگذاری کنید؛ `Dockerfile`، `render.yaml` و پوشه `server` باید در صفحه اصلی مخزن دیده شوند.
3. در Render گزینه **New → Blueprint** را بزنید، مخزن را وصل کنید و استقرار را انجام دهید.
4. نشانی `https://دامنه-شما/health` را باز کنید؛ باید `status: ok` و نسخه `3.0.2` نمایش داده شود.
5. در ChatGPT به **Settings → Plugins → Add → Add MCP server** بروید.
6. نشانی `https://دامنه-شما/mcp` را بدون احراز هویت اضافه کنید، آن را فعال کنید و یک گفت‌وگوی جدید باز کنید.

پرسش آزمایشی:

```text
از Retail AI برای پیشنهاد سه محصول آرایشی زیر ۲۰ یورو استفاده کن. به فارسی پاسخ بده و کارت‌های محصول را نمایش بده.
```

## Updating later

Upload a verified replacement catalogue with the same schema, run all tests, and redeploy. A catalogue-only update does not require changing the seven tool names.
