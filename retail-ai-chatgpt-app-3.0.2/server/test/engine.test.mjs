import test from "node:test";
import assert from "node:assert/strict";
import { loadCatalogue } from "../src/catalogue.mjs";
import { fetchCatalogueItem, listDepartments, recommendProducts, recommendRoutine, searchCatalogue } from "../src/engine.mjs";

test("loads the complete deduplicated catalogue snapshot", async () => {
  const catalogue = await loadCatalogue();
  assert.equal(catalogue.products.length, 16832);
  assert.equal(catalogue.metadata.product_count, 16832);
  assert.equal(catalogue.metadata.recommendation_ready_count, 11557);
  assert.equal(new Set(catalogue.products.map((product) => product.id)).size, 16832);
  assert.ok(catalogue.products.every((product) => product.url.startsWith("https://")));
  assert.ok(catalogue.products.every((product) => !/(?:-a-a-oe-|%ef%bf%bd|\uFFFD|Ã|Â|â€)/i.test(product.url)));
  const repairedUrls = new Map([
    ["P-TIGOTA-205871", "https://www.tigota.it/p/professional-curl-pre-shampoo-treatment-300ml-pre-shampoo-per-tutti-i-tipi-di-ricci"],
    ["P-TIGOTA-205872", "https://www.tigota.it/p/professional-curl-shampoo-500ml-shampoo-senza-solfati-per-tutti-i-tipi-di-ricci"],
    ["P-TIGOTA-205873", "https://www.tigota.it/p/professional-curl-conditioner-500ml-balsamo-per-tutti-i-tipi-di-ricci"],
    ["P-TIGOTA-205874", "https://www.tigota.it/p/professional-curl-defining-cream-200ml-crema-definizione-per-tutti-i-tipi-di-ricci"],
    ["P-TIGOTA-205875", "https://www.tigota.it/p/professional-curl-reactivator-spray-200ml-spray-riattivatore-per-tutti-i-tipi-di-ricci"],
  ]);
  for (const [id, url] of repairedUrls) {
    assert.equal(catalogue.products.find((product) => product.id === id)?.url, url);
  }
  assert.equal(catalogue.products.some((product) => product.id === "P-TIGOTA-842379"), false);
});

test("search and fetch follow the stable product-id flow", async () => {
  const search = await searchCatalogue("curly hydrate");
  assert.ok(search.results.length > 0);
  assert.deepEqual(Object.keys(search.results[0]).sort(), ["id", "title", "url"]);
  const fetched = await fetchCatalogueItem(search.results[0].id);
  assert.equal(fetched.id, search.results[0].id);
  assert.ok(fetched.url.startsWith("https://"));
  assert.match(fetched.text, /Verification status: (recommendation_ready|catalogue_only|manual_review_required)/);
});

test("lists all catalogue departments with English, Italian, and Farsi labels", async () => {
  for (const language of ["en", "it", "fa"]) {
    const result = await listDepartments(language);
    assert.equal(result.departments.length, 10);
    assert.equal(result.product_count, 16832);
    assert.ok(result.departments.every((department) => department.label && department.product_count > 0));
  }
});

test("recommends verified products across non-hair departments", async () => {
  for (const [department, query] of [["makeup", "mascara"], ["cleaning", "lavatrice"], ["pet_care", "cane"]]) {
    const result = await recommendProducts({ language: "en", department, query, max_price: 100, max_results: 3 });
    assert.ok(result.recommendations.length > 0, `${department} should return matches`);
    assert.ok(result.recommendations.every((item) => item.price.amount <= 100 && item.url.startsWith("https://")));
  }
});

test("strict taxonomy codes never leak into recommendations", async () => {
  const result = await recommendProducts({ department: "makeup", required_taxonomy_codes: ["not_a_real_verified_code"], max_price: 100 });
  assert.equal(result.recommendations.length, 0);
});

test("explicit gender and core product nouns prevent adjacent-category matches", async () => {
  const womenFragrance = await recommendProducts({
    language: "it",
    department: "fragrance",
    query: "profumo donna",
    max_price: 30,
    max_results: 5,
  });
  assert.ok(womenFragrance.recommendations.length > 0);
  assert.ok(womenFragrance.recommendations.every((item) => item.verified_taxonomy_codes.includes("women")));
  assert.ok(womenFragrance.recommendations.every((item) => !item.verified_taxonomy_codes.includes("men")));
  assert.ok(!womenFragrance.recommendations.some((item) => ["P-TIGOTA-142687", "P-TIGOTA-142688", "P-TIGOTA-142689"].includes(item.id)));

  const fragranceSearch = await searchCatalogue("profumo donna", 10);
  assert.ok(fragranceSearch.results.length > 0);
  assert.ok(!fragranceSearch.results.some((item) => ["P-TIGOTA-142687", "P-TIGOTA-142688", "P-TIGOTA-142689"].includes(item.id)));

  const sterileGauze = await recommendProducts({
    language: "it",
    department: "health_wellness",
    query: "garza sterile",
    max_price: 10,
    max_results: 5,
  });
  assert.ok(sterileGauze.recommendations.length > 0);
  assert.ok(sterileGauze.recommendations.every((item) => item.verified_taxonomy_codes.includes("bandage_gauze_dressing")));
  assert.ok(!sterileGauze.recommendations.some((item) => ["P-TIGOTA-845254", "P-TIGOTA-845426"].includes(item.id)));

  const gauzeSearch = await searchCatalogue("garza sterile", 10);
  assert.ok(gauzeSearch.results.length > 0);
  assert.ok(gauzeSearch.results.every((item) => /garz/i.test(item.title)));
  assert.ok(!gauzeSearch.results.some((item) => ["P-TIGOTA-845254", "P-TIGOTA-845426"].includes(item.id)));
});

test("builds a complete verified routine for a multi-factor profile", async () => {
  const result = await recommendRoutine({
    language: "en",
    gender: "male",
    hair_types: ["curly", "damaged"],
    scalp_types: ["oily"],
    oiliness_frequency: "next_day",
    goals: ["strengthen", "hydrate"],
    application_stages: ["during_shower", "after_shower"],
    hairstyles: ["defined_curls"],
    curl_pattern: "4B",
    max_price: 100,
  });
  assert.equal(result.recommendations.length, 3);
  assert.deepEqual(result.recommendations.map((item) => item.slot), ["cleanse", "condition", "treat"]);
  assert.ok(result.recommendations.every((item) => ["verified_complete", "source_complete_auto_mapped"].includes(item.verification_status)));
  assert.ok(result.recommendations.every((item) => item.price.amount <= 100));
  assert.equal(result.profile.curl_pattern_affects_ranking, false);
});

test("curl pattern is profile detail and cannot change rankings", async () => {
  const base = { language: "en", hair_types: ["curly"], goals: ["curl_definition", "hydrate"], max_price: 100 };
  const loose = await recommendRoutine({ ...base, curl_pattern: "3A" });
  const tight = await recommendRoutine({ ...base, curl_pattern: "4C" });
  assert.deepEqual(loose.recommendations.map((item) => item.id), tight.recommendations.map((item) => item.id));
});

test("strict preferences never leak into exact recommendations", async () => {
  const selectedPreferences = ["vegan", "sulfate_free", "mineral_oil_free", "artificial_colorant_free", "petrolatum_free"];
  const result = await recommendRoutine({
    language: "en",
    hair_types: ["curly"],
    goals: ["curl_definition"],
    preferences: selectedPreferences,
    max_price: 100,
  });
  assert.equal(result.exact_match_count, 0);
  assert.equal(result.recommendations.length, 0);
  assert.ok(result.near_matches.length > 0);
  assert.ok(result.near_matches.every((item) => item.exact_recommendation === false && item.unverified_preferences.length > 0));
});

test("after-shower filtering excludes in-shower-only products", async () => {
  const result = await recommendRoutine({
    language: "en",
    hair_types: ["frizzy", "long"],
    goals: ["anti_frizz", "shine"],
    application_stages: ["after_shower"],
    routine_mode: "focused",
    max_price: 100,
  });
  assert.ok(result.recommendations.length > 0);
  assert.ok(result.recommendations.every((item) => ["after_shower", "flexible_multi_use"].includes(item.application_stage.code)));
});

test("returns Italian and Farsi explanatory copy", async () => {
  const italian = await recommendRoutine({ language: "it", hair_types: ["dry"], goals: ["hydrate"], routine_mode: "focused" });
  const farsi = await recommendRoutine({ language: "fa", hair_types: ["dry"], goals: ["hydrate"], routine_mode: "focused" });
  assert.match(italian.summary, /Trovate/);
  assert.match(farsi.summary, /پیشنهاد/);
  assert.equal(farsi.profile.language, "fa");
});
