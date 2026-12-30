// V66 第五阶段第一批：成就与周目继承 + 120天长线/无尽沙盒。
// 成就跨周目存独立键 tr-ach66（read('ach66')），不进单局存档；判定只读现有状态，不改各系统结算。
function ach66Store(){
 let s=null;try{s=read('ach66')}catch{}
 if(!s||typeof s!=='object')s={unlocked:{},spent:0,runs:0}
 s.unlocked??={};s.spent??=0;s.runs??=0
 return s
}
function ach66Save(s){try{save('ach66',s)}catch{}}
function ach66Metrics(){
 let m={ends:0,ach:0,day:0,partner:0,married:0,cohabit:0,divorced:0,cash:0,xp:0,study:0,rank:0,grad:0,
  crew:0,repC:0,repS:0,trips:0,attr:0,skill:0,after:0,solo:0,span:0,keepsake:0}
 try{m.ends=(read('ends')||[]).length}catch{}
 m.ach=Object.keys(ach66Store().unlocked).length
 if(!g?.arc)return m
 try{
  m.day=g.t||0;m.span=g.arc.span||0;m.partner=g.arc.partner>=0?1:0
  m.solo=g.arc.partner<0&&g.t>=14?1:0
  m.after=g.arc.after34?1:0
  m.cohabit=typeof s64State==='function'&&s64State()?.cohabit.on?1:0
  let md=typeof s65State==='function'?s65State()?.married:null
  m.married=md?.on?1:0
  m.divorced=m.ends>15||(read('ends')||[]).includes(15)?1:0
  m.cash=typeof balance==='function'?balance():0
  let l=typeof life==='function'?life():null
  if(l){m.xp=l.xp||0;m.study=l.studyXP||0;m.rank=l.rank||0;m.grad=l.graduated?1:0
   m.skill=Math.max(0,...(l.points||[0]))}
  m.crew=Math.max(0,...(g.arc.crew||[]).map(c=>c.f??0))
  let s64=typeof s64State==='function'?s64State():null
  if(s64){m.repC=s64.career||0;m.repS=s64.social||0}
  m.trips=g.arc.travel58?.count||0
  m.attr=typeof permanent==='function'?Math.max(...[0,1,2,3,4,5,6,7,8].map(i=>permanent(i))):0
  m.keepsake=g.arc.keepsake?1:0
 }catch{}
 return m
}
// [id,分类,名称,说明,指标,目标]
const ACH66=[
 ['love1','恋爱','心动信号','与任何人正式交往','partner',1],
 ['love2','恋爱','同居日常','与现任同居','cohabit',1],
 ['love3','恋爱','名分定下来','结婚','married',1],
 ['love4','恋爱','离婚后的人生','离婚后重新开始','divorced',1],
 ['love5','恋爱','后日谈','进入后日谈继续生活','after',1],
 ['solo1','独美','独自美丽','单身走过 14 天','solo',1],
 ['solo2','独美','人间清醒','点亮 3 个结局','ends',3],
 ['solo3','独美','大女主剧本','点亮 8 个结局','ends',8],
 ['solo4','独美','全图鉴','点亮全部 16 个结局','ends',16],
 ['career1','事业','职场新人','职场经验达到 60','xp',60],
 ['career2','事业','独当一面','职场经验达到 200','xp',200],
 ['career3','事业','晋升之路','职级提升 1 次','rank',1],
 ['career4','事业','事业圈有名','事业圈声望达到 30','repC',30],
 ['career5','事业','圈内大佬','事业圈声望达到 70','repC',70],
 ['study1','学业','学霸预备','学业经验达到 60','study',60],
 ['study2','学业','毕业快乐','顺利毕业','grad',1],
 ['study3','学业','学识渊博','学业经验达到 100','study',100],
 ['social1','社交','朋友撑场','一位朋友好感达到 80','crew',80],
 ['social2','社交','社交圈红人','社交圈声望达到 30','repS',30],
 ['social3','社交','雾川名媛','社交圈声望达到 70','repS',70],
 ['travel1','旅行','说走就走','完成 1 次旅行','trips',1],
 ['travel2','旅行','旅行达人','完成 5 次旅行','trips',5],
 ['travel3','旅行','环游雾川','完成 10 次旅行','trips',10],
 ['money1','收集','小有积蓄','资金达到 ¥150,000','cash',150000],
 ['money2','收集','富婆本婆','资金达到 ¥300,000','cash',300000],
 ['attr1','收集','闪闪发光','一项属性达到 90','attr',90],
 ['attr2','收集','满格人生','一项属性达到 100','attr',100],
 ['skill1','收集','技能傍身','一项技能达到 30','skill',30],
 ['skill2','收集','宗师气质','一项技能达到 60','skill',60],
 ['day1','收集','过完一个月','单局走到第 32 天','day',32],
 ['day2','收集','一个夏天','单局走到第 71 天','day',71],
 ['day3','收集','长线人生','单局走到第 120 天','day',120],
 ['keep1','收集','纪念品','带着上一周目的纪念品开局','keepsake',1],
 ['ach1','收集','成就猎人','解锁 10 个成就','ach',10],
 ['ach2','收集','成就大师','解锁 20 个成就','ach',20],
 ['ach3','收集','雾川传说','解锁 30 个成就','ach',30]
]
function ach66Check(){
 let s=ach66Store(),m=ach66Metrics(),fresh=[]
 for(let [id,cat,name,desc,key,target] of ACH66){
  if(!s.unlocked[id]&&(m[key]||0)>=target){s.unlocked[id]=Date.now();fresh.push([name,desc])}
 }
 if(fresh.length){ach66Save(s);ach66Toast(fresh)}
 return fresh
}
function ach66Toast(fresh){
 try{
  let el=document.createElement('div');el.className='ach66toast'
  el.innerHTML='<b>成就解锁</b>'+fresh.map(([n,d])=>'<span>'+esc(n)+' · '+esc(d)+'</span>').join('')
  document.body.appendChild(el)
  setTimeout(()=>el.classList.add('show'),30)
  setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.remove(),400)},3600)
 }catch{}
}
function ach66Points(){
 let s=ach66Store(),m=ach66Metrics()
 let earned=m.ends*2+Object.keys(s.unlocked).length
 return {earned,spent:s.spent||0,left:Math.max(0,earned-(s.spent||0))}
}
const INHERIT66=[
 ['none','不继承',0,'清清爽爽开新局'],
 ['attr','属性加成',3,'全属性开局 +3'],
 ['skill','技能传承',3,'全技能开局 +5'],
 ['cash','初始资金',3,'开局多 ¥30,000'],
 ['rep','声望人脉',2,'事业圈与社交圈声望各 +15'],
 ['keep','一件纪念品',1,'带上一周目的纪念品，档案可见，心情更稳']
]
let inherit66='none'
function setInherit66(k){inherit66=k;if(typeof setupRoll==='function')setupRoll()}
function ach66CreateHtml(){
 let p=ach66Points()
 return '<div class="ach66create"><b>周目继承</b><small>继承点 '+p.left+'（已点亮结局 ×2 + 已解锁成就，共 '+p.earned+'，已用 '+p.spent+'）。新开局只能选一项，确认开始时扣除。</small>'+
  '<div class="row castBar" style="flex-wrap:wrap">'+INHERIT66.map(([k,n,cost,d])=>{
   let dis=cost>p.left
   return '<button type="button" style="white-space:nowrap;width:auto;min-width:64px;padding:0 12px" aria-pressed="'+(inherit66===k)+'" '+(dis?'disabled':'')+' onclick="setInherit66(\''+k+'\')">'+n+(cost?' · '+cost+'点':'')+'</button>'
  }).join('')+'</div><small>'+esc((INHERIT66.find(x=>x[0]===inherit66)||INHERIT66[0])[3])+'</small>'+
  '<div class="row castBar" style="flex-wrap:wrap"><span>更长模式</span>'+
  [[120,'120回合长线'],[9999,'无尽沙盒']].map(([n,t])=>'<button type="button" style="white-space:nowrap;width:auto;padding:0 12px" aria-pressed="'+(typeof span32!=='undefined'&&span32===n)+'" onclick="setSpan32('+n+')">'+t+'</button>').join('')+
  '</div><small>120 回合长线：主线节点更稀疏，好感涨得更慢。无尽沙盒：没有终场，像后日谈一样无限推进日子，随时可看本局总结。旧 14/32/71 不变。</small></div>'
}
function ach66ApplyInherit(){
 if(!g?.arc||g.arc.inheritApplied)return
 g.arc.inheritApplied=inherit66
 if(inherit66==='none')return
 let opt=INHERIT66.find(x=>x[0]===inherit66);if(!opt)return
 let p=ach66Points();if(opt[2]>p.left)return
 let s=ach66Store();s.spent=(s.spent||0)+opt[2];s.runs=(s.runs||0)+1;ach66Save(s)
 try{
  if(inherit66==='attr'&&typeof town==='function')town().base=town().base.map(v=>Math.min(100,v+3))
  if(inherit66==='skill'&&typeof life==='function')life().points=life().points.map(v=>v+5)
  if(inherit66==='cash'&&typeof post==='function')post(30000,'周目继承 · 初始资金')
  if(inherit66==='rep'&&typeof s64State==='function'){let r=s64State();if(r){r.career=Math.min(100,(r.career||0)+15);r.social=Math.min(100,(r.social||0)+15)}}
  if(inherit66==='keep'){g.arc.keepsake='上一周目的纪念品';if(typeof daily==='function')daily().mood=Math.min(100,(daily().mood||80)+10)}
  if(typeof cityNote==='function')cityNote('周目继承生效：'+opt[1]+'（'+opt[3]+'）。')
 }catch{}
}
function ach66Page(){
 ach66Check()
 let s=ach66Store(),m=ach66Metrics(),p=ach66Points()
 let cats=[...new Set(ACH66.map(a=>a[1]))]
 let html='<p>已解锁 <b>'+Object.keys(s.unlocked).length+' / '+ACH66.length+'</b> · 继承点 <b>'+p.left+'</b>（结局 ×2 + 成就，共 '+p.earned+'，已用 '+p.spent+'）</p>'+
  '<progress aria-label="成就进度" max="'+ACH66.length+'" value="'+Object.keys(s.unlocked).length+'" style="width:100%"></progress>'+
  '<small>成就跨周目保留，不进单局存档。新开局在创建页选一项继承：属性、技能、资金、声望或纪念品。</small>'
 for(let cat of cats){
  html+='<h3>'+cat+'</h3><div class="ach66grid">'+ACH66.filter(a=>a[1]===cat).map(([id,,name,desc,key,target])=>{
   let on=!!s.unlocked[id],cur=Math.min(m[key]||0,target)
   return '<article class="ach66card'+(on?' on':'')+'"><b>'+(on?'★ ':'☆ ')+esc(name)+'</b><small>'+esc(desc)+'</small>'+
    '<progress aria-label="'+esc(name)+'进度" max="'+target+'" value="'+cur+'"></progress><small>'+cur.toLocaleString()+' / '+target.toLocaleString()+(on?' · 已解锁':'')+'</small></article>'
  }).join('')+'</div>'
 }
 pop('成就 · 周目继承',html,null,true)
}
// 挂载：创建页继承/长线、档案与图鉴入口、大厅判定、开局继承结算
if(typeof castControls32==='function'){
 const ach66OrigCast=castControls32
 castControls32=function(){return ach66OrigCast()+ach66CreateHtml()}
}
const ach66OrigPop=pop
pop=function(t,h,music,bare){
 try{
  if(typeof h==='string'){
   if(t==='主控档案'&&!h.includes('ach66Page')){
    let s=ach66Store()
    let card='<div class="s64card"><b>成就</b><span class="s64word">'+Object.keys(s.unlocked).length+' / '+ACH66.length+'</span><small>继承点 '+ach66Points().left+' · 跨周目保留</small></div>'+
     cityButton('成就 · 周目继承','ach66Page()')+
     (g?.arc?.keepsake?'<small>纪念品：'+esc(g.arc.keepsake)+'</small>':'')
    h=h.replace('<h3>我的情绪</h3>',card+'<h3>我的情绪</h3>')
   }
   if(t==='结局图鉴'&&!h.includes('ach66Page'))
    h=h.replace('</section>',cityButton('成就 · 周目继承','ach66Page()')+'</section>')
  }
 }catch{}
 return ach66OrigPop(t,h,music,bare)
}
const ach66OrigLobby=lobby
lobby=function(){
 let r=ach66OrigLobby()
 try{ach66ApplyInherit();ach66Check()}catch{}
 return r
}
