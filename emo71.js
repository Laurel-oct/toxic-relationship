// V71 情感引擎 11 维 + 双向依恋 9 组合 + 长期记忆双重解读。
// 复用现有结算：好感/占有/嫉妒 links、依赖 need、信任 trust、不安/怨恨 toxic57 派生层；
// 新增执着/伤害累积/真实暴露/疏离为事件驱动派生层，不推翻任何原数值。女本位：解读与选择权在主控。
function emo71State(){
 if(!g?.arc)return null
 let s=g.arc.emo71&&typeof g.arc.emo71==='object'?g.arc.emo71:{}
 s.per=s.per&&typeof s.per==='object'?s.per:{}
 s.mem=Array.isArray(s.mem)?s.mem:[]
 s.beh=s.beh&&typeof s.beh==='object'?s.beh:{anx:0,avoid:0}
 s.day=Number.isFinite(s.day)?s.day:0
 g.arc.emo71=s;return s}
const emo71Clamp=v=>Math.max(0,Math.min(100,Math.round(v||0)))
function emo71Per(i){
 let s=emo71State(),r=g.arc.roles[i],l=town().links[i]||[0,0,0],p=toxic57Params(i)
 if(!s.per[i])s.per[i]={
  obsess:emo71Clamp(r.need*.4+l[2]*.4+l[0]*.2),
  hurt:emo71Clamp(((g.v&&g.v[2])||0)*.7+p.resent*.4),
  expose:emo71Clamp(p.secretExp*.8+l[1]*.2),
  alien:emo71Clamp(p.fatigue*.5+(100-l[0])*.3),
  cool:{}}
 return s.per[i]}
// 11 维全量：好感/执着/占有/依赖/信任/不安/嫉妒/怨恨/伤害累积/真实暴露/疏离
function emo71Dims(i){
 let l=town().links[i]||[0,0,0],p=toxic57Params(i),e=emo71Per(i),r=g.arc.roles[i]
 return {aff:l[0],obsess:e.obsess,possess:l[2],depend:r.need,trust:r.trust,
  insecure:p.insecure,jealous:l[2],resent:p.resent,hurt:e.hurt,expose:e.expose,alien:e.alien}}
const EMO71_LABELS=[['aff','好感',['平淡','心动','深爱']],['obsess','执着',['放得下','放不下','非你不可']],
 ['possess','占有',['大方','在意','查岗成瘾']],['depend','依赖',['克制','黏人','离不开你']],
 ['trust','信任',['防备','半信半疑','全然信任']],['insecure','不安',['安稳','患得患失','随时怕失去你']],
 ['jealous','嫉妒',['大方','吃醋','醋意翻涌']],['resent','怨恨',['没有积怨','有旧账','怨气很重']],
 ['hurt','伤害累积',['没受过伤','有旧伤','伤痕累累']],['expose','真实暴露',['藏得住','有迹可循','快瞒不住了']],
 ['alien','疏离',['亲近','有点远','正在远离']]]
function emo71Word(v,w){return v>=70?w[2]:v>=40?w[1]:w[0]}
// 双向依恋：主控创建可选（g.att），缺失时按行为推断；对方按角色 style
function emo71MyAttach(){
 if(g.att&&['焦虑型','回避型','混合型'].includes(g.att))return g.att
 let b=emo71State().beh
 if(b.anx>b.avoid+2)return'焦虑型'
 if(b.avoid>b.anx+2)return'回避型'
 return'混合型'}
function emo71HisAttach(i){
 let r=g.arc.roles[i]
 if(i===0&&g.ha&&['焦虑型','回避型','混合型'].includes(g.ha))return g.ha
 return['焦虑型','回避型','混合型'].includes(r.style)?r.style:'混合型'}
const EMO71_COMBO={
 '焦虑型×焦虑型':['双向索取','都怕失去，消息秒回也秒吵，临界点低、和好也快'],
 '焦虑型×回避型':['追逃拉扯','你越追他越退，试探与冷处理交替，秘密最容易在拉扯里露头'],
 '焦虑型×混合型':['忽明忽暗','他时近时远，你的不安被反复点燃又被哄好'],
 '回避型×焦虑型':['被追着跑','他越索取你越想退，你的冷静会被他读成不在乎'],
 '回避型×回避型':['双双克制','谁都不先开口，表面平静、暗流最深，爆发时最决绝'],
 '回避型×混合型':['慢热试探','靠近靠细节累积，信任涨得慢但稳'],
 '混合型×焦虑型':['稳住他','你能接住他的不安，但接久了也会累'],
 '混合型×回避型':['撬开他的壳','你进他退半步，真实暴露全靠耐心'],
 '混合型×混合型':['势均力敌','拉扯有来有回，谁先认真谁先输半步']}
function emo71Combo(i){
 let k=emo71MyAttach()+'×'+emo71HisAttach(i)
 return {key:k,name:(EMO71_COMBO[k]||[])[0]||'势均力敌',desc:(EMO71_COMBO[k]||[])[1]||''}}
// 组合影响事件权重：追逃/双索取更易触发阈值事件，双克制更晚但更重
function emo71Weight(i){
 let k=emo71Combo(i).key
 return {'焦虑型×焦虑型':1.3,'焦虑型×回避型':1.25,'回避型×焦虑型':1.2,'回避型×回避型':.8}[k]||1}
// 组合状态判定（同好感、异状态）
function emo71ComboState(i){
 let d=emo71Dims(i)
 if(d.aff>=70&&d.trust<40)return{type:'deepNoTrust',label:'深爱但不信任'}
 if(d.obsess>=d.aff+20&&d.obsess>=55)return{type:'obsessOver',label:'执着大于爱情'}
 if(d.alien>=60||(d.aff>=50&&toxic57Params(i).fatigue>=65))return{type:'givingUp',label:'深爱但正在放弃'}
 if(d.hurt>=65&&d.resent>=50)return{type:'hurtDeep',label:'爱恨同源'}
 if(d.expose>=75&&d.trust>=55)return{type:'exposed',label:'真实快藏不住了'}
 return null}
const EMO71_LINES={
 deepNoTrust:'我爱你，这点不用怀疑。但你刚才去哪了、和谁、为什么没回——我还是想知道。',
 obsessOver:'我知道这样不正常。可我就是……没办法把你当普通人看。',
 givingUp:'没事。你忙你的吧。我最近……好像没那么想找你了。',
 hurtDeep:'你对我的好我都记得。你伤我的，我也一笔没忘。',
 exposed:'有些话我藏了很久。再藏下去，我怕连我自己都信了。'}
function emo71Record(i,text){
 let s=emo71State(),c=emo71Combo(i)
 s.mem.push({day:g.t,i,text,
  mine:'你当时理解的是：他'+({deepNoTrust:'爱你，却不肯信你',obsessOver:'放不下你，哪怕不健康',givingUp:'在慢慢收回他的心',hurtDeep:'爱与怨一起记着',exposed:'快要把真心摊开'}[emo71ComboState(i)?.type]||'心里有话没说完')+'。',
  hidden:'他的隐藏心理（'+c.name+'）：'+({焦虑型:'他怕的不是你走，是你走的时候他不在场，所以先把话说重。',回避型:'他退开不是不在乎，是怕被看穿后连退路都没有。',混合型:'他进退都在试探你的底线，认真了，又怕认真错了人。'}[emo71HisAttach(i)]),
  unlocked:false})
 s.mem=s.mem.slice(-40)}
// V71 删无尽沙盒：已开沙盒存档（span 9999）自动转后日谈式无限推进，不丢档不报错
function emo71ConvertSandbox(){
 try{if(g?.arc&&g.arc.span===9999&&!g.arc.after34){
  g.arc.after34={turn:g.t||1,id:g.end??0,again:true,lit:g.end!=null?[g.end]:[],recent:[],lastNode:0,notice:'无尽沙盒已并入后日谈，日子照常无限延续。'}
  g.done=false;try{save(0,g)}catch{}}}catch{}}
function emo71Tick(){
 emo71ConvertSandbox()
 if(!g?.arc||!g.t)return[]
 let s=emo71State();if(!s||s.day>=g.t)return[]
 s.day=g.t;let fired=[]
 g.arc.roles.forEach((r,i)=>{
  if(!r.male)return
  let e=emo71Per(i),l=town().links[i]||[0,0,0],p=toxic57Params(i)
  // 派生层向目标缓慢漂移，各维速率不同——不同步增长
  let drift=(k,target,rate)=>{e[k]=emo71Clamp(e[k]+Math.max(-rate,Math.min(rate,target-e[k])))}
  drift('obsess',r.need*.4+l[2]*.4+l[0]*.2,3)
  drift('hurt',p.resent*.6+p.fatigue*.3,2)
  drift('expose',p.secretExp*.8+l[1]*.2,4)
  drift('alien',p.fatigue*.5+(100-l[0])*.3,2)
  let st=emo71ComboState(i)
  if(!st||g.t<2)return
  if(g.t-(e.cool[st.type]||-99)<paceWin(4))return
  if(bgSeed(7100+i*7+g.t)>0.75*emo71Weight(i))return
  e.cool[st.type]=g.t
  let name=nameAt(g,i+1)
  chatPush(chatKeyPrivate(i),{from:i,name,text:EMO71_LINES[st.type],readByMe:false})
  tagMemory(i,'emo71','情感引擎 · '+st.label,2)
  emo71Record(i,st.label+'：'+EMO71_LINES[st.type])
  if(st.type==='givingUp')toxic57Shift(i,{insecure:3})
  if(st.type==='exposed')toxic57Shift(i,{secretExp:5})
  fired.push({i,type:st.type})})
 try{save(0,g)}catch{}
 return fired}
const emo71OrigBgTick=bgTick;
bgTick=function(){let r=emo71OrigBgTick();try{emo71Tick()}catch{}return r};
// 行为推断依恋：冷处理/躲避记回避，承诺/追问记焦虑
if(typeof tagMemory==='function'){
 const emo71OrigTag=tagMemory;
 tagMemory=function(i,kind,text,w){
  try{let b=emo71State().beh
   if(['cold','dodge'].includes(kind))b.avoid++
   if(['promise','toxic57','emo71'].includes(kind))b.anx++}catch{}
  return emo71OrigTag(i,kind,text,w)}}
// 档案：11 维 + 依恋组合 + 双重解读（他记得的事扩展）
function emo71Html(i){
 if(!g.arc.roles[i]?.male)return''
 let d=emo71Dims(i),c=emo71Combo(i),st=emo71ComboState(i),s=emo71State()
 let rows=EMO71_LABELS.map(([k,label,words])=>
  '<p><small>'+label+' · '+emo71Word(d[k],words)+' '+Math.round(d[k])+'/100</small></p>').join('')
 let mem=s.mem.filter(m=>m.i===i).slice(-5).reverse()
 let unlock=d.expose>=70||g.done
 let memHtml=mem.length?'<h3>他记得的事 · 双重解读</h3>'+mem.map(m=>
  '<p><small>第 '+m.day+' 天 · '+esc(m.text)+'<br>'+esc(m.mine)+'<br>'+
  (unlock||m.unlocked?esc(m.hidden):'他的隐藏心理：🔒 秘密真相揭露或结局回顾时解锁')+'</small></p>').join(''):''
 return '<h3>情感引擎 · 11 维</h3><small>完整档案看状态词 + 精确数值，平时界面只显示状态词。11 维不同步增长：深爱也可能不信任，执着也可能大于爱情。</small>'+
  rows+'<p><small>双向依恋 · '+esc(c.key)+'「'+esc(c.name)+'」'+esc(c.desc)+'</small></p>'+
  (st?'<p><small>当前组合状态：'+esc(st.label)+'</small></p>':'')+memHtml}
const emo71OrigRiverProfile=riverProfile;
riverProfile=function(i){return emo71OrigRiverProfile(i)+emo71Html(i)};
// 结局倾向（不剧透结局名与来源）
function emo71Tendency(){
 if(!g?.arc)return''
 let best=null
 g.arc.roles.forEach((r,i)=>{if(!r.male)return;let d=emo71Dims(i)
  if(!best||d.aff>best.d.aff)best={i,d}})
 if(!best)return''
 let d=best.d,name=nameAt(g,best.i+1),t
 if(d.alien>=60||d.hurt>=70)t='体面退场或爱已耗尽的方向在变重'
 else if(d.obsess>=70&&d.trust<45)t='病态共生、无法戒断的方向在变重'
 else if(d.aff>=70&&d.trust>=60&&d.expose>=55)t='真实相对、把话说开的方向在变重'
 else if(d.aff>=55)t='关系还在拉扯，走向未定'
 else t='独自美丽的方向在变重'
 return '<p><small>当前倾向（只看方向，不剧透结局）：与 '+esc(name)+' 的关系，'+t+'。11 维数值在人物档案里看。</small></p>'}
const emo71OrigAlbum=album;
album=function(y=0,filter=0){
 let r=emo71OrigAlbum(y,filter)
 try{let m=document.getElementById('modal'),sec=m&&m.querySelector('section')
  if(sec&&g?.arc)sec.insertAdjacentHTML('afterbegin',emo71Tendency())}catch{}
 return r};
