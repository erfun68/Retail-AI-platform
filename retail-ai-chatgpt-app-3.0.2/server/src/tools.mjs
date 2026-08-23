import {
  DEPARTMENTS,
  fetchCatalogueItem,
  listDepartments,
  recommendProducts,
  recommendRoutine,
  searchCatalogue,
  TAXONOMY,
} from "./engine.mjs";
import { WIDGET_URI } from "./widget.mjs";

const READ_ONLY = Object.freeze({
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
});

const SECURITY_SCHEMES = Object.freeze([{ type: "noauth" }]);

const BASE_META = Object.freeze({
  securitySchemes: SECURITY_SCHEMES,
});

const RENDER_META = Object.freeze({
  securitySchemes: SECURITY_SCHEMES,
  ui: { resourceUri: WIDGET_URI, visibility: ["model", "app"] },
  "openai/outputTemplate": WIDGET_URI,
  "openai/widgetAccessible": true,
});

const stringArray = (values, description) => ({
  type: "array",
  description,
  uniqueItems: true,
  items: { type: "string", enum: values },
});

const priceSchema = {
  type: "object",
  properties: {
    amount: { type: "number" },
    currency: { type: "string" },
  },
  required: ["amount", "currency"],
  additionalProperties: false,
};

const textSourceSchema = {
  type: "object",
  properties: {
    source_language: { type: "string" },
    text: { type: "string" },
  },
  required: ["source_language", "text"],
  additionalProperties: false,
};

const recommendationSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    brand: { type: ["string", "null"] },
    product_name: { type: "string" },
    price: priceSchema,
    size: { type: ["string", "null"] },
    url: { type: "string" },
    image_url: { type: ["string", "null"] },
    category: { type: "string" },
    description: textSourceSchema,
    usage: textSourceSchema,
  },
  required: ["id", "title", "product_name", "price", "url"],
  additionalProperties: true,
};

const searchOutputSchema = {
  type: "object",
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          title: { type: "string" },
          url: { type: "string" },
        },
        required: ["id", "title", "url"],
        additionalProperties: false,
      },
    },
  },
  required: ["results"],
  additionalProperties: false,
};

const fetchOutputSchema = {
  type: "object",
  properties: {
    id: { type: "string" },
    title: { type: "string" },
    text: { type: "string" },
    url: { type: "string" },
    metadata: { type: "object" },
  },
  required: ["id", "title", "text", "url", "metadata"],
  additionalProperties: false,
};

const departmentsOutputSchema = {
  type: "object",
  properties: {
    snapshot_date: { type: "string" },
    product_count: { type: "integer" },
    departments: { type: "array", items: { type: "object" } },
    note: { type: "string" },
  },
  required: ["snapshot_date", "product_count", "departments", "note"],
  additionalProperties: false,
};

const productsOutputSchema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    language: { type: "string" },
    department: { type: "object" },
    filters: { type: "object" },
    recommendations: { type: "array", items: recommendationSchema },
    warnings: { type: "array", items: { type: "string" } },
    evidence: { type: "object" },
  },
  required: ["summary", "language", "department", "filters", "recommendations", "warnings", "evidence"],
  additionalProperties: false,
};

const routineOutputSchema = {
  type: "object",
  properties: {
    summary: { type: "string" },
    exact_match_count: { type: "integer" },
    profile: { type: "object" },
    recommendations: { type: "array", items: recommendationSchema },
    catalogue_gaps: { type: "object" },
    near_matches_notice: { type: ["string", "null"] },
    near_matches: { type: "array", items: recommendationSchema },
    warnings: { type: "array", items: { type: "string" } },
    evidence: { type: "object" },
  },
  required: ["summary", "exact_match_count", "profile", "recommendations", "catalogue_gaps", "near_matches_notice", "near_matches", "warnings", "evidence"],
  additionalProperties: false,
};

const renderedOutputSchema = {
  type: "object",
  properties: {
    view_type: { type: "string", enum: ["product_recommendations", "hair_routine"] },
    result: { type: "object" },
  },
  required: ["view_type", "result"],
  additionalProperties: false,
};

export const TOOL_DEFINITIONS = Object.freeze([
  {
    name: "search",
    title: "Search the verified catalogue",
    description: "Use this when the user wants to find named products or keyword matches anywhere in the Retail AI catalogue. It returns stable product IDs and source links; use fetch for complete details and recommend_products for personalized ranking.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 1, maxLength: 300, description: "A product name, brand, category, or plain-language keyword query." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    outputSchema: searchOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Search the verified catalogue", ...READ_ONLY },
    _meta: {
      ...BASE_META,
      "openai/toolInvocation/invoking": "Searching the catalogue…",
      "openai/toolInvocation/invoked": "Catalogue matches ready",
    },
  },
  {
    name: "list_departments",
    title: "List catalogue departments",
    description: "Use this when the user asks what product departments Retail AI supports or when the correct department is unclear. It returns multilingual labels and snapshot counts without recommending products.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", enum: TAXONOMY.languages, default: "en", description: "Output language: English (en), Italian (it), or Farsi/Persian (fa)." },
      },
      additionalProperties: false,
    },
    outputSchema: departmentsOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "List catalogue departments", ...READ_ONLY },
    _meta: {
      ...BASE_META,
      "openai/toolInvocation/invoking": "Checking departments…",
      "openai/toolInvocation/invoked": "Departments ready",
    },
  },
  {
    name: "recommend_products",
    title: "Recommend verified products",
    description: "Use this when the user wants personalized product suggestions in one supported department based on needs, budget, and optional verified taxonomy requirements. It only returns recommendation-ready products in the catalogue snapshot and never invents missing claims. After this tool, call show_product_recommendations to display the results as product cards.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", enum: TAXONOMY.languages, default: "en", description: "Explanation language: English (en), Italian (it), or Farsi/Persian (fa)." },
        department: { type: "string", enum: DEPARTMENTS, description: "The catalogue department to search." },
        query: { type: "string", maxLength: 300, description: "Optional product type, brand, or plain-language request." },
        needs: { type: "array", uniqueItems: true, items: { type: "string", minLength: 1, maxLength: 100 }, description: "The user's goals or desired product qualities." },
        required_taxonomy_codes: { type: "array", uniqueItems: true, items: { type: "string", minLength: 1, maxLength: 120 }, description: "Optional strict verified taxonomy codes. Every returned product must contain every supplied code." },
        max_price: { type: "number", minimum: 1, maximum: 500, default: 100, description: "Maximum price per product in EUR." },
        max_results: { type: "integer", minimum: 1, maximum: 10, default: 5, description: "Maximum number of recommendations." },
      },
      required: ["department"],
      additionalProperties: false,
    },
    outputSchema: productsOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Recommend verified products", ...READ_ONLY },
    _meta: {
      ...BASE_META,
      "openai/toolInvocation/invoking": "Matching verified products…",
      "openai/toolInvocation/invoked": "Product matches ready",
    },
  },
  {
    name: "show_product_recommendations",
    title: "Show product recommendation cards",
    description: "Use this only after recommend_products. Pass the complete recommend_products result unchanged to render a compact, multilingual set of product cards with prices, evidence, and source links.",
    inputSchema: {
      type: "object",
      properties: {
        result: { type: "object", description: "The complete structured result returned by recommend_products." },
      },
      required: ["result"],
      additionalProperties: false,
    },
    outputSchema: renderedOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Show product recommendation cards", ...READ_ONLY },
    _meta: {
      ...RENDER_META,
      "openai/toolInvocation/invoking": "Preparing product cards…",
      "openai/toolInvocation/invoked": "Product cards ready",
    },
  },
  {
    name: "fetch",
    title: "Get verified product details",
    description: "Use this after search or a recommendation when the user wants complete source-backed details for one stable product ID, including price, size, source description, usage, ingredients, warnings, availability, verified tags, and the canonical product URL.",
    inputSchema: {
      type: "object",
      properties: {
        id: { type: "string", minLength: 1, maxLength: 120, description: "A stable product ID returned by another Retail AI tool." },
      },
      required: ["id"],
      additionalProperties: false,
    },
    outputSchema: fetchOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Get verified product details", ...READ_ONLY },
    _meta: {
      ...BASE_META,
      "openai/toolInvocation/invoking": "Loading product details…",
      "openai/toolInvocation/invoked": "Product details ready",
    },
  },
  {
    name: "recommend_hair_routine",
    title: "Build a verified haircare routine",
    description: "Use this when the user wants a personalized haircare routine. It supports multiple hair and scalp types, goals, strict verified preferences, shower stages, hairstyles, optional oiliness degree, gender, and curl-pattern detail. Gender and curl pattern never restrict products. After this tool, call show_hair_routine to display the routine as product cards.",
    inputSchema: {
      type: "object",
      properties: {
        language: { type: "string", enum: TAXONOMY.languages, default: "en", description: "Explanation language: English (en), Italian (it), or Farsi/Persian (fa)." },
        gender: { type: "string", enum: TAXONOMY.genders, default: "unspecified", description: "Optional profile detail only; it never filters or ranks products." },
        hair_types: stringArray(TAXONOMY.hair_types, "All relevant hair types or conditions."),
        scalp_types: stringArray(TAXONOMY.scalp_types, "All relevant scalp types or concerns."),
        oiliness_frequency: { type: "string", enum: TAXONOMY.oiliness_frequencies, description: "Optional degree of oiliness based on how quickly oil returns." },
        goals: stringArray(TAXONOMY.goals, "All desired results. Products matching more selected goals rank higher."),
        preferences: stringArray(TAXONOMY.preferences, "Strict verified exclusions or preferences. Every selected preference must be verified for an exact recommendation."),
        application_stages: stringArray(TAXONOMY.application_stages, "Where the user wants to use products: during the shower, after the shower, or both."),
        hairstyles: stringArray(TAXONOMY.hairstyles, "Optional intended hairstyles."),
        curl_pattern: { type: "string", enum: TAXONOMY.curl_patterns, description: "Optional curl-pattern detail. It is recorded but intentionally not used for ranking." },
        routine_mode: { type: "string", enum: TAXONOMY.routine_modes, default: "complete", description: "complete tries to fill cleanse, condition, and treat/style; focused returns the best products regardless of slot." },
        max_price: { type: "number", minimum: 1, maximum: 500, default: 100, description: "Maximum price per product in EUR." },
        routine_size: { type: "integer", minimum: 1, maximum: 5, default: 3, description: "Number of products for focused mode." },
      },
      additionalProperties: false,
    },
    outputSchema: routineOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Build a verified haircare routine", ...READ_ONLY },
    _meta: {
      ...BASE_META,
      "openai/toolInvocation/invoking": "Building a verified routine…",
      "openai/toolInvocation/invoked": "Hair routine ready",
    },
  },
  {
    name: "show_hair_routine",
    title: "Show hair routine cards",
    description: "Use this only after recommend_hair_routine. Pass the complete recommendation result unchanged to render the routine, exact matches, clearly separated near matches, catalogue gaps, and source links.",
    inputSchema: {
      type: "object",
      properties: {
        result: { type: "object", description: "The complete structured result returned by recommend_hair_routine." },
      },
      required: ["result"],
      additionalProperties: false,
    },
    outputSchema: renderedOutputSchema,
    securitySchemes: SECURITY_SCHEMES,
    annotations: { title: "Show hair routine cards", ...READ_ONLY },
    _meta: {
      ...RENDER_META,
      "openai/toolInvocation/invoking": "Preparing routine cards…",
      "openai/toolInvocation/invoked": "Routine cards ready",
    },
  },
]);

function oneTextItem(payload) {
  return [{ type: "text", text: JSON.stringify(payload) }];
}

function requireResult(args) {
  if (!args?.result || typeof args.result !== "object" || Array.isArray(args.result)) {
    throw new Error("result must be the complete object returned by the matching recommendation tool.");
  }
  return args.result;
}

export async function callTool(name, args = {}) {
  if (name === "search") {
    const result = await searchCatalogue(args.query);
    return { content: oneTextItem(result), structuredContent: result };
  }
  if (name === "fetch") {
    const result = await fetchCatalogueItem(args.id);
    return { content: oneTextItem(result), structuredContent: result };
  }
  if (name === "list_departments") {
    const result = await listDepartments(args.language);
    return { content: oneTextItem(result), structuredContent: result };
  }
  if (name === "recommend_products") {
    const result = await recommendProducts(args);
    return { content: oneTextItem(result), structuredContent: result };
  }
  if (name === "show_product_recommendations") {
    const rendered = { view_type: "product_recommendations", result: requireResult(args) };
    return { content: [{ type: "text", text: "Showing the verified product recommendations as cards." }], structuredContent: rendered };
  }
  if (name === "recommend_hair_routine") {
    const result = await recommendRoutine(args);
    return { content: oneTextItem(result), structuredContent: result };
  }
  if (name === "show_hair_routine") {
    const rendered = { view_type: "hair_routine", result: requireResult(args) };
    return { content: [{ type: "text", text: "Showing the verified hair routine as cards." }], structuredContent: rendered };
  }
  throw new Error(`Unknown tool: ${name}`);
}
