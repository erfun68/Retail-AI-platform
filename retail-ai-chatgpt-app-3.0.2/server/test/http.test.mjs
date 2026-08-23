import test from "node:test";
import assert from "node:assert/strict";
import { createRetailAiHttpServer } from "../src/http.mjs";

async function withServer(run) {
  const server = createRetailAiHttpServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const mcpHeaders = {
  "content-type": "application/json",
  accept: "application/json, text/event-stream",
};

test("health route and Streamable HTTP initialize work", async () => {
  await withServer(async (base) => {
    const health = await fetch(`${base}/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, "ok");
    const response = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: mcpHeaders,
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "test", version: "1" } } }),
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).result.serverInfo.name, "retail-ai-catalogue");
  });
});

test("notifications return 202 and invalid origins return 403", async () => {
  await withServer(async (base) => {
    const notification = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: mcpHeaders,
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    });
    assert.equal(notification.status, 202);
    const rejected = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { ...mcpHeaders, origin: "https://evil.example" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "ping" }),
    });
    assert.equal(rejected.status, 403);
  });
});

test("public app, legal, metadata, logo and widget preview routes work", async () => {
  await withServer(async (base) => {
    for (const path of ["/", "/privacy", "/terms", "/support"]) {
      const response = await fetch(`${base}${path}`);
      assert.equal(response.status, 200);
      assert.match(response.headers.get("content-type"), /text\/html/);
      assert.match(await response.text(), /Retail AI/);
    }
    const metadata = await fetch(`${base}/app-metadata.json`);
    assert.equal((await metadata.json()).name, "Retail AI");
    const logo = await fetch(`${base}/logo.svg`);
    assert.match(await logo.text(), /<svg/);
    const preview = await fetch(`${base}/widget-preview?lang=fa`);
    assert.equal(preview.status, 200);
    assert.match(await preview.text(), /product_recommendations/);
    const routinePreview = await fetch(`${base}/widget-preview?view=hair&lang=it`);
    assert.equal(routinePreview.status, 200);
    assert.match(await routinePreview.text(), /hair_routine/);
  });
});

test("OpenAI app challenge route is explicit and configurable", async () => {
  const previous = process.env.OPENAI_APPS_CHALLENGE_TOKEN;
  try {
    delete process.env.OPENAI_APPS_CHALLENGE_TOKEN;
    await withServer(async (base) => assert.equal((await fetch(`${base}/.well-known/openai-apps-challenge`)).status, 404));
    process.env.OPENAI_APPS_CHALLENGE_TOKEN = "retail-ai-test-token";
    await withServer(async (base) => {
      const response = await fetch(`${base}/.well-known/openai-apps-challenge`);
      assert.equal(response.status, 200);
      assert.equal(await response.text(), "retail-ai-test-token");
    });
  } finally {
    if (previous === undefined) delete process.env.OPENAI_APPS_CHALLENGE_TOKEN;
    else process.env.OPENAI_APPS_CHALLENGE_TOKEN = previous;
  }
});
