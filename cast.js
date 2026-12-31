// 各人保留原有的城市联系人序号。0 为第一位心动对象，随后是嫉妒对象、其他心动对象。
let leadCount32=2,span32=32,extras32=[],npcConfess32=true,npcBreakup32=true,npcEx32=true,script32='classic',trait32='random'
// 开局剧本与命运特质（第二阶段收尾）：每个剧本真实改初始数值/关系网/前任时点/专属私信；
// 特质每局随机或自选一个，都有收益面与代价面，不做强度分级。旧存档默认 classic + 无特质。
const openingScripts={
 classic:{name:'雾川日常',desc:'现有开局，数值按你填的关系现阶段生成。'},
 reunion:{name:'雨夜重逢',desc:'与心动对象旧识重逢：好感信任高，但旧伤也在，前任来得更早。'},
 newcomer:{name:'新城初到',desc:'陌生人开局：数值低、醋意低，城市动态线索多，前任来得晚。'},
 shura:{name:'修罗场开局',desc:'多人好感均衡、醋意高，关系网一开始就剑拔弩张。'},
 career:{name:'事业优先',desc:'学业职业经验高、信任稳，但感情慢热，前任来得晚。'}}
const fateTraits={
 magnet:{name:'招醋体质',desc:'暧昧涨得快，醋意也涨得快。'},
 blunt:{name:'情感迟钝',desc:'醋意涨得慢，好感也涨得慢。'},
 grudge:{name:'记仇',desc:'酸事记得更深，甜事也记得更牢。'},
 careerist:{name:'事业狂',desc:'开局职业经验高，大幅好感增益打折。'},
 oldlove:{name:'旧情难忘',desc:'前任更早回来且余情更浓，其他人起步稍低。'},
 social:{name:'社交名流',desc:'朋友与关系网更热络，醋意起步更高。'}}
function scriptName(k){return openingScripts[k]?.name||openingScripts.classic.name}
function traitName(k){return fateTraits[k]?.name||'无特质'}
const motives32={
 男:['暗恋你，嫉妒你在意的他','正在追求你，和他公开较劲','你的前任，想和你复合','你对他有好感，他还在观望','你们彼此动心，谁也没挑明'],
 女:['暗恋他，嫉妒他偏爱你','正在追求他，公开与你竞争','他的前任，想和他复合','他对她动过心，她没有回应','同圈对手，介意你的优先权']
}
const castHints32={
 男:['会先用朋友的身份替你留位置。','会当着另一人的面正式邀你。','旧约还在，可以重新谈复合。','他会先问你是不是只想让别人吃醋。','他在等你先承认，那晚的默契算什么。'],
 女:['她知道一些你没听过的旧事。','她会自己去邀约，也可能与你交换线索。','她仍留着一份旧日约定。','他曾向她示好，她不愿被当成假想敌。','她争的是机会和署名，可以与你合作。']
}
const leadTies32=['旧识重逢','暧昧未明','主动追求你','分手后重逢','刚认识']
function resetCast32(){leadCount32=2;span32=32;extras32=[];countNPC=1;npcConfess32=true;npcBreakup32=true;npcEx32=true;script32='classic';trait32='random'}
function setScript32(k){script32=k;setupRoll()}
function setTrait32(k){trait32=k;setupRoll()}
function setBond32(k,v){if(k===2)npcEx32=!!v;else if(k)npcBreakup32=!!v;else npcConfess32=!!v;setupRoll()}
function castControls32(){
 let bar=(s,a,sel,fn,unit)=>'<div class="countbar"><span>'+s+'</span>'+a.map(n=>'<button type="button" style="white-space:nowrap" aria-pressed="'+(n===sel)+'" onclick="'+fn+'('+n+')">'+n+unit+'</button>').join('')+'</div>'
 let tog=(s,sel,k)=>'<div class="countbar"><span>'+s+'</span>'+[[1,'开'],[0,'关']].map(([v,t])=>'<button type="button" style="white-space:nowrap" aria-pressed="'+(sel===!!v)+'" onclick="setBond32('+k+','+v+')">'+t+'</button>').join('')+'</div>'
 let pick=(label,obj,sel,fn)=>'<div class="countbar" style="flex-wrap:wrap"><span>'+label+'</span>'+Object.entries(obj).map(([k,v])=>'<button type="button" style="white-space:nowrap;width:auto;min-width:64px;padding:0 12px" aria-pressed="'+(k===sel)+'" onclick="'+fn+'(\''+k+'\')">'+v.name+'</button>').join('')+'</div>'
 let traitPick='<div class="countbar" style="flex-wrap:wrap"><span>命运特质</span>'+[['random','随机'],...Object.entries(fateTraits).map(([k,v])=>[k,v.name]),['none','无特质']].map(([k,t])=>'<button type="button" style="white-space:nowrap;width:auto;min-width:64px;padding:0 12px" aria-pressed="'+(k===trait32)+'" onclick="setTrait32(\''+k+'\')">'+t+'</button>').join('')+'</div>'
 return '<div class="ach66create"><div class="row castBar">'+bar('心动对象',[1,2,3],leadCount32,'setLeads32','人')+'</div><div class="row castBar">'+bar('嫉妒对象',[1,2,3],countNPC,'setCount','人')+'</div></div><div class="row castBar">'+bar('篇幅',[14,32,71],span32,'setSpan32','回合')+'</div><small>14 回合速通：适合快速看结局、刷图鉴。32 回合标准（推荐）：拉扯与和好都有空间。71 回合沉浸：一个夏天的长度，关系会完整走过交往、危机与前任。长档好感涨得更慢，事件间隔更宽。</small><div class="row castBar" style="flex-wrap:wrap">'+pick('开局剧本',openingScripts,script32,'setScript32')+'</div><small>'+openingScripts[script32].name+'：'+openingScripts[script32].desc+'</small><div class="row castBar" style="flex-wrap:wrap">'+traitPick+'</div><small>'+(trait32==='random'?'命运特质：开局随机抽一个，档案里能看到。':trait32==='none'?'命运特质：本局无特质。':'命运特质 · '+fateTraits[trait32].name+'：'+fateTraits[trait32].desc)+'</small><div class="row castBar">'+tog('允许主动告白',npcConfess32,0)+tog('允许主动分手',npcBreakup32,1)+tog('允许前任回归',npcEx32,2)+'</div><div class="row">'
}
function setSpan32(n){span32=n;setupRoll()}
function setLeads32(n){
 rememberExtras32();leadCount32=n;setupRoll()
 if($('extra32')){ensureRivals32();drawExtras32();syncPortraits()}
}
function rememberExtras32(){
 for(let k=0;k<extras32.length;k++)if($('extraName'+k)){
  for(const key of ['Name','Age','Job','Tone','Style','Tie','Type'])extras32[k][key]=val('extra'+key+k)
 }
}
function newExtra32(k){
 const t86=w===0&&Math.random()<.35?teacher86.find(t=>t[0]===weightedJob87(teacher86.map(t=>t[0]),'')):null
 const x={sex:'男',Name:fullName('him'),Age:t86?weightedAge87(t86[1],t86[2]):w===0?23+k:roll25(22,34),Job:t86?(/小学老师|中学老师/.test(t86[0])?'':pick(depts86()))+t86[0]:w===0?((typeof stageForAge83==='function'&&stageForAge83(23+k))||'研一')+' | '+(k?'建筑系':'新闻系'):pick(jobPool('role')),Tone:pick(words(pools.nature)),Style:attach[k?2:0],Tie:k?leadTies32[3]:leadTies32[1],Type:types[k?1:6]}
 x.id=pick(Array.from({length:maleCount},(_,i)=>i).filter(i=>!occupied('男',i,countNPC+k,false)))
 return x
}
function randomExtras32(){
 for(let k=0;k<leadCount32-1;k++){
 let id=extras32[k]?.id
 extras32[k]=newExtra32(k);if(id!=null)extras32[k].id=id
 }
 drawExtras32();syncPortraits()
}
function drawExtras32(){
 let html=''
 for(let k=0;k<leadCount32-1;k++){
 let x=extras32[k]??=newExtra32(k)
 if(occupied('男',x.id,countNPC+k,false))x.id=Array.from({length:maleCount},(_,i)=>i).find(i=>!occupied('男',i,countNPC+k,false))
 const f=(a,s,opt)=>field('extra'+a+k,s,x[a],opt)
 html+=leadHead33(k+1)+f('Name','姓名')+f('Age','年龄 · 18–50')+f('Job','身份')+f('Tone','表面性格')+f('Style','依恋模式',attach.slice(0,3))+f('Tie','与你的关系',leadTies32)+f('Type','行为方向',types)+'</div></details>'
 }
 $('extra32').innerHTML=html
 $('extra32').querySelectorAll('input[id],select[id]').forEach(attachDie34)
 updateExtraBounds34()
}
function shuffleExtra32(k){rememberExtras32();let x=newExtra32(k);x.id=extras32[k].id;extras32[k]=x;drawExtras32()}
function ensureRivals32(stored={}){
 for(let j=0;j<3;j++){
 let sex=drafts[j]?.sex||(j===1?'女':'男'),id=Array.from({length:sex==='女'?femaleCount:maleCount},(_,i)=>i).find(i=>!occupied(sex,i,j,false))
 if(drafts[j]?.id==null||occupied(sex,drafts[j].id,j,false))drafts[j]={sex,id}
 if(!val('n'+j+'0')||val('n'+j+'0')==='许知夏'&&sex==='男')$('n'+j+'0').value=fullName('n'+j+'0')
 if(!$('target32'+j))$('rival'+j).insertAdjacentHTML('afterend','<div class="grid target32"><label>牵涉哪位心动对象<select id="target32'+j+'"></select></label><label>年龄 · 18–50<input type="number" min="18" max="50" id="rAge32'+j+'" value="'+esc(stored['rAge32'+j]||(w===0?21:24+j))+'"></label><label>依恋模式<select id="rStyle32'+j+'">'+attach.slice(0,3).map((t,n)=>'<option '+((stored['rStyle32'+j]||attach[(j+2)%3])===t?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div>')
 if(/学生|同学|在读|助教|辅导员|讲师|副教授|老师|教师/.test(val('n'+j+'1'))){let[lo,hi]=limits(val('n'+j+'1'));if(hi&&(+val('rAge32'+j)<lo||+val('rAge32'+j)>hi))$('rAge32'+j).value=Math.min(Math.max(+val('rAge32'+j)||lo,lo),hi)}
 let a=$('target32'+j),old=Number(stored[a.id]||a.value||0)
 a.innerHTML=Array.from({length:leadCount32},(_,i)=>'<option value="'+i+'" '+(i===old?'selected':'')+'>心动对象'+'一二三'[i]+'</option>').join('')
 for(const key of ['target32','rAge32','rStyle32'])attachDie34($(key+j))
 draftView(j);syncMotive32(j,stored['n'+j+'5'])
 }
}
function syncMotive32(j,old){
 let el=$('n'+j+'5'),sex=drafts[j]?.sex||'男',wanted=old||el.value
 el.innerHTML=['随机',...motives32[sex]].map(m=>'<option>'+m+'</option>').join('')
 el.value=wanted==='随机'||motives32[sex].includes(wanted)?wanted:motives32[sex][0]
 el.onchange=()=>hintCast32(j);hintCast32(j)
}
function hintCast32(j){
 let sex=drafts[j]?.sex||'男'
 $('relationHint'+j).textContent=(sex==='男'?'可攻略 · ':'友情与竞争 · ')+(castHints32[sex][motives32[sex].indexOf(val('n'+j+'5'))]||'按性别从以上关系中抽取。')
}
function validCast32(){
 rememberExtras32()
 const fail=s=>{$('err').textContent=s;return false}
 let ns=[val('me'),val('him')],valid=(a,job)=>{let [lo,hi]=limits(job);return Number.isInteger(+a)&&+a>=Math.max(18,lo)&&+a<=Math.min(50,hi)}
 for(let j=0;j<countNPC;j++){
 ns.push(val('n'+j+'0'))
 if(!valid(val('rAge32'+j),val('n'+j+'1')))return fail('请核对嫉妒对象 '+'ABC'[j]+' 的年龄与身份。')
 }
 for(const [k,x] of extras32.slice(0,leadCount32-1).entries()){
 ns.push(x.Name)
 if(!x.Job||!valid(x.Age,x.Job)||occupied('男',x.id,countNPC+k,false))return fail('请核对心动对象'+'二三'[k]+'的身份、年龄与形象。')
 }
 if(ns.some(s=>!s)||new Set(ns).size!==ns.length)return fail('每个人都需要填写不同的姓名。')
 return true
}
function cast32(p){
 p.schoolChoices=[val('edu0'),...Array(countNPC+1).fill('')]
 let roles=[{kind:'心动对象一',age:+p.hage,style:p.ha,type:p.m[0],tie:p.rel,origin:0}]
 for(let j=0;j<countNPC;j++){
 let origin=+val('target32'+j)
 roles.push({kind:'嫉妒对象 '+'ABC'[j],age:+val('rAge32'+j),style:val('rStyle32'+j),type:[6,4,8,5,1][motives32[drafts[j].sex].indexOf(p.npc[j][5])]??6,tie:p.npc[j][5],origin:origin?countNPC+origin:0})
 }
 extras32.slice(0,leadCount32-1).forEach((x,k)=>{
 p.npc.push([x.Name,x.Job,x.Tone,x.Tie,'同圈旧识',x.Tie])
 p.rivals.push({sex:'男',id:x.id});p.schoolChoices.push('')
 roles.push({kind:'心动对象'+'二三'[k],age:+x.Age,style:x.Style,type:types.indexOf(x.Type),tie:x.Tie,origin:0})
 })
 preparePeople(p);town(p)
 beginArc32(p,roles,span32,1,false)
}
function beginArc32(p,roles,span,start,old){
 const z=town(p),avoid=new Set([p.me,p.him,...p.npc.map(a=>a[0]),...coworkers25.map(a=>a[0])])
 const crew=[['唐棠','合租过的好友','赶在放映前拿到第一笔独立策展费'],['陆谨','录音师','保住原始录音里每个人的署名'],['郁乔','夜班编辑','查出匿名投稿里被剪掉的那句话']].map(([name,role,goal],k)=>{
 while(avoid.has(name))name+='宁'
 avoid.add(name);return {name,role,goal,f: [65,34,36][k]}
 })
 p.arc={start,span,roles,crew,focus:0,partner:(p.bond||p.rel===rels[7])?0:-1,feed:[],events:{},evidence:[],used:[],scene:null,heat:[],run:0,author:roll25(0,2),history:[],seed:roll25(1,99999),npcConfess:npcConfess32,npcBreakup:npcBreakup32,exReturn:npcEx32,script:old?'classic':script32,trait:old?'none':trait32,openingStep:0}
 roles.forEach((r,i)=>{
 r.male=i===0||p.rivals[i-1].sex==='男'
 r.ex=r.male&&/前任|分手/.test(r.tie)
 r.wounds=r.ex?1:0;r.trust=p.arc.partner===i?64:r.ex?32:38;r.need=p.arc.partner===i?40:r.ex?26:12
 r.moves=0;r.since=p.arc.partner===i?start:0;r.last=-1;r.chapters=0;r.flags={}
 let l=z.links[i]
 if(!old){
 l[0]=!i?([18,21,28,35,28,38,39,65,44][rels.indexOf(p.rel)]??28):r.male?(r.ex?44:/追求你|暗恋你/.test(r.tie)?45:/刚认识|观望/.test(r.tie)?22:36):30
 l[1]=r.male?(r.ex?21:/暧昧|彼此/.test(r.tie)?15:p.arc.partner===i?32:0):0
 }
 if(!r.male)l[1]=0
 if(i){p.people[i-1][0]=l[0];p.people[i-1][1]=r.male?0: /暗恋他|追求他|前任/.test(r.tie)?60:20}
 })
 if(!old)applyOpening32(p,z,roles)
 p.h=z.links[0][0]
}
function applyOpening32(p,z,roles){
 let a=p.arc,clamp=v=>Math.max(0,Math.min(100,Math.round(v)))
 // 命运特质随机抽取（按本局种子，读档不重抽）
 if(a.trait==='random'){let ks=Object.keys(fateTraits);a.trait=ks[Math.abs(a.seed)%ks.length]}
 a.exShift={reunion:-2,newcomer:3,shura:-1,career:2}[a.script]||0
 if(a.trait==='oldlove')a.exShift-=2
 roles.forEach((r,i)=>{let l=z.links[i]
  if(a.script==='reunion'){if(i===0){l[0]=clamp(l[0]+14);l[1]=clamp(l[1]+8);l[2]=clamp(l[2]+6);r.trust=clamp(r.trust+12);r.need=clamp(r.need+10);r.wounds=(r.wounds||0)+1}else if(r.male)l[0]=clamp(l[0]-4)}
  else if(a.script==='newcomer'){if(r.male){l[0]=clamp(Math.min(l[0],24));l[1]=clamp(Math.min(l[1],6));l[2]=clamp(Math.min(l[2],10));r.trust=clamp(Math.min(r.trust,38));r.need=clamp(Math.min(r.need,16))}}
  else if(a.script==='shura'){if(r.male){l[0]=clamp(Math.max(l[0],42));l[1]=clamp(l[1]+10);l[2]=clamp(l[2]+18);r.need=clamp(r.need+8)}}
  else if(a.script==='career'){if(r.male){l[0]=clamp(l[0]-6);l[2]=clamp(l[2]-4);r.trust=clamp(r.trust+6);r.need=clamp(r.need-4)}}
  if(a.trait==='oldlove'&&r.male)l[0]=clamp(l[0]-3)
  if(a.trait==='social'&&r.male)l[2]=clamp(l[2]+5)
  if(i)p.people[i-1][0]=l[0]
 })
 if(a.script==='reunion'&&p.v)p.v[2]=clamp(p.v[2]+6)
 if(a.script==='newcomer')a.crew.forEach(c=>c.f=clamp(c.f+10))
 if(a.script==='career'||a.trait==='careerist'){try{let l=life(p);l.xp=(l.xp||0)+(a.script==='career'?20:10);if(l.studyXP!=null)l.studyXP+=(a.script==='career'?20:10)}catch{}}
 if(a.trait==='social')a.crew.forEach(c=>c.f=clamp(c.f+8))
}
function upgrade32(p){
 p.rivals??=[]
 const roles=[{kind:'心动对象一',age:+p.hage,style:p.ha,type:p.m[0],tie:p.rel,origin:0}]
 p.npc.forEach((a,j)=>{
 if(!rival(p,j))p.rivals[j]={sex:'男',id:Array.from({length:maleCount},(_,i)=>i).find(i=>!occupied('男',i,j,true))}
 const s=p.rivals[j].sex
 if(!motives32[s].includes(a[5]))a[5]=motives32[s][s==='男'?(a[5]==='你喜欢他'?3:a[5]==='没有'?4:0):a[5]==='他暗恋她'?3:a[5]==='喜欢他'?0:4]
 roles.push({kind:'嫉妒对象 '+'ABC'[j],age:Math.max(18,+p.age||22),style:attach[j%3],type:6,tie:a[5],origin:0})
 })
 beginArc32(p,roles,14,p.t+Number(p.done),true)
 p.arc.legacy=true
 if(!p.done){world32();build32()}
}
function castRecap32(){
 return '<h3>'+esc(g.world)+' · '+span32+' 回合</h3><small>开局剧本「'+scriptName(g.arc.script)+'」 · 命运特质「'+traitName(g.arc.trait)+'」</small>'+'<div class="castRecap"><div>'+pic(g.faceID,'width:64px;height:80px;border-radius:9px')+'<b>'+esc(g.me)+'</b><small>'+esc(g.age+' 岁 · '+g.job+' · '+g.att)+'</small></div>'+g.arc.roles.map((r,i)=>'<div>'+(isRival32(i)?portraitAt(i):leadPortrait33(i===0?0:i-countNPC,true))+'<b>'+esc(nameAt(g,i+1))+'</b><small>'+r.kind+' · '+r.age+' 岁 · '+esc(r.style)+'<br>'+esc(r.tie)+(isRival32(i)?' · 牵涉 '+esc(nameAt(g,r.origin+1)):'')+'</small></div>').join('')+'</div><details><summary>查看人物与背景</summary>'+profile()+'</details>'
}

// 建档和确认页都使用心动对象的序号。额外心动对象在存档里排在嫉妒对象之后。
const leadTitle33=n=>'心动对象'+'一二三'[n]
const leadIndex33=n=>n===0?-1:countNPC+n-1
const leadFace33=n=>n===0?maleID:extras32[n-1].id
const faceCode33=i=>'M'+String(i+1).padStart(2,'0')
// 游戏中 n 是存档中的人物序号，建档与确认阶段则为心动对象的排列序号。
function leadPortrait33(n,review=false,live=false){
 const i=live?(n?g.rivals[n-1].id:g.maleID??0):leadFace33(n)
 const title=live?esc(g.arc.roles[n].kind):leadTitle33(n),code=faceCode33(i)
 return '<button type="button" class="leadPic33" id="'+(live?'livePic':review?'reviewPic':'formPic')+n+'" aria-label="'+title+' · 更换形象 · '+code+'" aria-haspopup="dialog" onclick="look33('+[n,review,live]+')">'+malePic(i)+'<span class="code33">'+code+'</span><span class="edit33">更换形象</span></button>'
}
function leadHead33(n){
 const title=leadTitle33(n)
 return '<details class="leadCard33" open><summary><span>'+title+'</span></summary><div class="leadFields33">'+leadPortrait33(n)
}
function look33(n,review,live){
 const dialog=$('lookbook33'),index=live?n-1:leadIndex33(n)
 const current=live?(n?g.rivals[n-1].id:g.maleID??0):leadFace33(n)
 const name=live?who32(n):val(n?'extraName'+(n-1):'him')
 const title=(live?esc(g.arc.roles[n].kind):leadTitle33(n))+(name?' · '+esc(name):'')
 const tiles=Array.from({length:maleCount},(_,i)=>{
 const used=occupied('男',i,index,live),active=i===current
 return '<button type="button" aria-pressed="'+active+'" '+(used?'disabled ':'')+'onclick="applyLook33('+[n,i,review,live]+')">'+malePic(i)+'<span>'+faceCode33(i)+(used?' · 已占用':active?' · 已选':'')+'</span></button>'
 }).join('')
 dialog.innerHTML='<div class="row"><h2 id="lookTitle33">'+title+'</h2><button class="close" aria-label="取消更换" onclick="closeLook33()">×</button></div><p class="faceCount81">共 '+maleCount+' 张形象，向下滑动查看全部；灰色为已被占用。</p><div class="faces">'+tiles+'</div>'
 if(dialog.showModal)dialog.showModal()
 else dialog.setAttribute('open','')
 dialog.scrollTop=0
}
function closeLook33(){
 const dialog=$('lookbook33')
 if(dialog.close)dialog.close()
 else dialog.removeAttribute('open')
}
function applyLook33(n,i,review,live){
 const j=live?n-1:leadIndex33(n)
 if((live?isRival32(n):n>=leadCount32)||occupied('男',i,j,live))return
 if(live){
  if(n)g.rivals[j].id=i
  else g.maleID=i
  closeLook33();render();peopleView(n+1)
  return
 }
 if(n===0)maleID=i
 else extras32[n-1].id=i
 if(review){
  if(n===0)g.maleID=i
  else g.rivals[j].id=i
 }
 closeLook33()
 // Only the portrait changes. Do not re-create form fields or re-roll the draft.
 $('formPic'+n).outerHTML=leadPortrait33(n)
 if(review)$('reviewPic'+n).outerHTML=leadPortrait33(n,true)
 $((review?'reviewPic':'formPic')+n).focus({preventScroll:true})
}
