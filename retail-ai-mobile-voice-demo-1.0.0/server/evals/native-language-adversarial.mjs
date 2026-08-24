import { buildChatResponse } from '../src/conversation.mjs';

const cases = [
  { en: 'oily scalp shampoo under €15', it: 'shampoo per cute grassa sotto 15 euro', fa: 'شامپو برای پوست سر چرب زیر ۱۵ یورو', d: 'haircare', req: ['oily'], any: ['shampoo', 'professional_shampoo', 'natural_shampoo'], b: 15 },
  { en: 'something for dandruf', it: 'qualcosa contro la forfora', fa: 'یک محصول برای شوره‌ی سر', d: 'haircare', req: ['dandruff_prone', 'anti_dandruff'] },
  { en: 'mousse for curly hair', it: 'mousse per capelli ricci', fa: 'موس برای موی فر', d: 'haircare', req: ['curly', 'hair_mousse'] },
  { en: 'conditioner for damaged hair', it: 'balsamo per capelli danneggiati', fa: 'نرم‌کننده برای موی آسیب‌دیده', d: 'haircare', req: ['damaged', 'conditioner'] },
  { en: 'mask for dry hair', it: 'maschera per capelli secchi', fa: 'ماسک برای موی خشک', d: 'haircare', req: ['dry', 'hair_mask'] },
  { en: "fresh men's perfume under €20", it: 'profumo fresco da uomo sotto €20', fa: 'عطر خنک مردانه زیر ۲۰ یورو', d: 'fragrance', req: ['fresh', 'men', 'fragrance_product'], b: 20 },
  { en: "floral women's perfume", it: 'profumo floreale da donna', fa: 'عطر گلی زنانه', d: 'fragrance', req: ['floral', 'women', 'fragrance_product'] },
  { en: 'mascara under €10', it: 'mascara sotto dieci euro', fa: 'ریمل زیر ۱۰ یورو', d: 'makeup', req: ['mascara'], b: 10 },
  { en: 'lipstick under €15', it: 'rossetto sotto €15', fa: 'رژ لب زیر ۱۵ یورو', d: 'makeup', req: ['lipstick'], b: 15 },
  { en: 'foundation under €20', it: 'fondotinta sotto €20', fa: 'کرم‌پودر زیر ۲۰ یورو', d: 'makeup', req: ['foundation'], b: 20 },
  { en: 'toothpaste under €8', it: 'dentifricio sotto €8', fa: 'خمیردندان زیر ۸ یورو', d: 'personal_care', req: ['toothpaste'], b: 8 },
  { en: "men's deodorant", it: 'deodorante da uomo', fa: 'دئودورانت مردانه', d: 'personal_care', req: ['men'], any: ['deodorant_spray', 'deodorant_roll_on', 'deodorant_stick', 'deodorant_cream'] },
  { en: 'laundry detergent', it: 'detersivo per bucato', fa: 'شوینده لباسشویی', d: 'cleaning', any: ['liquid_laundry_detergent', 'powder_laundry_detergent', 'laundry_capsule', 'laundry_additive'] },
  { en: 'fabric softener', it: 'ammorbidente per bucato', fa: 'نرم‌کننده‌لباس', d: 'cleaning', req: ['fabric_softener'] },
  { en: 'dishwasher detergent', it: 'detersivo lavastoviglie', fa: 'شوینده ظرفشویی', d: 'cleaning', req: ['dishwasher_detergent'] },
  { en: 'floor cleaner', it: 'detergente per pavimenti', fa: 'شوینده کف', d: 'cleaning', req: ['floor_cleaner'] },
  { en: 'body sunscreen', it: 'solare per il corpo', fa: 'ضدآفتاب بدن', d: 'skincare_bodycare', any: ['body_sunscreen', 'face_sunscreen', 'sun_protection_product'] },
  { en: 'wet food for dogs', it: 'cibo umido per cani', fa: 'غذای تر سگ', d: 'pet_care', req: ['wet_food', 'dog'] },
  { en: 'dry food for cats', it: 'cibo secco per gatti', fa: 'غذای خشک گربه', d: 'pet_care', req: ['dry_food', 'cat'] },
  { en: 'curly hair styling gel', it: 'gel styling per capelli ricci', fa: 'ژل حالت‌دهنده موی فر', d: 'haircare', req: ['curly'], any: ['hair_styling', 'hair_mousse'] },
];

const wrappers = {
  en: [(x) => `Find ${x}`, (x) => `Please recommend ${x}`, (x) => `I need ${x}`],
  it: [(x) => `Trova ${x}`, (x) => `Per favore consigliami ${x}`, (x) => `Ho bisogno di ${x}`],
  fa: [(x) => `${x} پیدا کن`, (x) => `لطفاً ${x} پیشنهاد بده`, (x) => `من ${x} می‌خواهم`],
};
const unrelated = {
  en: 'Previously I wanted a sweet perfume for women',
  it: 'Prima cercavo un profumo dolce da donna',
  fa: 'قبلاً عطر شیرین زنانه می‌خواستم',
};

function inspect(c, r, language) {
  const failures = [];
  const products = r.data?.recommendations || [];
  if (r.language !== language) failures.push(`response language=${r.language}`);
  if (r.data?.department?.code !== c.d) failures.push(`department=${r.data?.department?.code}`);
  if (!products.length) failures.push('no products');
  if (r.follow_up?.question && language === 'fa' && !/[\u0600-\u06ff]/u.test(r.follow_up.question)) failures.push('non-Farsi follow-up');
  if (r.follow_up?.question && language === 'it' && /\b(?:what|which|would|your)\b/i.test(r.follow_up.question)) failures.push('English follow-up');
  for (const p of products) {
    const tags = new Set(p.verified_taxonomy_codes || []);
    for (const code of c.req || []) if (!tags.has(code)) failures.push(`missing ${code}`);
    if (c.any && !c.any.some((code) => tags.has(code))) failures.push('wrong product type');
    if (c.b && p.price?.amount > c.b) failures.push('over budget');
  }
  return [...new Set(failures)];
}

const results = [];
for (const language of ['en', 'it', 'fa']) {
  for (const c of cases) {
    for (const wrap of wrappers[language]) {
      const message = wrap(c[language]);
      for (const withHistory of [false, true]) {
        const history = withHistory ? [{ role: 'user', content: unrelated[language] }, { role: 'assistant', content: language === 'fa' ? 'چه چیزی مهم‌تر است؟' : language === 'it' ? 'Cosa conta di più?' : 'What matters most?' }] : [];
        const response = await buildChatResponse({ message, language, history });
        results.push({ language, message, withHistory, failures: inspect(c, response, language) });
      }
    }
  }
}
const failed = results.filter((x) => x.failures.length);
const byLanguage = Object.fromEntries(['en', 'it', 'fa'].map((language) => { const s = results.filter((x) => x.language === language); return [language, { total: s.length, passed: s.filter((x) => !x.failures.length).length, failed: s.filter((x) => x.failures.length).length }]; }));
console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, byLanguage, failures: failed.slice(0, 80) }, null, 2));
if (failed.length) process.exitCode = 1;
