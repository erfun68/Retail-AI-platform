import { buildChatResponse } from '../src/conversation.mjs';

const scenarios = [
  { en: 'curly-hair mousse under €10', it: 'una mousse per capelli ricci sotto €10', fa: 'موس موی فر زیر ۱۰ یورو', department: 'haircare', required: ['curly', 'hair_mousse'], budget: 10 },
  { en: 'curly-hair styling products under €15', it: 'prodotti styling per capelli ricci sotto €15', fa: 'محصول حالت‌دهنده موی فر زیر ۱۵ یورو', department: 'haircare', required: ['curly', 'style'], any: ['hair_styling', 'hair_mousse'], budget: 15 },
  { en: 'shampoo for dry hair under €12', it: 'uno shampoo per capelli secchi sotto €12', fa: 'شامپو برای موی خشک زیر ۱۲ یورو', department: 'haircare', required: ['dry'], any: ['shampoo', 'professional_shampoo'], budget: 12 },
  { en: 'conditioner for damaged hair under €15', it: 'un balsamo per capelli danneggiati sotto €15', fa: 'نرم‌کننده برای موی آسیب‌دیده زیر ۱۵ یورو', department: 'haircare', required: ['damaged', 'conditioner'], budget: 15 },
  { en: 'hydrating hair mask under €20', it: 'una maschera idratante per capelli sotto €20', fa: 'ماسک آبرسان مو زیر ۲۰ یورو', department: 'haircare', required: ['hydrate', 'hair_mask'], budget: 20 },
  { en: "fresh men's perfume under €20", it: 'un profumo fresco da uomo sotto €20', fa: 'عطر خنک مردانه زیر ۲۰ یورو', department: 'fragrance', required: ['fresh', 'men', 'fragrance_product'], budget: 20, forbidden: /deodor|shower|doccia|body mist/i },
  { en: "floral women's perfume under €25", it: 'un profumo floreale da donna sotto €25', fa: 'عطر گلی زنانه زیر ۲۵ یورو', department: 'fragrance', required: ['floral', 'women', 'fragrance_product'], budget: 25, forbidden: /deodor|shower|doccia|body mist/i },
  { en: 'mascara under €15', it: 'un mascara sotto €15', fa: 'ریمل زیر ۱۵ یورو', department: 'makeup', required: ['mascara'], budget: 15 },
  { en: 'natural nude lipstick under €20', it: 'un rossetto nude naturale sotto €20', fa: 'رژ لب نود طبیعی زیر ۲۰ یورو', department: 'makeup', required: ['lipstick'], budget: 20 },
  { en: 'natural foundation under €25', it: 'un fondotinta naturale sotto €25', fa: 'کرمپودر طبیعی زیر ۲۵ یورو', department: 'makeup', required: ['foundation'], budget: 25 },
  { en: 'toothpaste for sensitive teeth under €10', it: 'un dentifricio per denti sensibili sotto €10', fa: 'خمیردندان برای دندان حساس زیر ۱۰ یورو', department: 'personal_care', required: ['toothpaste'], budget: 10 },
  { en: "men's deodorant under €10", it: 'un deodorante da uomo sotto €10', fa: 'دئودورانت مردانه زیر ۱۰ یورو', department: 'personal_care', any: ['deodorant_spray', 'deodorant_roll_on', 'deodorant_stick', 'deodorant_cream'], required: ['men'], budget: 10 },
  { en: 'personal-care shower gel under €10', it: 'un gel doccia per la cura personale sotto €10', fa: 'ژل دوش مراقبت شخصی زیر ۱۰ یورو', department: 'personal_care', required: ['shower_bath_cleanser'], budget: 10 },
  { en: 'cleaning laundry detergent under €15', it: 'un detersivo per bucato sotto €15', fa: 'شوینده لباسشویی زیر ۱۵ یورو', department: 'cleaning', any: ['liquid_laundry_detergent', 'powder_laundry_detergent', 'laundry_capsule', 'laundry_additive'], budget: 15 },
  { en: 'cleaning fabric softener under €10', it: 'un ammorbidente per bucato sotto €10', fa: 'نرم‌کننده‌لباس برای شستشو زیر ۱۰ یورو', department: 'cleaning', required: ['fabric_softener'], budget: 10 },
  { en: 'floor cleaner under €8', it: 'un detergente per pavimenti sotto €8', fa: 'شوینده کف زیر ۸ یورو', department: 'cleaning', required: ['floor_cleaner'], budget: 8 },
  { en: 'dishwasher detergent under €15', it: 'un detergente lavastoviglie sotto €15', fa: 'شوینده ظرفشویی زیر ۱۵ یورو', department: 'cleaning', required: ['dishwasher_detergent'], budget: 15 },
  { en: 'body sunscreen under €20', it: 'un solare corpo sotto €20', fa: 'ضدآفتاب بدن زیر ۲۰ یورو', department: 'skincare_bodycare', any: ['body_sunscreen', 'face_sunscreen', 'sun_protection_product'], budget: 20 },
  { en: 'wet food for dogs under €5', it: 'cibo umido per cani sotto €5', fa: 'غذای تر سگ زیر ۵ یورو', department: 'pet_care', required: ['wet_food', 'dog'], budget: 5 },
  { en: 'dry food for cats under €10', it: 'cibo secco per gatti sotto €10', fa: 'غذای خشک گربه زیر ۱۰ یورو', department: 'pet_care', required: ['dry_food', 'cat'], budget: 10 },
];

const wrappers = {
  en: [(x) => `Find ${x}.`, (x) => `Please recommend ${x}.`, (x) => `Show me ${x}.`, (x) => `I need ${x}.`, (x) => `Help me choose ${x}.`],
  it: [(x) => `Trova ${x}.`, (x) => `Consigliami ${x}.`, (x) => `Mostrami ${x}.`, (x) => `Ho bisogno di ${x}.`, (x) => `Aiutami a scegliere ${x}.`],
  fa: [(x) => `${x} پیدا کن.`, (x) => `${x} پیشنهاد بده.`, (x) => `${x} نشان بده.`, (x) => `به ${x} نیاز دارم.`, (x) => `برای انتخاب ${x} کمکم کن.`],
};

function checkCase(scenario, response) {
  const failures = [];
  const recommendations = response.data?.recommendations || [];
  if (response.data?.department?.code !== scenario.department) failures.push(`department=${response.data?.department?.code}`);
  if (!recommendations.length) failures.push('no recommendations');
  for (const product of recommendations) {
    const tags = new Set(product.verified_taxonomy_codes || []);
    for (const code of scenario.required || []) if (!tags.has(code)) failures.push(`${product.product_name}: missing ${code}`);
    if (scenario.any && !scenario.any.some((code) => tags.has(code))) failures.push(`${product.product_name}: wrong product type`);
    if (product.price?.amount > scenario.budget) failures.push(`${product.product_name}: over budget`);
    if (scenario.forbidden?.test(product.product_name || '')) failures.push(`${product.product_name}: forbidden product`);
  }
  return [...new Set(failures)];
}

const results = [];
for (const language of ['en', 'it', 'fa']) {
  for (const scenario of scenarios) {
    for (const wrap of wrappers[language]) {
      const message = wrap(scenario[language]);
      const response = await buildChatResponse({ message, language, history: [] });
      results.push({ language, message, failures: checkCase(scenario, response) });
    }
  }
}

const failed = results.filter((result) => result.failures.length);
const byLanguage = Object.fromEntries(['en', 'it', 'fa'].map((language) => {
  const languageResults = results.filter((result) => result.language === language);
  return [language, { total: languageResults.length, passed: languageResults.filter((result) => !result.failures.length).length, failed: languageResults.filter((result) => result.failures.length).length }];
}));

console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, byLanguage, failures: failed.slice(0, 80) }, null, 2));
if (failed.length) process.exitCode = 1;
