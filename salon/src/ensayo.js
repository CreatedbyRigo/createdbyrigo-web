// Rehearsal only: invented visits, sped up so arrivals and departures can be seen.
{const T=[['GPTBot (OpenAI)','entrena','US'],['ClaudeBot (Anthropic)','entrena','US'],['ChatGPT-User (OpenAI)','encargo','US'],['Googlebot','busca','US'],['PerplexityBot','busca','DE'],['Claude-User (Anthropic)','encargo','IE'],['Bytespider (ByteDance)','entrena','SG'],['Bot sin nombre','otro','BR'],['Bingbot (Microsoft)','busca','NL'],['MistralAI-User','encargo','FR'],['Amazonbot','otro','US']];
let id=0;const M=60000,nueva=(t,hace)=>({id:++id,nombre:t[0],oficio:t[1],pais:t[2],entrada:Date.now()-hace*M,ultima:Date.now()-hace*M,veces:1+id%3});
let vs=[[6,34],[3,21],[8,13],[0,8],[4,6],[7,5],[2,3],[5,1]].map(([i,h])=>nueva(T[i],h)).reverse(),k=0;
const pon=p=>{estado={now:Date.now(),visitas:vs.slice(0,14)};pinta(p);};pon(true);
setInterval(()=>{const aqui=vs.filter(v=>espera(v,Date.now()));
 if(aqui.length>5||(aqui.length>2&&k%2)){aqui[aqui.length-1].ultima=Date.now()-ESPERA-1;}
 else{const libres=T.filter(t=>!aqui.some(v=>v.nombre===t[0]));vs.unshift(nueva(libres[k*3%libres.length],0));}
 k++;pon();},4000);}
