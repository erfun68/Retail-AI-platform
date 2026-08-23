export const WIDGET_URI = "ui://retail-ai/recommendations-v1.html";

export const WIDGET_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Retail AI recommendations</title>
  <style>
    :root {
      color-scheme: light dark;
      --ink:#15324c; --muted:#607587; --paper:#fbfcfa; --card:#ffffff;
      --line:#d9e5e7; --mint:#bfe4d7; --teal:#1f7f83; --coral:#ec735d;
      --soft:#eef7f4; --warn:#fff5ee; --shadow:0 12px 32px rgba(21,50,76,.10);
      font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
    }
    * { box-sizing:border-box; }
    body { margin:0; padding:2px; background:transparent; color:var(--ink); }
    button, a { font:inherit; }
    .app { overflow:hidden; border:1px solid var(--line); border-radius:22px; background:var(--paper); box-shadow:var(--shadow); }
    .hero { position:relative; padding:22px 22px 18px; background:linear-gradient(135deg,#15324c 0%,#1e5964 72%,#287f80 100%); color:#fff; }
    .hero:after { content:""; position:absolute; right:-32px; bottom:-62px; width:180px; height:180px; border:24px solid rgba(191,228,215,.16); border-radius:50%; }
    .eyebrow { display:flex; align-items:center; gap:8px; margin:0 0 7px; color:#bfe4d7; font-size:12px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; }
    .spark { width:19px; height:19px; display:grid; place-items:center; border-radius:6px; background:var(--coral); color:#fff; font-size:12px; }
    h1 { position:relative; z-index:1; margin:0; max-width:720px; font-family:Georgia,"Times New Roman",serif; font-size:clamp(24px,5vw,38px); line-height:1.05; font-weight:500; }
    .summary { position:relative; z-index:1; margin:9px 0 0; max-width:760px; color:#e5f3ef; font-size:14px; line-height:1.5; }
    .meta { display:flex; flex-wrap:wrap; gap:8px; padding:14px 18px 0; }
    .pill { display:inline-flex; align-items:center; gap:6px; max-width:100%; padding:7px 10px; border:1px solid var(--line); border-radius:999px; background:var(--card); color:var(--ink); font-size:12px; font-weight:700; }
    .pill:before { content:"✓"; display:grid; place-items:center; width:16px; height:16px; border-radius:50%; background:var(--teal); color:#fff; font-size:10px; }
    .section { padding:18px; }
    .section + .section { padding-top:0; }
    .section-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:12px; }
    .section-title { margin:0; font-size:15px; letter-spacing:.02em; }
    .count { color:var(--muted); font-size:12px; }
    .cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:12px; }
    .card { display:flex; min-width:0; flex-direction:column; overflow:hidden; border:1px solid var(--line); border-radius:17px; background:var(--card); }
    .media { position:relative; height:160px; display:grid; place-items:center; overflow:hidden; background:linear-gradient(145deg,#eef7f4,#f8f1ea); }
    .media img { width:100%; height:100%; object-fit:contain; padding:14px; mix-blend-mode:multiply; }
    .fallback { display:grid; place-items:center; width:72px; height:72px; border-radius:22px; background:#15324c; color:#fff; font-family:Georgia,serif; font-size:30px; }
    .stage { position:absolute; top:10px; left:10px; z-index:1; padding:6px 8px; border-radius:999px; background:rgba(21,50,76,.92); color:#fff; font-size:10px; font-weight:800; letter-spacing:.06em; text-transform:uppercase; }
    [dir="rtl"] .stage { left:auto; right:10px; }
    .body { display:flex; flex:1; flex-direction:column; padding:14px; }
    .brand { margin:0 0 5px; color:var(--coral); font-size:11px; font-weight:900; letter-spacing:.07em; text-transform:uppercase; }
    .name { margin:0; color:var(--ink); font-size:16px; line-height:1.25; }
    .price-row { display:flex; align-items:baseline; justify-content:space-between; gap:8px; margin-top:12px; }
    .price { font-family:Georgia,serif; font-size:23px; }
    .size { color:var(--muted); font-size:12px; }
    .tags { display:flex; flex-wrap:wrap; gap:6px; margin:12px 0 0; }
    .tag { padding:5px 7px; border-radius:8px; background:var(--soft); color:#17656b; font-size:11px; font-weight:700; }
    details { margin-top:12px; border-top:1px solid var(--line); padding-top:10px; }
    summary { cursor:pointer; color:var(--teal); font-size:12px; font-weight:800; }
    .detail-copy { margin:8px 0 0; color:var(--muted); font-size:12px; line-height:1.5; white-space:pre-wrap; }
    .actions { margin-top:auto; padding-top:14px; }
    .product-link { display:inline-flex; align-items:center; justify-content:center; width:100%; padding:10px 12px; border:0; border-radius:11px; background:var(--ink); color:#fff; text-decoration:none; font-size:13px; font-weight:800; cursor:pointer; }
    .product-link:hover { background:var(--teal); }
    .empty { padding:24px; border:1px dashed var(--line); border-radius:16px; background:var(--card); text-align:center; color:var(--muted); }
    .notice { margin:0 18px 18px; padding:13px 14px; border-radius:14px; background:var(--warn); color:#6d4a3d; font-size:12px; line-height:1.5; }
    .warnings { margin:0; padding:0 18px 18px; list-style:none; }
    .warnings li { color:var(--muted); font-size:11px; line-height:1.45; }
    .warnings li + li { margin-top:4px; }
    .warnings li:before { content:"i"; display:inline-grid; place-items:center; width:15px; height:15px; margin-right:6px; border:1px solid var(--muted); border-radius:50%; font-size:9px; font-weight:800; }
    [dir="rtl"] .warnings li:before { margin-right:0; margin-left:6px; }
    .error { padding:24px; color:#8b3125; }
    .loading { display:grid; place-items:center; min-height:180px; color:var(--muted); }
    @media (max-width:520px) { .hero{padding:19px 17px 16px}.section{padding:14px}.meta{padding:12px 14px 0}.notice{margin:0 14px 14px}.warnings{padding:0 14px 14px}.cards{grid-template-columns:1fr}.media{height:145px} }
    @media (prefers-color-scheme:dark) {
      :root { --ink:#e9f4f2; --muted:#a9bdc6; --paper:#101b21; --card:#16252d; --line:#30444d; --soft:#19383a; --warn:#35261f; --shadow:none; }
      .hero { background:linear-gradient(135deg,#102a3d,#17494f); }
      .media { background:linear-gradient(145deg,#213238,#2a2925); }
      .media img { mix-blend-mode:normal; }
      .product-link { background:#dceee9; color:#15324c; }
    }
  </style>
</head>
<body>
  <main id="root" class="app" aria-live="polite"><div class="loading">Loading recommendations…</div></main>
  <script>
    (function () {
      "use strict";
      var root = document.getElementById("root");
      var preview = /*__RETAIL_AI_PREVIEW__*/ null;
      var copy = {
        en:{recommendations:"Verified recommendations",routine:"Your verified hair routine",near:"Near matches",results:"products",details:"Description & how to use",view:"View product",empty:"No exact verified match was found.",profile:"Your profile",warnings:"Important notes"},
        it:{recommendations:"Consigli verificati",routine:"La tua routine capelli verificata",near:"Alternative vicine",results:"prodotti",details:"Descrizione e modalità d’uso",view:"Vedi prodotto",empty:"Non è stato trovato un abbinamento esatto verificato.",profile:"Il tuo profilo",warnings:"Note importanti"},
        fa:{recommendations:"پیشنهادهای تأییدشده",routine:"روتین موی تأییدشده شما",near:"گزینه‌های نزدیک",results:"محصول",details:"توضیحات و روش استفاده",view:"مشاهده محصول",empty:"هیچ گزینه دقیق و تأییدشده‌ای پیدا نشد.",profile:"پروفایل شما",warnings:"نکات مهم"}
      };
      function cleanText(value){
        var text=String(value == null ? "" : value);
        for(var pass=0;pass<2 && /[ÃÂÙØ]/.test(text);pass+=1){
          try{
            var bytes=Uint8Array.from(text,function(char){return char.charCodeAt(0)&255;});
            var decoded=new TextDecoder("utf-8",{fatal:false}).decode(bytes);
            var before=(text.match(/[ÃÂÙØ]/g)||[]).length;
            var after=(decoded.match(/[ÃÂÙØ]/g)||[]).length;
            if(!decoded||after>=before)break;
            text=decoded;
          }catch(error){break;}
        }
        return text
          .replace(/[\u0000-\u001F\u007F]/g,"")
          .replace(/\s*¬R\s*/g," — ")
          .replace(/\uFFFD/g,"")
          .replace(/\s{2,}/g," ")
          .trim();
      }
      function esc(value){return cleanText(value).replace(/[&<>\"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];});}
      function array(value){return Array.isArray(value)?value:[];}
      function languageOf(result){var lang=result && (result.language || (result.profile && result.profile.language));return copy[lang]?lang:"en";}
      function money(price){if(!price||typeof price.amount!=="number")return "";try{return new Intl.NumberFormat("it-IT",{style:"currency",currency:price.currency||"EUR"}).format(price.amount);}catch(e){return "€ "+price.amount.toFixed(2);}}
      function titleCase(value){return String(value||"").replace(/_/g," ").replace(/\b\w/g,function(c){return c.toUpperCase();});}
      var profileLabels={
        it:{normal:"normali",dry:"secchi",damaged:"danneggiati",fragile:"fragili",frizzy:"crespi",curly:"ricci",wavy:"mossi",colored:"colorati",blonde_gray:"biondi o grigi",porous:"porosi",long:"lunghi",short:"corti",sun_exposed:"esposti al sole",oily:"cute grassa",dandruff_prone:"tendenza alla forfora",sensitive:"cute sensibile",repair:"riparazione",nourish:"nutrimento",hydrate:"idratazione",anti_frizz:"controllo del crespo",strengthen:"rinforzo",shine:"lucentezza",detangle:"districante",volume:"volume",anti_dandruff:"controllo della forfora",color_protection:"protezione del colore",anti_yellow:"anti-giallo",curl_definition:"definizione dei ricci",sebum_balance:"equilibrio del sebo",after_sun:"doposole",silicone_free:"senza siliconi",sulfate_free:"senza solfati",mineral_oil_free:"senza oli minerali",artificial_colorant_free:"senza coloranti artificiali",vegan:"vegano",petrolatum_free:"senza petrolati",high_natural_origin:"alta origine naturale"},
        fa:{normal:"معمولی",dry:"خشک",damaged:"آسیب‌دیده",fragile:"شکننده",frizzy:"وزدار",curly:"فر",wavy:"موج‌دار",colored:"رنگ‌شده",blonde_gray:"بلوند یا خاکستری",porous:"متخلخل",long:"بلند",short:"کوتاه",sun_exposed:"آفتاب‌دیده",oily:"پوست سر چرب",dandruff_prone:"مستعد شوره",sensitive:"پوست سر حساس",repair:"ترمیم",nourish:"تغذیه",hydrate:"آبرسانی",anti_frizz:"کنترل وز",strengthen:"تقویت",shine:"درخشندگی",detangle:"گره‌گشایی",volume:"حجم‌دهی",anti_dandruff:"کنترل شوره",color_protection:"محافظت از رنگ",anti_yellow:"خنثی‌کردن زردی",curl_definition:"تعریف فر",sebum_balance:"تعادل چربی",after_sun:"مراقبت پس از آفتاب",silicone_free:"بدون سیلیکون",sulfate_free:"بدون سولفات",mineral_oil_free:"بدون روغن معدنی",artificial_colorant_free:"بدون رنگ مصنوعی",vegan:"وگان",petrolatum_free:"بدون پترولاتوم",high_natural_origin:"منشأ طبیعی بالا"}
      };
      function profileLabel(value,lang){var code=String(value||"");return profileLabels[lang]&&profileLabels[lang][code]||titleCase(code);}
      function tagLabels(item){
        var matched=array(item.matched).map(function(x){return x && (x.label||x.code);});
        var prefs=array(item.matched_preferences).map(function(x){return x && (x.label||x.code);});
        var terms=array(item.matched_query_terms);
        var required=array(item.required_taxonomy_codes_verified).map(titleCase);
        return matched.concat(prefs,terms,required).filter(Boolean).slice(0,6);
      }
      function productCard(item, t){
        var brand=item.brand||"Retail AI";
        var stage=item.slot_label||item.application_stage && item.application_stage.label||"";
        var detail=[item.description&&item.description.text,item.usage&&item.usage.text].filter(Boolean).join("\n\n");
        var tags=tagLabels(item).map(function(x){return '<span class="tag">'+esc(x)+'</span>';}).join("");
        var media=item.image_url?'<img src="'+esc(item.image_url)+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="fallback" hidden>'+esc(brand.charAt(0))+'</span>':'<span class="fallback">'+esc(brand.charAt(0))+'</span>';
        return '<article class="card">'+
          '<div class="media">'+(stage?'<span class="stage">'+esc(stage)+'</span>':"")+media+'</div>'+
          '<div class="body"><p class="brand">'+esc(brand)+'</p><h3 class="name">'+esc(item.product_name||item.title||"")+'</h3>'+
          '<div class="price-row"><strong class="price">'+esc(money(item.price))+'</strong><span class="size">'+esc(item.size||"")+'</span></div>'+
          (tags?'<div class="tags">'+tags+'</div>':"")+
          (detail?'<details><summary>'+esc(t.details)+'</summary><p class="detail-copy">'+esc(detail)+'</p></details>':"")+
          '<div class="actions"><a class="product-link" href="'+esc(item.url||"#")+'" data-url="'+esc(item.url||"")+'">'+esc(t.view)+' ↗</a></div></div></article>';
      }
      function profileChips(profile,lang){
        if(!profile)return [];
        var values=[];
        array(profile.hair_types).forEach(function(x){values.push(profileLabel(x,lang));});
        array(profile.scalp_types).forEach(function(x){values.push(profileLabel(x,lang));});
        array(profile.goals).forEach(function(x){values.push(profileLabel(x,lang));});
        array(profile.preferences).forEach(function(x){values.push(profileLabel(x,lang));});
        if(profile.max_price)values.push("≤ €"+profile.max_price);
        return values.slice(0,12);
      }
      function render(payload){
        var result=payload && payload.result ? payload.result : payload;
        if(!result||typeof result!=="object"){root.innerHTML='<div class="error">Recommendation data is unavailable.</div>';return;}
        var lang=languageOf(result),t=copy[lang],rtl=lang==="fa";
        document.documentElement.lang=lang;document.documentElement.dir=rtl?"rtl":"ltr";
        var isRoutine=payload && payload.view_type==="hair_routine" || !!result.profile;
        var items=array(result.recommendations),near=array(result.near_matches);
        var heading=isRoutine?t.routine:t.recommendations;
        var dept=result.department&&result.department.label?result.department.label:"Retail AI";
        var chips=isRoutine?profileChips(result.profile,lang):[dept,items.length+" "+t.results];
        var body='<header class="hero"><p class="eyebrow"><span class="spark">✦</span>Retail AI</p><h1>'+esc(heading)+'</h1><p class="summary">'+esc(result.summary||"")+'</p></header>';
        if(chips.length)body+='<div class="meta">'+chips.map(function(x){return '<span class="pill">'+esc(x)+'</span>';}).join("")+'</div>';
        body+='<section class="section"><div class="section-head"><h2 class="section-title">'+esc(isRoutine?t.profile:dept)+'</h2><span class="count">'+items.length+' '+esc(t.results)+'</span></div>';
        body+=items.length?'<div class="cards">'+items.map(function(x){return productCard(x,t);}).join("")+'</div>':'<div class="empty">'+esc(t.empty)+'</div>';
        body+='</section>';
        if(near.length)body+='<section class="section"><div class="section-head"><h2 class="section-title">'+esc(t.near)+'</h2></div><div class="cards">'+near.map(function(x){return productCard(x,t);}).join("")+'</div></section>';
        if(result.near_matches_notice)body+='<div class="notice">'+esc(result.near_matches_notice)+'</div>';
        if(array(result.warnings).length)body+='<ul class="warnings" aria-label="'+esc(t.warnings)+'">'+array(result.warnings).map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul>';
        root.innerHTML=body;
      }
      root.addEventListener("click",function(event){
        var link=event.target.closest("[data-url]");if(!link)return;
        var href=link.getAttribute("data-url");if(!href)return;
        event.preventDefault();
        if(window.openai&&typeof window.openai.openExternal==="function"){window.openai.openExternal({href:href,redirectUrl:false});}
        else{window.open(href,"_blank","noopener,noreferrer");}
      });
      window.addEventListener("message",function(event){
        var data=event.data;
        if(data&&data.method==="ui/notifications/tool-result"&&data.params){render(data.params.structuredContent||data.params);}
      });
      if(preview){render(preview);}
      else if(window.openai&&window.openai.toolOutput){render(window.openai.toolOutput);}
      else { window.parent.postMessage({jsonrpc:"2.0",method:"ui/initialize",params:{appInfo:{name:"Retail AI",version:"3.0.2"},appCapabilities:{}}},"*"); }
    }());
  </script>
</body>
</html>`;

export const WIDGET_RESOURCE = Object.freeze({
  uri: WIDGET_URI,
  name: "Retail AI recommendation cards",
  title: "Retail AI recommendation cards",
  description: "Interactive cards for verified product recommendations and hair routines.",
  mimeType: "text/html;profile=mcp-app",
  _meta: {
    ui: {
      prefersBorder: true,
      domain: "https://retail-ai-catalogue-mcp.onrender.com",
      csp: {
        connectDomains: [],
        resourceDomains: ["https://mcprod.tigota.it"],
      },
    },
    "openai/widgetDescription": "Interactive verified product cards with prices, source-backed details and direct retailer links.",
    "openai/widgetPrefersBorder": true,
    "openai/widgetDomain": "https://retail-ai-catalogue-mcp.onrender.com",
    "openai/widgetCSP": {
      connect_domains: [],
      resource_domains: ["https://mcprod.tigota.it"],
      redirect_domains: ["https://www.tigota.it"],
    },
  },
});

export function readWidgetResource(uri) {
  if (uri !== WIDGET_URI) return null;
  return {
    contents: [{
      uri: WIDGET_URI,
      mimeType: WIDGET_RESOURCE.mimeType,
      text: WIDGET_HTML,
      _meta: WIDGET_RESOURCE._meta,
    }],
  };
}

export function widgetPreviewHtml(payload) {
  const safePayload = JSON.stringify(payload).replaceAll("<", "\\u003c");
  return WIDGET_HTML.replace("/*__RETAIL_AI_PREVIEW__*/ null", `/*__RETAIL_AI_PREVIEW__*/ ${safePayload}`);
}
