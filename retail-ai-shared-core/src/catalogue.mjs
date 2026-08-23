import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";

const DEFAULT_DATA_URL = new URL("../data/products.json.gz", import.meta.url);
let cataloguePromise;

function resolveDataUrl() {
  const configured = process.env.RETAIL_AI_DATA_PATH?.trim();
  return configured ? pathToFileURL(resolve(configured)) : DEFAULT_DATA_URL;
}

function assertProduct(product, index) {
  const required = ["id", "name", "price", "currency", "category", "url", "tags", "departments"];
  for (const field of required) {
    if (product[field] === undefined || product[field] === null || product[field] === "") {
      throw new Error(`Product ${index + 1} is missing required field: ${field}`);
    }
  }
  if (!Array.isArray(product.tags)) {
    throw new Error(`Product ${product.id} has a non-array tags field.`);
  }
  if (!Array.isArray(product.departments)) {
    throw new Error(`Product ${product.id} has a non-array departments field.`);
  }
  let parsedUrl;
  try {
    parsedUrl = new URL(product.url);
  } catch {
    throw new Error(`Product ${product.id} has an invalid product URL.`);
  }
  if (parsedUrl.protocol !== "https:") {
    throw new Error(`Product ${product.id} must use an HTTPS product URL.`);
  }
  if (/(?:-a-a-oe-|%ef%bf%bd|\uFFFD|Ã|Â|â€)/i.test(product.url)) {
    throw new Error(`Product ${product.id} has a product URL with an encoding artifact.`);
  }
}

async function readCatalogue() {
  const dataUrl = resolveDataUrl();
  const bytes = await readFile(dataUrl);
  const raw = dataUrl.pathname.endsWith(".gz") ? gunzipSync(bytes).toString("utf8") : bytes.toString("utf8");
  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.products)) {
    throw new Error("Catalogue data must contain a products array.");
  }
  parsed.products.forEach(assertProduct);
  const ids = new Set();
  for (const product of parsed.products) {
    if (ids.has(product.id)) throw new Error(`Duplicate product id: ${product.id}`);
    ids.add(product.id);
  }
  return Object.freeze({
    metadata: Object.freeze({
      generated_at: parsed.generated_at,
      snapshot_date: parsed.snapshot_date,
      inclusion_rule: parsed.inclusion_rule,
      product_count: parsed.product_count ?? parsed.products.length,
      recommendation_ready_count: parsed.recommendation_ready_count ?? parsed.products.filter((p) => p.verification_status === "recommendation_ready").length,
      department_count: parsed.department_count ?? 0,
      departments: parsed.departments ?? [],
      blank_field_policy: parsed.blank_field_policy ?? "Missing official information remains blank.",
    }),
    products: Object.freeze(parsed.products.map((product) => Object.freeze(product))),
  });
}

export function loadCatalogue() {
  cataloguePromise ??= readCatalogue();
  return cataloguePromise;
}

export function resetCatalogueForTests() {
  cataloguePromise = undefined;
}
