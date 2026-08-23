# Retail AI Shared Core

This is the single source of truth for catalogue loading, taxonomy, search, ranking, product recommendations, and hair-routine generation.

Used by:

- `retail-ai-chatgpt-app-3.0.2`
- `retail-ai-mobile-voice-demo-1.0.0`

Application-specific conversation, MCP, widget, HTTP, voice, and presentation code remains in each application. Changes to recommendation behavior belong here and must be validated through both applications' test suites.

Set `RETAIL_AI_DATA_PATH` to override the bundled catalogue snapshot.
