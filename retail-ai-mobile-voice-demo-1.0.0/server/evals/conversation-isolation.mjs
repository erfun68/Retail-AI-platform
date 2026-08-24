import { buildChatResponse } from '../src/conversation.mjs';

const targets = [
  { en: 'Find mascara under €12', it: 'Trova un mascara sotto €12', fa: 'ریمل زیر ۱۲ یورو پیدا کن', department: 'makeup', required: ['mascara'], budget: 12 },
  { en: "Find a fresh men's perfume under €20", it: 'Trova un profumo fresco da uomo sotto €20', fa: 'عطر خنک مردانه زیر ۲۰ یورو پیدا کن', department: 'fragrance', required: ['fresh', 'men', 'fragrance_product'], budget: 20 },
  { en: 'Suggest something for oily scalp', it: 'Consiglia qualcosa per la cute grassa', fa: 'برای پوست سر چرب محصول پیشنهاد بده', department: 'haircare', required: ['oily'] },
  { en: 'Recommend something for dandruf', it: 'Consiglia qualcosa per la forfora', fa: 'برای شوره سر محصول پیشنهاد بده', department: 'haircare', required: ['dandruff_prone', 'anti_dandruff'] },
  { en: 'Find shampoo for dry hair under €15', it: 'Trova shampoo per capelli secchi sotto €15', fa: 'شامپو برای موی خشک زیر ۱۵ یورو پیدا کن', department: 'haircare', required: ['dry'], any: ['shampoo', 'professional_shampoo', 'natural_shampoo'], budget: 15 },
  { en: 'Find floor cleaner under €8', it: 'Trova detergente per pavimenti sotto €8', fa: 'شوینده کف زیر ۸ یورو پیدا کن', department: 'cleaning', required: ['floor_cleaner'], budget: 8 },
  { en: 'Find toothpaste under €10', it: 'Trova un dentifricio sotto €10', fa: 'خمیردندان زیر ۱۰ یورو پیدا کن', department: 'personal_care', required: ['toothpaste'], budget: 10 },
  { en: 'Find dry food for cats under €10', it: 'Trova cibo secco per gatti sotto €10', fa: 'غذای خشک گربه زیر ۱۰ یورو پیدا کن', department: 'pet_care', required: ['dry_food', 'cat'], budget: 10 },
  { en: 'Find body sunscreen under €20', it: 'Trova un solare corpo sotto €20', fa: 'ضدآفتاب بدن زیر ۲۰ یورو پیدا کن', department: 'skincare_bodycare', any: ['body_sunscreen', 'face_sunscreen', 'sun_protection_product'], budget: 20 },
  { en: 'Find lipstick under €15', it: 'Trova un rossetto sotto €15', fa: 'رژ لب زیر ۱۵ یورو پیدا کن', department: 'makeup', required: ['lipstick'], budget: 15 },
];

const priors = {
  en: ['curly hair styling', 'sweet perfume for women', 'laundry detergent', 'dog wet food', 'natural foundation', 'sensitive toothpaste', 'dry damaged hair', 'floor cleaner', 'men deodorant', 'body sunscreen'],
  it: ['styling capelli ricci', 'profumo dolce da donna', 'detersivo bucato', 'cibo umido per cani', 'fondotinta naturale', 'dentifricio sensibile', 'capelli secchi danneggiati', 'detergente pavimenti', 'deodorante uomo', 'solare corpo'],
  fa: ['حالت‌دهنده موی فر', 'عطر شیرین زنانه', 'شوینده لباسشویی', 'غذای تر سگ', 'کرم پودر طبیعی', 'خمیردندان حساس', 'موی خشک آسیب‌دیده', 'شوینده کف', 'دئودورانت مردانه', 'ضدآفتاب بدن'],
};

function validate(target, response) {
  const failures = [];
  const products = response.data?.recommendations || [];
  if (response.data?.department?.code !== target.department) failures.push(`department=${response.data?.department?.code}`);
  if (!products.length) failures.push('no recommendations');
  for (const product of products) {
    const tags = new Set(product.verified_taxonomy_codes || []);
    for (const code of target.required || []) if (!tags.has(code)) failures.push(`missing ${code}`);
    if (target.any && !target.any.some((code) => tags.has(code))) failures.push('wrong product type');
    if (target.budget && product.price?.amount > target.budget) failures.push('over budget');
  }
  return [...new Set(failures)];
}

const results = [];
for (const language of ['en', 'it', 'fa']) {
  for (const target of targets) {
    for (const prior of priors[language]) {
      const response = await buildChatResponse({
        message: target[language], language,
        history: [{ role: 'user', content: prior }, { role: 'assistant', content: 'I found products. What matters most?' }],
      });
      results.push({ language, target: target[language], prior, failures: validate(target, response) });
    }
  }
}

const failed = results.filter((result) => result.failures.length);
const byLanguage = Object.fromEntries(['en', 'it', 'fa'].map((language) => {
  const subset = results.filter((result) => result.language === language);
  return [language, { total: subset.length, passed: subset.filter((result) => !result.failures.length).length, failed: subset.filter((result) => result.failures.length).length }];
}));
console.log(JSON.stringify({ total: results.length, passed: results.length - failed.length, failed: failed.length, byLanguage, failures: failed.slice(0, 60) }, null, 2));
if (failed.length) process.exitCode = 1;
