# Retail AI — Mobile Chat & Voice Demo 1.0

This is a retailer-neutral mobile concept showing how a product assistant can live inside a shop app. It supports typed chat, browser speech-to-text, spoken replies, English, Italian and Farsi, and source-backed product cards.

## Run it on Windows

1. Extract the ZIP.
2. Double-click `START-DEMO.cmd`.
3. Your browser opens at `http://127.0.0.1:8787`.
4. Press the pink assistant button, then type a request or press the microphone.
5. If the browser asks for microphone permission, select **Allow**.

The demo works without an AI API key. Its built-in multilingual interpreter handles the prepared demo requests and the recommendation engine searches the included catalogue snapshot.

## Optional Gemini connection

Gemini can improve interpretation of unusual free-form requests. It never supplies product facts: prices, links, product names, images and recommendation evidence still come from the included verified catalogue.

Never put an API key in `app.js`, HTML, a browser field, GitHub or a chat message. Create a new key and set it only as the server environment variable `GEMINI_API_KEY`. See `.env.example`.

## Tests

Double-click `TEST-DEMO.cmd`. The tests verify multilingual intent parsing, catalogue loading, budget enforcement, recommendation output, server health and path-traversal protection.

## Important limits

- This is an independent concept demo, not an official retailer application.
- The included catalogue is a dated public snapshot; current prices and availability must be checked on the linked product page.
- Missing product claims remain blank and are never invented.
- Voice input depends on the browser's Web Speech support.
- Product guidance is not medical diagnosis.

