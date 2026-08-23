import test from "node:test";
import assert from "node:assert/strict";

import { loadCatalogue } from "../src/catalogue.mjs";
import { recommendProducts, recommendRoutine } from "../src/engine.mjs";

test("loads the verified catalogue snapshot", async () => {
  const catalogue = await loadCatalogue();

  assert.ok(catalogue.metadata.product_count > 1000);
  assert.equal(catalogue.products.length, catalogue.metadata.product_count);
  assert.ok(catalogue.metadata.snapshot_date);
});

test("builds a three-step hair routine within the per-product budget", async () => {
  const result = await recommendRoutine({
    language: "en",
    max_price: 20,
    routine_size: 3,
    hair_types: ["curly"],
    scalp_types: ["oily"],
    goals: ["strengthen"],
    preferences: [],
    application_stages: ["during_shower", "after_shower"]
  });

  assert.equal(result.recommendations.length, 3);
  assert.ok(result.recommendations.every((item) => item.price.amount <= 20));
  assert.ok(result.recommendations.every((item) => item.url.startsWith("https://")));
  assert.ok(result.recommendations.every((item) => item.verification_status));
});

test("returns source-backed makeup products within budget", async () => {
  const result = await recommendProducts({
    language: "en",
    department: "makeup",
    query: "makeup",
    max_price: 20,
    max_results: 3,
    required_taxonomy_codes: []
  });

  assert.equal(result.recommendations.length, 3);
  assert.ok(result.recommendations.every((item) => item.price.amount <= 20));
  assert.ok(result.recommendations.every((item) => item.url.startsWith("https://")));
});

