// Same parameters and return shape for a future read-only service.
export const normalize=s=>String(s).normalize("NFC").toLowerCase().replace(/\s+/g," ").trim();
export function bucket(s){
 let h=0;
 for(const c of s) h=(h*31+c.codePointAt(0))>>>0;
 return h%128;
}
export function tokens(s){
 return normalize(s).split(" ").flatMap(word=>{
   const chars=Array.from(word);
   return chars.length<=1?chars:chars.slice(1).map((c,i)=>chars[i]+c);
 });
}
const cache=new Map();
function load(key){
 if(!cache.has(key))cache.set(key,fetch(new URL(key+'.json',import.meta.url)).then(r=>{
  if(!r.ok)throw Error("자료 요청 실패");return r.json();
 }));
 return cache.get(key);
}
export async function search({scope,q="",offset=0,anchor=""}){
 const term=normalize(q);
 const keys=new Set(tokens(term));
 const lists=await Promise.all([...keys].map(async k=>(await load('terms/'+bucket(k)))[k]||[]));
 const index=await load('browse');
 if(anchor){
  const i=(await load('routes/'+bucket(anchor)))[anchor];
  if(Number.isInteger(i))lists.push([i]);
 }
 const ids=index[scope];
 if(!Array.isArray(ids))throw Error("검색 범위 오류");
 const sets=lists.map(xs=>new Set(xs));
 const matches=ids.filter(i=>sets.every(s=>s.has(i)));
 const rows=await Promise.all(matches.slice(offset,offset+24).map(async i=>(await load('cards/'+Math.floor(i/24)))[i%24]));
 return {total:matches.length,offset,rows};
}
