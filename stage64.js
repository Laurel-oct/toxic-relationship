// V64 第四阶段第一批：声望双圈 + 人脉 + 圈层活动 + 同居
// 女本位：同居邀约、规则、装修、搬出都由主控拍板。子女不做。
function s64State(){
 if(!g?.arc)return null
 let s=g.arc.stage64
 if(!s||typeof s!=='object'){
  let l=typeof life==='function'?life():{}
  let crewAvg=(g.arc.crew||[]).reduce((a,c)=>a+(c.f??40),0)/Math.max(1,(g.arc.crew||[]).length)
  s=g.arc.stage64={
   career:Math.min(60,10+(l.rank||0)*8+Math.floor(((l.xp||0)+(l.studyXP||0))/25)),
   social:Math.min(60,Math.round(crewAvg*.5)+(g.arc.partner>=0?8:0)),
   log:[],helpCool:{},eventCool:{},seen:{},
   cohabit:{on:false,partner:-1,since:0,coolUntil:0,askedDay:0,rules:'',decor:'',cold:0,announced:false,rentDay:0,dailyDay:0}
  }
 }
 s.log??=[];s.helpCool??={};s.eventCool??={};s.seen??={}
 s.cohabit??={on:false,partner:-1,since:0,coolUntil:0,askedDay:0,rules:'',decor:'',cold:0,announced:false,rentDay:0,dailyDay:0}
 return s
}
function s64Word(v){return v>=85?'圈内有名':v>=65?'颇受认可':v>=45?'站稳脚跟':v>=25?'渐渐被看见':'初来乍到'}
function s64Gain(circle,n,why){
 let s=s64State();if(!s||!n)return ''
 let before=s[circle]
 s[circle]=Math.max(0,Math.min(100,s[circle]+n))
 let d=s[circle]-before
 if(d)s.log.unshift({day:g.t,circle,d,why})
 s.log=s.log.slice(0,40)
 return (circle==='career'?'事业圈声望':'社交圈声望')+' '+(d>0?'+':'')+d+'（'+s64Word(s[circle])+'）'
}
// 来源同步：工作/学业/朋友圈/旅行/公开恋情，增量结算不重复
function s64Sync(){
 let s=s64State();if(!s)return
 try{
  let l=life(),seen=s.seen
  let xp=(l.xp||0)+(l.studyXP||0)
  if(seen.xp==null)seen.xp=xp
  else if(xp>seen.xp){s64Gain('career',Math.min(4,Math.floor((xp-seen.xp)/10)||1),'工作与学业积累');seen.xp=xp}
  if(seen.rank==null)seen.rank=l.rank||0
  else if((l.rank||0)>seen.rank){s64Gain('career',6,'晋升');seen.rank=l.rank}
  let mine=(momState()?.list||[]).filter(p=>p.i<0&&!p.authorCode).length
  if(seen.mom==null)seen.mom=mine
  else if(mine>seen.mom){s64Gain('social',Math.min(3,mine-seen.mom),'朋友圈被看见');seen.mom=mine}
  let trips=g.arc.travel58?.count||0
  if(seen.trip==null)seen.trip=trips
  else if(trips>seen.trip){s64Gain('social',2*(trips-seen.trip),'旅行见闻');seen.trip=trips}
  let pub=g.arc.partner>=0?g.arc.partner:-1
  if(seen.pub==null)seen.pub=pub
  else if(pub>=0&&seen.pub!==pub){s64Gain('social',4,'公开恋情');seen.pub=pub}
  else seen.pub=pub
 }catch{}
 // 同居对象已不是现任（分手/换人）→ 搬出处理
 let c=s.cohabit
 if(c.on&&g.arc.partner!==c.partner){
  c.on=false;c.cold=0
  cityNote('同居结束：'+nameAt(g,c.partner+1)+'搬走了，钥匙放在玄关。你的家还是你的家。')
  s64Gain('social',-2,'同居结束')
  c.partner=-1
 }
 // 房租分摊：同居每 7 天对方转一半
 if(c.on&&g.t-c.rentDay>=7&&c.rentDay>0){
  c.rentDay=g.t
  post(1500,'同居房租分摊 · '+nameAt(g,c.partner+1))
  cityNote(nameAt(g,c.partner+1)+'转来房租分摊 ¥1,500。')
 }
}
function s64RepHtml(){
 let s=s64State();if(!s)return ''
 return '<h3>声望双圈</h3><div class="s64grid">'+
  '<div class="s64card"><b>事业圈</b><span class="s64word">'+s64Word(s.career)+'</span><small>工作、学业、晋升与行业活动积累</small></div>'+
  '<div class="s64card"><b>社交圈</b><span class="s64word">'+s64Word(s.social)+'</span><small>朋友圈、群聊、旅行与公开恋情积累</small></div></div>'+
  '<small>平时只看状态词，具体数值在完整档案里。'+
  (s.log.length?'最近：'+s.log.slice(0,3).map(x=>'第'+x.day+'天 '+esc(x.why)+' '+(x.d>0?'+':'')+x.d).join('；'):'')+'</small>'+
  cityButton('人脉 · 谁能帮我','s64Network()')+cityButton('圈层活动邀请','s64Events()')+
  (s.cohabit.on?cityButton('同居日常 · '+esc(nameAt(g,s.cohabit.partner+1)),'s64Home()'):'')
}
// ---- 人脉 ----
function s64People(){
 let out=[]
 ;(g.arc.crew||[]).forEach((c,i)=>out.push({key:'crew'+i,name:c.name,role:c.role,f:c.f??40,help:'陪你散心、介绍局',kind:'朋友'}))
 ;['CO01','CO02','CO03','CO04','CO05','CO06'].forEach((code,j)=>{
  let t=life().team?.[j]
  out.push({key:'co'+j,name:FIXED_NPC[code].name,role:FIXED_NPC[code].role,f:t?t[0]:40,help:'工作上搭把手、内部消息',kind:'同事'})})
 out.push({key:'mentor',name:'陈知微',role:'青梧大学论文导师',f:typeof mentorFavor32==='function'?mentorFavor32():40,help:'学术指点、推荐机会',kind:'导师'})
 g.arc.roles.forEach((r,i)=>out.push({key:'main'+i,name:nameAt(g,i+1),role:r.kind,f:town().links[i][0],help:r.male?'陪你处理麻烦事':'同圈消息、互相撑场',kind:'主要人物'}))
 return out
}
function s64Network(){
 s64Sync()
 let s=s64State()
 pop('人脉 · 声望双圈','<p>事业圈 <b>'+s64Word(s.career)+'</b> · 社交圈 <b>'+s64Word(s.social)+'</b></p>'+
  '<small>求助不耗活动点；同一人冷却 '+paceWin(3)+' 天。帮过你的人，你也要记得回礼——求助会轻微消耗对方好感，声望高时回报更丰厚。</small>'+
  s64People().map(p=>{
   let cool=(s.helpCool[p.key]||-99)+paceWin(3)-g.t
   return '<div class="note"><b>'+esc(p.name)+'</b>　<small>'+p.kind+' · '+esc(p.role)+' · 好感 '+p.f+'<br>可求助：'+p.help+'</small>'+
    cityButton(cool>0?'冷却中 · 还剩 '+cool+' 天':'开口求助','s64Help(\''+p.key+'\')',cool>0)+'</div>'}).join('')+
  cityButton('圈层活动邀请','s64Events()')+cityButton('返回档案','peopleView()'))
}
function s64Help(key){
 let s=s64State(),p=s64People().find(x=>x.key===key);if(!p)return
 if((s.helpCool[key]||-99)+paceWin(3)>g.t)return
 s.helpCool[key]=g.t
 let rep=p.kind==='同事'||p.kind==='导师'?s.career:s.social
 let ok=p.f>=35||rep>=45
 let msg,notes=[]
 if(ok){
  if(p.kind==='导师'){let n=2+Math.floor(rep/30);daily().knowledge=Math.min(100,(daily().knowledge||0)+n);notes.push('学识 +'+n);notes.push(s64Gain('career',2,'导师引荐'))}
  else if(p.kind==='同事'){let amt=300+rep*8;post(amt,'人脉回报 · '+p.name);notes.push('资金 +¥'+amt);notes.push(s64Gain('career',2,'同事帮忙'))}
  else if(p.kind==='朋友'){notes.push(adjust25(6,12));notes.push(s64Gain('social',2,'朋友撑场'))}
  else{let i=+key.slice(4);notes.push(shiftLink(i,3,0,0));notes.push(s64Gain('social',1,'有人替你出头'))}
  msg=p.name+'没有多问，事情就这么办妥了。你道谢，他/她摆摆手：「下次你请。」'
 }else{
  notes.push(s64Gain(p.kind==='同事'||p.kind==='导师'?'career':'social',-1,'求助碰壁'))
  msg=p.name+'沉默了一会儿，说最近实在抽不开身。话说得客气，距离也拉开了。'
 }
 if(key.startsWith('crew')){let c=g.arc.crew[+key.slice(4)];if(c)c.f=Math.max(0,(c.f??40)-2)}
 if(key.startsWith('co')){let t=life().team?.[+key.slice(2)];if(t)t[0]=Math.max(0,t[0]-2)}
 cityNote('求助'+p.name+'：'+(ok?'办妥了':'碰壁了'))
 try{save(0,g)}catch{}
 pop('求助 · '+esc(p.name),'<p>'+esc(msg)+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('回到人脉','s64Network()'))
}
// ---- 圈层活动 ----
const S64_EVENTS=[
 {id:'expo',name:'独立策展展览开幕',circle:'social',fee:200,line:'唐棠策展的新展，半个南艺圈都在。露面、看展、被介绍给新朋友。'},
 {id:'industry',name:'行业聚会 · 雾川之夜',circle:'career',fee:500,line:'同行与前辈的局。聊得好，下一份机会可能就从这里来。'},
 {id:'friends',name:'朋友局 · 天台烧烤',circle:'social',fee:150,line:'朋友们攒的局，不谈工作。谁带谁来，一眼就知道关系。'}
]
function s64Events(){
 let s=s64State()
 pop('圈层活动邀请','<p>事业圈 '+s64Word(s.career)+' · 社交圈 '+s64Word(s.social)+'</p>'+
  S64_EVENTS.map(e=>{
   let cool=(s.eventCool[e.id]||-99)+paceWin(4)-g.t
   return '<div class="note"><b>'+e.name+'</b><p>'+e.line+'</p><small>1 点 · ¥'+e.fee+' · '+(e.circle==='career'?'事业圈':'社交圈')+'声望 +3~5</small>'+
    cityButton(cool>0?'刚去过 · 还剩 '+cool+' 天':'去露个面 · 1 点 · ¥'+e.fee,'s64Event(\''+e.id+'\')',cool>0||g.done||!g.ap||balance()<e.fee)+'</div>'}).join('')+
  cityButton('回到人脉','s64Network()'))
}
function s64Event(id){
 let s=s64State(),e=S64_EVENTS.find(x=>x.id===id);if(!e)return
 if(g.done||!g.ap||balance()<e.fee||(s.eventCool[id]||-99)+paceWin(4)>g.t)return
 g.ap--;post(-e.fee,e.name);s.eventCool[id]=g.t
 let gain=3+((s[e.circle]>=45)?2:s[e.circle]>=25?1:0)
 let notes=[s64Gain(e.circle,gain,e.name),adjust25(-4,8)]
 if(id==='friends')(g.arc.crew||[]).forEach(c=>c.f=Math.min(100,(c.f??40)+2))
 if(id==='industry')notes.push(grow(4,1,1))
 if(id==='expo')notes.push(grow(5,1,1))
 let jealous=''
 if(g.arc.partner>=0&&id!=='industry'){
  let others=g.arc.roles.map((r,i)=>i).filter(i=>g.arc.roles[i].male&&i!==g.arc.partner&&town().links[i][2]>=40)
  if(others.length){let j=others[0];notes.push(shiftLink(j,0,0,2));jealous='\n'+nameAt(g,j+1)+'也在，目光在你和'+nameAt(g,g.arc.partner+1)+'之间停了停。'}
 }
 cityNote(e.name+'：'+notes.filter(Boolean).join(' · '))
 lobby()
 pop(e.name,'<p>你到场时已经有人替你留了位置。这一晚没有白来。'+esc(jealous)+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('回到人脉','s64Network()')+cityButton('回大厅','lobby()'))
}
// ---- 同居 ----
function s64Eligible(){
 let i=g.arc.partner
 if(i<0)return -1
 let l=town().links[i],r=g.arc.roles[i]
 if(l[0]>=70&&emoOf(i).commit>=55&&r.trust>=50&&emoOf(i).fatigue<70)return i
 return -1
}
function s64MaybeInvite(){
 let s=s64State();if(!s||s.cohabit.on||g.done||g.end!=null)return false
 let i=s64Eligible();if(i<0)return false
 if(g.t<s.cohabit.coolUntil||s.cohabit.askedDay===g.t)return false
 s.cohabit.askedDay=g.t
 let name=nameAt(g,i+1)
 pop('同居邀约 · '+esc(name),
  '<p>'+esc(name)+'把一把新钥匙放在桌上，推到你面前。</p>'+
  '<p>「我算过了。房租一人一半，冰箱一人一层。你的书房还是你的，我不进去。」他停了停，「要不要……住到一起？决定权在你，不答应也不影响我们。」</p>'+
  '<small>同居后：家里双人日常、房租分摊、访客与装修由你定；吵架冷战也要一起过。随时可以搬出。</small>'+
  cityButton('好，住到一起','s64Accept('+i+')')+
  cityButton('再想想','s64Decline('+i+',0)')+
  cityButton('我更喜欢自己的空间','s64Decline('+i+',1)'))
 return true
}
function s64Accept(i){
 let s=s64State(),c=s.cohabit
 c.on=true;c.partner=i;c.since=g.t;c.rentDay=g.t;c.cold=0;c.announced=false
 let notes=[shiftLink(i,5,2,0),s64Gain('social',3,'同居官宣前奏')]
 tagMemory(i,'cohabit','第 '+g.t+' 天，你们决定住到一起，钥匙是他先推过来的',2)
 // 嫉妒对象反应
 g.arc.roles.forEach((r,j)=>{
  if(r.male&&j!==i&&town().links[j][2]>=35)shiftLink(j,-2,0,4)})
 cityNote('与'+nameAt(g,i+1)+'同居了')
 try{save(0,g)}catch{}
 pop('住到一起','<p>他的箱子只占玄关一角，剩下的地方都留给你。你把第二只枕头摆正，忽然觉得这间屋子有了回声。</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('定同居规则','s64Rules()')+cityButton('朋友圈官宣','s64Announce()')+cityButton('先看看家里','myPlace()'))
}
function s64Decline(i,hard){
 let s=s64State()
 s.cohabit.coolUntil=g.t+paceWin(hard?10:5)
 let notes=[shiftLink(i,hard?-3:-1,0,hard?3:1)]
 tagMemory(i,'cohabit-no','你婉拒了同居邀约，他把钥匙收了回去',1)
 pop('先不住一起','<p>'+esc(nameAt(g,i+1))+'把钥匙收回去，笑了一下：「行。你的节奏，我等。」</p><p>'+notes.filter(Boolean).join(' · ')+'</p><small>'+paceWin(hard?10:5)+' 天内不会再提。</small>'+
  cityButton('回大厅','lobby()'))
}
function s64Propose(){
 let i=g.arc.partner
 if(i<0)return pop('同居','<p>先要有正在交往的人。</p>'+cityButton('返回','network32()'))
 if(s64Eligible()<0){
  let l=town().links[i]
  return pop('同居','<p>现在提还太早：需要现任好感 ≥ 70、承诺 ≥ 55、信任 ≥ 50，且他不太疲惫。</p><small>当前好感 '+l[0]+' · 承诺 '+emoOf(i).commit+' · 信任 '+g.arc.roles[i].trust+'</small>'+cityButton('返回','network32()'))
 }
 let s=s64State()
 if(g.t<s.cohabit.coolUntil)return pop('同居','<p>刚婉拒过不久，过几天再说。</p>'+cityButton('返回','network32()'))
 pop('提出同居','<p>你把话说得很直：「搬来和我住。房租一人一半，规则我定，你可以提意见。」</p>'+
  '<p>'+esc(nameAt(g,i+1))+'看着你，慢慢笑了：「等你这句话，等了很久了。」</p>'+
  cityButton('就这么定了','s64Accept('+i+')')+cityButton('再想想','network32()'))
}
function s64Rules(){
 let c=s64State().cohabit
 pop('同居规则 · 你定','<p>当前：'+esc(c.rules||'还没定')+'</p>'+
  [['各管各的空间，书房互不打扰','空间独立'],['家务轮流，做饭的人不洗碗','分工明确'],['访客提前说，留宿要点头','访客报备'],['吵架不过夜，当天说清','不过夜']].map(([t,v])=>
   cityButton(t,'s64SetRule(\''+v+'\')')).join('')+cityButton('返回同居日常','s64Home()'))
}
function s64SetRule(v){
 let c=s64State().cohabit;c.rules=v
 let notes=[shiftLink(c.partner,2,0,-1)]
 pop('规则定下','<p>「'+esc(v)+'」写在冰箱贴上。他看完，点了点头。</p><p>'+notes.join(' · ')+'</p>'+cityButton('返回同居日常','s64Home()'))
}
function s64Decor(){
 let c=s64State().cohabit
 pop('装修氛围 · 你选','<p>当前：'+esc(c.decor||'原样')+'</p>'+
  [['黑粉酒红 · 丝绒与蕾丝',1200],['清冷极简 · 留白与玻璃',900],['暖木书香 · 满墙书架',1000],['不改了，就这样',0]].map(([t,fee])=>
   cityButton(t+(fee?' · ¥'+fee:''),'s64SetDecor(\''+t.split(' ·')[0]+'\','+fee+')',balance()<fee)).join('')+
  cityButton('返回同居日常','s64Home()'))
}
function s64SetDecor(v,fee){
 let c=s64State().cohabit
 if(fee){if(balance()<fee)return;post(-fee,'同居装修 · '+v)}
 c.decor=v
 let notes=[shiftLink(c.partner,2,1,0),adjust25(0,6)]
 pop('家里变了样','<p>'+esc(v)+'。他站在门口看了半天：「像你。」</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+cityButton('返回同居日常','s64Home()'))
}
function s64Announce(){
 let c=s64State().cohabit
 if(!c.on)return
 if(c.announced)return pop('官宣','<p>已经官宣过了。</p>'+cityButton('返回同居日常','s64Home()'))
 c.announced=true
 try{
  let m=momState()
  m.list.push({id:++m.seq,day:g.t,time:'20:00',i:-1,kind:'player-custom',
   tpl:'新家第一天。两只枕头，一人一半冰箱。',text:'新家第一天。两只枕头，一人一半冰箱。',
   img:'',imgs:[],place:'我的家',music:'',vis:'public',visList:[],likes:[],comments:[],liked:false,commented:true,read:true})
 }catch{}
 let notes=[s64Gain('social',4,'同居官宣'),shiftLink(c.partner,3,1,0)]
 g.arc.roles.forEach((r,j)=>{if(r.male&&j!==c.partner&&town().links[j][2]>=35)shiftLink(j,-2,0,3)})
 pop('官宣','<p>朋友圈发出去，点赞来得很快。有人私聊问：「真的？」你回：「真的，我选的。」</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+cityButton('返回同居日常','s64Home()'))
}
function s64Home(){
 let s=s64State(),c=s.cohabit
 if(!c.on)return pop('同居','<p>还没有同居。</p>'+cityButton('返回','myPlace()'))
 let name=nameAt(g,c.partner+1),days=g.t-c.since+1
 pop('同居日常 · '+esc(name),
  '<p>同住第 '+days+' 天 · 规则：'+esc(c.rules||'未定')+' · 氛围：'+esc(c.decor||'原样')+(c.cold?' · <b>冷战中</b>':'')+'</p>'+
  '<small>房租每 7 天分摊到账 ¥1,500。日常活动 1 点，数值写在按钮上。</small>'+
  cityButton('一起做饭 · 1 点 · 心情 +10 · 好感 +3','s64Daily(0)',g.done||!g.ap)+
  cityButton('打扫分工 · 1 点 · 清洁 +15 · 心情 +4','s64Daily(1)',g.done||!g.ap)+
  cityButton(c.cold?'主动和好 · 把话说清':'聊聊最近 · 1 点 · 信任 +3','s64Daily(2)',g.done||!g.ap)+
  cityButton('定/改同居规则','s64Rules()')+cityButton('装修氛围','s64Decor()')+
  (c.announced?'':cityButton('朋友圈官宣','s64Announce()'))+
  cityButton('搬出 · 结束同居','s64MoveOut()')+cityButton('回到家中','myPlace()'))
}
function s64Daily(k){
 let c=s64State().cohabit;if(!c.on||g.done||!g.ap)return
 g.ap--
 let name=nameAt(g,c.partner+1),msg='',notes=[]
 if(k===0){notes=[adjust25(-4,10,0),shiftLink(c.partner,3,1,0)];msg='他切菜，你掌勺。油烟里有人从背后递来围裙，系带在腰后打了个结。'}
 else if(k===1){notes=[adjust25(-5,4,15),shiftLink(c.partner,2,0,-1)];msg='一人一间房，音乐开到最大。最后在客厅汇合，沙发上多出一只干净的抱枕。'}
 else{
  if(c.cold){c.cold=0;notes=[shiftLink(c.partner,4,0,-2)];g.arc.roles[c.partner].trust=Math.min(100,g.arc.roles[c.partner].trust+4);msg='你先开口：「冷战到此为止。」他沉默两秒，把热牛奶推到你面前。「好。先说我的错。」'}
  else{
   // 偶发吵架
   if((g.t*7+c.partner)%5===0){c.cold=1;notes=[shiftLink(c.partner,-3,0,3),adjust25(0,-6)];msg='为一件小事拌了嘴。他摔门去了阳台，你把卧室门关上。同一屋檐下，冷战开始了。'}
   else{notes=[shiftLink(c.partner,2,1,0)];g.arc.roles[c.partner].trust=Math.min(100,g.arc.roles[c.partner].trust+3);msg='窝在沙发两头聊最近。说到一半脚碰到一起，谁都没挪开。'}
  }
 }
 tagMemory(c.partner,'cohabit-daily','同住日常：'+['一起做饭','打扫分工',c.cold?'吵架冷战':'聊聊最近'][k],1)
 cityNote('同居日常 · '+name)
 lobby()
 pop('同居日常','<p>'+esc(msg)+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+cityButton('继续同居日常','s64Home()')+cityButton('回大厅','lobby()'))
}
function s64MoveOut(){
 let c=s64State().cohabit,name=nameAt(g,c.partner+1)
 pop('搬出','<p>结束同居不等于分手——也可以是分手的前奏。决定权在你。</p>'+
  cityButton('搬出，但继续交往','s64MoveOutGo(0)')+
  cityButton('搬出并分手','s64MoveOutGo(1)')+
  cityButton('不搬了','s64Home()'))
}
function s64MoveOutGo(breakup){
 let s=s64State(),c=s.cohabit,i=c.partner,name=nameAt(g,i+1)
 c.on=false;c.cold=0;c.announced=false;c.coolUntil=g.t+paceWin(7)
 let notes=[shiftLink(i,breakup?-8:-4,0,breakup?4:2),s64Gain('social',-2,'搬出同居')]
 if(breakup&&g.arc.partner===i){g.arc.partner=-1;g.arc.roles[i].ex=true}
 tagMemory(i,'cohabit-out',breakup?'你搬出并分手，钥匙留在玄关':'你搬出了同居的家，但没有分手',2)
 c.partner=-1
 cityNote('搬出同居 · '+name)
 try{save(0,g)}catch{}
 lobby()
 pop('搬出','<p>箱子封好，'+esc(name)+'站在门口。'+(breakup?'「这次是真的结束了？」你点头，门在身后合上。':'「住不住一起，不影响我们。」他替你把最后一箱搬下楼。')+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+cityButton('回大厅','lobby()'))
}
// ---- 挂载：档案声望、家里同居、感情关系提同居、大厅同步与邀约 ----
const s64OrigPop=pop
pop=function(t,h,music,bare){
 try{
  if(typeof h==='string'&&g?.arc){
   if(t==='主控档案'&&!h.includes('声望双圈'))
    h=h.replace('<h3>我的情绪</h3>',s64RepHtml()+'<h3>我的情绪</h3>')
   if((t==='我的家'||t==='感情关系')&&!h.includes('s64Home')&&!h.includes('同居 · 未解锁')){
    let c=s64State().cohabit
    if(c.on)h+=cityButton('同居日常 · '+esc(nameAt(g,c.partner+1)),'s64Home()')
    else if(s64Eligible()>=0)h+=cityButton(t==='我的家'?'同居 · 和现任住到一起':'提出同居','s64Propose()')
    else{
     let i=g.arc.partner
     let cond=i<0?'解锁条件：先有现任，且好感 ≥ 70、承诺 ≥ 55、信任 ≥ 50、他不太疲惫。'
      :'解锁条件：现任好感 ≥ 70、承诺 ≥ 55、信任 ≥ 50、疲惫 < 70。当前好感 '+town().links[i][0]+' · 承诺 '+emoOf(i).commit+' · 信任 '+g.arc.roles[i].trust+' · 疲惫 '+emoOf(i).fatigue
     h+='<button class="way s65grey" disabled>同居 · 未解锁</button><small class="s65cond">'+esc(cond)+'</small>'
    }
   }
  }
 }catch{}
 return s64OrigPop(t,h,music,bare)
}
const s64OrigLobby=lobby
lobby=function(){
 let r=s64OrigLobby()
 try{
  s64Sync()
  if(!town().pending&&!daily().ill)s64MaybeInvite()
 }catch{}
 return r
}
