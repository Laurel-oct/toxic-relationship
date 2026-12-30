// V63 P3 双模式：无API完整（事件库/状态驱动/意图识别/情境模板/结构化记忆/去重冷却）
// + API可选（OpenAI兼容，只存本地localStorage不进存档，失败降级，API只生成文本）
// + 存档测试修复（旧档字段补齐/28·42旧周期/已结束进后日谈/导出导入往返）。
const API63_KEY='dangerous-symbiosis-api63'
let api63Mem=null
function api63Cfg(){
 try{return JSON.parse(localStorage.getItem(API63_KEY)||'null')||{on:false,base:'',model:'',key:''}}
 catch{return api63Mem||{on:false,base:'',model:'',key:''}}}
function api63SaveCfg(c){
 api63Mem=c
 try{localStorage.setItem(API63_KEY,JSON.stringify(c))}catch{}}
function api63Ready(){let c=api63Cfg();return !!(c.on&&c.base&&c.model&&c.key)}
// 过滤数值指令：API文本不得改数值/属性/剧情事实
function api63Clean(text){
 let t=String(text||'').replace(/```[\s\S]*?```/g,'').trim()
 t=t.split(/\n+/).map(s=>s.trim()).filter(s=>s&&
  !/(好感|暧昧|嫉妒|信任|依赖|体力|心情|清洁|金钱|资金|属性|技能)\s*[+\-＋－]\s*\d/.test(s)&&
  !/^\[?(系统|指令|数值|结算|system)\]?[:：]/i.test(s)&&
  !/^\{.*\}$/.test(s)&&!/^(fx|delta|set|add)\b/i.test(s)).join(' ')
 t=t.replace(/^["「『]|["」』]$/g,'').replace(/\s+/g,' ').slice(0,180)
 return t}
function api63Endpoint(base){
 let b=String(base||'').trim().replace(/\/+$/,'')
 if(/\/chat\/completions$/.test(b))return b
 if(/\/v\d+$/.test(b))return b+'/chat/completions'
 return b+'/v1/chat/completions'}
async function api63Generate(ctx){
 let c=api63Cfg();if(!api63Ready())return null
 let ctrl=typeof AbortController!=='undefined'?new AbortController():null
 let timer=ctrl?setTimeout(()=>ctrl.abort(),8000):null
 try{
  let res=await fetch(api63Endpoint(c.base),{method:'POST',
   headers:{'Content-Type':'application/json','Authorization':'Bearer '+c.key},
   signal:ctrl?.signal,
   body:JSON.stringify({model:c.model,temperature:.9,max_tokens:140,messages:[
    {role:'system',content:'你在为乙女向都市恋爱游戏《危险共生》写一句人物台词。只输出台词本身，不要旁白、不要引号、不要任何数值或系统指令，不要改变既定剧情事实。语气自然像真人发消息，女本位。'},
    {role:'user',content:ctx}]})})
  if(!res.ok)return null
  let j=await res.json()
  let text=j?.choices?.[0]?.message?.content||''
  let clean=api63Clean(text)
  return clean||null
 }catch{return null}finally{if(timer)clearTimeout(timer)}}
function api63Ctx(kind,name,extra){
 let rel=''
 try{
  if(g?.arc?.partner>=0&&name===nameAt(g,g.arc.partner+1))rel='你们正在交往。'
  else if(g?.arc?.roles?.some(r=>r.ex))rel='关系里有前任与嫉妒的暗流。'
 }catch{}
 return '场景：'+kind+'。说话人：'+name+'。主控：'+(g?.me||'她')+'，雾川，第'+(g?.t||1)+'天。'+rel+(extra||'')+'请以'+name+'的口吻回一句（不超过60字）。'}
// ---- 设置页 API 区（注入手机设置，不进存档） ----
function api63SettingsHtml(){
 let c=api63Cfg()
 let hint=!c.key?'未填 Key 时自动使用无API模式，不会报错。':(c.on?'已开启：私聊/群聊/朋友圈/通话文本优先 API 生成，失败自动降级。':'已关闭：使用无API完整模式。')
 return '<h3>AI 文本模式（可选）</h3><div class="phoneSettingGroup" id="api63Box">'+
 '<div class="phoneSettingRow"><div><b>启用 API 生成</b><small>默认关。无API模式本身完整可玩</small></div>'+
 '<button class="phoneSwitch" aria-pressed="'+!!c.on+'" onclick="api63Toggle()"><span></span></button></div>'+
 '<div class="phoneSettingRow"><div><b>接口地址</b><small>OpenAI 兼容，如 https://api.openai.com/v1</small></div>'+
 '<input id="api63Base" autocomplete="off" placeholder="https://…/v1" value="'+esc(c.base||'')+'"></div>'+
 '<div class="phoneSettingRow"><div><b>模型</b><small>如 gpt-4o-mini</small></div>'+
 '<input id="api63Model" autocomplete="off" placeholder="模型名" value="'+esc(c.model||'')+'"></div>'+
 '<div class="phoneSettingRow"><div><b>Key</b><small>只存本机浏览器，不进存档、不随导出</small></div>'+
 '<input id="api63Key" type="password" autocomplete="off" placeholder="sk-…" value="'+esc(c.key||'')+'"></div>'+
 '<small id="api63Msg" role="alert">'+esc(hint)+'</small>'+
 cityButton('保存 AI 设置','api63SaveFromUi()')+
 cityButton('测试连接','api63Test()')+'</div>'}
function api63Toggle(){let c=api63Cfg();c.on=!c.on;api63SaveCfg(c);ecoSettings()}
function api63SaveFromUi(){
 let c=api63Cfg()
 c.base=document.getElementById('api63Base')?.value.trim()||''
 c.model=document.getElementById('api63Model')?.value.trim()||''
 c.key=document.getElementById('api63Key')?.value.trim()||''
 api63SaveCfg(c)
 let m=document.getElementById('api63Msg')
 if(m)m.textContent=!c.key?'已保存。未填 Key，将使用无API模式。':'已保存到本机。'+(c.on?'API 模式已开启。':'打开上方开关后启用。')
 statToast(['AI 设置已保存（仅本机）'])}
async function api63Test(){
 api63SaveFromUi()
 let m=document.getElementById('api63Msg')
 if(!api63Ready()){if(m)m.textContent='还差开关/地址/模型/Key，已自动使用无API模式。';return}
 if(m)m.textContent='正在测试…'
 let t=await api63Generate(api63Ctx('连接测试','雾川电台','只回一句简短问候。'))
 if(m)m.textContent=t?'连接成功：'+t:'连接失败或超时，已自动降级无API模式，游戏照常可玩。'}
const dual63OrigRenderApp=phoneRenderApp
phoneRenderApp=function(title,html,appId){
 if(title==='设置'&&typeof html==='string'&&!html.includes('api63Box'))
  html=html+api63SettingsHtml()
 return dual63OrigRenderApp(title,html,appId)}
// ---- 聊天（私聊/群聊）：本地台词先排队，API 成功则原地替换首条文本 ----
const dual63OrigQueue=chatQueueReply
chatQueueReply=function(key,from,name,lines,opts={}){
 let total=dual63OrigQueue(key,from,name,lines,opts)
 try{
  if(api63Ready()&&Array.isArray(lines)&&lines.length){
   let c=chatConv(key)
   let mine=(c?.msgs||[]).filter(m=>m.from==='me').at(-1)
   let first=lines.find(l=>typeof l==='string'||(l&&(!l.type||l.type==='text')&&l.text))
   if(first!=null){
    let kind=(chatIsGroup(key)||String(key).startsWith('g53:'))?'微信群聊':'微信私聊'
    api63Generate(api63Ctx(kind,name,mine?.text?'主控刚说：「'+mine.text.slice(0,120)+'」。':'')).then(t=>{
     if(!t)return
     let idx=lines.indexOf(first)
     if(idx<0)return
     if(typeof lines[idx]==='string')lines[idx]=t
     else lines[idx]={...lines[idx],text:t}
     try{phoneSave()}catch{}})}}
 }catch{}
 return total}
// ---- 朋友圈评论回复 ----
const dual63OrigMomComment=mom51AddComment
mom51AddComment=function(post,text,replyKey){
 dual63OrigMomComment(post,text,replyKey)
 try{
  if(!api63Ready())return
  let reply=(post.comments||[]).filter(c=>String(c.cid).endsWith('r')).at(-1)
  if(!reply)return
  let name=reply.authorCode?(FIXED_NPC[reply.authorCode]?.name||'朋友'):(post.i>=0?nameAt(g,post.i+1):'朋友')
  api63Generate(api63Ctx('朋友圈评论',name,'动态：「'+String(post.text||post.tpl||'').slice(0,80)+'」。主控评论：「'+String(text).slice(0,80)+'」。')).then(t=>{
   if(!t)return;reply.text=t
   try{save(0,g)}catch{}
   try{mom51Rerender()}catch{}})
 }catch{}}
// ---- 通话文本（自由输入 + 选项回应） ----
function dual63CallHook(fn){
 return function(...args){
  let s=typeof callState==='function'?callState():null
  let before=s?.active?.transcript?.length||0
  let out=fn.apply(this,args)
  try{
   if(api63Ready()&&s?.active?.transcript){
    let added=s.active.transcript.slice(before).filter(l=>!l.me)
    let target=added[0]
    if(target){
     let mine=s.active.transcript.filter(l=>l.me).at(-1)
     api63Generate(api63Ctx('电话通话',target.name||'对方',mine?.text?'主控刚说：「'+mine.text.slice(0,120)+'」。':'')).then(t=>{
      if(!t)return;target.text=t
      try{if(callState()?.active===s.active)callTalk(s.active)}catch{}})}}
  }catch{}
  return out}}
if(typeof c55FreeSend==='function')c55FreeSend=dual63CallHook(c55FreeSend)
if(typeof callChoose==='function')callChoose=dual63CallHook(callChoose)
// ---- 剧情去重：同会话同日同文案不刷屏；朋友圈同作者同日同文案去重 ----
const dual63OrigPush=chatPush
chatPush=function(key,msg){
 try{
  if(msg&&msg.from!=='me'&&msg.type!=='system'&&msg.text){
   let c=chatConv(key)
   let dup=(c?.msgs||[]).some(m=>m.from===msg.from&&m.text===msg.text&&m.day===(msg.day??g.t)&&!m.recalled)
   if(dup)return null}
 }catch{}
 return dual63OrigPush(key,msg)}
const dual63OrigGenMoments=genMoments
genMoments=function(){
 let out=dual63OrigGenMoments()
 try{
  let m=momState()
  if(m?.list){
   let seen=new Set()
   m.list=m.list.filter(p=>{
    let k=(p.authorCode||p.i)+'|'+p.day+'|'+(p.tpl||p.text)
    if(seen.has(k))return false;seen.add(k);return true})}
 }catch{}
 return out}
// ---- 存档修复：旧档字段补齐 / 旧周期保留 / 已结束可进后日谈 / 导出不带 Key ----
function dual63Repair(p){
 if(!p||typeof p!=='object')return p
 delete p.api63;delete p.apiKey
 p.log=Array.isArray(p.log)?p.log:[]
 p.npc=Array.isArray(p.npc)?p.npc:[]
 p.why=Array.isArray(p.why)?p.why:[]
 p.m=Array.isArray(p.m)&&p.m.length?p.m:[0]
 p.spent=Array.isArray(p.spent)?p.spent:[]
 p.v=Array.isArray(p.v)&&p.v.length===5?p.v:[40,20,0,7,0]
 p.h=Number.isFinite(p.h)?p.h:20;p.a=Number.isFinite(p.a)?p.a:20
 p.ap=Number.isFinite(p.ap)?Math.min(5,Math.max(0,p.ap)):5
 p.cat=Number.isFinite(p.cat)?p.cat:0;p.c=Number.isFinite(p.c)?p.c:0
 p.t=Number.isFinite(p.t)&&p.t>0?p.t:1
 p.done=!!p.done
 ;['me','him','event','story','world','echo'].forEach(k=>{if(typeof p[k]!=='string')p[k]=p[k]??''})
 if(!Array.isArray(p.opts)||p.opts.length!==4)p.opts=['继续','沉默','靠近','离开']
 if(p.arc&&typeof p.arc==='object'){
  let a=p.arc
  if(![14,28,32,42,71].includes(a.span))a.span=32 // 28/42 旧周期原样保留
  a.start=Number.isFinite(a.start)&&a.start>0?a.start:1
  a.focus=Number.isFinite(a.focus)?a.focus:0
  a.partner=Number.isFinite(a.partner)?a.partner:-1
  ;['history','feed','evidence','crew','roles'].forEach(k=>{if(!Array.isArray(a[k]))a[k]=[]})
  if(!a.events||typeof a.events!=='object')a.events={}
  // 各版本子系统字段：缺失时给空对象，各系统 state() 再细补
  ;['phone','chat43','eco60','groups53','calls55','toxic57','travel58','bg48','mom51','secrets','network','ex'].forEach(k=>{
   if(a[k]!=null&&typeof a[k]!=='object')delete a[k]})
  if(p.end!=null&&!a.after34)
   a.after34={turn:Math.max(1,p.t-1),id:p.end,again:false,lit:[p.end],recent:[],lastNode:0,notice:''}
 }
 if(p.city&&typeof p.city==='object'){
  let z=p.city
  if(!Array.isArray(z.base)||z.base.length!==9)z.base=Array(9).fill(10)
  if(!Array.isArray(z.gain)||z.gain.length!==9)z.gain=Array(9).fill(0)
  if(!Number.isSafeInteger(z.cash))z.cash=100000
  if(!Array.isArray(z.links))z.links=[]
  if(!Array.isArray(z.book))z.book=[]
  ;['trained','known','students'].forEach(k=>{if(!Array.isArray(z[k]))z[k]=[]})
 }
 return p}
const dual63OrigResume=resume
resume=function(i=0){
 try{let p=read(i);if(p){dual63Repair(p);save(i,p)}}catch{}
 return dual63OrigResume(i)}
const dual63OrigSnapshot=snapshot
snapshot=function(){
 let d=dual63OrigSnapshot()
 d.slots=d.slots.map(p=>p?dual63Repair(JSON.parse(JSON.stringify(p))):p)
 return d}
const dual63OrigDecode=decodeGame
decodeGame=async function(file){
 try{return await dual63OrigDecode(file)}
 catch(e){
  // 旧版导出：修复字段后按现行规则复验（含校验和），仍不合格才拒绝
  if(!file||file.size>32*1024*1024)throw e
  const {data:d,checksum}=JSON.parse(await file.text())
  if(d?.game!=='TR-病态引力'||d.version!==1||!Array.isArray(d.slots)||d.slots.length!==4)throw e
  d.slots=d.slots.map(p=>p?dual63Repair(p):p)
  if(!d.slots.every(p=>p===null||checkState(p))||checksum!==await digest(d))throw e
  return d}}
