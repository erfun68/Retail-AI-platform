import { loadCatalogue } from "./catalogue.mjs";

const STAGE_BY_CATEGORY = Object.freeze({
  shampoo: "cleanse",
  shampoo_secco: "cleanse",
  balsamo: "condition",
  maschera: "treat",
  trattamento: "treat",
  altro_capelli: "treat",
});

const STYLE_SUPPORT = Object.freeze({
  ponytail: ["detangle", "anti_frizz", "softness", "shine"],
  bun: ["detangle", "anti_frizz", "softness"],
  braids: ["detangle", "softness", "hydrate"],
  sleek: ["anti_frizz", "shine", "softness"],
  defined_curls: ["curl_definition", "anti_frizz", "hydrate"],
  volume_style: ["volume", "refresh"],
});

const PREFERENCE_MATCHERS = Object.freeze({
  silicone_free: (tags) => tags.includes("silicone_free"),
  sulfate_free: (tags) => tags.includes("sulfate_free") || tags.includes("sulfate_surfactant_free"),
  mineral_oil_free: (tags) => tags.includes("mineral_oil_free"),
  artificial_colorant_free: (tags) => tags.includes("artificial_colorant_free"),
  vegan: (tags) => tags.includes("vegan"),
  petrolatum_free: (tags) => tags.includes("petrolatum_free"),
  high_natural_origin: (tags) => tags.some((tag) => tag.startsWith("natural_origin_")),
});

export const TAXONOMY = Object.freeze({
  languages: ["en", "it", "fa"],
  genders: ["male", "female", "unspecified"],
  hair_types: ["normal", "dry", "damaged", "fragile", "frizzy", "curly", "wavy", "colored", "blonde_gray", "porous", "long", "short", "sun_exposed"],
  scalp_types: ["normal", "oily", "dandruff_prone", "sensitive"],
  oiliness_frequencies: ["same_day", "next_day", "two_days", "three_plus_days", "unknown"],
  goals: ["repair", "nourish", "hydrate", "anti_frizz", "strengthen", "shine", "detangle", "volume", "anti_dandruff", "color_protection", "anti_yellow", "curl_definition", "sebum_balance", "after_sun"],
  preferences: Object.keys(PREFERENCE_MATCHERS),
  application_stages: ["during_shower", "after_shower"],
  hairstyles: Object.keys(STYLE_SUPPORT),
  curl_patterns: ["1A", "1B", "1C", "2A", "2B", "2C", "3A", "3B", "3C", "4A", "4B", "4C", "unknown"],
  routine_modes: ["complete", "focused"],
});

export const DEPARTMENTS = Object.freeze(["personal_care", "skincare_bodycare", "makeup", "fragrance", "cleaning", "home", "health_wellness", "pet_care", "recommended_for_you", "haircare"]);

const LABELS = {
  en: {
    normal: "normal hair", dry: "dry hair", damaged: "damaged hair", fragile: "fragile hair", frizzy: "frizzy hair", curly: "curly hair", wavy: "wavy hair", colored: "colored hair", blonde_gray: "blonde or gray hair", porous: "porous hair", long: "long hair", short: "short hair", sun_exposed: "sun-exposed hair",
    oily: "oily scalp", dandruff_prone: "dandruff-prone scalp", sensitive: "sensitive scalp",
    repair: "repair", nourish: "nourishment", hydrate: "hydration", anti_frizz: "frizz control", strengthen: "strength", shine: "shine", detangle: "detangling", volume: "volume", anti_dandruff: "dandruff control", color_protection: "color protection", anti_yellow: "yellow-tone neutralization", curl_definition: "curl definition", sebum_balance: "oil balance", after_sun: "after-sun care",
    silicone_free: "silicone-free", sulfate_free: "sulfate-free", mineral_oil_free: "mineral-oil-free", artificial_colorant_free: "without artificial colorants", vegan: "vegan", petrolatum_free: "petrolatum-free", high_natural_origin: "high natural-origin content",
    ponytail: "ponytail", bun: "bun", braids: "braids", sleek: "sleek style", defined_curls: "defined curls", volume_style: "voluminous style",
    same_day: "oily the same day", next_day: "oily by the next day", two_days: "oily after about two days", three_plus_days: "oily after three or more days", unknown: "oiliness timing unknown",
    during_shower: "during the shower", in_shower: "during the shower", after_shower: "after the shower", flexible_multi_use: "during or after the shower", cleanse: "cleanse", condition: "condition", treat: "treat/style",
  },
  it: {
    normal: "capelli normali", dry: "capelli secchi", damaged: "capelli danneggiati", fragile: "capelli fragili", frizzy: "capelli crespi", curly: "capelli ricci", wavy: "capelli mossi", colored: "capelli colorati", blonde_gray: "capelli biondi o grigi", porous: "capelli porosi", long: "capelli lunghi", short: "capelli corti", sun_exposed: "capelli esposti al sole",
    oily: "cute grassa", dandruff_prone: "cute con forfora", sensitive: "cute sensibile",
    repair: "riparazione", nourish: "nutrimento", hydrate: "idratazione", anti_frizz: "controllo del crespo", strengthen: "forza", shine: "lucentezza", detangle: "districante", volume: "volume", anti_dandruff: "controllo della forfora", color_protection: "protezione del colore", anti_yellow: "neutralizzazione del giallo", curl_definition: "definizione dei ricci", sebum_balance: "equilibrio del sebo", after_sun: "cura doposole",
    silicone_free: "senza siliconi", sulfate_free: "senza solfati", mineral_oil_free: "senza oli minerali", artificial_colorant_free: "senza coloranti artificiali", vegan: "vegano", petrolatum_free: "senza petrolati", high_natural_origin: "alta percentuale di origine naturale",
    ponytail: "coda di cavallo", bun: "chignon", braids: "trecce", sleek: "stile liscio", defined_curls: "ricci definiti", volume_style: "stile voluminoso",
    same_day: "si ingrassa lo stesso giorno", next_day: "si ingrassa entro il giorno dopo", two_days: "si ingrassa dopo circa due giorni", three_plus_days: "si ingrassa dopo tre o più giorni", unknown: "tempistica non nota",
    during_shower: "durante la doccia", in_shower: "durante la doccia", after_shower: "dopo la doccia", flexible_multi_use: "durante o dopo la doccia", cleanse: "detersione", condition: "condizionamento", treat: "trattamento/styling",
  },
  fa: {
    normal: "موی معمولی", dry: "موی خشک", damaged: "موی آسیب‌دیده", fragile: "موی شکننده", frizzy: "موی وز", curly: "موی فر", wavy: "موی موج‌دار", colored: "موی رنگ‌شده", blonde_gray: "موی بلوند یا خاکستری", porous: "موی متخلخل", long: "موی بلند", short: "موی کوتاه", sun_exposed: "موی در معرض آفتاب",
    oily: "پوست سر چرب", dandruff_prone: "پوست سر مستعد شوره", sensitive: "پوست سر حساس",
    repair: "ترمیم", nourish: "تغذیه", hydrate: "آبرسانی", anti_frizz: "کنترل وز", strengthen: "تقویت", shine: "درخشندگی", detangle: "گره‌گشایی", volume: "حجم‌دهی", anti_dandruff: "کنترل شوره", color_protection: "محافظت از رنگ", anti_yellow: "خنثی‌کردن زردی", curl_definition: "تعریف فر", sebum_balance: "تعادل چربی", after_sun: "مراقبت پس از آفتاب",
    silicone_free: "بدون سیلیکون", sulfate_free: "بدون سولفات", mineral_oil_free: "بدون روغن معدنی", artificial_colorant_free: "بدون رنگ مصنوعی", vegan: "وگان", petrolatum_free: "بدون پترولاتوم", high_natural_origin: "درصد بالای مواد با منشأ طبیعی",
    ponytail: "دم‌اسبی", bun: "شینیون", braids: "بافت", sleek: "حالت صاف", defined_curls: "فرهای مشخص", volume_style: "حالت حجیم",
    same_day: "همان روز چرب می‌شود", next_day: "تا روز بعد چرب می‌شود", two_days: "حدود دو روز بعد چرب می‌شود", three_plus_days: "سه روز یا بیشتر بعد چرب می‌شود", unknown: "زمان چرب‌شدن نامشخص است",
    during_shower: "داخل حمام", in_shower: "داخل حمام", after_shower: "بعد از حمام", flexible_multi_use: "داخل یا بعد از حمام", cleanse: "شست‌وشو", condition: "نرم‌کننده", treat: "درمان/حالت‌دهی",
  },
};

const COPY = {
  en: {
    found: (count) => `Found ${count} verified recommendation${count === 1 ? "" : "s"}.`,
    none: "No product matched every selected verified filter.",
    near: "These are clearly separated near matches; they are not exact recommendations because one or more preferences are unverified.",
    price: "Prices and availability may change; open the product link before buying.",
    medical: "This is product guidance, not a medical diagnosis.",
    curl: "Curl pattern is recorded as profile detail only and is not used to rank products.",
    translated: "Product names, descriptions, and usage are source text in Italian; the assistant should explain them in the requested language.",
  },
  it: {
    found: (count) => `Trovate ${count} raccomandazioni verificate.`,
    none: "Nessun prodotto corrisponde a tutti i filtri verificati selezionati.",
    near: "Queste alternative sono separate chiaramente: non sono raccomandazioni esatte perché una o più preferenze non sono verificate.",
    price: "Prezzi e disponibilità possono cambiare; apri il link del prodotto prima dell'acquisto.",
    medical: "Questa è una guida ai prodotti, non una diagnosi medica.",
    curl: "Il tipo di riccio viene registrato solo come dettaglio del profilo e non influisce sul punteggio.",
    translated: "Nomi, descrizioni e istruzioni dei prodotti sono testo originale in italiano.",
  },
  fa: {
    found: (count) => `${count} پیشنهاد تأییدشده پیدا شد.`,
    none: "هیچ محصولی با همه فیلترهای تأییدشده انتخابی مطابقت نداشت.",
    near: "این گزینه‌های نزدیک جدا شده‌اند و پیشنهاد دقیق نیستند، چون یک یا چند ترجیح آن‌ها تأیید نشده است.",
    price: "قیمت و موجودی ممکن است تغییر کند؛ پیش از خرید لینک محصول را باز کنید.",
    medical: "این راهنمای محصول است و تشخیص پزشکی نیست.",
    curl: "الگوی فر فقط به‌عنوان جزئیات پروفایل ثبت می‌شود و در رتبه‌بندی محصولات اثر ندارد.",
    translated: "نام، توضیح و روش مصرف محصولات از متن اصلی ایتالیایی است؛ دستیار باید آن‌ها را به زبان درخواستی توضیح دهد.",
  },
};

function normalize(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]s\b/g, "").replace(/[^\p{L}\p{N}_]+/gu, " ").replace(/\s+/g, " ").trim();
}

const SEARCH_STOPWORDS = new Set([
  "a", "about", "an", "and", "anything", "can", "could", "find", "for", "help", "i", "in", "is", "it", "me", "my", "of", "please", "show", "some", "something", "that", "the", "to", "want", "with",
  "ai", "che", "con", "cosa", "dei", "del", "della", "di", "mi", "per", "puoi", "qualcosa", "trovare", "un", "una",
  "برای", "به", "در", "را", "من", "می", "یک"
]);

function meaningfulSearchTerms(value) {
  return unique(normalize(value).split(/\s+/).filter((term) => term.length > 1 && !SEARCH_STOPWORDS.has(term)));
}

function semanticQuery(query, department) {
  const text = normalize(query);
  const raw = String(query);
  const includesAny = (values) => values.some((value) => text.includes(normalize(value)) || raw.includes(value));
  const required = [];
  const preferred = [];
  const expansions = [];
  let balancedMakeup = false;
  if (includesAny(["curly", "curls", "ricci", "موی فر", "موهای فر", "مجعد"])) required.push("curly");
  if (includesAny(["oily scalp", "oily roots", "greasy scalp", "greasy roots", "cute grassa", "radici grasse", "پوست سر چرب"])) {
    required.push("oily"); preferred.push("sebum_balance", "shampoo");
  }
  if (includesAny(["dandruff", "dandruf", "dandruff prone", "flaky scalp", "forfora", "cute con forfora", "شوره", "پوست سر شوره دار", "پوست سر شوره‌دار"])) {
    required.push("dandruff_prone"); preferred.push("anti_dandruff", "shampoo");
  }
  if (includesAny(["mousse", "hair foam", "schiuma", "موس مو", "موس برای مو", "موس برای موی", "موس موی", "موس"])) required.push("hair_mousse");
  if (includesAny(["wind", "windy", "hold", "keep the style", "vento", "tenuta", "باد", "حفظ حالت"])) preferred.push("style", "anti_frizz", "curl_definition");
  if (department === "makeup" && includesAny(["natural", "everyday", "naturale", "quotidiano", "طبیعی", "روزانه"])) {
    preferred.push("natural", "nude", "daily"); balancedMakeup = true;
  }
  if (department === "fragrance") {
    if (includesAny(["fresh", "fresco", "fresca", "خنک"])) required.push("fresh");
    if (includesAny(["floral", "floreale", "گلی"])) required.push("floral");
    if (includesAny(["woody", "legnoso", "legnosa", "چوبی"])) required.push("woody");
    if (includesAny(["sweet", "dolce", "شیرین"])) required.push("sweet");
    if (includesAny(["everyday", "daily", "quotidiano", "quotidiana", "روزانه"])) preferred.push("daily");
  }
  if (includesAny(["عطر", "ادکلن"])) expansions.push("fragrance", "perfume", "profumo");
  if (includesAny(["آرایش", "میکاپ"])) expansions.push("makeup", "trucco");
  if (includesAny(["مو", "capelli"])) expansions.push("hair");
  if (department === "pet_care") {
    if (includesAny(["dog", "dogs", "cane", "cani", "سگ"])) required.push("dog");
    if (includesAny(["cat", "cats", "gatto", "gatti", "گربه"])) required.push("cat");
    if (includesAny(["wet food", "cibo umido", "غذای تر"])) required.push("wet_food");
    if (includesAny(["dry food", "cibo secco", "غذای خشک"])) required.push("dry_food");
  }
  return { required: unique(required), preferred: unique(preferred), expansions, balancedMakeup };
}

function unique(values = []) {
  return [...new Set(values.filter(Boolean))];
}

function assertEnum(name, value, allowed, optional = false) {
  if (optional && (value === undefined || value === null || value === "")) return;
  if (!allowed.includes(value)) throw new Error(`${name} must be one of: ${allowed.join(", ")}`);
}

function assertEnumArray(name, values, allowed) {
  if (values === undefined) return;
  if (!Array.isArray(values)) throw new Error(`${name} must be an array.`);
  const invalid = values.filter((value) => !allowed.includes(value));
  if (invalid.length) throw new Error(`${name} contains unsupported value(s): ${invalid.join(", ")}`);
}

function validateProfile(raw = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Profile must be an object.");
  const profile = {
    language: raw.language ?? "en",
    gender: raw.gender ?? "unspecified",
    hair_types: unique(raw.hair_types ?? []),
    scalp_types: unique(raw.scalp_types ?? []),
    oiliness_frequency: raw.oiliness_frequency,
    goals: unique(raw.goals ?? []),
    preferences: unique(raw.preferences ?? []),
    application_stages: unique(raw.application_stages ?? ["during_shower", "after_shower"]),
    hairstyles: unique(raw.hairstyles ?? []),
    curl_pattern: raw.curl_pattern,
    routine_mode: raw.routine_mode ?? "complete",
    max_price: raw.max_price ?? 100,
    routine_size: raw.routine_size ?? 3,
  };
  assertEnum("language", profile.language, TAXONOMY.languages);
  assertEnum("gender", profile.gender, TAXONOMY.genders);
  assertEnumArray("hair_types", profile.hair_types, TAXONOMY.hair_types);
  assertEnumArray("scalp_types", profile.scalp_types, TAXONOMY.scalp_types);
  assertEnum("oiliness_frequency", profile.oiliness_frequency, TAXONOMY.oiliness_frequencies, true);
  assertEnumArray("goals", profile.goals, TAXONOMY.goals);
  assertEnumArray("preferences", profile.preferences, TAXONOMY.preferences);
  assertEnumArray("application_stages", profile.application_stages, TAXONOMY.application_stages);
  assertEnumArray("hairstyles", profile.hairstyles, TAXONOMY.hairstyles);
  assertEnum("curl_pattern", profile.curl_pattern, TAXONOMY.curl_patterns, true);
  assertEnum("routine_mode", profile.routine_mode, TAXONOMY.routine_modes);
  if (!Number.isFinite(profile.max_price) || profile.max_price < 1 || profile.max_price > 500) throw new Error("max_price must be between 1 and 500.");
  if (!Number.isInteger(profile.routine_size) || profile.routine_size < 1 || profile.routine_size > 5) throw new Error("routine_size must be an integer between 1 and 5.");
  if (!profile.application_stages.length) throw new Error("Select at least one application stage.");
  const usefulFactors = profile.hair_types.length + profile.scalp_types.length + profile.goals.length + profile.preferences.length + profile.hairstyles.length;
  if (!usefulFactors) throw new Error("Add at least one hair type, scalp type, goal, preference, or hairstyle.");
  return profile;
}

function productRoutineStage(product) {
  return STAGE_BY_CATEGORY[product.category] ?? "treat";
}

function productMatchesApplication(product, selectedStages) {
  if (product.application_stage === "flexible_multi_use") return true;
  return selectedStages.some((stage) => stage === "during_shower" ? product.application_stage === "in_shower" : product.application_stage === "after_shower");
}

function preferenceMatches(product, preference) {
  return PREFERENCE_MATCHERS[preference]?.(product.tags) ?? false;
}

function scoreProduct(product, profile, enforcePreferences) {
  if (!product.available || !["verified_complete", "source_complete_auto_mapped"].includes(product.verification_status)) return null;
  if (product.price > profile.max_price || !productMatchesApplication(product, profile.application_stages)) return null;
  const missingPreferences = profile.preferences.filter((preference) => !preferenceMatches(product, preference));
  if (enforcePreferences && missingPreferences.length) return null;

  let score = 2;
  let relevance = 0;
  const matched = [];
  const matchedGoals = [];

  for (const hairType of profile.hair_types) {
    if (product.tags.includes(hairType)) {
      score += 4; relevance += 1; matched.push(hairType);
    }
  }
  for (const scalpType of profile.scalp_types) {
    const related = scalpType === "oily" ? ["oily", "sebum_balance"] : scalpType === "sensitive" ? ["soothe_scalp"] : [scalpType];
    if (related.some((tag) => product.tags.includes(tag))) {
      score += 5; relevance += 1; matched.push(scalpType);
    }
  }
  for (const goal of profile.goals) {
    if (product.tags.includes(goal)) {
      score += 6; relevance += 1; matched.push(goal); matchedGoals.push(goal);
    }
  }
  if (["same_day", "next_day"].includes(profile.oiliness_frequency) && product.tags.some((tag) => ["oily", "sebum_balance", "refresh"].includes(tag))) {
    score += 2; relevance += 1; matched.push(profile.oiliness_frequency);
  }
  for (const hairstyle of profile.hairstyles) {
    if (product.tags.includes(hairstyle) || STYLE_SUPPORT[hairstyle].some((tag) => product.tags.includes(tag))) {
      score += 3; relevance += 1; matched.push(hairstyle);
    }
  }
  const matchedPreferences = profile.preferences.filter((preference) => preferenceMatches(product, preference));
  score += matchedPreferences.length;
  if (profile.preferences.length && matchedPreferences.length) relevance += 1;
  if (!relevance) return null;
  if (product.application_stage === "flexible_multi_use") score += 1;

  return { product, score, matched: unique(matched), matchedGoals: unique(matchedGoals), matchedPreferences, missingPreferences };
}

function rankProducts(products, profile, enforcePreferences) {
  return products
    .map((product) => scoreProduct(product, profile, enforcePreferences))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || b.matchedGoals.length - a.matchedGoals.length || a.product.price - b.product.price || a.product.name.localeCompare(b.product.name));
}

function label(code, language) {
  return LABELS[language][code] ?? code.replaceAll("_", " ");
}

function recommendationCard(entry, profile, slot) {
  const { product } = entry;
  return {
    slot,
    slot_label: label(slot, profile.language),
    id: product.id,
    title: `${product.brand} · ${product.name}`,
    brand: product.brand,
    product_name: product.name,
    url: product.url,
    image_url: product.image_url || null,
    category: product.category,
    routine_stage: productRoutineStage(product),
    price: { amount: product.price, currency: product.currency },
    size: product.size || null,
    application_stage: {
      code: product.application_stage,
      label: label(product.application_stage, profile.language),
    },
    score: entry.score,
    matched: entry.matched.map((code) => ({ code, label: label(code, profile.language) })),
    matched_preferences: entry.matchedPreferences.map((code) => ({ code, label: label(code, profile.language) })),
    matched_goals: entry.matchedGoals,
    missing_selected_goals: profile.goals.filter((goal) => !entry.matchedGoals.includes(goal)),
    description: { source_language: "it", text: product.description_it || product.description || "" },
    usage: { source_language: "it", text: product.usage_it || "" },
    verification_status: product.verification_status,
  };
}

function chooseExact(rankings, profile) {
  if (profile.routine_mode === "focused") {
    return rankings.slice(0, profile.routine_size).map((entry) => recommendationCard(entry, profile, productRoutineStage(entry.product)));
  }
  const used = new Set();
  const picks = [];
  for (const slot of ["cleanse", "condition", "treat"]) {
    const entry = rankings.find((candidate) => productRoutineStage(candidate.product) === slot && !used.has(candidate.product.id));
    if (entry) {
      used.add(entry.product.id);
      picks.push(recommendationCard(entry, profile, slot));
    }
  }
  return picks;
}

function buildProfileSummary(profile) {
  return {
    language: profile.language,
    gender: profile.gender,
    hair_types: profile.hair_types,
    scalp_types: profile.scalp_types,
    oiliness_frequency: profile.oiliness_frequency ?? null,
    goals: profile.goals,
    preferences: profile.preferences,
    application_stages: profile.application_stages,
    hairstyles: profile.hairstyles,
    curl_pattern: profile.curl_pattern ?? null,
    curl_pattern_affects_ranking: false,
    routine_mode: profile.routine_mode,
    max_price: profile.max_price,
    currency: "EUR",
  };
}

export async function recommendRoutine(rawProfile) {
  const profile = validateProfile(rawProfile);
  const catalogue = await loadCatalogue();
  const hairProducts = catalogue.products.filter((product) => product.departments.includes("haircare") && product.hair_profile).map((product) => ({
    ...product,
    category: product.hair_profile.category,
    application_stage: product.hair_profile.application_stage,
    tags: unique([...product.tags, ...product.hair_profile.tags]),
    verification_status: product.hair_profile.verification_status,
  }));
  const exactRankings = rankProducts(hairProducts, profile, true);
  const recommendations = chooseExact(exactRankings, profile);
  const desiredCount = profile.routine_mode === "complete" ? 3 : profile.routine_size;
  const selectedIds = new Set(recommendations.map((item) => item.id));
  const nearMatches = [];
  if (profile.preferences.length && recommendations.length < desiredCount) {
    for (const entry of rankProducts(hairProducts, profile, false)) {
      if (selectedIds.has(entry.product.id) || !entry.missingPreferences.length) continue;
      nearMatches.push({
        ...recommendationCard(entry, profile, productRoutineStage(entry.product)),
        exact_recommendation: false,
        unverified_preferences: entry.missingPreferences.map((code) => ({ code, label: label(code, profile.language) })),
      });
      if (nearMatches.length >= Math.min(3, desiredCount - recommendations.length)) break;
    }
  }
  const matchedGoalSet = new Set(recommendations.flatMap((item) => item.matched_goals));
  const missingGoals = profile.goals.filter((goal) => !matchedGoalSet.has(goal));
  const presentSlots = new Set(recommendations.map((item) => item.slot));
  const missingRoutineStages = profile.routine_mode === "complete" ? ["cleanse", "condition", "treat"].filter((slot) => !presentSlots.has(slot)) : [];
  const copy = COPY[profile.language];
  return {
    summary: recommendations.length ? copy.found(recommendations.length) : copy.none,
    exact_match_count: recommendations.length,
    profile: buildProfileSummary(profile),
    recommendations,
    catalogue_gaps: {
      missing_goals: missingGoals.map((code) => ({ code, label: label(code, profile.language) })),
      missing_routine_stages: missingRoutineStages.map((code) => ({ code, label: label(code, profile.language) })),
    },
    near_matches_notice: nearMatches.length ? copy.near : null,
    near_matches: nearMatches,
    warnings: [
      copy.price,
      copy.medical,
      ...(profile.curl_pattern && profile.curl_pattern !== 'unknown' ? [copy.curl] : []),
      copy.translated,
    ],
    evidence: {
      product_count: catalogue.metadata.product_count,
      verified_match_count: hairProducts.reduce((sum, product) => sum + product.tags.length, 0),
      catalogue_generated_at: catalogue.metadata.generated_at,
      verification_rule: catalogue.metadata.inclusion_rule,
      guessed_claims_allowed: false,
    },
  };
}

const EXPLICIT_GENDER_TERMS = Object.freeze({
  women: Object.freeze(["woman", "women", "female", "lady", "ladies", "donna", "donne", "femminile", "زن", "زنانه", "بانوان"]),
  men: Object.freeze(["man", "men", "male", "gentleman", "uomo", "uomini", "maschile", "مرد", "مردانه", "مردونه", "آقایان"]),
});

// These are controlled product-type anchors. Query words may still improve ranking,
// but an explicit product noun must match verified product-type metadata.
const CORE_PRODUCT_TYPE_CONCEPTS = Object.freeze([
  Object.freeze({
    code: "gauze",
    query_terms: Object.freeze(["garza", "garze", "gauze", "gauzes", "گاز"]),
    product_terms: Object.freeze(["bandage_gauze_dressing", "gauze_dressing"]),
  }),
  Object.freeze({
    code: "fragrance_product",
    query_terms: Object.freeze(["profumo", "profumi", "perfume", "perfumes", "fragrance", "fragrances", "عطر"]),
    product_terms: Object.freeze(["fragrance_product", "other_fragrance", "eau_de_parfum", "eau_de_toilette", "parfum"]),
  }),
  Object.freeze({
    code: "hair_styling_product",
    query_terms: Object.freeze(["style", "styling", "hold", "curl definition", "definizione ricci", "حالت", "تعریف فر"]),
    product_terms: Object.freeze(["hair_styling", "hair_mousse"]),
  }),
  Object.freeze({ code: "shampoo", query_terms: Object.freeze(["shampoo", "شامپو"]), product_terms: Object.freeze(["shampoo", "professional_shampoo"]) }),
  Object.freeze({ code: "conditioner", query_terms: Object.freeze(["conditioner", "balsamo", "نرم‌کننده"]), product_terms: Object.freeze(["conditioner"]) }),
  Object.freeze({ code: "hair_mask", query_terms: Object.freeze(["mask", "maschera", "ماسک"]), product_terms: Object.freeze(["hair_mask"]) }),
  Object.freeze({ code: "mascara", query_terms: Object.freeze(["mascara", "ریمل"]), product_terms: Object.freeze(["mascara"]) }),
  Object.freeze({ code: "lipstick", query_terms: Object.freeze(["lipstick", "rossetto", "رژ"]), product_terms: Object.freeze(["lipstick"]) }),
  Object.freeze({ code: "foundation", query_terms: Object.freeze(["foundation", "fondotinta", "کرم‌پودر", "کرمپودر"]), product_terms: Object.freeze(["foundation"]) }),
  Object.freeze({ code: "toothpaste", query_terms: Object.freeze(["toothpaste", "dentifricio", "خمیردندان"]), product_terms: Object.freeze(["toothpaste"]) }),
  Object.freeze({ code: "deodorant", query_terms: Object.freeze(["deodorant", "deodorante", "دئودورانت"]), product_terms: Object.freeze(["deodorant_spray", "deodorant_roll_on", "deodorant_stick", "deodorant_cream"]) }),
  Object.freeze({ code: "shower_cleanser", query_terms: Object.freeze(["shower", "doccia", "دوش"]), product_terms: Object.freeze(["shower_bath_cleanser"]) }),
  Object.freeze({ code: "laundry_detergent", query_terms: Object.freeze(["laundry", "bucato", "لباسشویی"]), product_terms: Object.freeze(["liquid_laundry_detergent", "powder_laundry_detergent", "laundry_capsule", "laundry_additive"]) }),
  Object.freeze({ code: "fabric_softener", query_terms: Object.freeze(["softener", "ammorbidente", "نرم‌کننده‌لباس"]), product_terms: Object.freeze(["fabric_softener"]) }),
  Object.freeze({ code: "floor_cleaner", query_terms: Object.freeze(["floor", "pavimenti", "کف"]), product_terms: Object.freeze(["floor_cleaner"]) }),
  Object.freeze({ code: "dishwasher_detergent", query_terms: Object.freeze(["dishwasher", "lavastoviglie", "ظرفشویی"]), product_terms: Object.freeze(["dishwasher_detergent"]) }),
  Object.freeze({ code: "sunscreen", query_terms: Object.freeze(["sunscreen", "solare", "ضدآفتاب"]), product_terms: Object.freeze(["body_sunscreen", "face_sunscreen", "sun_protection_product"]) }),
]);

function queryConstraints(terms, queryText = '') {
  const wantsWomen = EXPLICIT_GENDER_TERMS.women.some((term) => terms.includes(term));
  const wantsMen = EXPLICIT_GENDER_TERMS.men.some((term) => terms.includes(term));
  const gender = wantsWomen === wantsMen ? null : wantsWomen ? "women" : "men";
  const normalizedQuery = normalize(queryText || terms.join(' '));
  const productType = CORE_PRODUCT_TYPE_CONCEPTS
    .filter((concept) => concept.query_terms.some((term) => normalizedQuery.includes(normalize(term))))
    .sort((a, b) => Math.max(...b.query_terms.map((term) => term.length)) - Math.max(...a.query_terms.map((term) => term.length)))[0] || null;
  return { gender, productType };
}

function matchesQueryConstraints(product, constraints) {
  const tagSet = new Set(product.tags.map((tag) => normalize(tag)));
  if (constraints.gender === "women" && (!tagSet.has("women") || tagSet.has("men"))) return false;
  if (constraints.gender === "men" && (!tagSet.has("men") || tagSet.has("women"))) return false;
  if (constraints.productType) {
    const verifiedTypeText = normalize(`${product.product_type || ""} ${product.tags.join(" ")}`);
    if (!constraints.productType.product_terms.some((term) => verifiedTypeText.includes(normalize(term)))) return false;
    if (constraints.productType.code === "fragrance_product") {
      const excluded = ["deodorant", "deodorant_spray", "deodorant_or_shower_gel", "body_lotion", "body_mist", "shampoo"].some((tag) => tagSet.has(tag)) || /(?:deodorante|\bdeo\b|doccia|shampoo|corpo e capelli)/i.test(product.name || "");
      const perfumeAnchor = ["eau_de_parfum", "eau_de_toilette", "parfum"].some((tag) => tagSet.has(tag)) || /(?:profumo|eau de|parfum|acqua profumata)/i.test(product.name || "");
      if (excluded || product.product_type !== "fragrance_product" || !perfumeAnchor) return false;
    }
    if (constraints.productType.code === "hair_styling_product" && !["hair_styling", "hair_mousse"].includes(product.product_type)) return false;
  }
  return true;
}

export async function searchCatalogue(query) {
  if (typeof query !== "string" || !query.trim()) throw new Error("query must be a non-empty string.");
  const catalogue = await loadCatalogue();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const constraints = queryConstraints(terms, query);
  const ranked = catalogue.products
    .filter((product) => matchesQueryConstraints(product, constraints))
    .map((product) => {
      const name = normalize(`${product.brand} ${product.name}`);
      const tags = normalize(product.tags.join(" "));
      const text = normalize(`${product.category} ${product.description_it || product.description || ""} ${tags}`);
      let score = 0;
      for (const term of terms) {
        if (name.includes(term)) score += 5;
        if (tags.includes(term)) score += 3;
        if (text.includes(term)) score += 1;
      }
      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, 20);
  return {
    results: ranked.map(({ product }) => ({ id: product.id, title: `${product.brand} · ${product.name}`, url: product.url })),
  };
}

export async function fetchCatalogueItem(id) {
  if (typeof id !== "string" || !id.trim()) throw new Error("id must be a non-empty string.");
  const catalogue = await loadCatalogue();
  const product = catalogue.products.find((candidate) => candidate.id === id);
  if (!product) throw new Error(`No product found for id: ${id}`);
  const text = [
    `${product.brand} · ${product.name}`,
    `Price: ${product.price.toFixed(2)} ${product.currency}`,
    `Size: ${product.size || "Not stated"}`,
    `Category: ${product.category}`,
    `Departments: ${product.departments.join(", ")}`,
    `Application: ${product.hair_profile?.application_stage || "Not stated / not applicable"}`,
    `Description (Italian source): ${product.description_it || product.description || "Not stated"}`,
    `Usage (Italian source): ${product.usage_it || "Not stated"}`,
    `Ingredients: ${product.ingredients || "Not stated"}`,
    `Verified tags: ${product.tags.join(", ")}`,
    `Availability in source data: ${product.available ? "available" : "unavailable"}`,
    `Warnings (Italian source): ${product.warnings_it || "Not stated"}`,
    `Verification status: ${product.verification_status}`,
  ].join("\n");
  return {
    id: product.id,
    title: `${product.brand} · ${product.name}`,
    text,
    url: product.url,
    metadata: {
      brand: product.brand,
      price: product.price,
      currency: product.currency,
      size: product.size || null,
      category: product.category,
      image_url: product.image_url || null,
      departments: product.departments,
      application_stage: product.hair_profile?.application_stage || null,
      tags: product.tags,
      verification_status: product.verification_status,
      catalogue_generated_at: catalogue.metadata.generated_at,
    },
  };
}

const DEPARTMENT_LABELS = Object.freeze({
  personal_care: { it: "Cura della persona", en: "Personal care", fa: "مراقبت شخصی" },
  skincare_bodycare: { it: "Cosmesi viso e corpo", en: "Face and body care", fa: "مراقبت صورت و بدن" },
  makeup: { it: "Make-up", en: "Makeup", fa: "آرایش" },
  fragrance: { it: "Profumi", en: "Fragrance", fa: "عطر" },
  cleaning: { it: "Detersivi e pulizia", en: "Cleaning", fa: "شوینده و نظافت" },
  home: { it: "Casa", en: "Home", fa: "خانه" },
  health_wellness: { it: "Salute e benessere", en: "Health and wellness", fa: "سلامت و تندرستی" },
  pet_care: { it: "Pet care", en: "Pet care", fa: "مراقبت حیوانات" },
  recommended_for_you: { it: "Ti consiglia", en: "Recommended for you", fa: "پیشنهادهای ویژه" },
  haircare: { it: "Capelli", en: "Haircare", fa: "مراقبت مو" },
});

function validateLanguage(language = "en") {
  if (!TAXONOMY.languages.includes(language)) throw new Error(`language must be one of: ${TAXONOMY.languages.join(", ")}`);
  return language;
}

export async function listDepartments(language = "en") {
  language = validateLanguage(language);
  const catalogue = await loadCatalogue();
  return {
    snapshot_date: catalogue.metadata.snapshot_date,
    product_count: catalogue.metadata.product_count,
    departments: DEPARTMENTS.map((code) => ({
      code,
      label: DEPARTMENT_LABELS[code][language],
      product_count: catalogue.products.filter((product) => product.departments.includes(code)).length,
      recommendation_ready_count: catalogue.products.filter((product) => product.departments.includes(code) && product.verification_status === "recommendation_ready").length,
    })),
    note: catalogue.metadata.blank_field_policy,
  };
}

function generalScore(product, terms, requiredCodes, preferredCodes, constraints) {
  const tagSet = new Set(product.tags);
  if (requiredCodes.some((code) => !tagSet.has(code))) return null;
  if (!matchesQueryConstraints(product, constraints)) return null;
  const name = normalize(`${product.brand} ${product.name}`);
  const tags = normalize(product.tags.join(" "));
  const body = normalize(`${product.category} ${product.product_type} ${product.description_it || ""} ${product.usage_it || ""}`);
  let score = Number(product.tags.length > 0);
  const matchedTerms = [];
  for (const term of terms) {
    let matched = false;
    if (name.includes(term)) { score += 8; matched = true; }
    if (tags.includes(term)) { score += 7; matched = true; }
    if (body.includes(term)) { score += 2; matched = true; }
    if (matched) matchedTerms.push(term);
  }
  if (terms.length && !matchedTerms.length && !constraints.productType && !requiredCodes.length) return null;
  score += requiredCodes.length * 6;
  const matchedPreferred = preferredCodes.filter((code) => tagSet.has(code));
  score += matchedPreferred.length * 10;
  if (constraints.productType?.code === "fragrance_product" && product.tags.some((tag) => ["eau_de_parfum", "eau_de_toilette", "parfum"].includes(tag))) score += 14;
  if (requiredCodes.includes("fresh") && product.tags.some((tag) => ["gourmand", "vanilla", "sweet"].includes(tag))) score -= 18;
  if (constraints.productType?.code === "fragrance_product" && (product.tags.includes("cologne") || Number.parseInt(product.size, 10) > 250)) score -= 12;
  const inferredRecipient = constraints.productType?.code === "fragrance_product" && !constraints.gender ? ["women", "men", "unisex"].find((tag) => tagSet.has(tag)) : null;
  const constraintReasons = [constraints.gender || inferredRecipient, constraints.productType?.code].filter(Boolean);
  return { product, score, matchedTerms, matchReasons: unique([...requiredCodes, ...matchedPreferred, ...constraintReasons]) };
}

function resultGroup(product, department) {
  if (department !== "makeup") return product.product_type || product.category || "other";
  if (product.tags.includes("eyes")) return "eyes";
  if (product.tags.includes("lips")) return "lips";
  if (product.tags.includes("face")) return "face";
  return product.product_type || "other";
}

function diversifyRanked(ranked, maxResults, department, balancedMakeup) {
  const selected = [];
  const usedIds = new Set();
  const usedBrands = new Set();
  const wantedGroups = balancedMakeup ? ["face", "eyes", "lips"] : [];
  for (const group of wantedGroups) {
    const entry = ranked.find((candidate) => resultGroup(candidate.product, department) === group && !usedIds.has(candidate.product.id));
    if (entry) { selected.push(entry); usedIds.add(entry.product.id); usedBrands.add(entry.product.brand); }
  }
  for (const entry of ranked) {
    if (selected.length >= maxResults) break;
    if (usedIds.has(entry.product.id) || (usedBrands.has(entry.product.brand) && ranked.some((other) => !usedIds.has(other.product.id) && !usedBrands.has(other.product.brand)))) continue;
    selected.push(entry); usedIds.add(entry.product.id); usedBrands.add(entry.product.brand);
  }
  for (const entry of ranked) {
    if (selected.length >= maxResults) break;
    if (!usedIds.has(entry.product.id)) { selected.push(entry); usedIds.add(entry.product.id); }
  }
  return selected.slice(0, maxResults);
}

const GENERAL_COPY = Object.freeze({
  en: {
    found: (count) => `${count} source-backed product match${count === 1 ? "" : "es"}.`,
    none: "No source-backed product matched every selected filter.",
    warnings: [
      "Prices, promotions, assortment and stock may change; open the product link before buying.",
      "Missing official information remains blank and is never guessed.",
      "Health-related results are product guidance, not medical diagnosis.",
    ],
  },
  it: {
    found: (count) => `${count} prodott${count === 1 ? "o" : "i"} con riscontro nella fonte.`,
    none: "Nessun prodotto con riscontro nella fonte corrisponde a tutti i filtri selezionati.",
    warnings: [
      "Prezzi, promozioni, assortimento e disponibilità possono cambiare; apri il link del prodotto prima dell'acquisto.",
      "Le informazioni ufficiali mancanti restano vuote e non vengono inventate.",
      "I risultati relativi alla salute sono indicazioni sui prodotti, non diagnosi mediche.",
    ],
  },
  fa: {
    found: (count) => `${count} محصول با پشتوانه منبع پیدا شد.`,
    none: "هیچ محصول دارای منبعی با همه فیلترهای انتخاب‌شده مطابقت نداشت.",
    warnings: [
      "قیمت، تخفیف، تنوع و موجودی ممکن است تغییر کند؛ پیش از خرید لینک محصول را باز کنید.",
      "اطلاعات رسمیِ موجودنبوده خالی می‌ماند و حدس زده نمی‌شود.",
      "نتایج مرتبط با سلامت فقط راهنمای محصول هستند و تشخیص پزشکی نیستند.",
    ],
  },
});

export async function recommendProducts(raw = {}) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Input must be an object.");
  const language = validateLanguage(raw.language ?? "en");
  const department = raw.department;
  if (!DEPARTMENTS.includes(department)) throw new Error(`department must be one of: ${DEPARTMENTS.join(", ")}`);
  const maxPrice = raw.max_price ?? 100;
  const maxResults = raw.max_results ?? 5;
  if (!Number.isFinite(maxPrice) || maxPrice < 1 || maxPrice > 500) throw new Error("max_price must be between 1 and 500.");
  if (!Number.isInteger(maxResults) || maxResults < 1 || maxResults > 10) throw new Error("max_results must be an integer between 1 and 10.");
  const query = typeof raw.query === "string" ? raw.query.trim() : "";
  const needs = Array.isArray(raw.needs) ? raw.needs.filter((value) => typeof value === "string" && value.trim()).map((value) => value.trim()) : [];
  const semantics = semanticQuery(query, department);
  const requiredCodes = unique([...(Array.isArray(raw.required_taxonomy_codes) ? raw.required_taxonomy_codes.map((value) => String(value).trim()).filter(Boolean) : []), ...semantics.required]);
  const preferredCodes = unique([...(Array.isArray(raw.preferred_taxonomy_codes) ? raw.preferred_taxonomy_codes.map((value) => String(value).trim()).filter(Boolean) : []), ...semantics.preferred]);
  if (!query && !needs.length && !requiredCodes.length) throw new Error("Add a query, at least one need, or at least one required taxonomy code.");
  const terms = meaningfulSearchTerms(`${query} ${needs.join(" ")} ${semantics.expansions.join(" ")}`);
  const constraints = queryConstraints(terms, `${query} ${needs.join(" ")}`);
  const catalogue = await loadCatalogue();
  const candidates = catalogue.products.map((product) => department === "haircare" && product.hair_profile ? { ...product, tags: unique([...product.tags, ...product.hair_profile.tags]) } : product);
  const rankedPool = candidates
    .filter((product) => product.departments.includes(department) && product.available && product.verification_status === "recommendation_ready" && product.price <= maxPrice && product.name !== "#NONAME")
    .map((product) => generalScore(product, terms, requiredCodes, preferredCodes, constraints))
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price || a.product.name.localeCompare(b.product.name));
  const ranked = diversifyRanked(rankedPool, maxResults, department, semantics.balancedMakeup);
  const copy = GENERAL_COPY[language];
  return {
    summary: ranked.length ? copy.found(ranked.length) : copy.none,
    language,
    department: { code: department, label: DEPARTMENT_LABELS[department][language] },
    filters: { query, needs, required_taxonomy_codes: requiredCodes, preferred_taxonomy_codes: preferredCodes, max_price: maxPrice, currency: "EUR" },
    recommendations: ranked.map(({ product, score, matchedTerms, matchReasons }) => ({
      id: product.id, title: `${product.brand ? `${product.brand} · ` : ""}${product.name}`, brand: product.brand || null,
      product_name: product.name, price: { amount: product.price, currency: product.currency }, size: product.size || null,
      url: product.url, image_url: product.image_url || null, description: { source_language: "it", text: product.description_it || "" },
      usage: { source_language: "it", text: product.usage_it || "" }, verified_taxonomy_codes: product.tags,
      matched_query_terms: matchedTerms,
      match_reasons: matchReasons.slice(0, 4),
      highlights: department === "fragrance" ? product.tags.filter((tag) => ["fresh", "floral", "woody", "sweet", "citrus", "spicy", "aromatic", "aquatic", "amber_or_oriental", "musky"].includes(tag)).slice(0, 3) : [],
      max_price_match: raw.budget_explicit ? maxPrice : null,
      required_taxonomy_codes_verified: requiredCodes, score,
    })),
    warnings: copy.warnings,
    evidence: { catalogue_snapshot_date: catalogue.metadata.snapshot_date, catalogue_product_count: catalogue.metadata.product_count, guessed_claims_allowed: false },
  };
}
