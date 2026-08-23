import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildChatResponse } from './conversation.mjs';
import { isGeminiConfigured } from './gemini.mjs';
import { loadCatalogue } from './catalogue.mjs';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const publicDir = path.resolve(currentDir, '../public');
const PORT = Number(process.env.PORT || 8787);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function staticPath(urlPath) {
  const clean = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
  const resolved = path.resolve(publicDir, clean);
  const relative = path.relative(publicDir, resolved);
  return relative.startsWith('..') || path.isAbsolute(relative) ? null : resolved;
}

async function serveStatic(request, response, urlPath) {
  const filePath = staticPath(urlPath);
  if (!filePath) return false;
  try {
    const content = await readFile(filePath);
    response.writeHead(200, {
      'content-type': mimeTypes[path.extname(filePath)] || 'application/octet-stream',
      'cache-control': 'no-cache',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'self'; img-src 'self' https: data:; connect-src 'self'; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
      'referrer-policy': 'strict-origin-when-cross-origin',
    });
    response.end(content);
    return true;
  } catch {
    return false;
  }
}

export function createServer() {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);

    if (request.method === 'GET' && url.pathname === '/health') {
      const catalogue = await loadCatalogue();
      return sendJson(response, 200, {
        status: 'ok',
        server: 'retail-ai-mobile-voice-demo',
        version: '1.0.0',
        catalogue_products: catalogue.metadata.product_count,
        gemini_optional: isGeminiConfigured(),
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/status') {
      const catalogue = await loadCatalogue();
      return sendJson(response, 200, {
        online: true,
        voice_input: 'browser',
        languages: ['en', 'it', 'fa'],
        catalogue_products: catalogue.metadata.product_count,
        intent_engine: isGeminiConfigured() ? 'gemini-with-local-fallback' : 'local-demo',
      });
    }

    if (request.method === 'POST' && url.pathname === '/api/chat') {
      try {
        const body = await readJson(request);
        const result = await buildChatResponse({ message: body.message, language: body.language, history: body.history });
        return sendJson(response, 200, result);
      } catch (error) {
        return sendJson(response, 400, { error: 'invalid_request', message: error.message });
      }
    }

    if (request.method === 'GET' && await serveStatic(request, response, url.pathname)) return;
    return sendJson(response, 404, { error: 'not_found' });
  });
}

const launchedDirectly = process.argv[1] && path.resolve(process.argv[1]) === currentFile;
if (launchedDirectly) {
  createServer().listen(PORT, '0.0.0.0', () => {
    console.log(`Retail AI mobile voice demo is ready at http://127.0.0.1:${PORT}`);
  });
}
