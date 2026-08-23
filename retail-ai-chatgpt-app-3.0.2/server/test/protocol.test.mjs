import test from "node:test";
import assert from "node:assert/strict";
import { handleRpc } from "../src/protocol.mjs";

const rpc = (id, method, params = {}) => handleRpc({ jsonrpc: "2.0", id, method, params });

test("initializes and exposes exactly the intended seven tools", async () => {
  const initialized = await rpc(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "test", version: "1" } });
  assert.equal(initialized.result.protocolVersion, "2025-06-18");
  assert.equal(initialized.result.serverInfo.name, "retail-ai-catalogue");
  const listed = await rpc(2, "tools/list");
  assert.deepEqual(listed.result.tools.map((tool) => tool.name), ["search", "list_departments", "recommend_products", "show_product_recommendations", "fetch", "recommend_hair_routine", "show_hair_routine"]);
  assert.ok(listed.result.tools.every((tool) => tool.annotations.readOnlyHint === true));
  assert.ok(listed.result.tools.every((tool) => tool.annotations.openWorldHint === false));
  assert.ok(listed.result.tools.every((tool) => tool.annotations.destructiveHint === false));
  assert.ok(listed.result.tools.every((tool) => tool.outputSchema && tool.securitySchemes));
});

test("lists the ChatGPT widget and multilingual starter prompts", async () => {
  const resources = await rpc(20, "resources/list");
  assert.equal(resources.result.resources.length, 1);
  assert.equal(resources.result.resources[0].mimeType, "text/html;profile=mcp-app");
  const read = await rpc(21, "resources/read", { uri: resources.result.resources[0].uri });
  assert.match(read.result.contents[0].text, /Retail AI recommendations/);
  const prompts = await rpc(22, "prompts/list");
  assert.equal(prompts.result.prompts.length, 6);
  assert.ok(prompts.result.prompts.some((prompt) => prompt.name.endsWith("_fa")));
  const fetched = await rpc(23, "prompts/get", { name: "hair_routine_it" });
  assert.match(fetched.result.messages[0].content.text, /routine capelli/i);
});

test("department and general recommendation tools return structured content", async () => {
  const departments = await rpc(7, "tools/call", { name: "list_departments", arguments: { language: "fa" } });
  assert.equal(departments.result.structuredContent.departments.length, 10);
  const recommendations = await rpc(8, "tools/call", { name: "recommend_products", arguments: { department: "fragrance", query: "profumo", max_price: 50 } });
  assert.ok(recommendations.result.structuredContent.recommendations.length > 0);
  assert.deepEqual(JSON.parse(recommendations.result.content[0].text), recommendations.result.structuredContent);
});

test("standard search and fetch return one JSON text content item", async () => {
  const searched = await rpc(3, "tools/call", { name: "search", arguments: { query: "shampoo oily" } });
  assert.equal(searched.result.content.length, 1);
  assert.equal(searched.result.content[0].type, "text");
  const searchPayload = JSON.parse(searched.result.content[0].text);
  assert.ok(searchPayload.results.length > 0);
  const fetched = await rpc(4, "tools/call", { name: "fetch", arguments: { id: searchPayload.results[0].id } });
  assert.equal(fetched.result.content.length, 1);
  assert.equal(JSON.parse(fetched.result.content[0].text).id, searchPayload.results[0].id);
});

test("recommendation results include matching structured content", async () => {
  const called = await rpc(5, "tools/call", {
    name: "recommend_hair_routine",
    arguments: { language: "en", hair_types: ["wavy", "frizzy"], goals: ["anti_frizz"], max_price: 30 },
  });
  assert.equal(called.result.isError, undefined);
  assert.deepEqual(JSON.parse(called.result.content[0].text), called.result.structuredContent);
});

test("render tools preserve complete structured results", async () => {
  const recommended = await rpc(30, "tools/call", { name: "recommend_products", arguments: { language: "it", department: "makeup", query: "mascara", max_price: 20, max_results: 3 } });
  const shown = await rpc(31, "tools/call", { name: "show_product_recommendations", arguments: { result: recommended.result.structuredContent } });
  assert.equal(shown.result.structuredContent.view_type, "product_recommendations");
  assert.deepEqual(shown.result.structuredContent.result, recommended.result.structuredContent);
});

test("invalid tool input is returned as a tool error", async () => {
  const called = await rpc(6, "tools/call", { name: "recommend_hair_routine", arguments: { language: "xx" } });
  assert.equal(called.result.isError, true);
  assert.match(JSON.parse(called.result.content[0].text).error, /language must be one of/);
});
