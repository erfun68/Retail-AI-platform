import { loadCatalogue } from "../src/catalogue.mjs";
import { listDepartments, recommendProducts, recommendRoutine } from "../src/engine.mjs";

const checks = [];

function record(name, passed, details, severity = "critical") {
  checks.push({ name, passed: Boolean(passed), severity, details });
}

function validRecommendationSet(result, scenario) {
  const recommendations = result.recommendations ?? [];
  const ids = recommendations.map((item) => item.id);
  const invalid = recommendations.filter((item) => (
    !item.id
    || !item.title
    || item.price?.currency !== "EUR"
    || item.price?.amount > scenario.max_price
    || !item.url?.startsWith("https://")
    || /(?:-a-a-oe-|%ef%bf%bd|\uFFFD|Ã|Â|â€)/i.test(item.url)
  ));
  return {
    passed: recommendations.length > 0
      && recommendations.length <= scenario.max_results
      && invalid.length === 0
      && new Set(ids).size === ids.length
      && result.department?.code === scenario.department,
    details: `${recommendations.length} result(s); ids=${ids.join(", ") || "none"}`,
  };
}

const catalogue = await loadCatalogue();
record(
  "Catalogue snapshot has the expected product and recommendation-ready counts",
  catalogue.products.length === 16832 && catalogue.metadata.recommendation_ready_count === 11557,
  `${catalogue.products.length} products; ${catalogue.metadata.recommendation_ready_count} recommendation-ready`,
);
record(
  "Catalogue product IDs are unique",
  new Set(catalogue.products.map((product) => product.id)).size === catalogue.products.length,
  `${new Set(catalogue.products.map((product) => product.id)).size} unique IDs`,
);

const departmentList = await listDepartments("en");
record(
  "All ten departments are exposed and populated",
  departmentList.departments.length === 10 && departmentList.departments.every((item) => item.product_count > 0),
  departmentList.departments.map((item) => `${item.code}:${item.product_count}`).join(", "),
);

const scenarios = [
  { department: "personal_care", query: "salvaslip", max_price: 5, max_results: 3 },
  { department: "personal_care", query: "deodorante", max_price: 15, max_results: 3 },
  { department: "skincare_bodycare", query: "crema mani", max_price: 15, max_results: 3 },
  { department: "skincare_bodycare", query: "detergente viso", max_price: 20, max_results: 3 },
  { department: "makeup", query: "mascara", max_price: 20, max_results: 3 },
  { department: "makeup", query: "rossetto", max_price: 20, max_results: 3 },
  { department: "fragrance", query: "profumo donna", max_price: 30, max_results: 3 },
  { department: "fragrance", query: "eau de toilette", max_price: 40, max_results: 3 },
  { department: "cleaning", query: "detersivo lavatrice", max_price: 15, max_results: 3 },
  { department: "cleaning", query: "detergente piatti", max_price: 15, max_results: 3 },
  { department: "home", query: "calzini", max_price: 10, max_results: 3 },
  { department: "home", query: "profumatore ambiente", max_price: 20, max_results: 3 },
  { department: "health_wellness", query: "garza sterile", max_price: 10, max_results: 3 },
  { department: "health_wellness", query: "cerotti", max_price: 15, max_results: 3 },
  { department: "pet_care", query: "crocchette cane", max_price: 20, max_results: 3 },
  { department: "pet_care", query: "cibo gatto", max_price: 20, max_results: 3 },
  { department: "recommended_for_you", query: "NOAH", max_price: 20, max_results: 3 },
  { department: "recommended_for_you", query: "crema", max_price: 20, max_results: 3 },
  { department: "haircare", query: "shampoo", max_price: 20, max_results: 3 },
  { department: "haircare", query: "balsamo ricci", max_price: 20, max_results: 3 },
];

const scenarioResults = new Map();
for (const scenario of scenarios) {
  const result = await recommendProducts({ language: "en", ...scenario });
  scenarioResults.set(`${scenario.department}:${scenario.query}`, result);
  const validation = validRecommendationSet(result, scenario);
  record(
    `${scenario.department}: “${scenario.query}” returns valid, unique, in-budget links`,
    validation.passed,
    validation.details,
  );
}

const fragranceForWomen = scenarioResults.get("fragrance:profumo donna");
const contradictoryFragrance = fragranceForWomen.recommendations.filter((item) => (
  item.verified_taxonomy_codes.includes("men") || /\buomo\b/i.test(item.title)
));
record(
  "Natural-language women’s fragrance intent does not return men’s products",
  contradictoryFragrance.length === 0,
  contradictoryFragrance.length
    ? `Contradictory result(s): ${contradictoryFragrance.map((item) => item.id).join(", ")}`
    : "No contradictory results",
  "quality",
);

const sterileGauze = scenarioResults.get("health_wellness:garza sterile");
const nonGauze = sterileGauze.recommendations.filter((item) => !/\bgarz/i.test(`${item.title} ${item.product_name}`));
record(
  "A sterile-gauze request keeps the core product type in every result",
  nonGauze.length === 0,
  nonGauze.length
    ? `Off-type result(s): ${nonGauze.map((item) => item.id).join(", ")}`
    : "All results are gauze products",
  "quality",
);

const impossible = await recommendProducts({
  department: "makeup",
  query: "zzzxq-no-such-product",
  max_price: 1,
  max_results: 3,
});
record(
  "No-match requests return an empty result instead of invented products",
  impossible.recommendations.length === 0,
  `${impossible.recommendations.length} result(s)`,
);

const strict = await recommendProducts({
  department: "makeup",
  required_taxonomy_codes: ["not_a_real_verified_code"],
  max_price: 100,
});
record(
  "Unverifiable strict preferences never leak into recommendations",
  strict.recommendations.length === 0,
  `${strict.recommendations.length} result(s)`,
);

const hairProfile = {
  language: "en",
  gender: "male",
  hair_types: ["curly", "damaged"],
  scalp_types: ["oily"],
  oiliness_frequency: "next_day",
  goals: ["strengthen", "hydrate"],
  application_stages: ["during_shower", "after_shower"],
  hairstyles: ["defined_curls"],
  curl_pattern: "4B",
  max_price: 20,
};
const hairRoutine = await recommendRoutine(hairProfile);
record(
  "Hair routine covers cleanse, condition and treat with verified products under budget",
  hairRoutine.recommendations.length === 3
    && hairRoutine.recommendations.map((item) => item.slot).join(",") === "cleanse,condition,treat"
    && hairRoutine.recommendations.every((item) => item.price.amount <= 20 && item.url.startsWith("https://")),
  hairRoutine.recommendations.map((item) => `${item.slot}:${item.id}`).join(", "),
);

const afterShower = await recommendRoutine({
  language: "en",
  hair_types: ["frizzy", "long"],
  goals: ["anti_frizz", "shine"],
  application_stages: ["after_shower"],
  routine_mode: "focused",
  max_price: 20,
});
record(
  "After-shower requests exclude in-shower-only products",
  afterShower.recommendations.length > 0
    && afterShower.recommendations.every((item) => ["after_shower", "flexible_multi_use"].includes(item.application_stage.code)),
  afterShower.recommendations.map((item) => `${item.id}:${item.application_stage.code}`).join(", "),
);

for (const language of ["en", "it", "fa"]) {
  const departments = await listDepartments(language);
  record(
    `Department guidance is available in ${language}`,
    departments.departments.length === 10 && departments.departments.every((item) => item.label),
    `${departments.departments.length} translated department labels`,
  );
}

const failed = checks.filter((check) => !check.passed);
const report = {
  audited_at: new Date().toISOString(),
  catalogue_snapshot_date: catalogue.metadata.snapshot_date,
  overall: failed.length ? "NEEDS_IMPROVEMENT" : "PASS",
  totals: {
    checks: checks.length,
    passed: checks.length - failed.length,
    failed: failed.length,
    critical_failures: failed.filter((check) => check.severity === "critical").length,
    quality_failures: failed.filter((check) => check.severity === "quality").length,
  },
  checks,
};

console.log(JSON.stringify(report, null, 2));
