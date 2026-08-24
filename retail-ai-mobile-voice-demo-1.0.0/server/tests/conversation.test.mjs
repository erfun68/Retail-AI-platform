import test from 'node:test';
import assert from 'node:assert/strict';

import { buildChatResponse } from '../src/conversation.mjs';

test('an incomplete curly-hair request returns relevant products and one concise follow-up', async () => {
  const response = await buildChatResponse({
    message: 'Can you help me find something for my curly hair?',
    language: 'en',
    history: [],
  });

  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('curly')));
  assert.equal(response.follow_up.id, 'hair_goal');
  assert.equal((response.follow_up.question.match(/\?/g) || []).length, 1);
  assert.ok(response.data.recommendations.every((item) => !item.match_reasons.some((reason) => ['can', 'me', 'for'].includes(reason))));
});

test('a short follow-up preserves the previous product context', async () => {
  const response = await buildChatResponse({
    message: 'Frizz control',
    language: 'en',
    history: [
      { role: 'user', content: 'Can you help me find something for my curly hair?' },
      { role: 'assistant', content: 'What matters most?' },
    ],
  });

  assert.equal(response.type, 'product_results');
  assert.ok(response.data.recommendations.length > 0);
  assert.ok(response.data.recommendations.every((item) => item.match_reasons.includes('curly')));
  assert.equal(response.follow_up.id, 'scalp_type');
});

test('a vague shopping request asks one category question with quick choices', async () => {
  const response = await buildChatResponse({ message: 'I need to buy products.', language: 'en', history: [] });
  assert.equal(response.type, 'message');
  assert.equal(response.follow_up.id, 'category');
  assert.deepEqual(response.follow_up.options, ['Haircare', 'Makeup', 'Fragrance', 'Skincare']);
});

test('a wind-resistant curly styling request returns diverse styling matches', async () => {
  const response = await buildChatResponse({
    message: 'I need a product for curly hair that keeps my style when it is windy.', language: 'en', history: [],
  });
  assert.equal(response.data.recommendations.length, 3);
  assert.equal(new Set(response.data.recommendations.map((item) => item.brand)).size, 3);
  assert.ok(response.data.recommendations.every((item) => item.match_reasons.includes('curly')));
  assert.ok(response.data.recommendations.every((item) => item.match_reasons.includes('anti_frizz')));
  assert.equal(response.follow_up.id, 'max_price');
});

test('natural everyday makeup returns a balanced face, eyes, and lips set', async () => {
  const response = await buildChatResponse({
    message: 'Consigliami tre prodotti make-up sotto €20 per un look naturale quotidiano.', language: 'it', history: [],
  });
  const tags = response.data.recommendations.map((item) => item.verified_taxonomy_codes);
  assert.ok(tags.some((item) => item.includes('face')));
  assert.ok(tags.some((item) => item.includes('eyes')));
  assert.ok(tags.some((item) => item.includes('lips')));
  assert.equal(new Set(response.data.recommendations.map((item) => item.brand)).size, 3);
});

test('Farsi fragrance query parses Persian budget and returns perfumes, not deodorants', async () => {
  const response = await buildChatResponse({ message: 'یک عطر خنک روزانه زیر ۳۵ یورو پیدا کن.', language: 'fa', history: [] });
  assert.equal(response.data.filters.max_price, 35);
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 35));
  assert.ok(response.data.recommendations.every((item) => !/deodorante|\bdeo\b/i.test(item.product_name)));
});

test('response language follows the selected Farsi language for an English query', async () => {
  const response = await buildChatResponse({
    message: 'Find something for curly hair',
    language: 'fa',
    history: [],
  });

  assert.equal(response.language, 'fa');
  assert.match(response.message, /[\u0600-\u06ff]/u);
  assert.match(response.follow_up.question, /[\u0600-\u06ff]/u);
});

test('a specific mousse request keeps product type and budget without a broad follow-up', async () => {
  const response = await buildChatResponse({
    message: 'Hair mousse for curly hair under €10.', language: 'en', history: [],
  });
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('hair_mousse')));
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 10));
  assert.ok(response.data.recommendations.every((item) => item.max_price_match === 10));
  assert.equal(response.follow_up, null);
});

test('generic Farsi perfume asks recipient before price', async () => {
  const response = await buildChatResponse({ message: 'عطر به من پیشنهاد بده', language: 'fa', history: [] });
  assert.equal(response.follow_up.id, 'fragrance_recipient');
  assert.equal(response.data.recommendations.length, 3);
});

test('colloquial Farsi mens perfume does not parse مردونه as a request for two results', async () => {
  const response = await buildChatResponse({ message: 'عطر مردونه پیشنهاد بده', language: 'fa', history: [] });
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('men')));
  assert.ok(response.data.recommendations.every((item) => !item.verified_taxonomy_codes.includes('women')));
  assert.ok(response.data.recommendations.every((item) => !/deodorante|doccia|corpo e capelli|body mist/i.test(item.product_name)));
});

test('price refinement is not asked repeatedly in the same conversation', async () => {
  const response = await buildChatResponse({
    message: 'Men', language: 'en',
    history: [
      { role: 'user', content: 'Recommend a perfume' },
      { role: 'assistant', content: 'Who is the fragrance for?' },
      { role: 'user', content: 'Men' },
      { role: 'assistant', content: 'What is your maximum price?' },
    ],
  });
  assert.notEqual(response.follow_up?.id, 'max_price');
});

test('an unfinished correction asks the user to complete it instead of searching', async () => {
  const response = await buildChatResponse({
    message: 'Sure, what I meant was.', language: 'en',
    history: [{ role: 'user', content: 'Find a male fragrance under €20.' }],
  });
  assert.equal(response.type, 'message');
  assert.match(response.message, /finish your correction/i);
  assert.equal(response.data, undefined);
});

test('a perfume correction retains male recipient and budget constraints', async () => {
  const response = await buildChatResponse({
    message: 'Actually, I meant perfume.', language: 'en',
    history: [
      { role: 'user', content: 'Can you find some male fragrance under €20 for me?' },
      { role: 'assistant', content: 'I found three products.' },
      { role: 'user', content: 'Sure, what I meant was.' },
      { role: 'assistant', content: 'Please finish your correction.' },
    ],
  });
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 20));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('men')));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('fragrance_product')));
  assert.ok(response.data.recommendations.every((item) => !/deodor|anti-perspirant|deo\b/i.test(item.product_name)));
});

test('a scent-family refinement keeps prior perfume, gender, and budget constraints', async () => {
  const response = await buildChatResponse({
    message: 'Fresh', language: 'en',
    history: [
      { role: 'user', content: 'Can you find some male fragrance under €20 for me?' },
      { role: 'assistant', content: 'I found three products.' },
      { role: 'user', content: 'Actually, I meant perfume.' },
      { role: 'assistant', content: 'Which scent family do you prefer?' },
    ],
  });
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 20));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('men')));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('fresh')));
  assert.ok(response.data.recommendations.every((item) => !/deodor|anti-perspirant|deo\b/i.test(item.product_name)));
  assert.notEqual(response.follow_up?.id, 'fragrance_recipient');
});

test('a curly styling request returns only styling products and asks a styling question', async () => {
  const response = await buildChatResponse({ message: 'I have curly hair and I want to style it. What do you suggest?', language: 'en', history: [] });
  assert.equal(response.type, 'product_results');
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.some((code) => ['hair_styling', 'hair_mousse'].includes(code))));
  assert.ok(response.data.recommendations.every((item) => !['conditioner', 'shampoo'].some((type) => item.verified_taxonomy_codes.includes(type))));
  assert.equal(response.follow_up.id, 'styling_goal');
});

test('curl-definition refinement remains a styling search rather than becoming a routine', async () => {
  const response = await buildChatResponse({
    message: 'Curl definition', language: 'en',
    history: [
      { role: 'user', content: 'I have curly hair and I want to style it. What do you suggest?' },
      { role: 'assistant', content: 'For styling, what matters most?' },
    ],
  });
  assert.equal(response.type, 'product_results');
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.some((code) => ['hair_styling', 'hair_mousse'].includes(code))));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('curl_definition')));
});

test('generic Farsi fragrance results identify each product recipient', async () => {
  const response = await buildChatResponse({ message: 'یک عطر خنک روزانه زیر ۳۵ یورو پیدا کن.', language: 'fa', history: [] });
  assert.ok(response.data.recommendations.every((item) => item.match_reasons.some((reason) => ['women', 'men', 'unisex'].includes(reason))));
  assert.ok(response.data.recommendations.every((item) => !item.verified_taxonomy_codes.includes('gourmand')));
});

test('oily scalp search returns only oily-scalp matches rather than a generic curly routine', async () => {
  const response = await buildChatResponse({ message: 'Suggest something for oily scalp', language: 'en', history: [] });
  assert.equal(response.type, 'product_results');
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('oily')));
  assert.ok(response.data.recommendations.every((item) => ['shampoo', 'professional_shampoo', 'hair_treatment'].some((code) => item.verified_taxonomy_codes.includes(code))));
});

test('a dandruff typo starts a new condition search and replaces prior oily context', async () => {
  const response = await buildChatResponse({
    message: 'reccomend something for dandruf', language: 'en',
    history: [
      { role: 'user', content: 'Suggest something for oily scalp' },
      { role: 'assistant', content: 'I found three products.' },
    ],
  });
  assert.equal(response.type, 'product_results');
  assert.equal(response.data.recommendations.length, 3);
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('dandruff_prone')));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('anti_dandruff')));
  assert.ok(!response.data.filters.required_taxonomy_codes.includes('oily'));
});

test('a new standalone request never inherits an unrelated earlier search', async () => {
  const response = await buildChatResponse({
    message: 'Find mascara under €12', language: 'en',
    history: [
      { role: 'user', content: 'Find shampoo for curly oily hair' },
      { role: 'assistant', content: 'I found three hair products. What matters most?' },
    ],
  });
  assert.equal(response.data.department.code, 'makeup');
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('mascara')));
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 12));
  assert.ok(!response.data.filters.required_taxonomy_codes.some((code) => ['curly', 'oily'].includes(code)));
});

test('only the immediately previous user request is reused for a genuine refinement', async () => {
  const response = await buildChatResponse({
    message: 'Fresh', language: 'en',
    history: [
      { role: 'user', content: 'Find shampoo for curly hair' },
      { role: 'assistant', content: 'I found hair products.' },
      { role: 'user', content: 'Recommend a perfume under €25' },
      { role: 'assistant', content: 'Which scent family do you prefer: fresh, floral, woody, or sweet?' },
    ],
  });
  assert.equal(response.data.department.code, 'fragrance');
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('fresh')));
  assert.ok(response.data.recommendations.every((item) => item.price.amount <= 25));
  assert.ok(!response.data.filters.required_taxonomy_codes.includes('curly'));
});

test('hair needs do not become a routine unless the user explicitly requests one', async () => {
  const response = await buildChatResponse({ message: 'I have dry damaged hair', language: 'en', history: [] });
  assert.equal(response.type, 'product_results');
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('dry')));
  assert.ok(response.data.recommendations.every((item) => item.verified_taxonomy_codes.includes('damaged')));
});
