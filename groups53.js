// V53 P1 多人群聊完整版：新群类型/群管理/群红包/投票接龙/隐藏群截图。
// 复用 chat.js 统一消息模型与 bg.js 双时钟：事件到游戏时段才释放，不提前露出。
function g53State(){
 if(!g?.arc)return null
 let s=g.arc.groups53&&typeof g.arc.groups53==='object'?g.arc.groups53:{}
 s.custom=Array.isArray(s.custom)?s.custom:[]
 s.meta=s.meta&&typeof s.meta==='object'?s.meta:{}
 s.queue=Array.isArray(s.queue)?s.queue:[]
 s.genDay=Number.isFinite(s.genDay)?s.genDay:0
 s.seq=Number.isFinite(s.seq)?s.seq:0
 s.hidden=s.hidden&&typeof s.hidden==='object'?s.hidden:{}
 s.events=s.events&&typeof s.events==='object'?s.events:{}
 g.arc.groups53=s
 return s}
function g53Seed(...ns){return dynSeed(ns.reduce((a,n,k)=>a+(Number(n)||0)*(k+3)*7919,(g.arc?.seed||7)*104729+g.t*1299709))}
function g53Meta(key){let s=g53State();if(!s)return{}
 let m=s.meta[key]&&typeof s.meta[key]==='object'?s.meta[key]:{}
 m.extra=Array.isArray(m.extra)?m.extra:[]
 s.meta[key]=m;return m}
function g53Fixed(code){let p=FIXED_NPC[code];return{name:p.name,role:p.role,code}}
function g53Main(i){return{name:nameAt(g,i+1),role:g.arc.roles[i]?.kind||'主要人物',i}}
function g53Defs(){
 if(!g?.arc)return[]
 let l=life(),student=l.student&&!l.dual,defs=[]
 if(!student)defs.push({key:'g53:dept',kind:'dept',title:'部门私下小群',owner:'林知夏',
  notice:'私下发牢骚可以，截屏外传免谈；拼单与换班互助。',
  members:['CO01','CO02','CO05','CO06'].map(g53Fixed)})
 let partyMates=(g.arc.crew||[]).map(c=>{let p=fixedNpcByName(c.name);return p?g53Fixed(p.code):{name:c.name,role:c.role}})
 let extra=g.arc.partner>=0?g.arc.partner:g.arc.roles.findIndex(r=>r.male)
 if(extra>=0)partyMates.push(g53Main(extra))
 defs.push({key:'g53:party',kind:'party',title:'周末聚会临时群',owner:'唐棠',
  notice:'时间点位投票定，迟到者请奶茶。',members:partyMates})
 defs.push({key:'g53:family',kind:'family',title:'一家人',owner:'妈妈',
  notice:'报平安、寄吃食、视频；你的局你做主，家里只管惦记。',
  members:['FA01','FA02','FA03','FA04','FA05','FA06','FA07','FA08'].map(g53Fixed)})
 let ex=g.arc.exMan
 if(ex&&ex.i>=0&&!ex.cut)defs.push({key:'g53:exgroup',kind:'exgroup',title:'老朋友小聚',owner:'唐棠',
  notice:'老熟人了，有话好好说，别翻旧账到半夜。',
  members:[g53Main(ex.i),g53Fixed('FR01'),g53Fixed('FR02')]})
 if(l.paper||l.graduated||student)defs.push({key:'g53:mentor',kind:'mentor',title:'陈老师课题小群',owner:'陈知微',
  notice:'汇报顺序、参考文献格式、答疑档期在此确认。',
  members:[g53Fixed('TE01'),g53Fixed('CO01'),g53Fixed('CO03')]})
 ;(g53State()?.custom||[]).forEach(c=>defs.push({key:c.key,kind:'custom',title:c.title,owner:c.owner||'我',
  notice:c.notice||'新群开张，有话直说。',members:c.members||[]}))
 defs.forEach(d=>{
  let m=g53Meta(d.key)
  if(m.notice)d.notice=m.notice
  if(m.owner)d.owner=m.owner
  let seen=new Set(d.members.map(x=>x.name))
  ;(m.extra||[]).forEach(x=>{if(!seen.has(x.name)){d.members.push(x);seen.add(x.name)}})})
 return defs}
function g53Def(key){return g53Defs().find(d=>d.key===key)||null}
function g53Is(key){return typeof key==='string'&&key.startsWith('g53:')}
const g53OrigIsGroup=chatIsGroup;
chatIsGroup=function(key){return g53OrigIsGroup(key)||g53Is(key)};
const g53OrigGroupTitle=chatGroupTitle;
chatGroupTitle=function(key){let d=g53Def(key);return d?d.title:g53OrigGroupTitle(key)};
const g53OrigGroupMembers=chatGroupMembers;
chatGroupMembers=function(key){let d=g53Def(key);return d?d.members:g53OrigGroupMembers(key)};
// 群昵称显示：主控在群里的昵称优先
function g53MyNick(key){return g53Meta(key).nick||myWxName()}

// ---------- 自主互动文案（成员互相接话） ----------
const G53_TALK={
 dept:[
  [['排班表我私下对过，周五那格确实撞了。','我去找主管扯，就说咱们核过了。','去的时候捎上我，我作证。']],
  [['茶水间咖啡豆又见底，谁补？','下楼顺路带，票据留好。','救命，奶茶我请。']],
  [['甲方又改需求了，第三轮。','别慌，变更点我标红了。','今晚谁陪对单？夜宵我包。']],
  [['午饭拼单，十二点准时截。','算我一份，还那家。','奶茶我请，报口味，快。']]],
 party:[
  [['周末局，火锅还是烧烤？投。','火锅，饮料我拎。','烧烤吧，江边那家有露台。']],
  [['接龙：周六能到的扣1。','1，带蛋糕。','1，带相机，谁都不许跑。']],
  [['上回聚会照修完了，丢群里。','这张抓拍绝，已存。','下次站位听我的，稳出片。']],
  [['谁把充电线落我包里了？','我的，周末还我就行。','认领成功，顺便请杯奶茶。']]],
 family:[
  [['雾川下雨了，带伞没？','她准又忘，包里常备一把。','寄的吃的到了塞冰箱，别放坏。']],
  [['周末视频？冻了一盒饺子给你寄。','别寄太多，她冰箱塞不下。','她爱吃就行，你少操心。']],
  [['工作顺不顺？累了就歇。','手头紧不紧？缺钱开口。','她自己拿主意，咱们惦记着就行。']],
  [['小姨新试了道菜，发图给你瞧。','看着不错，下次回家做给她。','她忙，别老催着赶回来。']]],
 exgroup:[
  [['好久没凑，周末老席位？','我都行，看她档期。','先说好，只吃饭，不翻旧账。']],
  [['过旧铺子，老板还问起你们。','……老板记性挺沉。','改天去坐坐，他准高兴。']],
  [['这歌还记得吗？当年单曲循环一夏。','记得，那阵谁都不肯先睡。','现在听，像旁人的旧事了。']]],
 mentor:[
  [['汇报顺序定了，提前十分钟到文澜楼。','收到，数据页我再复核一遍。','参考文献格式统好了，今晚发群。']],
  [['结论依据要写实，这是底线。','老师，补了两个来源，够吗？','够，汇报时把逻辑串顺。']],
  [['答疑挪到下午三点，别跑空。','收到，谢谢老师。','问题单攒一周了，带过去聊。']]],
 custom:[
  [['新群开张，先冒个泡。','来了来了，盘子热起来。','以后有事群里喊，随叫随到。']],
  [['周末谁有空？出来透透气。','我有空，点位你们定。','算我，带饮料。']]]};
const G53_REPLY={
 dept:{chat:['收到，我跟进。','私下说，别截屏外传。','我作证，排班确实撞了。','拼单算我。','辛苦，夜宵我包。'],
  work:['收到，今晚准点交付，私下对单。','变更点标红了，我先看标红的。','排班撞了，我去扯，你作证。','甲方又改？变更单发群里。'],
  food:['拼单算我，十二点截。','奶茶我请，报口味。','午饭楼下那家，我先排。','加班餐订妥，前台取。'],
  weather:['通勤留神，迟到群里报。','雨太大，改线上对单。','前台备了伞，自取。','这天适合居家，可惜要交付。'],
  gossip:['私下小群说说得了，别外传。','截屏免谈，我啥也没看见。','展开讲，瓜子我备。','笑完接着对单。'],
  sad:['辛苦了，活我先顶一截。','别硬撑，请假我陪你走流程。','热奶茶放你工位了。','今晚先收，明天一起收尾。'],
  love:['私下小群秀可以，喜糖别忘。','下班约会去，活我盯一会儿。','甜归甜，对单别迟到。','带出来让我们把把关。']},
 party:{chat:['来！饮料我拎。','投火锅。','接龙+1。','照丢群里，我要存。','迟到请奶茶，说定。'],
  food:['火锅举手，毛肚锁死。','烧烤吧，江边露台。','我带蛋糕，你们带饮料。','点位发群里，我先占座。'],
  work:['忙完就来，局给我留座。','加班的云干杯，周末补。','收工喊我，夜宵局接上。','先忙，迟到我请奶茶。'],
  weather:['雨大就改室内局，我订包间。','带伞，江边风大。','下雨也去，火锅更香。','鞋泡透了，改天再约？'],
  gossip:['展开讲，聚会当面审。','截图发来，我验成色。','这局我站你。','聚会时细说，我备瓜子。'],
  sad:['出来透透气，我们陪你。','别一个人待着，来局上坐坐。','热汤给你留着。','今晚不谈烦心事，只吃饭。'],
  love:['带出来聚会把把关，先过我们这关。','哟，秀起来了，喜糖呢？','甜得牙疼，继续。','截图了，聚会当面问。']},
 family:{work:['工作顺不顺？累了就歇。','别硬撑。','忙完回家炖汤。','有难处跟家里说。'],weather:['带伞没？路滑慢点。','多穿点。','到家报信。','包里常备伞。'],sad:['累就歇。','想家就回。','早点睡。','谁欺负你了？'],love:['带回来瞧瞧。','你做主，家里惦记。','对你好就行。','周末视频打招呼。'],chat:['到家吱一声，妈惦记。','吃了吗？冰箱别留剩。','累就歇，别硬撑。','周末视频，包了饺子。','够花吗？缺钱开口。'],
  food:['饺子冻了一盒，寄给你。','多吃点，别光啃外卖。','小姨新试了道菜，回来吃。','外婆给你留了好吃的。'],
  work:['工作顺不顺？累了就歇。','别硬撑，身子是自己的。','忙完回家，炖汤等你。','有难处跟家里说。'],
  weather:['带伞没？雾川下雨路滑。','多穿点，别感冒。','雨大慢点走，到家报信。','包里常备一把伞。'],
  gossip:['谁家孩子？展开说说。','别乱传，听听就好。','你自己的局你做主。','家里只管惦记，不掺和。'],
  sad:['累就歇，活干不完。','想家就回，屋子留着。','早点睡，睡够才顶得住。','谁欺负你了？跟家里说。'],
  love:['带回来让我们瞧瞧。','你自己拿主意，家里惦记着。','对你好就行，别的慢慢来。','周末视频，让我们打个招呼。']},
 exgroup:{food:['老席位，火锅？','我请，别抢。','点位发群里。','只吃饭不翻旧账。'],work:['忙完老地方见。','加班云干杯。','收工喊一声。','留座。'],weather:['雨大改室内。','带伞。','下雨也聚。','到了吱声。'],sad:['别一个人扛。','出来坐坐。','热的留着。','累了就歇。'],love:['过得好就行。','带出来见见。','别拘着。','喜糖发群里。'],chat:['翻篇了，吃饭要紧。','老熟人，别拘着。','接不住，换题。','周末见，老地方。'],
  food:['老席位，火锅还是烧烤？','我请，别抢，老规矩。','点位发群里，准时到。','只吃饭，不翻旧账。'],
  work:['忙完老地方见。','加班的云干杯。','收工喊一声。','先忙，局给你留座。'],
  weather:['雨大改室内，老地方有包间。','带伞，老街口风大。','下雨也聚，热汤暖和。','慢点走，到了吱声。'],
  gossip:['老熟人的瓜，展开讲。','别翻旧账到半夜。','听听就好，不掺和。','哈哈，还是老样子。'],
  sad:['别一个人扛，老朋友都在。','出来坐坐，不谈以前。','老席位给你留着，热茶也备了。','累了就歇，我们陪你。'],
  love:['过得好就行，祝福是真心的。','带出来见见，老朋友把把关。','甜归甜，别拘着。','喜糖记得发群里。']},
 mentor:{chat:['收到，老师。','今晚改完发群。','顺序记下了。','谢老师提点。'],
  work:['收到，汇报顺序记下了，提前十分钟到。','参考文献格式统好了，今晚发群。','数据页复核完，结论依据写实了。','答疑问题单攒好了，带过去。'],
  food:['食堂二楼新窗口，汇报完去试。','咖啡我带，老师您那杯不加糖。','拼单算我，课题组一起。','吃完再改稿，不急这一会儿。'],
  weather:['去文澜楼路上慢点，雨大。','带伞，汇报别淋透。','改线上答疑也行，听老师安排。','通勤留余量，提前到。'],
  gossip:['咳，课题小群，注意观感。','别外传，接着改稿。','啥也没看见，继续汇报。','笑完把逻辑串顺。'],
  sad:['老师，我有点撑不住，想请半天假。','改稿改到头疼，先歇一会儿。','谢谢老师关心，我缓缓。','今晚早点睡，明天继续。'],
  love:['咳，课题小群，私事私聊。','祝福，喜糖记得带课题组一份。','下班约会去，稿子我帮你盯。','甜归甜，汇报别迟到。']},
 custom:{food:['报名，饮料我带。','点位发群里。','我请。','先占座。'],work:['忙完就来。','加班云干杯。','收工喊我。','晚点细聊。'],weather:['带伞慢点。','改室内。','下雨也去。','到了吱声。'],gossip:['展开讲。','截图发来。','站你这边。','有下集。'],sad:['我在，慢慢说。','出来透透气。','别一个人待着。','热的留着。'],love:['秀起来了。','带出来把把关。','喜糖呢？','甜得牙疼。'],chat:['来了，听你们。','+1。','有事喊。','哈哈接着。'],
  food:['报名，饮料我带。','吃，点位发群里。','我请，别抢。','先占座，你们随后到。'],
  work:['忙完就来，留个座。','加班云干杯。','收工喊我。','先忙，晚点细聊。'],
  weather:['带伞，雨大慢点。','改室内吧，我订位。','下雨也去，热汤暖和。','到了吱一声。'],
  gossip:['展开讲，瓜子备好。','截图发来。','站你这边。','哈哈有下集。'],
  sad:['我在，慢慢说。','出来透透气。','别一个人待着。','热的给你留着。'],
  love:['哟，秀起来了。','带出来把把关。','喜糖呢？','甜得牙疼。']}};
function g53Pick(pool,seed,recent){let fresh=pool.filter(x=>!recent.has(x));let a=fresh.length?fresh:pool
 return a[Math.floor(g53Seed(seed,a.length)*a.length)]}
function g53Recent(key){let c=chatConv(key);return new Set((c?.msgs||[]).slice(-16).map(m=>m.text))}

// ---------- 后台生成与释放 ----------
function g53GenDay(){
 let s=g53State();if(!s||!g.t||s.genDay>=g.t)return
 s.genDay=g.t
 s.queue=s.queue.filter(e=>e.day>=g.t-1)
 g53Defs().forEach((d,di)=>{
  let m=g53Meta(d.key);if(m.left||m.removed)return
  let slot={dept:2,party:4,family:4,exgroup:4,mentor:2,custom:3}[d.kind]??3
  if(g53Seed(10+di)>.88)return
  let talks=G53_TALK[d.kind]||G53_TALK.custom
  let talk=talks[Math.floor(g53Seed(20+di)*talks.length)]
  if(Array.isArray(talk)&&Array.isArray(talk[0]))talk=talk[0] // V79: 谈话是 [[句,句,句]]，拆开逐人发，别把数组塞进一条气泡逗号拼接
  let members=d.members.filter(x=>x.name)
  if(!members.length)return
  let start=Math.floor(g53Seed(30+di)*members.length)
  let lines=talk.map((text,k)=>({member:members[(start+k)%members.length],text:String(text)}))
  let ev={id:++s.seq,day:g.t,slot,key:d.key,kind:'talk',lines,done:false}
  // 偶发投票/接龙/红包/吵架和好
  let roll=g53Seed(40+di)
  if((d.kind==='party'||d.kind==='dept')&&roll<.22)ev.kind='vote'
  else if(d.kind==='party'&&roll<.38)ev.kind='chain'
  else if((d.kind==='family'||d.kind==='party')&&roll<.52)ev.kind='packet'
  else if((d.kind==='dept'||d.kind==='party')&&roll<.64)ev.kind='argue'
  s.queue.push(ev)})
 // 被移出事件（只发生一次，之后可申请回来）
 if(g.t>=6&&!s.events.removed&&g53Seed(77)<.5){
  s.events.removed='queued'
  s.queue.push({id:++s.seq,day:g.t,slot:3,key:'g53:party',kind:'removed',done:false})}
 // 群主转让事件：部门群主把群主转给主控（只一次）
 if(g.t>=5&&!s.events.transfer&&g53Def('g53:dept')&&g53Seed(78)<.6){
  s.events.transfer='queued'
  s.queue.push({id:++s.seq,day:g.t,slot:3,key:'g53:dept',kind:'transfer',done:false})}
 // 隐藏群截图：朋友转发（只一次，条件放宽保证能遇见）
 if(g.t>=3&&!s.hidden.stage){
  s.hidden.stage='queued'
  s.queue.push({id:++s.seq,day:g.t,slot:4,key:'friend',kind:'hiddenShot',done:false})}}
function g53Push(key,member,text,slot,extra={}){
 return chatPush(key,{day:g.t,time:BG_SLOTS[Math.min(slot,4)],from:member.i!=null?member.i:member.name,
  name:member.name,text,readByMe:false,bg53:true,...extra})}
function g53Release(ev){
 let s=g53State(),d=g53Def(ev.key),slot=ev.slot
 try{
  if(ev.kind==='hiddenShot'){g53HiddenShot(slot);ev.done=true;return}
  if(!d){ev.done=true;return}
  let m=g53Meta(ev.key)
  if(ev.kind==='removed'){
   m.removed=true;s.events.removed='done'
   chatPush(ev.key,{day:g.t,time:BG_SLOTS[slot],from:'system',type:'system',
    text:'你被移出群聊。唐棠私敲：手滑还是蓄意，她去撬个明白。',readByMe:false})
   ev.done=true;return}
  if(ev.kind==='transfer'){
   m.owner='我';s.events.transfer='done'
   chatPush(ev.key,{day:g.t,time:BG_SLOTS[slot],from:'system',type:'system',
    text:'林知夏将群主转让给了你。',readByMe:false})
   g53Push(ev.key,d.members[0],'往后这群归你管，公告与拼单全看你拍板。',slot)
   ev.done=true;return}
  if(m.left||m.removed){ev.done=true;return}
  if(ev.kind==='vote'){
   let a=d.members[0]
   g53Push(ev.key,a,d.kind==='party'?'周末局吃什么？投票拍板。':'周五团建去哪？投票定。',slot,
    {type:'vote',vote:{q:d.kind==='party'?'周末聚会吃什么':'周五团建去哪',
     options:(d.kind==='party'?['火锅','烧烤','日料']:['火锅','唱歌','看展']).map(t=>({t,votes:[]}))}})
   d.members.slice(1,3).forEach((mb,k)=>{
    let msg=chatConv(ev.key).msgs.at(-1)
    if(msg?.vote)msg.vote.options[k%msg.vote.options.length].votes.push(mb.name)})
  }else if(ev.kind==='chain'){
   g53Push(ev.key,d.members[0],'接龙：周六能到的扣1，我先来。1。',slot)
   d.members.slice(1,3).forEach((mb,k)=>g53Push(ev.key,mb,(k+2)+'，我带'+(k?'相机':'饮料')+'。',slot))
  }else if(ev.kind==='packet'){
   let sender=d.members[Math.floor(g53Seed(55)*d.members.length)]
   g53NpcPacket(ev.key,sender,slot)
  }else if(ev.kind==='argue'){
   let a=d.members[0],b=d.members[1]||d.members[0]
   g53Push(ev.key,a,'上回那事你是不是漏了？说好你兜底。',slot)
   g53Push(ev.key,b,'没忘，是忙；语气别这么冲行吗。',slot)
   g53Push(ev.key,a,'……行，我话重了，今晚请奶茶，翻篇。',slot)
   g53Push(ev.key,b,'这还像话，三分糖，别记错。',slot)
  }else{
   ;(ev.lines||[]).forEach((l,k)=>{
    let extra={}
    if(k===1&&g53Seed(60+k)<.25)extra={type:'sticker',text:['😄','🙂','🥺','🫂'][k%4]}
    if(k===2&&ev.lines[0])extra.quote={name:ev.lines[0].member.name,text:ev.lines[0].text}
    g53Push(ev.key,l.member,l.text,slot,extra)})}
 }catch(e){}
 ev.done=true}
function g53SeedHistory(){
 // 空群（尤其家人群）补历史消息，进群不空荡；只补一次，已读不计未读
 g53Defs().forEach(d=>{
  let meta=g53Meta(d.key),c=chatConv(d.key)
  if(meta.seeded55||meta.left||meta.removed)return
  meta.seeded55=true
  if(c.msgs.some(m=>timeVisible(m.day,m.time))||!d.members.length)return
  let talks=G53_TALK[d.kind]||G53_TALK.custom
  let lines=[...(talks[0]?.[0]||[]),...(talks[1]?.[0]||[])].slice(0,5)
  lines.forEach((text,k)=>{
   let member=d.members[k%d.members.length]
   chatPush(d.key,{day:Math.max(1,g.t-1),time:g.t===1?'07:30':k<3?'20:00':'22:30',
    from:member.i!=null?member.i:member.name,name:member.name,text,readByMe:true,seed55:true})})})}
function g53Tick(){
 if(!g?.arc||!g.t)return[]
 try{g53SeedHistory()}catch{}
 g53GenDay()
 let s=g53State();if(!s)return[]
 let now=g.done?5:slotNow(),fired=[]
 s.queue.forEach(ev=>{if(!ev.done&&(ev.day<g.t||(ev.day===g.t&&ev.slot<=now))){g53Release(ev);fired.push(ev)}})
 if(fired.length){try{save(0,g)}catch{};try{phoneNotifyCheck()}catch{}}
 return fired}
const g53OrigBgTick=bgTick;
bgTick=function(){let r=g53OrigBgTick();try{g53Tick()}catch{}return r};
const g53OrigSync=chatSyncLegacy;
chatSyncLegacy=function(){g53OrigSync();try{g53Tick()}catch{}};

// ---------- 群红包（拼手气，钱包同源） ----------
function g53PacketInit(msg,total,count){
 msg.type='redpacket';msg.amt=total;msg.status='pending'
 msg.packet53={total,count,remaining:total,claims:[]}
 return msg}
function g53NpcPacket(key,sender,slot){
 let total=[52,88,100,131,200][Math.floor(g53Seed(56)*5)]
 let count=Math.min(5,Math.max(2,chatGroupMembers(key).length))
 let msg=g53Push(key,sender,sender.name==='妈妈'?'塞个红包，挑点热乎的吃。':'红包落场，手气见真章。',slot??3)
 g53PacketInit(msg,total,count)
 // 其他成员陆续抢（现实秒级），给主控留一份
 chatGroupMembers(key).filter(m=>m.name!==sender.name).slice(0,count-1).forEach((m,k)=>{
  setTimeout(()=>{g53Claim(key,msg.id,m.name);if(chatCurrentKey===key)chatRender(key)},900*(k+1))})
 return msg}
function g53Claim(key,id,who){
 let msg=chatConv(key)?.msgs.find(x=>x.id===id)
 if(!msg?.packet53)return null
 let p=msg.packet53
 if(p.claims.some(c=>c.name===who)||p.claims.length>=p.count||p.remaining<=0)return null
 let left=p.count-p.claims.length
 let share=left===1?p.remaining:Math.max(1,Math.min(p.remaining-left+1,
  Math.round(p.remaining/left*(0.4+g53Seed(id,p.claims.length,who.length)*1.4))))
 p.remaining-=share;p.claims.push({name:who,amt:share})
 if(p.claims.length>=p.count||p.remaining<=0)msg.status='claimed'
 return share}
function g53Grab(key,id){
 let share=g53Claim(key,id,g.me||'我')
 if(share==null)return
 post(share,'微信群红包 · '+chatGroupTitle(key))
 chatPush(key,{from:'system',type:'system',text:'你抢到了 ¥'+share+'，已存入钱包。',readByMe:true})
 phoneSave();chatRender(key)}
function g53PacketRecords(key){
 let rows=[]
 ;(chatConv(key)?.msgs||[]).filter(m=>m.packet53).slice(-8).reverse().forEach(m=>{
  rows.push('<div class="g53Record"><b>'+esc(m.name)+'的红包 ¥'+m.packet53.total+'</b><small>'+
   m.packet53.claims.map(c=>esc(c.name)+' ¥'+c.amt).join(' · ')+
   (m.packet53.remaining>0?' · 还剩 ¥'+m.packet53.remaining:' · 已抢完')+'</small></div>')})
 return rows.length?rows.join(''):'<p class="wxEmpty">还没有群红包记录。</p>'}
// 主控发群红包：金额+个数，钱包扣款，其余成员抢
const g53OrigMoneyPanel=chatMoneyPanel;
chatMoneyPanel=function(key,type){
 if(!(chatIsGroup(key)&&type==='redpacket'))return g53OrigMoneyPanel(key,type)
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatMoneyPanel"><b>发群红包 · 拼手气</b><small>钱包余额 ¥'+balance().toLocaleString()+'</small>'+
  '<input id="chatMoneyAmt" type="number" min="1" step="1" placeholder="总金额（元）">'+
  '<input id="g53PacketCount" type="number" min="1" max="20" step="1" value="'+Math.min(5,chatGroupMembers(key).length+1)+'" placeholder="红包个数">'+
  '<input id="chatMoneyNote" maxlength="30" placeholder="备注，如：恭喜发财">'+
  '<button onclick="g53SendPacket(\''+key+'\')">塞钱进红包</button><p id="chatMoneyErr" class="chatErr"></p></div>'};
function g53SendPacket(key){
 let amt=Math.floor(Number(document.getElementById('chatMoneyAmt')?.value))
 let count=Math.max(1,Math.min(20,Math.floor(Number(document.getElementById('g53PacketCount')?.value))||1))
 let note=document.getElementById('chatMoneyNote')?.value.trim()||'恭喜发财，大吉大利'
 let err=document.getElementById('chatMoneyErr')
 if(!Number.isSafeInteger(amt)||amt<count){if(err)err.textContent='总金额至少要够每个红包 ¥1。';return}
 if(balance()<amt){if(err)err.textContent='钱包余额不足，最多可发 ¥'+balance().toLocaleString()+'。';return}
 post(-amt,'微信群红包 · '+chatGroupTitle(key))
 chatSend(key,note,{type:'redpacket',amt})
 let msg=chatConv(key).msgs.at(-1)
 g53PacketInit(msg,amt,count)
 chatRender(key);phoneSave()
 chatGroupMembers(key).slice(0,count).forEach((m,k)=>{
  setTimeout(()=>{g53Claim(key,msg.id,m.name)
   if(chatCurrentKey===key)chatRender(key)},900*(k+1))})}
// ---------- 投票 ----------
function g53Vote(key,id,idx){
 let msg=chatConv(key)?.msgs.find(x=>x.id===id)
 if(!msg?.vote||msg.vote.options.some(o=>o.votes.includes(g.me||'我')))return
 msg.vote.options[idx].votes.push(g.me||'我')
 phoneSave();chatRender(key)}
function g53StartVote(key){
 let d=g53Def(key),kind=d?.kind||'grp'
 let q=kind==='family'?'周末视频还是回家吃饭':kind==='dept'?'周五团建去哪':'周末聚会吃什么'
 let options=kind==='family'?['视频聊天','回家吃饭']:kind==='dept'?['火锅','唱歌','看展']:['火锅','烧烤','日料']
 let msg=chatPush(key,{from:'me',name:g.me||'我',type:'vote',text:q,readByMe:true,
  vote:{q,options:options.map(t=>({t,votes:[]}))}})
 chatRender(key);phoneSave()
 chatGroupMembers(key).slice(0,3).forEach((m,k)=>{
  setTimeout(()=>{if(!msg.vote.options.some(o=>o.votes.includes(m.name)))
   msg.vote.options[Math.floor(g53Seed(msg.id,k)*options.length)%options.length].votes.push(m.name)
   if(chatCurrentKey===key)chatRender(key)},900*(k+1))})}
function g53StartChain(key){
 chatSend(key,'接龙：能到的扣1，我先来。1。')}
// ---------- 隐藏群截图 ----------
function g53HiddenLines(){
 let partner=g.arc.partner>=0?nameAt(g,g.arc.partner+1):null
 let ex=g.arc.exMan?.i>=0?g.arc.exMan.name:null
 let a=partner||ex||nameAt(g,1),b=nameAt(g,Math.min(2,g.arc.roles.length))
 return[{name:a,text:'她问我在哪，我说加班，其实在'+b+'这儿。'},
  {name:b,text:'不怕她查岗？她醋劲可不小。'},
  {name:a,text:'怵，所以别拉她，图也别外传。'},
  {name:b,text:'行，想清楚，瞒得住一时瞒不住一世。'}]}
function g53HiddenShot(slot){
 let s=g53State();if(s.hidden.stage==='done')return
 s.hidden.stage='done';s.hidden.day=g.t
 let lines=g53HiddenLines()
 s.hidden.lines=lines
 chatPush('friend',{day:g.t,time:BG_SLOTS[Math.min(slot,4)],from:'唐棠',name:'唐棠',
  type:'shot53',text:'姐妹，截到个东西，喘口气再点；别说是哪儿漏的。',
  shot:lines,readByMe:false,bg53:true})}
function g53ViewShot(key,id){
 let msg=chatConv(key)?.msgs.find(x=>x.id===id)
 if(!msg?.shot)return
 let body='<div class="g53Shot"><p class="g53ShotHead">聊天截图 · 你不在的群</p>'+
  msg.shot.map(l=>'<div class="g53ShotRow"><b>'+esc(l.name)+'</b><span>'+esc(l.text)+'</span></div>').join('')+
  '<p class="wxHint">他们有个没你的局。装瞎、探风，还是当面掀桌，你定。</p>'+
  cityButton('装没看见，先观察',"g53ShotChoice('ignore')")+
  cityButton('私聊试探他',"g53ShotChoice('probe')")+
  cityButton('群里点破',"g53ShotChoice('confront')")+
  cityButton('返回群聊',"chatRender('"+key+"')")+'</div>'
 pop('转发截图',wxShell('chat',body),score37.cue('night','远音'),true)}
function g53ShotChoice(choice){
 let s=g53State();if(s.hidden.choice)return chatRender('friend')
 s.hidden.choice=choice
 let i=g.arc.partner>=0?g.arc.partner:(g.arc.exMan?.i>=0?g.arc.exMan.i:0)
 if(choice==='probe'&&g.arc.roles[i]){
  bondMail(i,'最近是不是有事瞒着？别急着撇清，截图在手。',
   ['「……你听我解释，那群就是聊工作的。」','「截图哪来的？谁发你的？」'],'wxJealous')
  shiftLink(i,0,0,3);tagMemory(i,'hidden53','你拿着隐藏群截图试探他',2)}
 else if(choice==='confront'&&g.arc.roles[i]){
  chatPush('grp',{from:'me',name:g.me||'我',text:'听说有个群没我？聊什么见不得光的东西？',readByMe:true})
  shiftLink(i,-2,0,4);tagMemory(i,'hidden53','你在群里点破了隐藏群',3)}
 else if(g.arc.roles[i])tagMemory(i,'hidden53','你看见了隐藏群截图，先按兵不动',1)
 phoneSave();chatRender(choice==='confront'?'grp':'friend')}
// ---------- 消息渲染：投票/截图/群红包 ----------
const g53OrigMsgHtml=chatMsgHtml;
chatMsgHtml=function(key,m,cont=false){
 if(m.type==='vote'&&m.vote){
  let mine=m.from==='me',voted=m.vote.options.some(o=>o.votes.includes(g.me||'我'))
  let total=m.vote.options.reduce((n,o)=>n+o.votes.length,0)
  let inner='<div class="g53Vote"><b>投票 · '+esc(m.vote.q)+'</b>'+
   m.vote.options.map((o,idx)=>'<button class="g53VoteOpt" '+(voted?'disabled':'')+
    ' onclick="g53Vote(\''+key+'\','+m.id+','+idx+')"><span>'+esc(o.t)+'</span><small>'+
    o.votes.length+' 票'+(o.votes.length?' · '+o.votes.map(esc).join('、'):'')+'</small></button>').join('')+
   '<small>'+(voted?'你已投票':'点选项投票')+' · 共 '+total+' 票</small></div>'
  return '<div class="chatRow '+(mine?'mine':'')+'">'+(mine?'':chatAvatarHtml(key,m))+
   '<div class="chatCol">'+(chatIsGroup(key)&&!mine?'<small class="chatName">'+esc(wxRemarkByName(m.name))+'</small>':'')+
   '<div class="chatBubble '+(mine?'mine':'')+'">'+inner+'</div></div>'+(mine?chatAvatarHtml(key,m):'')+'</div>'}
 if(m.type==='shot53'){
  let inner='<button class="g53ShotBtn" onclick="g53ViewShot(\''+key+'\','+m.id+')">'+
   '<span class="g53ShotThumb">聊天截图</span><span>'+esc(m.text)+'</span><small>点开看截图</small></button>'
  return '<div class="chatRow">'+chatAvatarHtml(key,m)+
   '<div class="chatCol"><small class="chatName">'+esc(wxRemarkByName(m.name))+'</small>'+
   '<div class="chatBubble">'+inner+'</div></div></div>'}
 if(m.type==='redpacket'&&m.packet53){
  let mine=m.from==='me',p=m.packet53,got=p.claims.find(c=>c.name===(g.me||'我'))
  let inner='<div class="chatMoney packet"><b>群红包 ¥'+p.total+'</b><small>'+esc(m.text||'')+'</small>'+
   '<small>'+p.claims.length+'/'+p.count+' 已抢'+(p.remaining>0?' · 还剩 ¥'+p.remaining:' · 已抢完')+'</small>'+
   (got?'<small>你抢到 ¥'+got.amt+'</small>':(!mine&&p.remaining>0&&p.claims.length<p.count?
    '<span class="chatMoneyBtns"><button onclick="g53Grab(\''+key+'\','+m.id+')">抢红包</button></span>':''))+
   (p.claims.length?'<small>'+p.claims.map(c=>esc(c.name)+' ¥'+c.amt).join(' · ')+'</small>':'')+'</div>'
  return '<div class="chatRow '+(mine?'mine':'')+'">'+(mine?'':chatAvatarHtml(key,m))+
   '<div class="chatCol">'+(chatIsGroup(key)&&!mine?'<small class="chatName">'+esc(wxRemarkByName(m.name))+'</small>':'')+
   '<div class="chatBubble '+(mine?'mine':'')+'">'+inner+'</div></div>'+(mine?chatAvatarHtml(key,m):'')+'</div>'}
 return g53OrigMsgHtml(key,m,cont)};
const g53OrigPreview=chatPreview;
chatPreview=function(m){
 if(m?.type==='vote')return '[投票] '+(m.vote?.q||m.text||'')
 if(m?.type==='shot53')return '[聊天截图] 点开看'
 if(m?.type==='redpacket'&&m.packet53)return '[群红包] '+(m.text||'恭喜发财')
 return g53OrigPreview(m)};

// ---------- 群管理 ----------
function g53MemberProfile(key,name){
 let m=chatGroupMembers(key).find(x=>x.name===name)
 if(!m)return
 if(m.i!=null)return wxContactProfile('p'+m.i)
 if(m.code)return wxContactProfile('fx:'+m.code)
 pop(name,wxShell('chat','<div class="g53Profile">'+wxPersonAvatar(name)+
  '<h3>'+esc(name)+'</h3><p>'+esc(m.role||'群成员')+' · 地区：雾川</p>'+
  cityButton('返回群聊',"chatRender('"+key+"')")+'</div>'),score37.cue('night','远音'),true)}
function g53Manage(key){
 let c=chatConv(key),d=g53Def(key),meta=g53Meta(key)
 let title=chatGroupTitle(key),members=chatGroupMembers(key)
 let owner=d?d.owner:(meta.owner||'唐棠')
 let isOwner=owner==='我'||owner===(g.me||'我')
 let notice=d?d.notice:(key==='grp'?'雾川夜话：有话好好说，别让醋意替你打字。':
  key==='friend'?'朋友日常群：吃饭、吐槽、互相捞人。':'工作群：排班、会议与交付都在这里确认。')
 let memberRows=[{name:g53MyNick(key)+'（我）',me:true},...members].map(m=>
  '<button class="wxConv" '+(m.me?'':'onclick="g53MemberProfile(\''+key+'\',\''+esc(m.name)+'\')"')+'>'+
  (m.me?protagonistAvatar():m.i!=null?'<span class="wxConvAvatar">'+portraitAt(m.i)+'</span>':wxPersonAvatar(m.name))+
  '<span class="wxConvMain"><b>'+esc(m.me?m.name:wxRemarkByName(m.name))+'</b><small>'+
  esc(m.me?'群昵称':(m.role||''))+(owner===m.name?' · 群主':'')+'</small></span></button>').join('')
 let row=(label,fn,on)=>'<button class="wxConv wxToggleRow" onclick="'+fn+'"><span class="wxConvMain"><b>'+label+'</b></span><span>'+(on?'已开':'')+'</span></button>'
 pop('群聊设置',wxShell('chat',
  '<div class="g53Manage"><h3>'+esc(title)+'（'+(members.length+1)+'）</h3>'+
  '<p class="g53Notice"><b>群公告</b><br>'+esc(notice)+'</p>'+
  (isOwner?cityButton('修改群公告',"g53EditNotice('"+key+"')"):'')+
  cityButton('我的群昵称：'+g53MyNick(key),"g53EditNick('"+key+"')")+
  '<h4>群成员</h4><div class="wxConvList wxFlatList">'+memberRows+'</div>'+
  cityButton('邀请成员',"g53Invite('"+key+"')")+
  (isOwner?cityButton('转让群主',"g53Transfer('"+key+"')"):'')+
  '<div class="wxConvList wxFlatList">'+
  row(c.pin?'取消置顶':'置顶聊天',"chatTogglePin('"+key+"');g53Manage('"+key+"')",c.pin)+
  row(c.dnd?'关闭免打扰':'消息免打扰',"chatToggleDnd('"+key+"');g53Manage('"+key+"')",c.dnd)+
  row('搜索聊天记录',"chatRender('"+key+"');setTimeout(()=>chatSearchPanel('"+key+"'),50)",false)+
  '</div><h4>群红包记录</h4>'+g53PacketRecords(key)+
  cityButton(meta.left||meta.removed?'重新加入群聊':'退出群聊',"g53Leave('"+key+"')")+
  cityButton('删除会话',"chatDeleteConv('"+key+"')")+
  cityButton('返回聊天',"chatRender('"+key+"')")+'</div>'),
  score37.cue('night','远音'),true)}
const g53OrigManage=chatManage;
chatManage=function(key){if(chatIsGroup(key))return g53Manage(key);return g53OrigManage(key)};
function g53EditNotice(key){
 let d=g53Def(key)
 pop('群公告',wxShell('chat','<p><textarea id="g53NoticeInput" maxlength="120" rows="4" style="width:100%">'+
  esc(d?d.notice:g53Meta(key).notice||'')+'</textarea></p>'+
  cityButton('保存公告',"g53SaveNotice('"+key+"')")+cityButton('返回',"g53Manage('"+key+"')")+'</div>'),
  score37.cue('night','远音'),true)}
function g53SaveNotice(key){
 let v=document.getElementById('g53NoticeInput')?.value.trim().slice(0,120)
 if(v){g53Meta(key).notice=v
  chatPush(key,{from:'system',type:'system',text:'群公告已更新：'+v,readByMe:true})}
 phoneSave();g53Manage(key)}
function g53EditNick(key){
 pop('我的群昵称',wxShell('chat','<p><input id="g53NickInput" maxlength="20" value="'+esc(g53MyNick(key))+'" style="width:100%"></p>'+
  cityButton('保存',"g53SaveNick('"+key+"')")+cityButton('返回',"g53Manage('"+key+"')")+'</div>'),
  score37.cue('night','远音'),true)}
function g53SaveNick(key){
 let v=document.getElementById('g53NickInput')?.value.trim().slice(0,20)
 if(v)g53Meta(key).nick=v
 phoneSave();g53Manage(key)}
function g53Candidates(key){
 let inGroup=new Set(chatGroupMembers(key).map(m=>m.name)),out=[]
 g.arc.roles.forEach((r,i)=>{let m=g53Main(i);if(!inGroup.has(m.name))out.push(m)})
 Object.keys(FIXED_NPC).forEach(code=>{let m=g53Fixed(code);if(!inGroup.has(m.name))out.push(m)})
 return out}
function g53Invite(key){
 let cands=g53Candidates(key)
 pop('邀请成员',wxShell('chat','<div class="wxConvList wxFlatList">'+
  (cands.length?cands.map(m=>'<button class="wxConv" onclick="g53DoInvite(\''+key+'\',\''+esc(m.name)+'\')">'+
   (m.i!=null?'<span class="wxConvAvatar">'+portraitAt(m.i)+'</span>':wxPersonAvatar(m.name))+
   '<span class="wxConvMain"><b>'+esc(m.name)+'</b><small>'+esc(m.role||'')+'</small></span><span>邀请</span></button>').join('')
   :'<p class="wxEmpty">能邀请的人都已经在群里了。</p>')+'</div>'+
  cityButton('返回群设置',"g53Manage('"+key+"')")),score37.cue('night','远音'),true)}
function g53DoInvite(key,name){
 let m=g53Candidates(key).find(x=>x.name===name);if(!m)return
 g53Meta(key).extra.push(m)
 chatPush(key,{from:'system',type:'system',text:'你邀请 '+name+' 加入了群聊。',readByMe:true})
 chatPush(key,{from:m.i!=null?m.i:m.name,name,text:'大家好，我是'+name+'，以后多关照。',readByMe:false})
 phoneSave();g53Manage(key)}
function g53Transfer(key){
 let members=chatGroupMembers(key)
 pop('转让群主',wxShell('chat','<div class="wxConvList wxFlatList">'+
  members.map(m=>'<button class="wxConv" onclick="g53DoTransfer(\''+key+'\',\''+esc(m.name)+'\')">'+
   wxPersonAvatar(m.name)+'<span class="wxConvMain"><b>'+esc(m.name)+'</b></span></button>').join('')+'</div>'+
  cityButton('返回',"g53Manage('"+key+"')")),score37.cue('night','远音'),true)}
function g53DoTransfer(key,name){
 g53Meta(key).owner=name
 chatPush(key,{from:'system',type:'system',text:'你将群主转让给了 '+name+'。',readByMe:true})
 phoneSave();g53Manage(key)}
function g53Leave(key){
 let meta=g53Meta(key)
 if(meta.left||meta.removed){
  meta.left=false;meta.removed=false
  chatPush(key,{from:'system',type:'system',text:'你重新加入了群聊。',readByMe:true})
  phoneSave();chatRender(key);return}
 meta.left=true
 chatPush(key,{from:'system',type:'system',text:'你退出了群聊。',readByMe:true})
 phoneSave();chatBack()}
// ---------- 建群 ----------
function g53CreatePage(){
 let cands=[]
 g.arc.roles.forEach((r,i)=>cands.push(g53Main(i)))
 Object.keys(FIXED_NPC).forEach(code=>cands.push(g53Fixed(code)))
 pop('发起群聊',wxShell('chat','<div class="g53CreatePage">'+
  '<p><input id="g53NewTitle" maxlength="20" placeholder="群名称，如：周末干饭小分队" style="width:100%"></p>'+
  '<p class="wxHint">勾选至少一位成员，你是群主。</p><div class="wxConvList wxFlatList">'+
  cands.map((m,k)=>'<label class="wxConv g53Pick"><input type="checkbox" class="g53PickBox" value="'+k+'">'+
   (m.i!=null?'<span class="wxConvAvatar">'+portraitAt(m.i)+'</span>':wxPersonAvatar(m.name))+
   '<span class="wxConvMain"><b>'+esc(m.name)+'</b><small>'+esc(m.role||'')+'</small></span></label>').join('')+
  '</div>'+cityButton('创建群聊','g53DoCreate()')+cityButton('返回',"wechatHome('chat')")+'</div>'),
  score37.cue('night','远音'),true);
 window._g53Cands=cands}
function g53DoCreate(){
 let title=document.getElementById('g53NewTitle')?.value.trim().slice(0,20)||'新群聊'
 let picked=[...document.querySelectorAll('.g53PickBox:checked')].map(el=>window._g53Cands[+el.value]).filter(Boolean)
 if(!picked.length){cityNote('至少选一位成员。',-1);return}
 let s=g53State(),key='g53:custom:'+(++s.seq)
 s.custom.push({key,title,owner:'我',notice:'新群开张，有话好好说。',members:picked})
 chatPush(key,{from:'system',type:'system',text:'你创建了群聊「'+title+'」，并邀请 '+picked.map(m=>m.name).join('、')+' 加入。',readByMe:true})
 let first=picked[0]
 chatPush(key,{from:first.i!=null?first.i:first.name,name:first.name,text:'新群第一天，先冒个泡。以后有事群里喊。',readByMe:false})
 phoneSave();chatRender(key)}
// ---------- 会话列表 ----------
const g53OrigEntries=chatConvEntries;
chatConvEntries=function(){
 let entries=g53OrigEntries()
 try{g53Tick()}catch{}
 g53Defs().forEach(d=>{
  let c=chatConv(d.key);if(c.deleted)return
  let meta=g53Meta(d.key),last=chatLast(d.key)
  entries.push({key:d.key,pin:c.pin?1:0,dnd:c.dnd,title:d.title,
   sub:meta.removed?'你已被移出群聊，点开申请回来':meta.left?'你已退出群聊，点开重新加入':
    last?(last.from==='me'?'我':last.name)+'：'+chatPreview(last):d.notice,
   unread:chatUnreadConv(d.key),fn:"chatRender('"+d.key+"')",avatar:'群',
   day:last?.day||0,time:!last?'':last.day===g.t?last.time:last.day===g.t-1?'昨天':'第'+last.day+'天'})})
 entries.sort((a,b)=>b.pin-a.pin||b.day-a.day||String(b.time).localeCompare(String(a.time)))
 if(chatSearchQ){let q=chatSearchQ
  entries=entries.filter(e=>e.title.includes(q)||(e.searchText||'').includes(q)||e.sub.includes(q)||
   (e.key!=='night'&&chatSearch(e.key,q).length))}
 return entries};
const g53OrigListHtml=chatListHtml;
chatListHtml=function(){
 return '<div class="g53CreateBar"><button onclick="g53CreatePage()">＋ 发起群聊</button></div>'+g53OrigListHtml()};
// ---------- 群回复与快捷回复 ----------
const g53OrigGroupReply=chatGroupReply;
chatGroupReply=function(key,text,myMsg){
 let d=g53Def(key);if(!d)return g53OrigGroupReply(key,text,myMsg)
 if(myMsg?.type==='redpacket')return // 红包由抢包逻辑处理
 let members=d.members,c=chatConv(key),recent=g53Recent(key)
 let at=members.find(m=>text.includes('@'+m.name))
 // V150 群隔离：按群 kind × 话题选池，缺话题只回退本群 chat
 let topic=typeof r52GroupTopic==='function'?r52GroupTopic(text,chatIntent(text)):'chat'
 let kindPool=G53_REPLY[d.kind]||G53_REPLY.custom
 let pool=kindPool[topic]||kindPool.chat
 let hash=str=>{let h=2166136261;for(let ch of String(str)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
 let repliers=[];if(at)repliers.push(at)
 members.filter(m=>m!==at).sort((a,b)=>hash(key+'|'+text+'|'+a.name)-hash(key+'|'+text+'|'+b.name))
  .slice(0,repliers.length?1:2).forEach(m=>repliers.push(m))
 let used=new Set(recent)
 repliers.slice(0,3).forEach((m,k)=>{
  let line=g53Pick(pool,hash(key+'|'+topic+'|'+m.name+'|'+text),used)
  let personLine=null
  if(d.kind==='family'){
   if(/到家|回家|路上|出发|快到了/.test(text))personLine={妈妈:'路上留神，到家群里吱一声。',爸爸:'慢点走，别赶，安全第一。',哥哥:'到家甩定位，看你走哪条。',小姨:'先喝口热水，路上凉。',外婆:'慢些，外婆等电话。',舅舅:'注意安全，到了报信。',表姐:'报个平安，别让惦记。',表弟:'到家发个红包庆祝。'}[m.name]
   else if(/吃饭|吃了|饺子|做饭|饿/.test(text))personLine={妈妈:'吃了就行，寄的放冰箱别坏。',爸爸:'多吃点，别光啃外卖。',哥哥:'又外卖？给你点份热乎的。',小姨:'小姨新试了道菜，回来看。',外婆:'多吃，瘦了外婆心疼。',舅舅:'改天舅舅下厨，回来吃。',表姐:'好好吃，别拿咖啡顶。',表弟:'姐，啥时候请吃饭？'}[m.name]
   else if(/累|加班|工作|忙|压力/.test(text))personLine={妈妈:'累就歇，活干不完。',爸爸:'别硬撑，身子是自己的。',哥哥:'谁欺负你了？跟哥说。',小姨:'忙完回家，小姨炖汤。',外婆:'早点睡，睡够才顶得住。',舅舅:'有难处跟舅舅说，别扛。',表姐:'累就请假，天塌不了。',表弟:'姐加油，奶茶我请。'}[m.name]
   else if(/视频|想你们|想家/.test(text))personLine={妈妈:'周末视频，妈给你看饺子。',爸爸:'想家就回，屋子一直留着。',哥哥:'视频吧，看瘦没瘦。',小姨:'小姨也在，连线喊我。',外婆:'外婆想你，镜头给瞧瞧。',舅舅:'周末凑局，舅舅做东。',表姐:'想家就回，姐陪逛街。',表弟:'姐回来带我打游戏！'}[m.name]
   else if(/雨|伞|冷|天气/.test(text))personLine=m.name==='妈妈'?'带伞没有？雾川下雨路滑，慢点走。':'多穿点，别感冒了。'
   else if(/钱|工资|房租/.test(text))personLine=m.name==='爸爸'?'钱够不够花？不够跟家里说，别自己扛。':'你自己拿主意，家里只管惦记。'}
  if(personLine)line=personLine
  else if(k===0&&at===m){
   const AT={dept:['在呢，私下说，我跟进。','刚看到，排班我核过了。','我在，变更点发我。'],
    party:['在呢，周末局算我一个。','刚看到，饮料我拎。','我在，点位发群里。'],
    family:['在呢，妈惦记着呢。','刚看到，吃了吗？','我在，累就歇。'],
    exgroup:['在呢，老熟人别拘着。','刚看到，周末老地方。','我在，只吃饭不翻旧账。'],
    mentor:['在呢，老师，今晚改完发群。','刚看到，顺序记下了。','我在，问题单带过去。'],
    custom:['在呢，你说。','刚看到，听你的。','我在，展开说说。']}
   line=g53Pick(AT[d.kind]||AT.custom,hash(key+'|at|'+m.name+'|'+text),used)}
  if(/红包/.test(text)&&k===0&&!personLine)line={dept:'红包？拼单基金有着落了。',party:'红包落场，手气见真章。',family:'塞个红包，挑点热乎的吃。',exgroup:'红包我抢了，老规矩请奶茶。',mentor:'谢谢老师，课题组沾光了。',custom:'红包？发一个我看看。'}[d.kind]||'红包？发一个我看看。'
  if(/投票/.test(text)&&k===0&&!personLine)line={dept:'投了，团建听群里的。',party:'投火锅，结果出来喊我。',family:'投了，你们定，妈都行。',exgroup:'投老地方，怀旧局。',mentor:'投了，汇报顺序听老师的。',custom:'投了投了。'}[d.kind]||'投了投了。'
  used.add(line)
  let lines=[line]
  if(k===0&&g53Seed(c.msgs.length,31)<.18)lines=[{type:'sticker',text:['😄','🙂','🥺'][k%3]},line]
  chatQueueReply(key,m.i!=null?m.i:m.name,m.name,lines,{len:text.length,sourceMsgId:myMsg.id})})};
const g53OrigQuick=chatQuickReplies;
chatQuickReplies=function(key){
 let d=g53Def(key);if(!d)return g53OrigQuick(key)
 let topic=typeof r52Topic==='function'?r52Topic(key):'chat'
 const pools={
  dept:{gossip:['私下说，别外传。','啥也没看见。','展开讲，瓜子备好。','笑完接着对单。'],weather:['通勤留神，迟到报备。','雨大改线上。','前台有伞。','慢点走。'],sad:['辛苦了，先歇口气。','活我先顶一截。','热奶茶放工位了。','今天先收。'],love:['私下秀可以，喜糖别忘。','下班约会去。','交付别迟到。','带出来把把关。'],work:['收到，我跟进，今晚给结果。','排班核过，没毛病。','私下说，我作证。','辛苦，夜宵我包。'],
   food:['拼单算我。','奶茶我请，报口味。','午饭楼下那家？','带了果切，分着吃。'],
   chat:['冒泡，今儿都顺吗？','收到，谢提醒。','有事群里喊。','早歇，明见。']},
  party:{work:['忙完就来，留座。','加班云干杯。','收工喊我。','迟到请奶茶。'],weather:['雨大改室内。','带伞，风大。','下雨也去。','到了吱声。'],gossip:['展开讲，当面审。','截图发来。','站你这边。','有下集。'],sad:['出来透透气。','别一个人待着。','热汤留着。','只吃饭不谈烦心事。'],love:['带出来把把关。','秀起来了，喜糖呢？','甜得牙疼。','截图了。'],food:['火锅报名！饮料包了。','投烧烤。','老地方，我先占座。','迟到请奶茶，记下。'],
   chat:['周末谁有空？投票定。','接龙：能到扣1。','照丢群里，存。','冒泡，还在。']},
  family:{chat:['我挺好，别操心。','周末视频，准时上。','吃的收到了，今晚做。','想你们，忙完回家。'],
   food:['饺子留一盒！','吃得挺好，放心。','下回回家我掌勺。','吃的到了，谢妈。']},
  exgroup:{chat:['老熟人，别拘着。','周末老席，只吃饭。','翻篇了，往前走。','这歌熟，循环过。']},
  mentor:{work:['收到，顺序记下了。','格式统好了。','数据复核完。','问题单带过去。'],food:['食堂新窗口试试。','咖啡我带，不加糖。','拼单算我。','吃完再改稿。'],weather:['路上慢点，雨大。','带伞别淋透。','改线上听安排。','提前到。'],sad:['有点撑不住，想请半天假。','改稿头疼，先歇会儿。','谢谢老师关心。','今晚早点睡。'],thesis:['收到，老师，今晚改完。','顺序记下了。','格式统好了。','带问题单去答疑。'],
   chat:['老师好，辛苦。','收到，谢老师。','提前十分钟到。','好，记下了。']},
  custom:{chat:['冒泡！','周末谁有空？','有事喊。','哈哈接着。']}}
 let p=pools[d.kind]||pools.custom
 return p[topic]||p.chat};
// 更多面板加投票/接龙
const g53OrigMorePanel=chatMorePanel;
chatMorePanel=function(key){
 g53OrigMorePanel(key)
 if(!chatIsGroup(key))return
 let grid=document.querySelector('#chatMorePanel .chatMoreGrid')
 if(grid)grid.insertAdjacentHTML('beforeend',
  '<button onclick="g53StartVote(\''+key+'\')">发起投票</button>'+
  '<button onclick="g53StartChain(\''+key+'\')">接龙</button>')};
// 群公告条与退出状态
const g53OrigRender=chatRender;
chatRender=function(key){
 g53OrigRender(key)
 if(!chatIsGroup(key))return
 let d=g53Def(key),meta=g53Meta(key)
 let notice=document.querySelector('.chatNotice')
 if(notice&&d)notice.textContent='群公告 · '+d.notice
 let foot=document.querySelector('.chatFoot')
 if(foot&&(meta.left||meta.removed)){
  foot.innerHTML='<div class="chatBlockedBar">'+(meta.removed?'你已被移出群聊。':'你已退出群聊。')+
   '<button onclick="g53Leave(\''+key+'\')">重新加入</button></div>'}};
// 通知：新群消息直达，免打扰不弹横幅
const g53OrigCollect=phoneCollectNotifications;
phoneCollectNotifications=function(){
 let out=g53OrigCollect()
 try{g53Defs().forEach(d=>{
  let c=chatConv(d.key);if(c.deleted)return
  c.msgs.filter(m=>m.bg53&&m.from!=='me'&&!m.readByMe&&timeVisible(m.day,m.time)).slice(-2).forEach(m=>
   out.push({key:'g53:'+m.id,app:'wechat',appName:'微信 · '+d.title,i:-1,groupKey:d.key,
    title:d.title,summary:(m.name||'')+'：'+chatPreview(m),day:m.day,time:m.time,
    route:'chatKey',arg:d.key,dnd:c.dnd}))})
  let shot=(chatConv('friend')?.msgs||[]).filter(m=>m.type==='shot53'&&!m.readByMe&&timeVisible(m.day,m.time)).at(-1)
  if(shot)out.push({key:'g53shot:'+shot.id,app:'wechat',appName:'微信 · 朋友日常群',i:-1,groupKey:'friend',
   title:'朋友日常群',summary:'唐棠：[聊天截图] 点开看',day:shot.day,time:shot.time,
   route:'chatKey',arg:'friend',dnd:chatConv('friend').dnd})
 }catch{}
 return out.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))).slice(0,24)};
