import {search} from './public-query.mjs';
const $=id=>document.getElementById(id);
const scope=document.body.dataset.scope;
const input=$('q'),slug=()=>decodeURIComponent(location.hash.slice(1));
let offset=0,serial=0,timer;
const el=(name,text)=>{const n=document.createElement(name);n.textContent=text;return n};
async function update(){
 const request=++serial;
 $('status').textContent="자료를 찾고 있습니다.";
 try{
  const {rows,total}=await search({scope,q:input.value,offset,anchor:input.value?'':slug()});
  if(request!==serial)return;
  $('rows').replaceChildren();
  for(const row of rows){
   const item=el('article',''),head=el('h2',row.title);
   item.append(el('small',row.label),head,el('p',row.line));
   if(row.examples?.length){
    const detail=el('details',''),list=el('ul','');
    detail.append(el('summary','관련 기록 보기'));
    for(const line of row.examples)list.append(el('li',line));
    detail.append(list); item.append(detail);
   }
   if(row.kind==='person'||row.kind==='group'||row.kind==='venue'){
     const a=el('a','이 이름으로 통합 검색 →');a.href=document.body.dataset.home+'music-archive/?q='+encodeURIComponent(row.title);item.append(a);
   }
   $('rows').append(item);
  }
  $('status').textContent=total?total.toLocaleString('ko')+'건 중 '+(offset+1)+'–'+(offset+rows.length)+'번째 결과':'일치하는 기록이 없습니다.';
  $('prev').disabled=!offset;$('next').disabled=offset+rows.length>=total;
 }catch(e){if(request===serial)$('status').textContent='자료를 읽지 못했습니다. 새로고침해 주세요.'}
}
input.value=new URLSearchParams(location.search).get('q')||'';
input.oninput=()=>{
 clearTimeout(timer);offset=0;serial++;
 const u=new URL(location.href);u.hash='';u.searchParams.set('q',input.value);history.replaceState(null,'',u);
 timer=setTimeout(update,180);
};
for(const [id,delta] of [['prev',-24],['next',24]])$(id).onclick=()=>{offset+=delta;update();input.scrollIntoView()};
window.onhashchange=()=>{offset=0;update()};
update();
