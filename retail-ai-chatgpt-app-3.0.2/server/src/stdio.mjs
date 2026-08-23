import { handleRpc } from "./protocol.mjs";

let buffer = "";
let processing = Promise.resolve();

function writeMessage(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

async function processLine(line) {
  if (!line.trim()) return;
  let message;
  try {
    message = JSON.parse(line);
  } catch (error) {
    writeMessage({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error", data: error.message } });
    return;
  }
  const response = await handleRpc(message);
  if (response !== null) writeMessage(response);
}

process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  const lines = buffer.split(/\r?\n/);
  buffer = lines.pop() ?? "";
  for (const line of lines) processing = processing.then(() => processLine(line));
});
process.stdin.on("end", () => {
  if (buffer.trim()) processing = processing.then(() => processLine(buffer));
  processing
    .catch((error) => console.error(error))
    .finally(() => process.exit(0));
});
