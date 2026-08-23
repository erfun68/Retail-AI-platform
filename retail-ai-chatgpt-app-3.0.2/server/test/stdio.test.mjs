import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

test("stdio transport accepts newline-delimited MCP messages", async () => {
  const child = spawn(process.execPath, [fileURLToPath(new URL("../src/stdio.mjs", import.meta.url))], { stdio: ["pipe", "pipe", "pipe"] });
  const closed = new Promise((resolve) => child.once("close", resolve));
  const lines = [];
  let buffer = "";
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    const parts = buffer.split(/\r?\n/);
    buffer = parts.pop() ?? "";
    lines.push(...parts.filter(Boolean));
  });
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } })}\n`);
  child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })}\n`);
  const deadline = Date.now() + 5000;
  while (lines.length < 2 && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 20));
  child.stdin.end();
  child.kill();
  await closed;
  assert.equal(lines.length, 2);
  const responses = lines.map((line) => JSON.parse(line));
  assert.equal(responses[0].result.serverInfo.name, "retail-ai-catalogue");
  assert.equal(responses[1].result.tools.length, 7);
});
