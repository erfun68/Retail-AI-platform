const ALLOWED = Object.freeze({
  languages: new Set(["en", "it", "fa"]),
  departments: new Set([
    "personal_care", "skincare_bodycare", "makeup", "fragrance", "cleaning",
    "home", "health_wellness", "pet_care", "recommended_for_you", "haircare"
  ]),
  hairTypes: new Set([
    "normal", "dry", "damaged", "fragile", "frizzy", "curly", "wavy",
    "colored", "blonde_gray", "porous", "long", "short", "sun_exposed"
  ]),
  scalpTypes: new Set(["normal", "oily", "dandruff_prone", "sensitive"]),
  goals: new Set([
    "repair", "nourish", "hydrate", "anti_frizz", "strengthen", "shine",
    "detangle", "volume", "anti_dandruff", "color_protection", "anti_yellow",
    "curl_definition", "sebum_balance", "after_sun"
  ]),
  preferences: new Set([
    "silicone_free", "sulfate_free", "mineral_oil_free", "artificial_colorant_free",
    "vegan", "petrolatum_free", "high_natural_origin"
  ]),
  stages: new Set(["during_shower", "after_shower"]),
  hairstyles: new Set(["ponytail", "bun", "braids", "sleek", "defined_curls", "volume_style"])
});

const DEPARTMENT_TERMS = [
  ["haircare", ["hair", "scalp", "dandruff", "dandruf", "capelli", "cute", "forfora", "shampoo", "conditioner", "balsamo", "مو", "پوست سر", "شوره", "شامپو"]],
  ["makeup", ["makeup", "make-up", "trucco", "mascara", "lipstick", "rossetto", "foundation", "fondotinta", "آرایش", "ریمل", "رژ", "کرمپودر", "کرم‌پودر"]],
  ["skincare_bodycare", ["skincare", "skin care", "face cream", "body cream", "sunscreen", "solare", "cosmesi", "pelle", "viso", "corpo", "پوست", "صورت", "ضدآفتاب"]],
  ["fragrance", ["fragrance", "perfume", "profumo", "profumi", "عطر", "ادکلن"]],
  ["personal_care", ["personal care", "personal-care", "igiene", "cura persona", "deodorant", "toothpaste", "dentifricio", "shower gel", "gel doccia", "بهداشت", "دئودورانت", "خمیردندان", "ژل دوش"]],
  ["cleaning", ["cleaning", "cleaner", "detergent", "fabric softener", "softener", "pulizia", "detersivo", "detersivi", "laundry", "bucato", "ammorbidente", "pavimenti", "lavastoviglie", "تمیز", "شوینده", "لباسشویی", "ظرفشویی", "نرم‌کننده‌لباس"]],
  ["home", ["home", "casa", "candles", "storage", "خانه"]],
  ["health_wellness", ["health", "wellness", "salute", "benessere", "سلامت", "تندرستی"]],
  ["pet_care", ["pet", "pet food", "animali", "cibo per cani", "cibo per gatti", "cani", "gatti", "dog", "dogs", "cat", "cats", "حیوان", "سگ", "گربه", "غذای تر", "غذای خشک"]]
];

const HAIR_TERMS = Object.freeze({
  normal: ["normal hair", "capelli normali", "موی معمولی"],
  dry: ["dry hair", "dry damaged hair", "dry and damaged hair", "capelli secchi", "secchi e danneggiati", "موهای خشک", "موی خشک"],
  damaged: ["damaged", "danneggiati", "آسیب دیده", "آسیب‌دیده"],
  fragile: ["fragile", "weak hair", "capelli fragili", "شکننده", "ضعیف"],
  frizzy: ["frizzy", "crespi", "وز", "وزدار"],
  curly: ["curly", "curls", "ricci", "riccio", "فر", "مجعد"],
  wavy: ["wavy", "waves", "mossi", "موج دار", "موج‌دار"],
  colored: ["colored", "coloured", "colorati", "رنگ شده", "رنگ‌شده"],
  blonde_gray: ["blonde", "gray", "grey", "biondi", "grigi", "بلوند", "سفید"],
  porous: ["porous", "porosi", "متخلخل"],
  long: ["long hair", "capelli lunghi", "موی بلند"],
  short: ["short hair", "capelli corti", "موی کوتاه"],
  sun_exposed: ["sun exposed", "after sun", "doposole", "آفتاب دیده"]
});

const SCALP_TERMS = Object.freeze({
  oily: ["oily scalp", "oily roots", "greasy scalp", "greasy roots", "cute grassa", "radici grasse", "چرب", "پوست سر چرب"],
  dandruff_prone: ["dandruff", "dandruf", "dandruff prone", "flaky scalp", "forfora", "cute con forfora", "شوره", "پوست سر شوره دار", "پوست سر شوره‌دار"],
  sensitive: ["sensitive scalp", "cute sensibile", "پوست سر حساس"]
});

const GOAL_TERMS = Object.freeze({
  repair: ["repair", "ripar", "ترمیم"],
  nourish: ["nourish", "nutri", "تغذیه"],
  hydrate: ["hydrate", "hydrating", "hydration", "idrat", "آبرسان", "مرطوب"],
  anti_frizz: ["anti frizz", "frizz control", "anticrespo", "wind", "windy", "hold my style", "keep the style", "vento", "tenuta", "باد", "حفظ حالت", "ضد وز"],
  strengthen: ["strength", "stronger", "fortific", "rinforz", "تقویت"],
  shine: ["shine", "lucid", "درخشان"],
  detangle: ["detangle", "distric", "گره"],
  volume: ["volume", "volum", "حجم"],
  anti_dandruff: ["anti dandruff", "dandruff", "dandruf", "flaky scalp", "antiforfora", "forfora", "ضد شوره", "شوره"],
  color_protection: ["protect color", "color protection", "protezione colore", "محافظت رنگ"],
  anti_yellow: ["anti yellow", "purple shampoo", "antigiallo", "ضد زردی"],
  curl_definition: ["define curl", "curl definition", "definizione ricci", "تعریف فر", "حالت فر"],
  sebum_balance: ["balance oil", "oil balance", "sebum", "equilibrio sebo", "کنترل چربی"],
  after_sun: ["after sun", "doposole", "بعد آفتاب"]
});

const PREFERENCE_TERMS = Object.freeze({
  silicone_free: ["silicone free", "senza siliconi", "بدون سیلیکون"],
  sulfate_free: ["sulfate free", "sulphate free", "senza solfati", "بدون سولفات"],
  mineral_oil_free: ["mineral oil free", "senza oli minerali", "بدون روغن معدنی"],
  artificial_colorant_free: ["artificial colorant free", "senza coloranti artificiali", "بدون رنگ مصنوعی"],
  vegan: ["vegan", "vegano", "وگان"],
  petrolatum_free: ["petrolatum free", "senza petrolati", "بدون پترولاتوم"],
  high_natural_origin: ["natural origin", "origine naturale", "منشأ طبیعی"]
});

const STYLE_TERMS = Object.freeze({
  ponytail: ["ponytail", "coda di cavallo", "دم اسبی"],
  bun: ["hair bun", "bun", "chignon", "گوجه ای", "گوجه‌ای"],
  braids: ["braid", "trecc", "بافت"],
  sleek: ["sleek", "liscio", "صاف و براق"],
  defined_curls: ["defined curls", "ricci definiti", "فر مشخص"],
  volume_style: ["volume style", "piega voluminosa", "مدل حجیم"]
});

function plain(value = "") {
  return String(value).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[\u200c\u200d-]+/g, " ").replace(/\s+/g, " ").toLowerCase();
}

function hasAny(text, terms) {
  const normalized = plain(text);
  return terms.some((term) => normalized.includes(plain(term)));
}

function collect(text, map) {
  return Object.entries(map).filter(([, terms]) => hasAny(text, terms)).map(([code]) => code);
}

function uniqAllowed(values, allowed) {
  return [...new Set(Array.isArray(values) ? values : [])].filter((value) => allowed.has(value));
}

function allowedOrFallback(remote, fallback, allowed) {
  const normalized = uniqAllowed(remote, allowed);
  return normalized.length ? normalized : uniqAllowed(fallback, allowed);
}

export function detectLanguage(text, fallback = "en") {
  if (/[\u0600-\u06ff]/u.test(String(text))) return "fa";
  if (hasAny(text, ["capelli", "vorrei", "cerco", "sotto", "profumo", "trucco", "pelle", "per favore", "consiglia"])) return "it";
  return ALLOWED.languages.has(fallback) ? fallback : "en";
}

function parseBudget(text) {
  const normalized = plain(text).replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/,/g, ".");
  const matches = [
    normalized.match(/€\s*(\d{1,3}(?:\.\d{1,2})?)/),
    normalized.match(/(\d{1,3}(?:\.\d{1,2})?)\s*€/),
    normalized.match(/(?:under|below|max(?:imum)?|budget|sotto|massimo|budget|زیر|حداکثر)\D{0,12}(\d{1,3}(?:\.\d{1,2})?)/)
  ];
  for (const match of matches) {
    if (match) return Math.min(500, Math.max(1, Number(match[1])));
  }
  return 30;
}

function parseCount(text) {
  const normalized = plain(text);
  const digit = normalized.match(/(?:recommend|show|find|consiglia|mostra|trova|پیشنهاد|نشان)\D{0,8}([1-6])\b/);
  if (digit) return Number(digit[1]);
  const words = [
    [1, ["one", "uno", "una"]], [2, ["two", "due"]],
    [3, ["three", "tre"]], [4, ["four", "quattro"]],
    [5, ["five", "cinque"]], [6, ["six", "sei"]]
  ];
  for (const [count, terms] of words) if (hasAny(text, terms)) return count;
  const persianCount = String(text).match(/(?:^|\s)(دو|سه|چهار|پنج|شش)(?:\s|$)/u)?.[1];
  if (persianCount) return ({ دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6 })[persianCount];
  return 3;
}

function detectDepartment(text) {
  for (const [department, terms] of DEPARTMENT_TERMS) if (hasAny(text, terms)) return department;
  return "recommended_for_you";
}

function isGreeting(text) {
  const normalized = plain(text).trim();
  return /^(hi|hello|hey|ciao|salve|سلام|درود)[!.، ]*$/.test(normalized);
}

export function parseIntentLocally(message, fallbackLanguage = "en") {
  const text = String(message || "").trim();
  const language = detectLanguage(text, fallbackLanguage);
  if (!text || isGreeting(text)) return { type: "intro", language };

  const department = detectDepartment(text);
  const hairTypes = collect(text, HAIR_TERMS);
  const scalpTypes = collect(text, SCALP_TERMS);
  const goals = collect(text, GOAL_TERMS);
  const preferences = collect(text, PREFERENCE_TERMS);
  const hairstyles = collect(text, STYLE_TERMS);
  const stages = [];
  if (hasAny(text, ["during shower", "in shower", "sotto la doccia", "durante la doccia", "داخل حمام", "در حمام"])) stages.push("during_shower");
  if (hasAny(text, ["after shower", "leave in", "leave-in", "dopo la doccia", "senza risciacquo", "بعد حمام", "بدون آبکشی"])) stages.push("after_shower");
  const wantsRoutine = department === "haircare" && hasAny(text, ["routine", "روتین", "روتين", "complete care", "cura completa"]);

  return {
    type: wantsRoutine ? "hair_routine" : "product_search",
    language,
    department,
    query: text,
    max_price: parseBudget(text),
    max_results: parseCount(text),
    hair_profile: {
      language,
      gender: "unspecified",
      hair_types: hairTypes,
      scalp_types: scalpTypes,
      goals,
      preferences,
      application_stages: stages.length ? stages : ["during_shower", "after_shower"],
      hairstyles,
      curl_pattern: "unknown",
      oiliness_frequency: "unknown",
      routine_mode: "complete",
      max_price: parseBudget(text),
      routine_size: Math.min(5, parseCount(text))
    }
  };
}

export function normalizeIntent(raw, message = "", fallbackLanguage = "en") {
  const local = parseIntentLocally(message, fallbackLanguage);
  if (!raw || typeof raw !== "object") return local;
  const language = ALLOWED.languages.has(raw.language) ? raw.language : local.language;
  const department = ALLOWED.departments.has(raw.department) ? raw.department : local.department;
  const type = ["intro", "product_search", "hair_routine"].includes(raw.type) ? raw.type : local.type;
  const profile = raw.hair_profile && typeof raw.hair_profile === "object" ? raw.hair_profile : {};
  const maxPrice = Number(raw.max_price);
  const maxResults = Number(raw.max_results);
  return {
    type,
    language,
    department,
    query: String(raw.query || message || "").slice(0, 500),
    max_price: Number.isFinite(maxPrice) ? Math.min(500, Math.max(1, maxPrice)) : local.max_price,
    max_results: Number.isInteger(maxResults) ? Math.min(6, Math.max(1, maxResults)) : local.max_results,
    hair_profile: {
      ...local.hair_profile,
      language,
      hair_types: allowedOrFallback(profile.hair_types, local.hair_profile.hair_types, ALLOWED.hairTypes),
      scalp_types: allowedOrFallback(profile.scalp_types, local.hair_profile.scalp_types, ALLOWED.scalpTypes),
      goals: allowedOrFallback(profile.goals, local.hair_profile.goals, ALLOWED.goals),
      preferences: allowedOrFallback(profile.preferences, local.hair_profile.preferences, ALLOWED.preferences),
      application_stages: uniqAllowed(profile.application_stages, ALLOWED.stages).length
        ? uniqAllowed(profile.application_stages, ALLOWED.stages)
        : local.hair_profile.application_stages,
      hairstyles: allowedOrFallback(profile.hairstyles, local.hair_profile.hairstyles, ALLOWED.hairstyles),
      max_price: Number.isFinite(maxPrice) ? Math.min(500, Math.max(1, maxPrice)) : local.max_price,
      routine_size: Number.isInteger(maxResults) ? Math.min(5, Math.max(1, maxResults)) : local.hair_profile.routine_size
    }
  };
}
