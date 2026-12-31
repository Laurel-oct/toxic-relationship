// V154 第二局问题修复层：布局/修罗场/占位/拼贴/节奏/一致性
(function(){
try{const st=document.createElement('style');st.textContent=
'.rose{overflow-y:auto!important;max-height:100svh;padding-bottom:96px}'+
'.rose .quick25{position:relative!important;display:flex!important;flex-wrap:wrap;gap:6px;margin:6px 0;z-index:3;clear:both}'+
'.rose .quick25 button{flex:1 1 30%;min-width:96px;position:relative;z-index:3}'+
'.rose .dayline{position:relative;z-index:2;margin-bottom:4px}'+
'.rose .quest1,.rose .questCard,.rose [class*=quest]{position:relative;z-index:1;margin-top:8px;clear:both}'+
'.phoneBanners{top:calc(env(safe-area-inset-top,0px) + 72px)!important;z-index:80!important}'+
'.route32,.route32 b,.route32 small,.line,.note{color:#FFF6F9!important}'+
'.route32 small{opacity:.85}'+
'.err154{outline:2px solid #ff8fa8!important;outline-offset:2px}';
document.head.appendChild(st)}catch(e){}
const clean154=s=>typeof s==='string'?s.replace(/undefined在群里说了什么/g,'家人在群里说了句话').replace(/\bundefined\b/g,'对方').replace(/\bnull\b/g,'').replace(/\{[a-zA-Z]+\}/g,''):s;
// ---------- 3 占位符/备忘录/音乐方向 ----------
if(typeof pop==='function'){const o=pop;pop=function(t,h,m,b){return o(clean154(t),clean154(h),m,b)}}
if(typeof chatQuickReplies==='function'){const o=chatQuickReplies;chatQuickReplies=function(k){
 let r=o(k);try{r=(r||[]).map(x=>typeof x==='string'?clean154(x).replace(/^🙂$/,'嗯，我在听。'):x).filter(x=>x&&String(x).trim())}catch(e){}return r}}
if(typeof ecoMemo==='function'){const o=ecoMemo;ecoMemo=function(q){
 try{(g.log||[]).forEach(l=>{if(l.notes)l.notes=l.notes.filter(n=>!/一键日常|全部已读|清掉.*未读/.test(n))})}catch(e){}
 return o(q)}}
if(typeof ecoShareSong==='function'){const o=ecoShareSong;ecoShareSong=function(j){let r=o(j);
 try{let m=momState(),p=m.list[m.list.length-1];if(p){p.i=-1;p.authorCode='';p.text='我分享了歌曲《'+ECO_SONGS[j][0]+'》';p.tpl=p.text}}catch(e){}return r}}
// ---------- 1+4 大厅布局与场景拼贴 ----------
if(typeof lobby==='function'){const o=lobby;lobby=function(){
 try{if(/书店/.test(g.world||'')){g.event=(g.event||'').replace(/展场散会/g,'书店打烊').replace(/展场/g,'书店');
  g.story=(g.story||'').replace(/展场散会/g,'书店打烊').replace(/展场/g,'书店')}}catch(e){}
 let r=o();
 try{document.querySelectorAll('.rose .quick25').forEach(el=>{el.style.position='relative';el.style.zIndex=3})}catch(e){}
 return r}}
if(typeof assignment==='function'){const o=assignment;assignment=function(){
 try{if(/书店/.test(g.world||'')||/常客/.test(g.job||''))return '海边独立书店'}catch(e){}return o()}}
if(typeof profile==='function'){const o=profile;profile=function(){let h=o();
 try{let p=g.arc?.partner;let rel=p>=0?'交往中 · '+nameAt(g,p+1):(typeof current32==='function'?current32(g.arc?.focus||0):g.rel);
  h=h.replace(esc(g.rel),esc(rel))}catch(e){}return h}}
// ---------- 2 修罗场：对手冻结/预览=结算/单击 ----------
function prev154(i,f,j){
 try{let cur=town().links[i][0];
  if(typeof paceScale==='function')f=paceScale(f,cur);
  if(f>0&&typeof emoOf==='function'&&emoOf(i).fatigue>=60)f=Math.ceil(f/2);
  let tr=g.arc?.trait;
  if(tr==='magnet'&&j>0)j+=1;else if(tr==='blunt'){if(j>0)j=Math.max(0,j-1);if(f>=3)f-=1}
  else if(tr==='careerist'&&f>=4)f-=1;
  if(f>0){if(cur>=95)f=Math.min(f,1);else if(cur>=80)f=Math.ceil(f/2);
   let cap=(typeof spanDays==='function'&&spanDays()<=14)?5:4;
   let s=g.arc.favorDay153;let used=(s&&s.day===g.t)?(s.map[i]||0):0;
   f=Math.max(0,Math.min(f,cap-used))}
  f=Math.max(-8,f);j=Math.min(5,j);
  let parts=[];if(f)parts.push(nameAt(g,i+1)+'好感'+(f>0?'+':'')+f);
  if(j)parts.push(nameAt(g,i+1)+'醋意'+(j>0?'+':'')+j);
  return parts.join(' · ')}catch(e){return ''}}
window.clashPreview154=function(k){
 try{let {i,j}=town().pending;
  let a=prev154(j,[-1,2,-3][k],[-2,-4,1][k]),b=prev154(i,[0,-5,2][k],[0,3,-1][k]);
  return [a,b].filter(Boolean).join('；')||'数值不变'}catch(e){return ''}}
if(typeof encounter==='function'){const o=encounter;encounter=function(){
 try{let p=town().pending;
  if(p?.clash){if(!p.lock154)p.lock154={i:p.i,j:p.j,day:g.t};
   p.i=p.lock154.i;p.j=p.lock154.j;
   return pop('修罗场 · 同一张桌子','<p>'+esc(p.via||'')+'</p><p><small>'+esc(nameAt(g,p.i+1))+' 与 '+esc(nameAt(g,p.j+1))+' 都在等你开口。</small></p>'+
    ['把空椅子拉到身边。「都坐吧，今天说清楚。」','「我先陪你出去。」把桌上的东西交给另一个人。','「别让人家替我回答。那天是我主动约的。」']
    .map((s,k)=>cityButton(s+'<br><small>'+esc(clashPreview154(k))+'</small>','finishClash('+k+')')).join(''))}}catch(e){}
 return o()}}
if(typeof finishClash==='function'){const o=finishClash;finishClash=function(k){
 try{let p=town().pending;if(!p||p.done154)return;p.done154=true;
  if(p.lock154){p.i=p.lock154.i;p.j=p.lock154.j}}catch(e){}
 return o(k)}}
// ---------- 5 节奏：免费涨幅封顶/体力 ----------
if(typeof shiftLink==='function'){const o=shiftLink;shiftLink=function(i,f,a,j){
 try{if(f>0&&g?.arc){let cap=(typeof spanDays==='function'&&spanDays()<=14)?5:4;
  let s=g.arc.favorDay153;if(!s||s.day!==g.t)s=g.arc.favorDay153={day:g.t,map:{}};
  let used=s.map[i]||0;f=Math.max(0,Math.min(f,cap-used))}}catch(e){}
 return o(i,f,a,j)}}
if(typeof adjust25==='function'){const o=adjust25;adjust25=function(e,m,c){
 if(e<0&&e>=-3)e=Math.ceil(e/2); // 轻活动体力减半，独处不再-3
 return o(e,m,c)}}
// ---------- 6 天气冻结/角标一致/生日/创建定位 ----------
if(typeof roseClock==='function'){const o=roseClock;let cache={};
 roseClock=function(){let r=o();try{let k=g.t+'-'+today();
  if(cache.k!==k)cache={k,sky:r.sky};r={...r,sky:cache.sky}}catch(e){}return r}}
if(typeof wxUnread==='function'){wxUnread=function(){
 try{return chatUnreadTotal()+momUnread()}catch(e){return 0}}}
window.birthday154=function(){
 try{let b=(typeof ecoBirthdays==='function'?ecoBirthdays():[]).find(x=>x.day===today());
  if(b&&g.arc?.bday154!==today()){g.arc.bday154=today();
   cityNote('🎂 今天是'+b.label+'，记得送句祝福。');return b}}catch(e){}return null}
if(typeof lobby==='function'){const o=lobby;lobby=function(){birthday154();return o()}}
if(typeof validCast32==='function'){const o=validCast32;validCast32=function(){
 let r=o();try{document.querySelectorAll('.err154').forEach(e=>e.classList.remove('err154'));
  if(!r){let ids=['me','him',...Array.from({length:countNPC},(_,j)=>'n'+j+'0')];
   let seen=new Set(),bad=null;
   for(let id of ids){let v=(document.getElementById(id)?.value||'').trim();
    if(!v||seen.has(v)){bad=id;break}seen.add(v)}
   if(bad){let el=document.getElementById(bad);el?.classList.add('err154');el?.focus();
    el?.scrollIntoView({block:'center',behavior:'smooth'});
    let err=document.getElementById('err');if(err)err.textContent='这里需要填写不同的姓名，已为你定位。'}}}catch(e){}
 return r}}
window.weatherIcon154=function(sky){return /雨/.test(sky)?'🌧':/大风/.test(sky)?'💨':/多云/.test(sky)?'☁':'☀'};
})();
