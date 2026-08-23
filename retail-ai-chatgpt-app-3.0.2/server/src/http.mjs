import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { recommendProducts, recommendRoutine } from "./engine.mjs";
import { APP_METADATA, LANDING_HTML, LOGO_SVG, PRIVACY_HTML, SUPPORT_HTML, TERMS_HTML } from "./pages.mjs";
import { handleRpc, SERVER_NAME, SERVER_VERSION, SUPPORTED_PROTOCOL_VERSIONS } from "./protocol.mjs";
import { widgetPreviewHtml } from "./widget.mjs";

const DEFAULT_ORIGINS = [
  "https://chatgpt.com",
  "https://chat.openai.com",
  "http://localhost",
  "http://127.0.0.1",
];

function configuredOrigins() {
  const value = process.env.ALLOWED_ORIGINS?.trim();
  return value ? value.split(",").map((item) => item.trim()).filter(Boolean) : DEFAULT_ORIGINS;
}

function originAllowed(origin) {
  if (!origin) return true;
  const allowed = configuredOrigins();
  if (allowed.includes("*")) return true;
  return allowed.some((candidate) => origin === candidate || (candidate.startsWith("http://localhost") && origin.startsWith("http://localhost:")) || (candidate.startsWith("http://127.0.0.1") && origin.startsWith("http://127.0.0.1:")));
}

function setCors(req, res) {
  const origin = req.headers.origin;
  if (origin && originAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "content-type, accept, mcp-protocol-version, mcp-session-id, authorization");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Content-Length": Buffer.byteLength(body), "Cache-Control": "no-store" });
  res.end(body);
}

function sendText(res, status, body, contentType, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": contentType,
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": status === 200 ? "public, max-age=300" : "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...extraHeaders,
  });
  res.end(body);
}

function sendHtml(res, body, preview = false) {
  const policy = preview
    ? "default-src 'none'; img-src https://mcprod.tigota.it data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'"
    : "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'none'; connect-src 'none'; base-uri 'self'; form-action 'none'";
  sendText(res, 200, body, "text/html; charset=utf-8", { "Content-Security-Policy": policy });
}

async function readJson(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 1_000_000) throw new Error("Request body exceeds 1 MB.");
    chunks.push(chunk);
  }
  if (!chunks.length) throw new Error("Request body is empty.");
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function validProtocolHeader(req) {
  const version = req.headers["mcp-protocol-version"];
  return !version || SUPPORTED_PROTOCOL_VERSIONS.includes(version);
}

export function createRetailAiHttpServer() {
  return createServer(async (req, res) => {
    setCors(req, res);
    const origin = req.headers.origin;
    if (!originAllowed(origin)) {
      sendJson(res, 403, { error: "Origin is not allowed." });
      return;
    }

    const url = new URL(req.url ?? "/", "http://localhost");
    if (req.method === "OPTIONS") {
      res.writeHead(204); res.end(); return;
    }
    if (url.pathname === "/health" && req.method === "GET") {
      sendJson(res, 200, { status: "ok", server: SERVER_NAME, version: SERVER_VERSION, mcp_endpoint: "/mcp" });
      return;
    }
    if (url.pathname === "/" && req.method === "GET") {
      sendHtml(res, LANDING_HTML);
      return;
    }
    if (url.pathname === "/privacy" && req.method === "GET") {
      sendHtml(res, PRIVACY_HTML);
      return;
    }
    if (url.pathname === "/terms" && req.method === "GET") {
      sendHtml(res, TERMS_HTML);
      return;
    }
    if (url.pathname === "/support" && req.method === "GET") {
      sendHtml(res, SUPPORT_HTML);
      return;
    }
    if (url.pathname === "/logo.svg" && req.method === "GET") {
      sendText(res, 200, LOGO_SVG, "image/svg+xml; charset=utf-8", { "Content-Security-Policy": "default-src 'none'" });
      return;
    }
    if (url.pathname === "/app-metadata.json" && req.method === "GET") {
      sendJson(res, 200, APP_METADATA);
      return;
    }
    if (url.pathname === "/.well-known/openai-apps-challenge" && req.method === "GET") {
      const token = process.env.OPENAI_APPS_CHALLENGE_TOKEN?.trim();
      if (!token) sendJson(res, 404, { error: "Verification token is not configured." });
      else sendText(res, 200, token, "text/plain; charset=utf-8", { "Cache-Control": "no-store" });
      return;
    }
    if (url.pathname === "/widget-preview" && req.method === "GET") {
      const language = ["en", "it", "fa"].includes(url.searchParams.get("lang")) ? url.searchParams.get("lang") : "en";
      const hair = url.searchParams.get("view") === "hair";
      const result = hair
        ? await recommendRoutine({ language, gender: "unspecified", hair_types: ["curly"], scalp_types: ["oily"], goals: ["strengthen", "hydrate"], preferences: [], application_stages: ["during_shower", "after_shower"], hairstyles: ["defined_curls"], routine_mode: "complete", max_price: 20 })
        : await recommendProducts({ language, department: "makeup", query: "mascara", max_price: 20, max_results: 3 });
      sendHtml(res, widgetPreviewHtml({ view_type: hair ? "hair_routine" : "product_recommendations", result }), true);
      return;
    }
    if (url.pathname !== "/mcp") {
      sendJson(res, 404, { error: "Not found." });
      return;
    }
    if (req.method === "GET" || req.method === "DELETE") {
      res.setHeader("Allow", "POST, OPTIONS");
      sendJson(res, 405, { error: "This stateless MCP server does not open a server-initiated SSE stream. Use POST." });
      return;
    }
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST, OPTIONS");
      sendJson(res, 405, { error: "Method not allowed." });
      return;
    }
    if (!validProtocolHeader(req)) {
      sendJson(res, 400, { error: `Unsupported MCP-Protocol-Version. Supported: ${SUPPORTED_PROTOCOL_VERSIONS.join(", ")}` });
      return;
    }
    const accept = req.headers.accept;
    if (accept && !(accept.includes("application/json") && accept.includes("text/event-stream"))) {
      sendJson(res, 406, { error: "Accept must include application/json and text/event-stream." });
      return;
    }
    try {
      const message = await readJson(req);
      if (Array.isArray(message)) {
        sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32600, message: "JSON-RPC batches are not supported." } });
        return;
      }
      const response = await handleRpc(message);
      if (response === null) {
        res.writeHead(202, { "Cache-Control": "no-store" }); res.end(); return;
      }
      sendJson(res, 200, response);
    } catch (error) {
      sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error", data: error instanceof Error ? error.message : String(error) } });
    }
  });
}

// Use Node's cross-platform converter here. Hand-building a file URL adds an
// extra slash for absolute Linux paths, which makes the direct-entry check
// fail and causes hosted containers to exit without starting the server.
const isEntryPoint = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntryPoint) {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "127.0.0.1";
  const server = createRetailAiHttpServer();
  server.listen(port, host, () => {
    console.error(`${SERVER_NAME} ${SERVER_VERSION} listening on http://${host}:${port}/mcp`);
  });
}
