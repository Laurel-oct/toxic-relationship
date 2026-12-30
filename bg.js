// V48 P0 后台行为引擎：NPC 独立日程 + 事件队列 + 跨渠道一致。
// 双时钟：游戏时段决定事件何时发生（到点才释放，不提前露出），
// 现实秒级决定正在输入/延迟回复/来电等待（复用 chat.js 节奏设置）。
// 数值与事实只由本地规则结算；NPC 之间只到暧昧，不真谈。
const BG_SLOTS=['07:30','10:00','13:30','17:30','20:00','22:30'];
// 固定 NPC 作息：每时段 [状态, 地点, 忙碌]。夜班编辑深夜活跃，导师只在工作时间。
const BG_FIXED_SCHED={
 FR01:[['刚起床','家里',0],['布展中','南艺街区画廊',1],['见艺术家','街角咖啡馆',1],['画廊收尾','南艺街区画廊',0],['和朋友吃饭','江边步道',0],['回家修图','家里',0]],
 FR02:[['还没起','家里',1],['录音中','录音棚',1],['混音','录音棚',1],['录音收尾','录音棚',0],['夜跑听歌','江边步道',0],['剪音频','家里',0]],
 FR03:[['刚下夜班','回家路上',1],['补觉中','家里',1],['补觉中','家里',1],['改稿中','编辑部',1],['夜班中','编辑部',1],['夜班中','编辑部',0]],
 CO01:[['通勤中','地铁',0],['排期会','公司',1],['盯进度','公司',1],['收尾确认','公司',0],['下班路上','中央商务区',0],['休息','家里',1]],
 CO02:[['通勤中','地铁',0],['对账中','公司',1],['做报表','公司',1],['核报销','公司',0],['健身','中央商务区',0],['休息','家里',1]],
 CO03:[['通勤中','地铁',0],['见客户','中央商务区',1],['见客户','客户公司',1],['回公司汇报','公司',0],['客户饭局','中央商务区',1],['休息','家里',1]],
 CO04:[['通勤中','地铁',0],['处理工单','公司',1],['修设备','机房',1],['值班中','公司',0],['打球','江边步道',0],['休息','家里',0]],
 CO05:[['通勤中','地铁',0],['改方案','公司',1],['提案会','公司',1],['盯设计稿','公司',0],['看展找灵感','南艺街区',0],['休息','家里',0]],
 CO06:[['通勤中','地铁',0],['面试中','公司',1],['做培训表','公司',1],['整理档案','公司',0],['下班路上','中央商务区',0],['休息','家里',1]],
 TE01:[['去学校路上','青梧大学',0],['授课中','青梧大学文澜楼',1],['办公室答疑','文澜楼 306',1],['批论文','文澜楼 306',0],['休息','家里',1],['离线','家里',1]],
 FA01:[['做早饭','家里',0],['买菜','菜市场',0],['午休','家里',1],['收拾家里','家里',0],['看电视','家里',0],['准备休息','家里',1]],
 FA02:[['晨练','公园',0],['看报','家里',0],['午休','家里',1],['下棋','社区活动室',0],['看新闻','家里',0],['休息','家里',1]],
 FA03:[['通勤中','地铁',0],['上班中','公司',1],['开会中','公司',1],['收尾中','公司',0],['健身','健身房',0],['打游戏','家里',0]],
 FA04:[['睡美容觉','家里',1],['逛街中','商场',0],['下午茶','咖啡馆',0],['做美容','美容院',0],['追剧','家里',0],['敷面膜','家里',0]],
 FA05:[['晨起','家里',0],['晒太阳','阳台',0],['午睡','家里',1],['听戏','家里',0],['做晚饭','家里',0],['早休息','家里',1]],
 FA06:[['晨练','公园',0],['忙生意','店里',1],['午休','家里',1],['张罗聚会','家里',0],['喝茶聊天','茶馆',0],['休息','家里',1]],
 FA07:[['通勤中','地铁',0],['上班中','公司',1],['开会中','公司',1],['收尾中','公司',0],['瑜伽','瑜伽馆',0],['追剧','家里',0]],
 FA08:[['上课中','学校',1],['上课中','学校',1],['午休','学校',0],['上课中','学校',1],['打球','球场',0],['打游戏','家里',0]]};
const BG_GOALS={
 FR01:{goal:'赶在放映前拿到第一笔独立策展费',steps:['把策展方案改到第三版，预算表终于对上了。','画廊那边松口了，场地费能分两期。','第一位赞助人回了消息，约下周看方案。','策展费到账第一笔，离放映又近一步。']},
 FR02:{goal:'保住原始录音里每个人的署名',steps:['把原始录音的署名表逐条核完了。','制作方想删两个名字，我没同意。','署名名单确认版发回来了，一个不少。','母带封存，署名页打印出来贴在棚里。']},
 FR03:{goal:'查出匿名投稿里被剪掉的那句话',steps:['匿名投稿的原稿调出来了，剪掉的正是关键句。','找到当时的责编记录，时间对得上。','投稿人回信了，愿意当面聊。','那句话补回去了，排在明天的版面上。']},
 CO01:{goal:'把项目排期稳稳推进到交付',steps:['排期表更新了，风险项都标了红。','跨部门的堵点通了，进度追回两天。','交付清单过了一遍，只剩收尾。','项目按期交付，复盘会开完了。']},
 CO02:{goal:'把季度账目对到分毫不差',steps:['两张表对上了，差的那笔是跨期记录。','报销单抽查完，没再发现重复的。','季度报表初稿出来了，数字很干净。','审计预检通过，账目封存。']},
 CO03:{goal:'拿下新客户的年度合作',steps:['新客户的需求摸清了，方案在改。','客户对提案点头了，就差商务条款。','合同走完审批，签约时间定了。','年度合作签下来了，团队庆功。']},
 CO04:{goal:'把老设备全部换新不断线',steps:['最后一台老设备测完了，数据没丢。','新设备上架，值班表排好了。','系统切换当晚零故障，松了口气。','机房巡检全绿，这个月稳了。']},
 CO05:{goal:'做出能让人记住的品牌方案',steps:['初稿里那句被删的话，我又捡回来了。','提案过了，署名只写了我一个人。','新一季的视觉稿定版，越看越顺眼。','方案上线，反响比预期好。']},
 CO06:{goal:'把新人培训做成大家愿意来的课',steps:['新人培训表排好了，不搞填鸭。','第一期课上完，反馈意外地好。','培训手册印出来了，薄薄一本。','新人转正率上来了，值了。']},
 TE01:{goal:'带这一届学生把论文写扎实',steps:['批注写满了三页，都是问号。','答疑时把结论的依据一条条拆开讲。','汇报顺序排好了，提醒他们带数据。','定稿收齐，办公室的灯关得早了些。']}};
function bgState(){
 if(!g?.arc)return null
 let s=g.arc.bg48&&typeof g.arc.bg48==='object'?g.arc.bg48:{}
 s.queue=Array.isArray(s.queue)?s.queue:[]
 s.genDay=Number.isFinite(s.genDay)?s.genDay:0
 s.seq=Number.isFinite(s.seq)?s.seq:0
 s.goals=s.goals&&typeof s.goals==='object'?s.goals:{}
 s.cool=s.cool&&typeof s.cool==='object'?s.cool:{}
 s.notifs=Array.isArray(s.notifs)?s.notifs:[]
 s.recent=s.recent&&typeof s.recent==='object'?s.recent:{}
 g.arc.bg48=s
 return s}
function bgSeed(...ns){return dynSeed(ns.reduce((a,n,k)=>a+(Number(n)||0)*(k+3)*104729,(g.arc?.seed||7)*1299709+g.t*15485863))}
function bgCap(){let span=spanDays();return span<=14?10:span<=32?8:6}
function bgSlotTime(slot){return BG_SLOTS[Math.max(0,Math.min(5,slot))]}
function bgFixedPresence(code,slot=slotNow()){
 let row=(BG_FIXED_SCHED[code]||[])[Math.max(0,Math.min(5,slot))]||['在线','雾川',0]
 return {label:row[0],place:row[1],busy:!!row[2],online:!(row[2]&&/补觉|休息|离线|还没起/.test(row[0]))}}
function bgMainPresence(i,slot=slotNow()){
 if(isCold(i))return{label:'回复很慢',busy:true,place:districts[schedule(i,Math.min(slot,4))][1]}
 let role=g.arc.roles[i]?.role||''
 let place=districts[schedule(i,Math.min(slot,4))][1]
 if(slot>=5){
  let r=g.arc.roles[i],l=town().links[i]
  if(r&&(r.need>=55||l[2]>=45))return{label:'还没睡',busy:false,place}
  return{label:'离线',busy:true,place}}
 if(slot===1||slot===2)return{label:/学生|同学|课题/.test(role)?'上课中':'上班中',busy:true,place}
 if(emoOf(i).fatigue>=70)return{label:'忙碌',busy:true,place}
 if(slot===0)return{label:'刚起床',busy:false,place}
 return{label:'在线',busy:false,place}}
// 在线状态统一走日程（回复速度随忙碌变化，chatQueueReply 已按 busy 拉长）
const bgOrigChatPresence=chatPresence;
chatPresence=function(i){try{return bgMainPresence(i)}catch{return bgOrigChatPresence(i)}};
function bgFixedKey(code){return 'fx:'+code}
function bgFixedOfKey(key){return typeof key==='string'&&key.startsWith('fx:')?FIXED_NPC[key.slice(3)]:null}
const bgOrigChatTitle=chatTitle;
chatTitle=function(key){let p=bgFixedOfKey(key);return p?p.name:bgOrigChatTitle(key)};
const bgOrigChatQuick=chatQuickReplies;
chatQuickReplies=function(key){
 let p=bgFixedOfKey(key);if(!p)return bgOrigChatQuick(key)
 if(p.code==='TE01')return['老师，我的论文推进到下一节了。','老师，参考文献格式我统一好了。','老师，汇报时间我记下了。']
 if(p.code.startsWith('FR'))return['今晚一起吃饭吗？我请客。','你最近忙什么呢？','周末有空出来走走吗？']
 if(p.code.startsWith('FA'))return['我过得挺好，你们放心。','周末视频，我准时上线。','想你们了，忙完这阵回家。']
 return['今天的排班我看过了，没问题。','午饭拼单算我一个。','辛苦了，改天请你喝咖啡。']};
// 固定 NPC 私聊回复：按身份与日程，忙碌时延迟更久（现实秒级）
const bgOrigChatSend=chatSend;
chatSend=function(key,text,opts={}){
 let p=bgFixedOfKey(key);if(!p)return bgOrigChatSend(key,text,opts)
 let c=chatConv(key);if(!c)return false
 text=String(text||'').trim().slice(0,300)
 if(!text&&!opts.type)return false
 if(c.blocked){chatPush(key,{from:'system',type:'system',text:'你已拉黑对方，解除拉黑后才能发送。',readByMe:true});chatRender(key);return false}
 let msg=chatPush(key,{from:'me',name:g.me||'我',type:opts.type||'text',text,dur:opts.dur,img:opts.img,imgKind:opts.imgKind,amt:opts.amt,
  status:opts.type==='transfer'||opts.type==='redpacket'?'pending':'sent',readByMe:true})
 chatRender(key);phoneSave()
 let pres=bgFixedPresence(p.code)
 let intent=chatIntent(text)
 let lines=opts.type==='image'?['照片收到了，拍得不错。']
  :opts.type==='voice'?['听完了，你声音听起来有点累，早点休息。']
  :opts.type==='transfer'||opts.type==='redpacket'?['收到了，谢谢你。']
  :intent==='invite'?[pres.busy?'我这会儿在'+pres.place+'忙，晚点定时间，我请你。':'好啊，时间你定，我带饮料。']
  :intent==='care'?['我没事，你别担心。倒是你，吃饭了吗？']
  :intent==='apology'?['没事，我没往心里去。']
  :p.code==='TE01'?['收到。把依据写清楚，结论就站得住。汇报前再读一遍开头和结尾。']
  :p.code.startsWith('FR')?['哈哈哈行，听你的。','我刚在'+pres.place+'，回头细聊。']
  :['收到，我看一下。','好的，我来跟进，你放心。']
 chatQueueReply(key,p.name,p.name,lines,{len:text.length,sourceMsgId:msg.id,
  claimMsgId:opts.type==='transfer'||opts.type==='redpacket'?msg.id:null,claimAction:'claim'})
 return true};
// 聊天页顶栏状态：固定 NPC 显示日程状态
const bgOrigChatRender=chatRender;
chatRender=function(key){
 bgOrigChatRender(key)
 let p=bgFixedOfKey(key);if(!p)return
 let el=document.querySelector('.chatHeadText small')
 if(el){let pres=bgFixedPresence(p.code);el.textContent=pres.label+' · '+pres.place}};
const bgOrigToggleBlock=chatToggleBlock;
chatToggleBlock=function(key){
 if(!bgFixedOfKey(key))return bgOrigToggleBlock(key)
 let c=chatConv(key);c.blocked=!c.blocked
 chatPush(key,{from:'system',type:'system',text:c.blocked?'你已拉黑对方，不再接收他的消息。':'已解除拉黑，可以继续聊天。',readByMe:true})
 phoneSave();chatRender(key)};
const bgOrigReAdd=chatReAdd;
chatReAdd=function(key){
 let p=bgFixedOfKey(key);if(!p)return bgOrigReAdd(key)
 let c=chatConv(key);if(c.friend==='pendingOut')return
 c.friend='pendingOut';c.deleted=false
 chatPush(key,{from:'system',type:'system',text:'你发送了好友申请，等待对方通过。',readByMe:true})
 let s=chatState()
 chatSchedule({id:++s.seq,conv:key,stage:'friendAccept',due:chatNow()+chatDelayFor(chatPace(),'混合型',30,10,bgFixedPresence(p.code).busy,chatSeed(p.code.length,17)),from:p.name,name:p.name})
 chatRender(key);phoneSave()};
// ---------- 事件生成（种子确定、每日上限、到点释放） ----------
function bgPushEvent(s,slot,kind,payload){
 if(s.queue.filter(e=>e.day===g.t).length>=bgCap())return null
 let ev={id:++s.seq,day:g.t,slot,kind,payload,done:false}
 s.queue.push(ev);return ev}
function bgPick(pool,seed,blocked){
 let start=Math.floor(bgSeed(seed)*pool.length)
 for(let k=0;k<pool.length;k++){let c=pool[(start+k)%pool.length];if(!blocked.has(c))return c}
 return pool[start]}
function bgRecentSet(s,tag,win=5){
 let list=s.recent[tag]||[]
 return new Set(list.filter(x=>g.t-x.day<win).map(x=>x.tpl))}
function bgMarkRecent(s,tag,tpl){
 (s.recent[tag]??=[]).push({day:g.t,tpl});s.recent[tag]=s.recent[tag].slice(-24)}
function bgGenDay(){
 let s=bgState();if(!s||!g.t||s.genDay>=g.t)return[]
 s.genDay=g.t
 s.queue=s.queue.filter(e=>e.day>=g.t-1)
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner
 let made=[]
 // 1) 跨渠道一致故事：两人见面 → 城市动态 + 朋友圈同定位 + 群里调侃 + 私聊试探
 if(roles.length>=2&&bgSeed(11)<.6){
  let pairs=[]
  roles.forEach((r,i)=>roles.forEach((q,j)=>{if(j<=i)return;let p=webPair(i,j);pairs.push({i,j,amb:p?.amb||0,v:p?.v||0})}))
  pairs.sort((a,b)=>(Math.abs(b.amb)+Math.abs(b.v))-(Math.abs(a.amb)+Math.abs(a.v)))
  let pr=pairs[Math.floor(bgSeed(12)*Math.min(3,pairs.length))]||pairs[0]
  if(pr){
   let slot=2+Math.floor(bgSeed(13)*3) // 13:30 / 17:30 / 20:00
   let place=districts[schedule(pr.i,Math.min(slot,4))][1]
   let a=nameAt(g,pr.i+1),b=nameAt(g,pr.j+1)
   let amb=pr.amb>=30,hostile=pr.v<=-30
   let third=roles.map((r,i)=>i).find(i=>i!==pr.i&&i!==pr.j&&!isCold(i))
   made.push(bgPushEvent(s,slot,'meet',{i:pr.i,j:pr.j,place,amb,hostile,third:third??-1,
    dynText:'在'+place+'和'+b+(hostile?'碰了面，说了两句就各自走开':'碰了面，站着聊了很久'),
    momText:place+'的风有点大。有些话，当面说才算数。',
    grpText:third!=null?(amb?'刚在'+place+'看见'+a+'和'+b+'，站得挺近啊。':hostile?'在'+place+'碰见'+a+'和'+b+'，气氛不太对。':'在'+place+'遇见'+a+'和'+b+'，聊得挺热闹。'):null,
    probe:(partner>=0&&partner!==pr.i&&links[partner][2]>=35)?{i:partner,text:'听说'+a+'今天在'+place+'和'+b+'见面了。你知道吗？'}:null}))}}
 // 2) 固定 NPC 目标推进：群里更新 + 朋友圈同口径
 {
  let codes=Object.keys(BG_GOALS).filter(c=>c!=='TE01'||(life().paper&&!life().graduated))
  let code=codes[Math.floor(bgSeed(21)*codes.length)]
  let prog=s.goals[code]||0
  if(prog<100&&bgSeed(22)<.75){
   let step=Math.min(3,Math.floor(prog/25))
   let slot=code==='FR03'?4:3+Math.floor(bgSeed(23)*2)
   made.push(bgPushEvent(s,slot,'goal',{code,step,advance:4+Math.floor(bgSeed(24)*6)}))}}
 // 3) 固定 NPC 群聊自主对话（互相接话，不只对主控）
 ;['friend','work'].forEach((kind,k)=>{
  if(bgSeed(31+k)>.8)return
  let meta=lifeGroupMeta(kind),members=meta.members
  if(members.length<2)return
  let slot=kind==='friend'?4:2
  let awake=members.filter(m=>{let p=fixedNpcByName(m.name);return p&&bgFixedPresence(p.code,slot).online})
  let pool=awake.length>=2?awake:members
  let a=pool[Math.floor(bgSeed(33+k)*pool.length)]
  let b=pool.find(m=>m.name!==a.name)||pool[0]
  let topics=kind==='friend'
   ?[['今晚谁有空？楼下小馆子，我请热汤。','我来，带饮料。谁都不许提前跑。'],
     ['刚路过江边，风大得像要把人吹回昨天。','那你站稳点，回来给我们带烤红薯。'],
     ['我妈寄的吃的到了，分你们一点。','我先报名，过期前一定去拿。'],
     ['周末去看展吗？我有内部票。','去。看完展顺便把上次那家店吃了。']]
   :[['排班表更新了，大家看一下自己那格。','收到，我那格没问题。'],
     ['午饭拼单十二点截止，老规矩。','算我一个，还是那家。'],
     ['客户需求又改了一版，变更我标红了。','收到，我先看标红的部分。'],
     ['茶水间有新咖啡豆，先到先得。','我已经泡上了，给你们留了。']]
  let t=topics[Math.floor(bgSeed(35+k)*topics.length)]
  made.push(bgPushEvent(s,slot,'lifeChat',{kind,lines:[{name:a.name,text:t[0]},{name:b.name,text:t[1]}]}))})
 // 4) 固定 NPC 私聊主控：吃饭邀约 / 工作提醒 / 导师论文提醒
 {
  let cands=[]
  ;['FR01','FR02','FR03'].forEach((code,k)=>{if(g.t-(s.cool['fx'+code]||-99)>=paceWin(3))cands.push({code,slot:code==='FR03'?5:4,kind:'invite'})})
  ;['CO01','CO02','CO03','CO04','CO05','CO06'].forEach(code=>{if(g.t-(s.cool['fx'+code]||-99)>=paceWin(4))cands.push({code,slot:1,kind:'work'})})
  if(life().paper&&!life().graduated&&g.t-(s.cool.fxTE01||-99)>=paceWin(3))cands.push({code:'TE01',slot:2,kind:'thesis'})
  if(cands.length&&bgSeed(41)<.8){
   let c=cands[Math.floor(bgSeed(42)*cands.length)]
   s.cool['fx'+c.code]=g.t
   made.push(bgPushEvent(s,c.slot,'fixedPrivate',c))}}
 // 5) 主要人物私聊：嫉妒/关心/暧昧（数值驱动，有冷却，不与待回复撞车）
 {
  let cands=[]
  roles.forEach((r,i)=>{
   if(bondRetreat(i)||isCold(i)||messages().some(m=>m.i===i))return
   if(g.t-(s.cool['pm'+i]||-99)<paceWin(3))return
   let l=links[i]
   if(l[2]>=40)cands.push({i,kind:'jealous',sev:l[2]})
   else if(i===partner&&l[0]>=50)cands.push({i,kind:'care',sev:l[0]})
   else if(r.male&&l[1]>=30)cands.push({i,kind:'crush',sev:l[1]+20})})
  cands.sort((a,b)=>b.sev-a.sev)
  if(cands.length&&bgSeed(51)<.7){
   let c=cands[0];s.cool['pm'+c.i]=g.t
   made.push(bgPushEvent(s,c.kind==='jealous'?3:4,'mainPrivate',c))}}
 // 6) 朋友圈互动：NPC 给别人的动态点赞评论（关系网驱动，只到暧昧）
 if(bgSeed(61)<.75)made.push(bgPushEvent(s,3,'momReact',{}))
 // 7) 来电：条件满足时排到傍晚/晚上（与 genCalls 同规则，不重复占线）
 {
  let cands=[]
  roles.forEach((r,i)=>{
   if(!r.male||bondRetreat(i)||isCold(i))return
   let l=links[i]
   if(g.t-(s.cool['call'+i]||-99)<paceWin(3))return
   if(l[2]>=50)cands.push({i,kind:'jealous',sev:l[2]})
   else if(i===partner&&l[0]>=55)cands.push({i,kind:'night',sev:l[0]})
   else if(r.need>=60&&r.trust<50)cands.push({i,kind:'need',sev:r.need})})
  cands.sort((a,b)=>b.sev-a.sev)
  if(cands.length&&bgSeed(71)<.5){
   let c=cands[0];s.cool['call'+c.i]=g.t
   made.push(bgPushEvent(s,c.kind==='jealous'?3:4,'call',c))}}
 // 8) 城市动态补充：按日程地点（与 schedule 一致）
 if(bgSeed(81)<.7&&roles.length){
  let i=Math.floor(bgSeed(82)*roles.length),slot=1+Math.floor(bgSeed(83)*4)
  made.push(bgPushEvent(s,slot,'city',{i}))}
 return made.filter(Boolean)}
// ---------- 事件释放（到点才发生） ----------
function bgGroupPush(key,name,text,slot,fromIdx){
 // 同步旧列表 + 统一聊天模型，预标 migrated 防重复导入
 let time=bgSlotTime(Math.min(slot,4))
 if(key==='grp'){
  let gs=grpState();gs.list.push({id:++gs.seq,day:g.t,time,i:fromIdx??-1,kind:'bg',tpl:text,text,read:false})
  gs.list=gs.list.slice(-360)
  chatState().migrated['grp:'+gs.seq]=1
  chatPush('grp',{day:g.t,time,from:fromIdx??name,name,text,readByMe:false,bg:true})
 }else{
  let ls=lifeGroupState(key);ls.list.push({id:++ls.seq,day:g.t,time,name,tpl:text,text,read:false})
  ls.list=ls.list.slice(-240)
  chatState().migrated['life:'+key+':'+ls.seq]=1
  chatPush(key,{day:g.t,time,from:name,name,text,readByMe:false,bg:true})}}
function bgMomPost(payload){
 let m=momState();if(!m)return null
 let post={id:++m.seq,day:g.t,time:bgSlotTime(Math.min(payload.slot??3,4)),
  i:payload.i??-2,authorCode:payload.authorCode||null,place:payload.place||'',
  kind:payload.kind||'daily',tpl:payload.text,text:payload.text,
  img:payload.img||'',likes:[],comments:[],liked:false,commented:false,read:false,bg:true}
 m.list.push(post);m.list=m.list.slice(-(spanDays()>=71?240:160))
 return post}
function bgNotify(title,summary,route,arg,slot,extra={}){
 let s=bgState();if(!s)return
 s.notifs.push({key:'bg:'+(++s.seq),title,summary,route,arg,day:g.t,time:bgSlotTime(slot),...extra})
 s.notifs=s.notifs.slice(-40)}
function bgRelease(ev){
 let s=bgState(),p=ev.payload||{},slot=ev.slot
 try{
 if(ev.kind==='meet'){
  let d=dynState();d.list.push({day:g.t,i:p.i,time:bgSlotTime(Math.min(slot,4)),place:p.place,text:p.dynText,tpl:'bg-meet'})
  d.list=d.list.slice(-480)
  bgMomPost({i:p.i,slot,place:p.place,kind:p.amb?'sour':'daily',text:p.momText,img:artAt(schedule(p.i,Math.min(slot,4)))})
  if(p.grpText&&p.third>=0)bgGroupPush('grp',nameAt(g,p.third+1),p.grpText,slot,p.third)
  if(p.probe&&!messages().some(m=>m.i===p.probe.i))
   bondMail(p.probe.i,p.probe.text,['「我知道，普通碰面。你别多想。」','「你消息比我还灵通。」'],'wxJealous')
  if(p.amb){let pair=webPair(p.i,p.j);if(pair)pair.amb=Math.min(60,(pair.amb||0)+2)} // 只到暧昧封顶
 }else if(ev.kind==='goal'){
  let npc=FIXED_NPC[p.code],goal=BG_GOALS[p.code]
  s.goals[p.code]=Math.min(100,(s.goals[p.code]||0)+p.advance)
  let text=goal.steps[p.step]+'（'+goal.goal+' · '+s.goals[p.code]+'%）'
  let key=p.code.startsWith('FR')?'friend':p.code==='TE01'?null:'work'
  if(key)bgGroupPush(key,npc.name,text,slot)
  bgMomPost({authorCode:p.code,slot,place:bgFixedPresence(p.code,slot).place,kind:'daily',text:goal.steps[p.step]})
 }else if(ev.kind==='lifeChat'){
  p.lines.forEach((l,k)=>bgGroupPush(p.kind,l.name,l.text,slot))
 }else if(ev.kind==='fixedPrivate'){
  let npc=FIXED_NPC[p.code],key=bgFixedKey(p.code),c=chatConv(key)
  if(!c.blocked&&c.friend==='friend'){
   let pools={
    invite:{FR01:['周末画廊有新展，我留了两张票。你来吗？看完一起吃饭。','今晚有空吗？楼下小馆子，我请热汤，顺便给你看策展方案。'],
     FR02:['新混了一版，耳机分你一半。晚上来棚里听听？','江边夜跑缺个伴，跑完请你喝热的。'],
     FR03:['夜班间隙想起你。明早下班一起吃早餐吗？','那篇投稿有进展了，见面跟你细说。']},
    work:['排班表更新了，你那格我确认过，没问题。','明早的会提前十分钟，材料我放共享盘了。','午饭拼单十二点截止，算你一个？','交付清单我过了一遍，你负责的那项没问题。'],
    thesis:['论文推进得怎么样？把最近写的几页带来，我们当面聊。','参考文献格式统一一下，汇报前再读一遍开头和结尾。','结论的依据要写清楚。文澜楼 306，我下午都在。']}
   let pool=p.kind==='invite'?(pools.invite[p.code]||pools.work):pools[p.kind]
   let text=bgPick(pool,43+p.code.length,bgRecentSet(s,'fx'+p.code))
   bgMarkRecent(s,'fx'+p.code,text)
   chatPush(key,{day:g.t,time:bgSlotTime(slot),from:npc.name,name:npc.name,text,readByMe:false,bg:true})
   if(p.code.startsWith('FR')){let crew=(g.arc.crew||[]).find(x=>fixedNpcByName(x.name)?.code===p.code);if(crew)crew.f=Math.min(100,(crew.f||0)+1)}
  }
 }else if(ev.kind==='mainPrivate'){
  if(!messages().some(m=>m.i===p.i)){
   let pools={jealous:wxPrivatePools.jealous,care:wxPrivatePools.care,crush:wxPrivatePools.crush}
   let pool=pools[p.kind]||pools.care
   let item=pool[Math.floor(bgSeed(53+p.i)*pool.length)]
   bondMail(p.i,item[0],item.slice(1),p.kind==='jealous'?'wxJealous':p.kind==='crush'?'wxCrush':'wxCare')
   tagMemory(p.i,'bg','他主动给你发了消息',1)}
 }else if(ev.kind==='momReact'){
  let m=momState();genMoments()
  let posts=(m?.list||[]).filter(x=>timeVisible(x.day,x.time)&&!x.bgReacted)
  let post=posts[Math.floor(bgSeed(63)*posts.length)]
  if(post){
   post.bgReacted=true
   let authorIdx=post.i
   let reactors=g.arc.roles.map((r,i)=>i).filter(i=>i!==authorIdx&&!isCold(i))
   let ri=reactors[Math.floor(bgSeed(64)*reactors.length)]
   if(ri!=null){
    if(!post.likes.includes(ri))post.likes.push(ri)
    let lines=authorIdx<0&&!post.authorCode?['拍得好看。','这张我存了。','下次带我去。']
     :['在现场？这地方我熟。','这张拍得有故事。','回头细聊，我请咖啡。']
    post.comments.push({i:ri,text:lines[Math.floor(bgSeed(65)*lines.length)]})
    if(authorIdx>=0){let pair=webPair(ri,authorIdx);if(pair)pair.amb=Math.min(60,(pair.amb||0)+1)}
    bgNotify('朋友圈',nameAt(g,ri+1)+' 点赞并评论了'+(authorIdx<0&&!post.authorCode?'你的':(post.authorCode?FIXED_NPC[post.authorCode].name:nameAt(g,authorIdx+1))+'的')+'朋友圈','moments',null,slot)}}
 }else if(ev.kind==='call'){
  let cs=callState()
  if(cs&&!cs.pending&&!isCold(p.i)){
   cs.pending={i:p.i,kind:p.kind,day:g.t,time:bgSlotTime(slot),set:callPick(p.kind,p.i),stage:0,dir:'in',fx:[0,0,0,0,0]}
   cityNote(callKindLabel[p.kind]+' · '+nameAt(g,p.i+1)+' 打来电话',p.i)}
 }else if(ev.kind==='city'){
  let place=districts[schedule(p.i,Math.min(slot,4))][1]
  let texts=['在'+place+'把事情处理完，站在窗边看了很久的雨','在'+place+'和旧识碰了面，聊起从前时笑得有点勉强','在'+place+'一个人坐了很久，耳机里循环同一首歌','在'+place+'提前交了活，却没急着走']
  let d=dynState();d.list.push({day:g.t,i:p.i,time:bgSlotTime(Math.min(slot,4)),place,text:bgPick(texts,83+p.i,bgRecentSet(s,'city'+p.i)),tpl:'bg-city'})
  d.list=d.list.slice(-480)
 }
 }catch(e){/* 单个事件失败不拖垮引擎 */}
 ev.done=true}
function bgTick(){
 if(!g?.arc||!g.t)return []
 bgGenDay()
 let s=bgState();if(!s)return []
 let now=g.done?5:slotNow(),fired=[]
 s.queue.forEach(ev=>{
  if(ev.done)return
  if(ev.day<g.t||(ev.day===g.t&&ev.slot<=now)){bgRelease(ev);fired.push(ev)}})
 if(fired.length){
  try{save(0,g)}catch{}
  try{phoneNotifyCheck()}catch{}}
 return fired}
// 推进时间/打开手机/回大厅都会触发到点释放
const bgOrigOnDay=onDay;
onDay=function(){bgOrigOnDay();try{bgTick()}catch{}};
const bgOrigPhoneNotifyCheck=phoneNotifyCheck;
phoneNotifyCheck=function(){try{bgTick()}catch{};return bgOrigPhoneNotifyCheck()};
setInterval(()=>{try{if(g?.arc&&g.t)bgTick()}catch{}},8000);
// 通知：后台事件进通知中心，直达对应会话/朋友圈；免打扰会话不弹横幅（沿用 chat 层过滤）
const bgOrigCollect=phoneCollectNotifications;
phoneCollectNotifications=function(){
 let out=bgOrigCollect()
 try{
  let s=bgState()
  ;(s?.notifs||[]).filter(n=>timeVisible(n.day,n.time)).slice(-6).forEach(n=>
   out.push({key:n.key,app:'wechat',appName:'微信 · 朋友圈',i:-1,title:n.title,summary:n.summary,day:n.day,time:n.time,route:n.route,arg:n.arg}))
  // 固定 NPC 私聊通知直达会话
  Object.entries(chatState().convs).forEach(([key,c])=>{
   let p=bgFixedOfKey(key);if(!p||c.deleted)return
   c.msgs.filter(m=>m.bg&&m.from!=='me'&&!m.readByMe&&timeVisible(m.day,m.time)).slice(-2).forEach(m=>
    out.push({key:'bgfx:'+m.id,app:'wechat',appName:'微信',i:-1,fxCode:p.code,title:p.name,summary:chatPreview(m),day:m.day,time:m.time,route:'chatKey',arg:key,dnd:c.dnd}))})
 }catch{}
 return out.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))).slice(0,24)};
const bgOrigOpenNotif=phoneOpenNotif;
phoneOpenNotif=function(banner,idx){
 let n=(banner?phoneBannerList:phoneNotifList)[idx]
 if(n&&n.route==='chatKey'){
  phoneDismissBanners()
  if(!phoneOpen)phoneOpenShell(true)
  phoneCurrentAppId='wechat';phoneStack=[];phoneCurrent=null
  wechatHome('chat');chatRender(n.arg);return}
 return bgOrigOpenNotif(banner,idx)};
const bgOrigNotifHtml=phoneNotifHtml;
phoneNotifHtml=function(n,idx,banner=false){
 if(n.fxCode){
  let html=bgOrigNotifHtml(n,idx,banner)
  return html.replace(/<span class="phoneNotifAvatar">[\s\S]*?<\/span><span class="phoneNotifMain">/,
   '<span class="phoneNotifAvatar">'+fixedNpcAvatar(FIXED_NPC[n.fxCode].name)+'</span><span class="phoneNotifMain">')}
 return bgOrigNotifHtml(n,idx,banner)};
// ---------- 女主状态（女本位，以她自己为中心，可点击选择保存） ----------
const BG_STATUSES=['搞事业中','专注搞钱','闭关创作','健身打卡','读书充电','旅行中','休息躺平','心情很好','谁也别惹我','恋爱中但清醒','独美中','忙到飞起'];
function bgStatus(){
 let s=g.arc?.status48
 if(!BG_STATUSES.includes(s)){s='搞事业中';if(g.arc)g.arc.status48=s}
 return s}
function bgSetStatus(st){
 if(!BG_STATUSES.includes(st))return
 g.arc.status48=st
 try{save(0,g)}catch{}
 // NPC 对状态有反应：每天最多一次，朋友群或现任私聊提及
 let s=bgState()
 if(s&&s.statusReactDay!==g.t){
  s.statusReactDay=g.t
  let react={'搞事业中':'事业心拉满的人最有魅力，忙完记得吃饭。','专注搞钱':'搞钱的女人最清醒，我支持你。',
   '闭关创作':'闭关别忘了出来透气，作品发我看看。','健身打卡':'自律成这样，难怪状态这么好。',
   '读书充电':'充电的人眼里有光。','旅行中':'玩得开心，照片多发点。','休息躺平':'躺平也是正事，好好休息。',
   '心情很好':'心情好就多笑笑，感染一下我们。','谁也别惹我':'收到，今天谁惹你我帮你记账。',
   '恋爱中但清醒':'恋爱归恋爱，脑子在线，这状态我喜欢。','独美中':'独美的人最自在，羡慕了。','忙到飞起':'忙归忙，记得喝水。'}
  if(g.arc.partner>=0&&bgSeed(91)<.5&&!messages().some(m=>m.i===g.arc.partner))
   bondMail(g.arc.partner,'看见你状态了：「'+st+'」。'+(react[st]||''),['「嗯，我的状态我做主。」','「你倒是看得仔细。」'],'wxCare')
  else bgGroupPush('friend','唐棠',(g.me||'她')+'状态更新了：「'+st+'」。'+(react[st]||''),Math.min(slotNow(),4))}
 wechatHome('me')}
function bgStatusPicker(){
 pop('我的状态','<div class="wxPage" data-wx-tab="me"><p class="wxHint">状态以你自己为中心，想换就换。</p><div class="wxConvList wxFlatList">'+
  BG_STATUSES.map(st=>'<button class="wxConv wxStatusRow" onclick="bgSetStatus(\''+st+'\')"><span class="wxConvMain"><b>'+st+'</b></span>'+(bgStatus()===st?'<span class="wxStatusCheck">✓</span>':'')+'</button>').join('')+
  '</div>'+cityButton('返回','wechatHome(\'me\')')+'</div>',score37.cue('night','远音'),true)}
// ---------- 导师毕业后保留：私聊寒暄 + 去青梧大学看老师 ----------
const bgOrigMentorFavor=typeof mentorFavor32==='function'?mentorFavor32:null;
if(bgOrigMentorFavor)mentorFavor32=function(){return Math.min(100,bgOrigMentorFavor()+(g.arc?.mentorBonus48||0))};
function visitMentor48(){
 if(g.done||g.ap<1||resting()){cityNote('今天没法去青梧大学了，明天再去看陈老师。',-1);return}
 if(!effort(4,2))return
 g.ap--
 let v=daily(),l=life()
 let know=Math.max(0,Math.min(4,100-v.knowledge));v.knowledge+=know
 l.points[2]+=2;l.points[1]+=2
 g.arc.mentorBonus48=Math.min(40,(g.arc.mentorBonus48||0)+5)
 bgTick()
 let lines=['陈老师把新泡的茶推过来：「毕业了还记得回来看看。最近在做什么？」她翻了翻你带来的近况笔记，铅笔在边上画了个小问号，又笑着擦掉。',
  '文澜楼 306 的窗开着。陈老师听你讲完最近的事，点点头：「依据找得很扎实。记住，结论要配得上你的野心。」',
  '陈老师带你去看了新一届的汇报墙：「你那篇定稿我还留着。走得再远，也别把问题问小了。」']
 let text=lines[Math.floor(bgSeed(97)*lines.length)]
 cityNote('拜访陈知微 · 青梧大学文澜楼 306\n'+text,-1)
 pop('陈知微 · 青梧大学','<p>'+esc(text)+'</p><p>学识 +'+know+' · 研究技能 +2 · 表达技能 +2 · 师生好感 +5（现 '+mentorFavor32()+'）</p>'+
  cityButton('和陈老师微信寒暄',"chatRender('fx:TE01')")+cityButton('返回通讯录',"wechatHome('contacts')"))
 try{save(0,g)}catch{}
 if(typeof statToast==='function')statToast(['学识 +'+know,'研究 +2','表达 +2','师生好感 +5'])}
const bgOrigFixedProfile=fixedNpcProfile;
fixedNpcProfile=function(code){
 if(code!=='TE01')return bgOrigFixedProfile(code)
 let p=FIXED_NPC.TE01,grad=!!life().graduated
 pop(p.name+' · '+p.code,
  '<div style="display:flex;gap:14px;align-items:flex-start">'+
  '<span style="flex:0 0 112px;width:112px;height:140px;border-radius:14px;overflow:hidden;display:block;box-shadow:0 6px 18px rgba(78,30,40,.25)">'+fixedNpcImg(p)+'</span>'+
  '<div><h3 style="margin:2px 0 6px">'+esc(p.name)+'</h3>'+
  '<p style="margin:0 0 4px">'+esc(fixedNpcInfoLine(p))+'</p>'+
  '<small>'+esc(p.group)+' · 固定形象 '+p.code+(grad?' · 已毕业，师生情谊还在':'')+'</small>'+
  (life().paper?'<p style="margin:6px 0 0">师生好感 '+mentorFavor32()+'</p>':'')+'</div></div>'+
  cityButton('微信私聊寒暄',"chatRender('fx:TE01')")+
  (grad?cityButton('去青梧大学看老师 · 1 点 · 体力 −4','visitMentor48()',g.done||g.ap<1)
       :cityButton('联系导师 · 论文与汇报','mentor31()'))+
  cityButton('返回通讯录',"wechatHome('contacts')"))};
// ---------- 微信资料：微信号无中文 / 主控可改名改号 / 联系人备注标签星标 ----------
const WX_FIXED_IDS={FR01:'tangtang_fr01',FR02:'lujin_fr02',FR03:'yuqiao_fr03',CO01:'linzhixia_co01',CO02:'xuwen_co02',CO03:'zhouji_co03',CO04:'mengchi_co04',CO05:'wenxi_co05',CO06:'songyuan_co06',TE01:'chenzhiwei_te01',FA01:'mama_fa01',FA02:'baba_fa02',FA03:'gege_fa03',FA04:'xiaoyi_fa04',FA05:'waipo_fa05',FA06:'jiujiu_fa06',FA07:'biaojie_fa07',FA08:'biaodi_fa08'};
function wxProfileState(){
 if(!g?.arc)return null
 let s=g.arc.wxProfile48&&typeof g.arc.wxProfile48==='object'?g.arc.wxProfile48:{}
 s.myName=typeof s.myName==='string'?s.myName:''
 s.myId=/^[A-Za-z0-9_]{6,20}$/.test(s.myId||'')?s.myId:'wuchuan_2601'
 s.remarks=s.remarks&&typeof s.remarks==='object'?s.remarks:{}
 g.arc.wxProfile48=s;return s}
function myWxName(){let s=wxProfileState();return s?.myName||g.me||'我'}
function myWxId(){return wxProfileState()?.myId||'wuchuan_2601'}
function wxIdFor(key){
 if(key.startsWith('fx:'))return WX_FIXED_IDS[key.slice(3)]||'wuchuan_npc'
 let i=+key.slice(1);return 'wuchuan_'+(2601+(i+1)*137)}
function wxOrigName(key){
 let p=bgFixedOfKey(key);if(p)return p.name
 return nameAt(g,+key.slice(1)+1)}
function wxRemark(key){return wxProfileState()?.remarks[key]?.remark||''}
function wxDisplayName(key){return wxRemark(key)||wxOrigName(key)}
function wxRemarkByName(name){
 let s=wxProfileState();if(!s)return name
 for(const key in s.remarks){if(s.remarks[key].remark&&wxOrigName(key)===name)return s.remarks[key].remark}
 return name}
function wxFavorites(){pop('收藏','<div class="wxPage" data-wx-tab="me">'+keepsakes()+cityButton('返回','wechatHome(\'me\')')+'</div>',score37.cue('night','远音'),true)}
function wxSaveMyProfile(){
 let nameEl=document.getElementById('wxMyNameInput'),idEl=document.getElementById('wxMyIdInput')
 let name=(nameEl?.value||'').trim().slice(0,24),id=(idEl?.value||'').trim()
 if(!/^[A-Za-z0-9_]{6,20}$/.test(id)){let m=document.getElementById('wxProfileMsg');if(m){m.textContent='微信号只能用字母、数字和下划线，6–20 位，不能有中文。';m.style.color='#8E2434'}if(typeof statToast==='function')statToast(['微信号不能有中文']);idEl?.focus();return}
 let s=wxProfileState();s.myName=name;s.myId=id
 try{save(0,g)}catch{}
 cityNote('微信资料已保存：'+myWxName()+' · '+id,-1);if(typeof statToast==='function')statToast(['微信资料已保存'])
 phoneSettings()}
function wxContactProfile(key){
 let p=bgFixedOfKey(key),orig=wxOrigName(key),disp=wxDisplayName(key)
 let s=wxProfileState(),r=s.remarks[key]||{}
 let avatar=p?'<span style="width:72px;height:72px;border-radius:16px;overflow:hidden;display:block">'+fixedNpcImg(p)+'</span>'
  :'<span class="chatAvatarImg" style="width:72px;height:72px">'+portraitAt(+key.slice(1))+'</span>'
 let posts=(momState()?.list||[]).filter(x=>p?x.authorCode===p.code:x.i===+key.slice(1)).slice(-3)
 let thumbs=posts.length?posts.map(x=>x.img?'<img src="'+x.img+'" alt="" style="width:54px;height:54px;object-fit:cover;border-radius:8px">':'<span style="width:54px;height:54px;border-radius:8px;background:#f3d9e2;display:inline-flex;align-items:center;justify-content:center;padding:4px;font-size:11px">'+esc(x.text.slice(0,12))+'</span>').join('')
  :'<small>暂无朋友圈动态</small>'
 pop(disp,'<div class="wxPage wxProfile51" data-wx-tab="contacts">'+
  '<div style="display:flex;justify-content:flex-end"><button class="chatMore" onclick="wxEditRemark(\''+key+'\')" aria-label="编辑备注与标签">···</button></div>'+
  '<div style="display:flex;gap:14px;align-items:center">'+avatar+'<div><h3 style="margin:0;font-size:22px">'+esc(disp)+'</h3>'+
  (disp!==orig?'<small>昵称：'+esc(orig)+'</small><br>':'')+
  '<small>微信号：'+esc(wxIdFor(key))+'</small><br><small>地区：雾川</small>'+
  (r.tags?'<br><small>标签：'+esc(r.tags)+'</small>':'')+(r.star?'<br><small>☆ 星标朋友</small>':'')+'</div></div>'+
  '<div class="wxConvList wxFlatList"><button class="wxConv wxMomentsRow" onclick="momProfile(\''+key+'\')"><span class="wxConvMain"><b>朋友圈</b></span><span style="display:flex;gap:6px">'+thumbs+'</span><span class="wxChevron">›</span></button></div>'+
  cityButton('发消息',"chatRender('"+key+"')")+(key==='fx:TE01'?(life().graduated?cityButton('去青梧大学看老师 · 1 点','visitMentor48()',g.done||g.ap<1):cityButton('联系导师 · 论文与汇报','mentor31()')):'')+
  cityButton('音视频通话',p?"wxCallFixed('"+p.code+"')":'dialCall('+key.slice(1)+')')+
  cityButton('返回通讯录',"wechatHome('contacts')")+'</div>',score37.cue('night','远音'),true)}
function wxEditRemark(key){
 let s=wxProfileState(),r=s.remarks[key]||{}
 pop('编辑备注与标签','<div class="wxPage" data-wx-tab="contacts">'+
  '<p><label>备注名<br><input id="wxRemarkInput" maxlength="24" value="'+esc(r.remark||'')+'" placeholder="清空则恢复原名：'+esc(wxOrigName(key))+'" style="width:100%"></label></p>'+
  '<p><label>标签<br><input id="wxTagsInput" maxlength="40" value="'+esc(r.tags||'')+'" placeholder="如：朋友、饭搭子" style="width:100%"></label></p>'+
  '<p><label><input type="checkbox" id="wxStarInput" '+(r.star?'checked':'')+'> 星标朋友</label></p>'+
  cityButton('保存',"wxSaveRemark('"+key+"')")+cityButton('返回资料页',"wxContactProfile('"+key+"')")+'</div>',
  score37.cue('night','远音'),true)}
function wxSaveRemark(key){
 let s=wxProfileState()
 let remark=(document.getElementById('wxRemarkInput')?.value||'').trim().slice(0,24)
 let tags=(document.getElementById('wxTagsInput')?.value||'').trim().slice(0,40)
 let star=!!document.getElementById('wxStarInput')?.checked
 s.remarks[key]={remark,tags,star}
 try{save(0,g)}catch{}
 cityNote(remark?'备注已保存：'+remark:'备注已清空，恢复原名。',-1)
 wxContactProfile(key)}
function wxCallFixed(code){
 let p=FIXED_NPC[code],pres=bgFixedPresence(code)
 pop(p.name,'<div class="wxPage"><div style="text-align:center;padding:28px 0">'+
  '<span style="width:96px;height:96px;border-radius:50%;overflow:hidden;display:inline-block">'+fixedNpcImg(p)+'</span>'+
  '<h3>'+esc(wxDisplayName('fx:'+code))+'</h3><p>'+esc(pres.label)+' · '+esc(pres.place)+'</p>'+
  '<p>'+(pres.busy?'对方正忙，稍后再拨。':'正在呼叫…接通后先寒暄两句。')+'</p></div>'+
  cityButton('挂断',"wxContactProfile('fx:"+code+"')")+
  cityButton('改发微信',"chatRender('fx:"+code+"')")+'</div>',score37.cue('night','远音'),true)}
function wxStarredHtml(){
 let s=wxProfileState();if(!s)return ''
 return Object.keys(s.remarks).filter(k=>s.remarks[k].star).map(key=>{
  let p=bgFixedOfKey(key)
  return '<button class="wxConv" onclick="wxContactProfile(\''+key+'\')">'+
   (p?wxPersonAvatar(p.name):'<span class="wxConvAvatar">'+portraitAt(+key.slice(1))+'</span>')+
   '<span class="wxConvMain"><b>'+esc(wxDisplayName(key))+'</b>'+(wxRemark(key)?'<small>'+esc(wxOrigName(key))+'</small>':'')+'</span></button>'}).join('')}
// 私聊顶栏显示备注
const bgOrigChatTitle2=chatTitle;
chatTitle=function(key){
 if(key.startsWith('fx:')||/^p\d+$/.test(key))return wxDisplayName(key)
 return bgOrigChatTitle2(key)};
