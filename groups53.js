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
  notice:'私下吐槽可以，截图外传不行。拼单和排班互助都在这里。',
  members:['CO01','CO02','CO05','CO06'].map(g53Fixed)})
 let partyMates=(g.arc.crew||[]).map(c=>{let p=fixedNpcByName(c.name);return p?g53Fixed(p.code):{name:c.name,role:c.role}})
 let extra=g.arc.partner>=0?g.arc.partner:g.arc.roles.findIndex(r=>r.male)
 if(extra>=0)partyMates.push(g53Main(extra))
 defs.push({key:'g53:party',kind:'party',title:'周末聚会临时群',owner:'唐棠',
  notice:'聚会时间地点投票决定，迟到的人请奶茶。',members:partyMates})
 defs.push({key:'g53:family',kind:'family',title:'一家人',owner:'妈妈',
  notice:'报平安、寄吃的、视频聊天。你的人生你做主，家里只管惦记。',
  members:['FA01','FA02','FA03','FA04','FA05','FA06','FA07','FA08'].map(g53Fixed)})
 let ex=g.arc.exMan
 if(ex&&ex.i>=0&&!ex.cut)defs.push({key:'g53:exgroup',kind:'exgroup',title:'老朋友小聚',owner:'唐棠',
  notice:'都是老朋友了，有话好好说，别翻旧账翻到半夜。',
  members:[g53Main(ex.i),g53Fixed('FR01'),g53Fixed('FR02')]})
 if(l.paper||l.graduated||student)defs.push({key:'g53:mentor',kind:'mentor',title:'陈老师课题小群',owner:'陈知微',
  notice:'汇报顺序、参考文献格式、答疑时间都在这里确认。',
  members:[g53Fixed('TE01'),g53Fixed('CO01'),g53Fixed('CO03')]})
 ;(g53State()?.custom||[]).forEach(c=>defs.push({key:c.key,kind:'custom',title:c.title,owner:c.owner||'我',
  notice:c.notice||'新群开张，有话好好说。',members:c.members||[]}))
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
  [['排班表我私下核过了，周五那格确实排重了。','我去跟主管提，就说我们对过了。','提的时候带上我，我作证。']],
  [['茶水间咖啡豆又没了，谁去补货？','我下楼顺路带，报销单记得留。','救命恩人，奶茶我请。']],
  [['客户又改需求了，第三版。','先别慌，变更点我标红了。','今晚谁陪我对清单？夜宵我包。']],
  [['午饭拼单，老规矩十二点截止。','算我一个，还是那家。','我请奶茶，报口味，快。']]],
 party:[
  [['周末聚会，火锅还是烧烤？投票。','火锅，我带饮料。','烧烤吧，江边那家有露台。']],
  [['接龙：周六能到的人扣1。','1，带蛋糕。','1，带相机，谁都不许提前跑。']],
  [['上次聚会的照片我修好了，发群里了。','这张抓拍绝了，我存了。','下次站位听我的，保证都好看。']],
  [['谁把充电线落我包里了？','我的我的，周末还我就行。','认领成功，顺便请我喝奶茶。']]],
 family:[
  [['今天雾川下雨，你带伞没有？','她肯定又忘了，包里常备一把。','寄的吃的到了记得放冰箱，别放过期。']],
  [['周末视频吗？家里包了饺子，冻了一盒给你寄。','别寄太多，她冰箱小。','她爱吃就行，你少操心。']],
  [['工作顺不顺？累了就歇，别硬撑。','钱够不够花？不够跟家里说。','你自己拿主意，我们就惦记惦记。']],
  [['小姨新学了道菜，照片发你看看。','看着不错，下次回家做给她吃。','她忙，你们别老催她回来。']]],
 exgroup:[
  [['好久没聚了，周末老地方？','我都行，看她时间。','先说好，只吃饭，不翻旧账。']],
  [['路过以前常去的那家店，老板还问起你们。','……老板记性真好。','改天一起去，老板肯定高兴。']],
  [['这首歌你们还记得吗？以前循环了一整个夏天。','记得。那时候谁都不肯先睡。','现在听，倒像是别人的故事了。']]],
 mentor:[
  [['汇报顺序定了，提前十分钟到文澜楼。','收到，我把数据页再核一遍。','参考文献格式统一好了，今晚发群里。']],
  [['结论的依据要写清楚，这是底线。','老师，我补了两个来源，您看够不够。','够了，汇报时把逻辑讲顺。']],
  [['答疑时间改到下午三点，别跑空。','收到，谢谢老师。','我带问题清单去，攒了一周了。']]],
 custom:[
  [['新群第一天，先冒个泡。','来了来了，热闹起来。','以后有事群里喊，随叫随到。']],
  [['周末谁有空？出来走走。','我有空，地点你们定。','算我一个，带饮料。']]]};
const G53_REPLY={
 dept:['收到，我来跟进。','这事私下说，别截图外传。','我作证，排班确实有问题。','拼单算我一个。','辛苦了，夜宵我包。'],
 party:['来！我带饮料。','投票我投火锅。','接龙+1。','照片发群里，我要存。','迟到请奶茶，说好了。'],
 family:['到家了说一声，妈妈惦记。','吃饭了没？冰箱里别剩饭。','累了就歇，别硬撑。','周末视频，家里包饺子。','钱够不够花？不够跟家里说。'],
 exgroup:['都过去了，吃饭要紧。','老朋友了，别拘着。','这话我接不住，换个话题。','周末见，老地方。'],
 mentor:['收到，老师。','我今晚改完发群里。','汇报顺序记下了。','谢谢老师提醒。'],
 custom:['来了，听你们的。','+1。','有事喊我。','哈哈哈继续。']};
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
    text:'你被群主移出了群聊。唐棠私下说：手滑还是故意的，她去问清楚。',readByMe:false})
   ev.done=true;return}
  if(ev.kind==='transfer'){
   m.owner='我';s.events.transfer='done'
   chatPush(ev.key,{day:g.t,time:BG_SLOTS[slot],from:'system',type:'system',
    text:'林知夏将群主转让给了你。',readByMe:false})
   g53Push(ev.key,d.members[0],'以后这个群你管，公告和拼单都靠你了。',slot)
   ev.done=true;return}
  if(m.left||m.removed){ev.done=true;return}
  if(ev.kind==='vote'){
   let a=d.members[0]
   g53Push(ev.key,a,d.kind==='party'?'周末聚会吃什么？投票决定。':'周五团建去哪？投票决定。',slot,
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
   g53Push(ev.key,a,'上次那事你是不是忘了？说好你负责的。',slot)
   g53Push(ev.key,b,'我没忘，就是忙。语气别这么冲行吗。',slot)
   g53Push(ev.key,a,'……行，我说话重了。晚上请你喝奶茶，翻篇。',slot)
   g53Push(ev.key,b,'这还差不多。奶茶要三分糖。',slot)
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
 let msg=g53Push(key,sender,sender.name==='妈妈'?'给你们发个红包，买点好吃的。':'红包来了，拼手气！',slot??3)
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
 return[{name:a,text:'她今天问我在哪，我说加班。其实我在'+b+'这边。'},
  {name:b,text:'你就不怕她查岗？她醋劲可不小。'},
  {name:a,text:'怕。所以这群别拉她，截图也别外传。'},
  {name:b,text:'行。但你想清楚，瞒得了一时瞒不了一世。'}]}
function g53HiddenShot(slot){
 let s=g53State();if(s.hidden.stage==='done')return
 s.hidden.stage='done';s.hidden.day=g.t
 let lines=g53HiddenLines()
 s.hidden.lines=lines
 chatPush('friend',{day:g.t,time:BG_SLOTS[Math.min(slot,4)],from:'唐棠',name:'唐棠',
  type:'shot53',text:'姐妹，我截到个东西，你先深呼吸再点开。别说是我发的。',
  shot:lines,readByMe:false,bg53:true})}
function g53ViewShot(key,id){
 let msg=chatConv(key)?.msgs.find(x=>x.id===id)
 if(!msg?.shot)return
 let body='<div class="g53Shot"><p class="g53ShotHead">聊天截图 · 你不在的群</p>'+
  msg.shot.map(l=>'<div class="g53ShotRow"><b>'+esc(l.name)+'</b><span>'+esc(l.text)+'</span></div>').join('')+
  '<p class="wxHint">他们有个没有你的群。装没看见、去试探，还是当面点破，你选。</p>'+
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
  bondMail(i,'你最近是不是有什么事瞒着我？别急着否认，我有截图。',
   ['「……你听我解释，那群就是聊工作的。」','「截图哪来的？谁发你的？」'],'wxJealous')
  shiftLink(i,0,0,3);tagMemory(i,'hidden53','你拿着隐藏群截图试探他',2)}
 else if(choice==='confront'&&g.arc.roles[i]){
  chatPush('grp',{from:'me',name:g.me||'我',text:'听说有个群没有我。聊什么呢，这么见不得人？',readByMe:true})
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
 let pool=G53_REPLY[d.kind]||G53_REPLY.custom
 let repliers=[];if(at)repliers.push(at)
 members.filter(m=>m!==at).sort((a,b)=>g53Seed(c.msgs.length,a.name.length)-g53Seed(c.msgs.length,b.name.length))
  .slice(0,repliers.length?1:2).forEach(m=>repliers.push(m))
 repliers.slice(0,3).forEach((m,k)=>{
  let line=g53Pick(pool,c.msgs.length*3+k*17+m.name.length,recent)
  if(d.kind==='family'){
   if(/到家|回家|路上|出发|快到了/.test(text))line={妈妈:'路上小心，到家了在群里说一声。',爸爸:'慢点走，别赶时间，安全第一。',哥哥:'到家发个定位，我看看你走哪条路。',小姨:'到家先喝口热水，路上冷。',外婆:'乖乖，路上慢些，外婆等你电话。',舅舅:'路上注意安全，到了吱一声。',表姐:'到家报平安，别让我们惦记。',表弟:'到家了记得发红包庆祝一下。'}[m.name]||'到家了说一声。'
   else if(/吃饭|吃了|饺子|做饭|饿/.test(text))line={妈妈:'吃了就好。寄的吃的记得放冰箱，别放过期。',爸爸:'多吃点，别光吃外卖。',哥哥:'又吃外卖？我给你点份热乎的。',小姨:'小姨新学了道菜，回来做给你吃。',外婆:'多吃点，瘦了外婆心疼。',舅舅:'改天舅舅下厨，你回来吃。',表姐:'好好吃饭，别拿咖啡当饭。',表弟:'姐，啥时候请我吃饭？'}[m.name]||'好好吃饭。'
   else if(/累|加班|工作|忙|压力/.test(text))line={妈妈:'累了就歇一歇，工作做不完的。',爸爸:'别硬撑，身体是自己的。',哥哥:'谁欺负你了？跟哥说。',小姨:'忙完这阵回家，小姨给你炖汤。',外婆:'乖乖早点睡，觉睡够了才有精神。',舅舅:'有难处跟舅舅说，别自己扛。',表姐:'累了就请假，天塌不下来。',表弟:'姐加油，奶茶我请。'}[m.name]||'累了就歇。'
   else if(/视频|想你们|想家/.test(text))line={妈妈:'周末视频，妈妈给你看家里包的饺子。',爸爸:'想家就回来，房间一直给你留着。',哥哥:'视频吧，我看看你瘦没瘦。',小姨:'小姨也在，视频的时候喊我。',外婆:'外婆想你了，视频里让外婆看看。',舅舅:'周末聚聚，舅舅做东。',表姐:'想家就回，姐陪你逛街。',表弟:'姐回来带我打游戏！'}[m.name]||'周末视频。'
   else if(/雨|伞|冷|天气/.test(text))line=m.name==='妈妈'?'带伞没有？雾川下雨路滑，慢点走。':'多穿点，别感冒了。'
   else if(/钱|工资|房租/.test(text))line=m.name==='爸爸'?'钱够不够花？不够跟家里说，别自己扛。':'你自己拿主意，家里只管惦记。'
   else if(k>0)line=m.name==='爸爸'?'你妈说得对，听她的。':'对对对，就这么办。'}
  if(k===0&&at===m)line=g53Pick(['在呢，你说。','刚看到，听你的。','我在，展开说说。'],k+text.length,recent)
  if(k>0)line=g53Pick(['对对对，我也这么想。','同意楼上，+1。','哈哈哈你们继续，我看热闹。','别光说，定下来啊。'],k*13+c.msgs.length,recent)
  if(/红包/.test(text)&&k===0)line='红包？发一个我看看，手气这块我没输过。'
  if(/投票/.test(text)&&k===0)line='投了投了，结果出来喊我。'
  let lines=[line]
  if(k===0&&g53Seed(c.msgs.length,31)<.18)lines=[{type:'sticker',text:['😄','🙂','🥺'][k%3]},line]
  chatQueueReply(key,m.i!=null?m.i:m.name,m.name,lines,{len:text.length,sourceMsgId:myMsg.id})})};
const g53OrigQuick=chatQuickReplies;
chatQuickReplies=function(key){
 let d=g53Def(key);if(!d)return g53OrigQuick(key)
 let topic=typeof r52Topic==='function'?r52Topic(key):'chat'
 const pools={
  dept:{work:['收到，我来跟进，今晚给结果。','排班我看过了，没问题。','这事私下说，我作证。','辛苦了，夜宵我包。'],
   food:['拼单算我一个。','奶茶我请，报口味。','午饭去楼下那家？','我带了水果，分给大家。'],
   chat:['冒泡，今天都顺利吗？','收到，谢谢提醒。','有事群里喊我。','早点休息，明天见。']},
  party:{food:['火锅报名！我带饮料。','投票我投烧烤。','老地方见，我先占座。','迟到请奶茶，我记下了。'],
   chat:['周末谁有空？投票决定去哪。','接龙：能到的扣1。','照片发群里，我要存。','冒泡，证明我还活着。']},
  family:{chat:['我过得挺好，你们放心。','周末视频，我准时上线。','吃的收到了，今晚就做。','想你们了，忙完这阵回家。'],
   food:['饺子给我留一盒！','我最近吃得很好，别担心。','下次回家我下厨。','寄的吃的到了，谢谢妈妈。']},
  exgroup:{chat:['老朋友了，别拘着。','周末老地方，只吃饭。','都过去了，往前看。','这歌我记得，单曲循环过。']},
  mentor:{thesis:['收到，老师，我今晚改完。','汇报顺序记下了。','参考文献格式统一好了。','老师，我带问题清单去答疑。'],
   chat:['老师好，辛苦了。','收到，谢谢老师。','我提前十分钟到。','好的，我记下了。']},
  custom:{chat:['冒泡！','周末谁有空？','有事喊我。','哈哈哈继续。']}}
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
