import { parseIntentLocally } from './intent.mjs';
import { interpretWithGemini } from './gemini.mjs';
import { recommendProducts, recommendRoutine } from './engine.mjs';

const copy = {
  en: {
    hello: 'Hi! Tell me what you need, your budget, and any preferences. You can type or tap the microphone.',
    help: 'Tell me the kind of product you want, your maximum budget, and what matters to you. For haircare, you can also describe your hair and scalp.',
    routine: (n) => `I found ${n} verified catalogue products for your routine.`,
    products: (n) => `I found ${n} relevant catalogue product${n === 1 ? '' : 's'} for your request.`,
    empty: 'I could not find a confident match yet.',
    chooseCategory: 'What would you like to shop for?',
    refineMakeup: 'Which area should I prioritize: face, eyes, or lips?',
    refineFragrance: 'Which scent family do you prefer: fresh, floral, woody, or sweet?',
    refineRecipient: 'Who is the fragrance for: women, men, or unisex?',
    refineGoal: 'To improve these suggestions, what matters most: curl definition, frizz control, hydration, or strength?',
    refineStyling: 'For styling, what matters most: curl definition, frizz control, light hold, or strong hold?',
    refineScalp: 'One quick refinement: is your scalp normal, oily, sensitive, or dandruff-prone?',
    refineBudget: 'Would you like to set a maximum price for a more precise shortlist?',
    completeCorrection: 'Please finish your correction—what did you mean instead?',
  },
  it: {
    hello: 'Ciao! Dimmi cosa cerchi, il tuo budget e le tue preferenze. Puoi scrivere o toccare il microfono.',
    help: 'Dimmi che prodotto cerchi, il budget massimo e cosa conta per te. Per i capelli puoi descrivere anche capelli e cute.',
    routine: (n) => `Ho trovato ${n} prodotti verificati del catalogo per la tua routine.`,
    products: (n) => `Ho trovato ${n} prodott${n === 1 ? 'o' : 'i'} pertinenti nel catalogo.`,
    empty: 'Non ho ancora trovato un abbinamento abbastanza sicuro.',
    chooseCategory: 'Che tipo di prodotto vuoi acquistare?',
    refineMakeup: 'Quale area devo privilegiare: viso, occhi o labbra?',
    refineFragrance: 'Quale famiglia preferisci: fresca, floreale, legnosa o dolce?',
    refineRecipient: 'Per chi è il profumo: donna, uomo o unisex?',
    refineGoal: 'Per migliorare i consigli, cosa conta di più: definizione dei ricci, controllo del crespo, idratazione o forza?',
    refineStyling: 'Per lo styling, cosa conta di più: definizione, controllo crespo, tenuta leggera o tenuta forte?',
    refineScalp: 'Un solo dettaglio: la tua cute è normale, grassa, sensibile o con forfora?',
    refineBudget: 'Vuoi indicare un prezzo massimo per rendere la selezione più precisa?',
    completeCorrection: 'Completa la correzione: cosa intendevi invece?',
  },
  fa: {
    hello: 'سلام! بگویید چه محصولی می‌خواهید، بودجه شما چقدر است و چه ترجیحاتی دارید. می‌توانید بنویسید یا روی میکروفن بزنید.',
    help: 'نوع محصول، حداکثر بودجه و ویژگی‌های مهم را بگویید. برای مراقبت مو می‌توانید نوع مو و پوست سر را هم توضیح دهید.',
    routine: (n) => `${new Intl.NumberFormat('fa-IR').format(n)} محصول تأییدشده از فهرست برای روتین شما پیدا کردم.`,
    products: (n) => `${new Intl.NumberFormat('fa-IR').format(n)} محصول مرتبط در فهرست پیدا کردم.`,
    empty: 'هنوز تطبیق مطمئنی پیدا نکردم.',
    chooseCategory: 'دنبال چه نوع محصولی هستید؟',
    refineMakeup: 'کدام بخش مهم‌تر است: صورت، چشم یا لب؟',
    refineFragrance: 'کدام رایحه را ترجیح می‌دهید: خنک، گلی، چوبی یا شیرین؟',
    refineRecipient: 'عطر برای چه کسی است: زنانه، مردانه یا بدون جنسیت؟',
    refineGoal: 'برای پیشنهاد دقیق‌تر، کدام مهم‌تر است: تعریف فر، کنترل وز، آبرسانی یا تقویت؟',
    refineStyling: 'برای حالت‌دهی کدام مهم‌تر است: تعریف فر، کنترل وز، نگهداری سبک یا نگهداری قوی؟',
    refineScalp: 'فقط یک نکته: پوست سرتان معمولی، چرب، حساس یا مستعد شوره است؟',
    refineBudget: 'برای انتخاب دقیق‌تر، مایلید حداکثر قیمت را مشخص کنید؟',
    completeCorrection: 'لطفاً اصلاح خود را کامل کنید؛ منظورتان چه بود؟',
  },
};

function languageCopy(language) {
  return copy[language] || copy.en;
}

function intentNeeds(intent) {
  const profile = intent?.hair_profile || {};
  return [
    ...(profile.hair_types || []),
    ...(profile.scalp_types || []),
    ...(profile.goals || []),
    ...(profile.hairstyles || []),
  ];
}

function recentUserContext(history = []) {
  if (!Array.isArray(history)) return '';
  return history.filter((item) => item?.role === 'user' && typeof item.content === 'string').map((item) => item.content.trim()).filter(Boolean).at(-1) || '';
}

function recentAssistantContext(history = []) {
  if (!Array.isArray(history)) return '';
  return history.filter((item) => item?.role === 'assistant' && typeof item.content === 'string').map((item) => item.content.trim()).filter(Boolean).at(-1) || '';
}

function refinementUserContext(history = []) {
  if (!Array.isArray(history)) return '';
  const users = history.filter((item) => item?.role === 'user' && typeof item.content === 'string').map((item) => item.content.trim()).filter(Boolean);
  const latest = users.at(-1) || '';
  if ((isCorrectionContinuation(latest) || isIncompleteCorrection(latest)) && users.length > 1) return `${users.at(-2)}. ${latest}`;
  return latest;
}

function isIncompleteCorrection(message) {
  const text = String(message || '').trim();
  return /(?:what i meant (?:was|is)|i meant|actually|rather|instead)[\s,.!?]*$/iu.test(text)
    || /(?:quello che intendevo (?:era|è)|intendevo|in realtà)[\s,.!?]*$/iu.test(text)
    || /(?:منظورم (?:این بود|این است)|در واقع)[\s،,.!?؟]*$/u.test(text);
}

function isCorrectionContinuation(message) {
  return /(?:what i meant|i meant|actually|rather|instead|quello che intendevo|intendevo|in realtà|منظورم|در واقع)/iu.test(String(message || ''));
}

function hasExplicitBudget(message) {
  return /(?:€|euro|under|below|max(?:imum)?|budget|sotto|massimo|زیر|حداکثر)\D{0,12}[\d۰-۹٠-٩]/i.test(String(message));
}

function refinementFor(intent, message, words, history = []) {
  const profile = intent?.hair_profile || {};
  const previouslyAsked = (question) => Array.isArray(history) && history.some((item) => item?.role === 'assistant' && String(item.content || '').includes(question));
  const budgetAlreadyAsked = previouslyAsked(words.refineBudget) || (Array.isArray(history) && history.some((item) => item?.role === 'assistant' && /(?:maximum price|max price|budget|prezzo massimo|حداکثر قیمت)/iu.test(String(item.content || ''))));
  if (intent.department === 'haircare') {
    const asksForStyling = /(?:style|styling|hold|piega|tenuta|حالت|مدل)/iu.test(message);
    const stylingFocused = (profile.goals || []).some((goal) => ['anti_frizz', 'curl_definition'].includes(goal)) && /(wind|style|hold|vento|tenuta|باد|حالت)/iu.test(message);
    const explicitProductType = /(mousse|hair foam|schiuma|gel|spray|shampoo|balsamo|conditioner|maschera|mask|موس(?: مو)?|شامپو)/iu.test(message);
    if (asksForStyling && !(profile.goals || []).length) {
      return { id: 'styling_goal', question: words.refineStyling, options: intent.language === 'it' ? ['Definizione', 'Controllo crespo', 'Tenuta leggera', 'Tenuta forte'] : intent.language === 'fa' ? ['تعریف فر', 'کنترل وز', 'نگهداری سبک', 'نگهداری قوی'] : ['Curl definition', 'Frizz control', 'Light hold', 'Strong hold'] };
    }
    if (!explicitProductType && (profile.hair_types || []).length && !(profile.goals || []).length) {
      return { id: 'hair_goal', question: words.refineGoal, options: intent.language === 'it' ? ['Definizione ricci', 'Controllo crespo', 'Idratazione', 'Forza'] : intent.language === 'fa' ? ['تعریف فر', 'کنترل وز', 'آبرسانی', 'تقویت'] : ['Curl definition', 'Frizz control', 'Hydration', 'Strength'] };
    }
    if (!explicitProductType && !stylingFocused && !(profile.scalp_types || []).length && ((profile.goals || []).length || (profile.hair_types || []).length)) {
      return { id: 'scalp_type', question: words.refineScalp, options: intent.language === 'it' ? ['Normale', 'Grassa', 'Sensibile', 'Con forfora'] : intent.language === 'fa' ? ['معمولی', 'چرب', 'حساس', 'مستعد شوره'] : ['Normal', 'Oily', 'Sensitive', 'Dandruff-prone'] };
    }
  }
  if (intent.department === 'fragrance' && !/(woman|women|female|donna|uomo|man|men|male|unisex|زنانه|مردانه|مردونه|آقایان|بانوان|بدون جنسیت)/iu.test(message)) {
    return { id: 'fragrance_recipient', question: words.refineRecipient, options: intent.language === 'it' ? ['Donna', 'Uomo', 'Unisex'] : intent.language === 'fa' ? ['زنانه', 'مردانه', 'بدون جنسیت'] : ['Women', 'Men', 'Unisex'] };
  }
  const explicitMakeupAreaOrProduct = /(?:face|eyes?|lips?|mascara|foundation|lipstick|concealer|eyeliner|eyeshadow|blush|viso|occhi?|labbra|mascara|fondotinta|rossetto|correttore|eyeliner|ombretto|fard|صورت|چشم|لب|ریمل|کرم[‌ -]?پودر|رژ|کانسیلر|خط چشم|سایه)/iu.test(message);
  if (intent.department === 'makeup' && !explicitMakeupAreaOrProduct) return { id: 'makeup_area', question: words.refineMakeup, options: intent.language === 'it' ? ['Viso', 'Occhi', 'Labbra'] : intent.language === 'fa' ? ['صورت', 'چشم', 'لب'] : ['Face', 'Eyes', 'Lips'] };
  if (!hasExplicitBudget(message) && !budgetAlreadyAsked) return { id: 'max_price', question: words.refineBudget, options: ['€15', '€25', '€40'] };
  return null;
}

function categoryFollowUp(language, words) {
  return { id: 'category', question: words.chooseCategory, options: language === 'it' ? ['Capelli', 'Make-up', 'Profumi', 'Cura viso'] : language === 'fa' ? ['مو', 'آرایش', 'عطر', 'مراقبت صورت'] : ['Haircare', 'Makeup', 'Fragrance', 'Skincare'] };
}

function emptyFollowUp(intent, words) {
  if (intent.department === 'fragrance') return { id: 'fragrance_family', question: words.refineFragrance, options: intent.language === 'it' ? ['Fresca', 'Floreale', 'Legnosa', 'Dolce'] : intent.language === 'fa' ? ['خنک', 'گلی', 'چوبی', 'شیرین'] : ['Fresh', 'Floral', 'Woody', 'Sweet'] };
  return categoryFollowUp(intent.language, words);
}

function requiredRelevanceCodes(intent) {
  const profile = intent?.hair_profile || {};
  if (intent.department !== 'haircare') return profile.preferences || [];
  return [...(profile.hair_types || []), ...(profile.scalp_types || []), ...(profile.goals || []), ...(profile.preferences || [])];
}

function answersLastRefinement(message, assistantMessage) {
  const answer = String(message || '').trim();
  const prompt = String(assistantMessage || '');
  if (!answer || !prompt || answer.split(/\s+/u).length > 3) return false;
  if (/(?:find|recommend|show|need|looking|trova|consiglia|mostra|cerco|bisogno|پیدا|پیشنهاد|نشان|می.?خواهم|نیاز)/iu.test(answer)) return false;
  const rules = [
    [/(?:maximum price|max price|budget|prezzo massimo|حداکثر قیمت)/iu, /(?:€|euro|\d|یورو)/iu],
    [/(?:fragrance for|profumo:|عطر برای)/iu, /(?:women|woman|men|man|unisex|donna|uomo|زنانه|مردانه|بدون جنسیت)/iu],
    [/(?:scent family|famiglia|رایحه)/iu, /(?:fresh|floral|woody|sweet|fresc|floreal|legnos|dolce|خنک|گلی|چوبی|شیرین)/iu],
    [/(?:what matters most|cosa conta|کدام مهم)/iu, /(?:curl|frizz|hydration|strength|hold|definiz|crespo|idrata|forza|tenuta|فر|وز|آبرسان|تقویت|نگهداری)/iu],
    [/(?:scalp|cute|پوست سر)/iu, /(?:normal|oily|sensitive|dandruff|normale|grassa|sensibile|forfora|معمولی|چرب|حساس|شوره)/iu],
    [/(?:area should|quale area|کدام بخش)/iu, /(?:face|eyes?|lips?|viso|occhi|labbra|صورت|چشم|لب)/iu],
  ];
  return rules.some(([question, option]) => question.test(prompt) && option.test(answer));
}

export async function buildChatResponse({ message, language, history = [] }) {
  const cleaned = String(message || '').trim().slice(0, 1_200);
  const recentUser = recentUserContext(history);
  const previousAssistant = recentAssistantContext(history);
  const currentIntent = parseIntentLocally(cleaned, language);
  const shouldRefinePrevious = Boolean(recentUser) && (isCorrectionContinuation(cleaned) || answersLastRefinement(cleaned, previousAssistant));
  const previous = shouldRefinePrevious ? refinementUserContext(history) : recentUser;
  const contextualMessage = shouldRefinePrevious ? `${previous}. ${cleaned}` : cleaned;
  const localIntent = parseIntentLocally(contextualMessage, language);
  const geminiIntent = await interpretWithGemini({ message: contextualMessage, localIntent });
  const interpreted = geminiIntent || localIntent;
  const localProfile = localIntent.hair_profile || {};
  const interpretedProfile = interpreted.hair_profile || {};
  let intent = {
    ...interpreted,
    type: localIntent.type,
    department: localIntent.department !== 'recommended_for_you' ? localIntent.department : interpreted.department,
    query: contextualMessage,
    max_price: hasExplicitBudget(contextualMessage) ? localIntent.max_price : interpreted.max_price,
    max_results: localIntent.max_results || interpreted.max_results,
    hair_profile: {
      ...interpretedProfile,
      hair_types: [...new Set([...(interpretedProfile.hair_types || []), ...(localProfile.hair_types || [])])],
      scalp_types: [...new Set([...(interpretedProfile.scalp_types || []), ...(localProfile.scalp_types || [])])],
      goals: [...new Set([...(interpretedProfile.goals || []), ...(localProfile.goals || [])])],
      preferences: [...new Set([...(interpretedProfile.preferences || []), ...(localProfile.preferences || [])])],
    },
  };
  const stylingRequest = intent.department === 'haircare' && /(?:style|styling|hold|piega|tenuta|حالت|مدل)/iu.test(contextualMessage) && !/(?:routine|complete care|cura completa|روتین)/iu.test(contextualMessage);
  if (stylingRequest && intent.type === 'hair_routine') intent = { ...intent, type: 'product_search' };
  const words = languageCopy(intent.language);

  if (!cleaned || intent.type === 'intro') {
    return {
      type: 'message',
      language: intent.language,
      message: words.hello,
      intent_source: geminiIntent ? 'gemini' : 'local',
    };
  }

  if (isIncompleteCorrection(cleaned)) {
    return { type: 'message', language: intent.language, message: words.completeCorrection, intent_source: 'local' };
  }

  if (intent.department === 'recommended_for_you') {
    return { type: 'message', language: intent.language, message: words.help, intent_source: geminiIntent ? 'gemini' : 'local', intent, follow_up: categoryFollowUp(intent.language, words) };
  }

  if (intent.type === 'hair_routine') {
    const profile = intent.hair_profile || {};
    const result = await recommendRoutine({
      language: intent.language,
      gender: profile.gender || 'unspecified',
      hair_types: profile.hair_types || [],
      scalp_types: profile.scalp_types || [],
      goals: profile.goals || [],
      preferences: profile.preferences || [],
      application_stages: profile.application_stages || [],
      hairstyles: profile.hairstyles || [],
      curl_pattern: profile.curl_pattern || undefined,
      oiliness_frequency: profile.oiliness_frequency || undefined,
      routine_mode: profile.routine_mode || 'complete',
      max_price: intent.max_price,
      routine_size: profile.routine_size || 3,
    });
    const count = result.recommendations?.length || 0;
    const followUp = count ? refinementFor(intent, contextualMessage, words, history) : emptyFollowUp(intent, words);
    return {
      type: 'hair_routine',
      language: intent.language,
      message: count ? words.routine(count) : words.empty,
      intent_source: geminiIntent ? 'gemini' : 'local',
      intent,
      data: result,
      follow_up: followUp,
    };
  }

  const result = await recommendProducts({
    language: intent.language,
    department: intent.department,
    query: contextualMessage,
    max_price: intent.max_price,
    max_results: intent.max_results,
    needs: intentNeeds(intent),
    required_taxonomy_codes: requiredRelevanceCodes(intent),
    budget_explicit: hasExplicitBudget(contextualMessage),
  });
  const count = result.recommendations?.length || 0;
  const followUp = count ? refinementFor(intent, contextualMessage, words, history) : emptyFollowUp(intent, words);
  return {
    type: 'product_results',
    language: intent.language,
    message: count ? words.products(count) : words.empty,
    intent_source: geminiIntent ? 'gemini' : 'local',
    intent,
    data: result,
    follow_up: followUp,
  };
}
