const endpoint=process.env.RETAIL_AI_ENDPOINT;
if(!endpoint)throw new Error("Set RETAIL_AI_ENDPOINT to the hosted /mcp URL.");
const headers={"content-type":"application/json",accept:"application/json, text/event-stream","mcp-protocol-version":"2025-11-25"};
async function rpc(id,method,params={}){const response=await fetch(endpoint,{method:"POST",headers,body:JSON.stringify({jsonrpc:"2.0",id,method,params})});if(!response.ok)throw new Error(`HTTP ${response.status}: ${await response.text()}`);return response.json();}
const initialized=await rpc(1,"initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"retail-ai-remote-test",version:"3.0.2"}});
const listed=await rpc(2,"tools/list");
const departments=await rpc(3,"tools/call",{name:"list_departments",arguments:{language:"en"}});
const general=await rpc(4,"tools/call",{name:"recommend_products",arguments:{department:"makeup",query:"mascara",max_price:100,max_results:3}});
const hair=await rpc(5,"tools/call",{name:"recommend_hair_routine",arguments:{language:"en",hair_types:["curly"],goals:["hydrate","curl_definition"],max_price:100}});
if(initialized.result?.serverInfo?.version!=="3.0.2")throw new Error("Hosted server is not version 3.0.2.");
if(listed.result?.tools?.length!==7)throw new Error("Hosted server does not expose seven tools.");
if(departments.result?.structuredContent?.departments?.length!==10)throw new Error("Hosted server does not expose ten departments.");
if(!general.result?.structuredContent?.recommendations?.length)throw new Error("Hosted general recommendation failed.");
if(!hair.result?.structuredContent?.recommendations?.length)throw new Error("Hosted hair recommendation failed.");
console.log(JSON.stringify({status:"PASS",server:initialized.result.serverInfo,tools:listed.result.tools.map(t=>t.name),departments:departments.result.structuredContent.departments.length,general_recommendations:general.result.structuredContent.recommendations.length,hair_recommendations:hair.result.structuredContent.recommendations.length},null,2));
