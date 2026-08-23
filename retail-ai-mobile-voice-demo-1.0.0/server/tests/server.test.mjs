import test from "node:test";
import assert from "node:assert/strict";

import { createServer } from "../src/server.mjs";

async function withServer(run) {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

test("health route reports a ready demo without exposing secrets", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
    assert.equal(body.version, "1.0.0");
    assert.ok(body.catalogue_products > 1000);
    assert.equal(typeof body.gemini_optional, "boolean");
    assert.equal(JSON.stringify(body).includes("API_KEY"), false);
  });
});

test("chat route returns recommendation data", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "Recommend three makeup products under €20" })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
  assert.equal(body.type, "product_results");
  assert.equal(body.data.recommendations.length, 3);
  });
});

test("static server rejects path traversal", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/..%2F..%2Fpackage.json`);
    assert.ok([400, 403, 404].includes(response.status));
  });
});
