import test from "node:test";
import assert from "node:assert/strict";

import { parseIntentLocally } from "../src/intent.mjs";

test('common dandruff misspelling is recognized as a haircare scalp concern', () => {
  const intent = parseIntentLocally('recommend something for dandruf', 'en');
  assert.equal(intent.department, 'haircare');
  assert.deepEqual(intent.hair_profile.scalp_types, ['dandruff_prone']);
  assert.ok(intent.hair_profile.goals.includes('anti_dandruff'));
});

test("parses an English hair routine request", () => {
  const intent = parseIntentLocally(
    "I have curly hair and an oily scalp. Build a strengthening routine under €20."
  );

  assert.equal(intent.type, "hair_routine");
  assert.equal(intent.language, "en");
  assert.equal(intent.department, "haircare");
  assert.equal(intent.max_price, 20);
  assert.deepEqual(intent.hair_profile.hair_types, ["curly"]);
  assert.deepEqual(intent.hair_profile.scalp_types, ["oily"]);
  assert.ok(intent.hair_profile.goals.includes("strengthen"));
});

test("parses a makeup search and requested result count", () => {
  const intent = parseIntentLocally("Recommend three makeup products under €20");

  assert.equal(intent.type, "product_search");
  assert.equal(intent.department, "makeup");
  assert.equal(intent.max_price, 20);
  assert.equal(intent.max_results, 3);
});

test("detects Italian and Farsi", () => {
  assert.equal(parseIntentLocally("Consigliami tre prodotti trucco sotto €20").language, "it");
  assert.equal(parseIntentLocally("سه محصول آرایشی زیر ۲۰ یورو پیشنهاد بده").language, "fa");
});
