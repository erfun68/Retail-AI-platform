import { handleRpc } from "../src/protocol.mjs";

const initialize = await handleRpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "smoke-test", version: "1" } } });
const tools = await handleRpc({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} });
const recommendation = await handleRpc({
  jsonrpc: "2.0",
  id: 3,
  method: "tools/call",
  params: {
    name: "recommend_hair_routine",
    arguments: { language: "en", hair_types: ["curly", "dry"], goals: ["hydrate", "curl_definition"], max_price: 100 },
  },
});

if (initialize.result?.serverInfo?.name !== "retail-ai-catalogue") throw new Error("Initialize failed.");
if (tools.result?.tools?.length !== 5) throw new Error("Tool list failed.");
if (!recommendation.result?.structuredContent?.recommendations?.length) throw new Error("Recommendation failed.");
console.log(JSON.stringify({ status: "ok", tools: tools.result.tools.map((tool) => tool.name), recommendations: recommendation.result.structuredContent.recommendations.map((item) => item.title) }, null, 2));
