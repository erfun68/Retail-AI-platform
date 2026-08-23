import test from "node:test";
import assert from "node:assert/strict";
import { readWidgetResource, WIDGET_HTML, WIDGET_RESOURCE, WIDGET_URI, widgetPreviewHtml } from "../src/widget.mjs";

test("widget resource has the Apps SDK MIME type and narrow CSP", () => {
  assert.equal(WIDGET_RESOURCE.uri, WIDGET_URI);
  assert.equal(WIDGET_RESOURCE.mimeType, "text/html;profile=mcp-app");
  assert.deepEqual(WIDGET_RESOURCE._meta.ui.csp.connectDomains, []);
  assert.deepEqual(WIDGET_RESOURCE._meta.ui.csp.resourceDomains, ["https://mcprod.tigota.it"]);
  assert.deepEqual(WIDGET_RESOURCE._meta["openai/widgetCSP"].redirect_domains, ["https://www.tigota.it"]);
  assert.doesNotMatch(JSON.stringify(WIDGET_RESOURCE._meta), /\*/);
});

test("widget supports MCP Apps results, ChatGPT fallback, RTL Farsi and safe external links", () => {
  assert.match(WIDGET_HTML, /ui\/notifications\/tool-result/);
  assert.match(WIDGET_HTML, /window\.openai\.toolOutput/);
  assert.match(WIDGET_HTML, /openExternal/);
  assert.match(WIDGET_HTML, /rtl/);
  assert.match(WIDGET_HTML, /پیشنهادهای تأییدشده/);
  assert.equal(readWidgetResource(WIDGET_URI).contents[0].mimeType, "text/html;profile=mcp-app");
});

test("preview injection escapes HTML closing characters", () => {
  const html = widgetPreviewHtml({ result: { summary: "</script>", recommendations: [] } });
  assert.doesNotMatch(html, /<\/script>\"/);
  assert.match(html, /\\u003c\/script>/);
});
