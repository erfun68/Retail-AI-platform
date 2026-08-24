import { normalizeIntent } from './intent.mjs';

const DEFAULT_MODEL = 'gemini-2.5-flash';
const TIMEOUT_MS = 9_000;

const responseSchema = {
  type: 'object',
  properties: {
    language: { type: 'string', enum: ['en', 'it', 'fa'] },
    type: { type: 'string', enum: ['intro', 'hair_routine', 'product_search'] },
    department: {
      type: 'string',
      enum: [
        'personal_care', 'skincare_bodycare', 'makeup', 'fragrance', 'cleaning',
        'home', 'health_wellness', 'pet_care', 'recommended_for_you', 'haircare',
      ],
    },
    query: { type: 'string' },
    max_price: { type: 'number' },
    max_results: { type: 'integer' },
    hair_profile: {
      type: 'object',
      properties: {
        gender: { type: 'string', enum: ['unspecified', 'male', 'female'] },
        hair_types: { type: 'array', items: { type: 'string' } },
        scalp_types: { type: 'array', items: { type: 'string' } },
        goals: { type: 'array', items: { type: 'string' } },
        preferences: { type: 'array', items: { type: 'string' } },
        application_stages: { type: 'array', items: { type: 'string' } },
        hairstyles: { type: 'array', items: { type: 'string' } },
        curl_pattern: { type: 'string' },
        oiliness_frequency: { type: 'string' },
        routine_mode: { type: 'string', enum: ['complete', 'focused'] },
        routine_size: { type: 'integer' },
      },
      required: [
        'gender', 'hair_types', 'scalp_types', 'goals', 'preferences',
        'application_stages', 'hairstyles', 'curl_pattern', 'oiliness_frequency',
        'routine_mode', 'routine_size',
      ],
    },
  },
  required: [
    'language', 'type', 'department', 'query', 'max_price', 'max_results',
    'hair_profile',
  ],
};

const systemInstruction = `You convert a shopper's message into a small product-search intent.
Return JSON only and follow the response schema. Never invent product facts.
Supported languages are en, it and fa. Preserve the user's language.
Use hair_routine only when the user explicitly asks for a routine, regimen, or complete multi-step hair care plan.
Use product_search for all other product discovery. Use intro for a greeting or an empty request.
Use max_price 100 and max_results 5 when the user does not specify them.
Codes must use only these values:
hair_types: normal,dry,damaged,fragile,frizzy,curly,wavy,colored,blonde_gray,porous,long,short,sun_exposed
scalp_types: normal,oily,dandruff_prone,sensitive
goals: repair,nourish,hydrate,anti_frizz,strengthen,shine,detangle,volume,anti_dandruff,color_protection,anti_yellow,curl_definition,sebum_balance,after_sun
preferences: silicone_free,sulfate_free,mineral_oil_free,artificial_colorant_free,vegan,petrolatum_free,high_natural_origin
application_stages: during_shower,after_shower
hairstyles: ponytail,bun,braids,sleek,defined_curls,volume_style`;

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export async function interpretWithGemini({ message, localIntent }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
          generationConfig: {
            temperature: 0,
            responseMimeType: 'application/json',
            responseJsonSchema: responseSchema,
          },
        }),
        signal: controller.signal,
      },
    );

    if (!response.ok) return null;
    const body = await response.json();
    const text = body?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    return normalizeIntent(JSON.parse(text), message, localIntent?.language || 'en');
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
