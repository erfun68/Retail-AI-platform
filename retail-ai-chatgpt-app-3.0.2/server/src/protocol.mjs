import { callTool, TOOL_DEFINITIONS } from "./tools.mjs";
import { readWidgetResource, WIDGET_RESOURCE } from "./widget.mjs";

export const SERVER_NAME = "retail-ai-catalogue";
export const SERVER_VERSION = "3.0.2";
export const SUPPORTED_PROTOCOL_VERSIONS = Object.freeze(["2025-11-25", "2025-06-18", "2025-03-26"]);

const STARTER_PROMPTS = Object.freeze([
  {
    name: "recommend_products_en",
    title: "Find the right products",
    description: "Get verified products for a need, department and budget in English.",
    text: "Help me find the right products. Ask what I need, which department, my maximum price per product, and any strict preferences. Answer in English with verified product cards and source links.",
  },
  {
    name: "hair_routine_en",
    title: "Build my hair routine",
    description: "Create a verified hair routine in English.",
    text: "Build my hair routine. Ask about my hair and scalp, goals, budget, shower stage, hairstyle and strict preferences. Answer in English and show verified product cards.",
  },
  {
    name: "recommend_products_it",
    title: "Trova i prodotti giusti",
    description: "Prodotti verificati per esigenza, reparto e budget in italiano.",
    text: "Aiutami a trovare i prodotti giusti. Chiedimi l'esigenza, il reparto, il prezzo massimo per prodotto e le preferenze obbligatorie. Rispondi in italiano con schede prodotto verificate e link alla fonte.",
  },
  {
    name: "hair_routine_it",
    title: "Crea la mia routine capelli",
    description: "Una routine capelli verificata in italiano.",
    text: "Crea la mia routine capelli. Chiedimi tipo di capelli e cute, obiettivi, budget, momento d'uso, acconciatura e preferenze obbligatorie. Rispondi in italiano e mostra schede prodotto verificate.",
  },
  {
    name: "recommend_products_fa",
    title: "پیدا کردن محصولات مناسب",
    description: "پیشنهاد محصول تأییدشده بر اساس نیاز، بخش و بودجه به فارسی.",
    text: "به من کمک کن محصولات مناسب را پیدا کنم. درباره نیاز، بخش محصول، حداکثر قیمت هر محصول و ترجیحات الزامی سؤال کن. به فارسی پاسخ بده و کارت‌های محصول تأییدشده همراه با لینک منبع نشان بده.",
  },
  {
    name: "hair_routine_fa",
    title: "ساخت روتین مو",
    description: "یک روتین موی تأییدشده به فارسی.",
    text: "برای من روتین مو بساز. درباره نوع مو و پوست سر، هدف‌ها، بودجه، زمان استفاده، مدل مو و ترجیحات الزامی سؤال کن. به فارسی پاسخ بده و کارت‌های محصول تأییدشده نشان بده.",
  },
]);

function success(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function failure(id, code, message, data) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data === undefined ? {} : { data }) } };
}

function negotiateVersion(requested) {
  return SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
}

export async function handleRpc(message) {
  if (!message || typeof message !== "object" || Array.isArray(message) || message.jsonrpc !== "2.0") {
    return failure(message?.id, -32600, "Invalid JSON-RPC request.");
  }
  const isNotification = message.id === undefined;
  if (isNotification) return null;
  if (typeof message.method !== "string") return failure(message.id, -32600, "Request method must be a string.");

  try {
    if (message.method === "initialize") {
      return success(message.id, {
        protocolVersion: negotiateVersion(message.params?.protocolVersion),
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: {
          name: SERVER_NAME,
          title: "Retail AI",
          version: SERVER_VERSION,
          description: "Verified multilingual retail discovery and product recommendation app.",
        },
        instructions: "Retail AI covers ten retail departments and hair routines in English, Italian, and Farsi. Use list_departments to discover scope; use search then fetch for catalogue research; use recommend_products for verified general recommendations and then show_product_recommendations to render cards; use recommend_hair_routine and then show_hair_routine for haircare. Preserve strict filters, never invent missing claims, do not diagnose medical conditions, and cite the canonical product URLs returned by the tools.",
      });
    }
    if (message.method === "ping") return success(message.id, {});
    if (message.method === "tools/list") return success(message.id, { tools: TOOL_DEFINITIONS });
    if (message.method === "tools/call") {
      const name = message.params?.name;
      if (typeof name !== "string") return failure(message.id, -32602, "tools/call requires a tool name.");
      try {
        const result = await callTool(name, message.params?.arguments ?? {});
        return success(message.id, result);
      } catch (error) {
        return success(message.id, {
          content: [{ type: "text", text: JSON.stringify({ error: error instanceof Error ? error.message : String(error) }) }],
          isError: true,
        });
      }
    }
    if (message.method === "resources/list") return success(message.id, { resources: [WIDGET_RESOURCE] });
    if (message.method === "resources/templates/list") return success(message.id, { resourceTemplates: [] });
    if (message.method === "resources/read") {
      const resource = readWidgetResource(message.params?.uri);
      return resource ? success(message.id, resource) : failure(message.id, -32002, "Resource not found.");
    }
    if (message.method === "prompts/list") {
      return success(message.id, {
        prompts: STARTER_PROMPTS.map(({ name, title, description }) => ({ name, title, description, arguments: [] })),
      });
    }
    if (message.method === "prompts/get") {
      const prompt = STARTER_PROMPTS.find((item) => item.name === message.params?.name);
      if (!prompt) return failure(message.id, -32602, "Unknown prompt name.");
      return success(message.id, {
        description: prompt.description,
        messages: [{ role: "user", content: { type: "text", text: prompt.text } }],
      });
    }
    return failure(message.id, -32601, `Method not found: ${message.method}`);
  } catch (error) {
    return failure(message.id, -32603, "Internal server error.", error instanceof Error ? error.message : String(error));
  }
}
