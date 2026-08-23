# Retail AI — Current Deliverables

This folder contains two maintained products and one shared core package used by both.

## Shared recommendation core

Folder: `retail-ai-shared-core`

This is the single source of truth for the catalogue loader, taxonomy, search, ranking, recommendations, and hair-routine generation. Both applications keep tiny compatibility adapters at their previous import paths.

## 1. ChatGPT app / plugin

Folder: `retail-ai-chatgpt-app-3.0.2`

The production-oriented ChatGPT App and MCP server. It contains the verified multilingual catalogue recommendation engine, ChatGPT widget, plugin manifest, deployment configuration, tests, and submission documents.

Start locally:

```powershell
cd retail-ai-chatgpt-app-3.0.2\server
npm start
```

Test:

```powershell
cd retail-ai-chatgpt-app-3.0.2\server
npm test
```

## 2. Sales demo

Folder: `retail-ai-mobile-voice-demo-1.0.0`

The laptop/mobile Tigotà concept demo with text chat, browser voice input, English/Italian/Farsi support, catalogue-backed recommendations, and a visual-only storefront background.

Start locally:

```powershell
cd retail-ai-mobile-voice-demo-1.0.0
npm start
```

Then open <http://127.0.0.1:8787>.

Test:

```powershell
npm test
npm run eval:relevance
```

## Maintenance rule

- Make recommendation and catalogue changes only in `retail-ai-shared-core`.
- Run both applications' tests after every shared-core change.
- Do not add versioned copies, deployment duplicates, source-data exports, or generated archives here.
- Create release archives only when a release is ready to send or deploy.

## Docker and Render

The Docker build context must be this folder so the selected application and shared core are both available:

```powershell
docker build -f retail-ai-chatgpt-app-3.0.2/Dockerfile -t retail-ai-chatgpt-app .
docker build -f retail-ai-mobile-voice-demo-1.0.0/Dockerfile -t retail-ai-demo .
```

The single top-level `render.yaml` deploys both services with the same shared core.
