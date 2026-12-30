// V57 P2 病态关系专项：状态驱动事件 + 隐藏参数整合 + 场景改名兼容。
// 女本位：每个事件都给主控明确选择权（接住/点破/冷处理/断联/官宣/退出），后果与记忆标签齐全。
// 数值复用已有系统（好感/暧昧/醋意 links、依赖 need、信任 trust、疲惫/承诺 emo），不覆盖。
const TOXIC57_OLD_SCENE='独立乐团巡演',TOXIC57_NEW_SCENE='交响乐团巡演';
function toxic57RenameWorld(){
 try{if(g&&g.world===TOXIC57_OLD_SCENE)g.world=TOXIC57_NEW_SCENE}catch{}
 try{let el=document.getElementById('custom');if(el&&el.value===TOXIC57_OLD_SCENE)el.value=TOXIC57_NEW_SCENE}catch{}}
function toxic57State(){
 if(!g?.arc)return null
 toxic57RenameWorld()
 let s=g.arc.toxic57&&typeof g.arc.toxic57==='object'?g.arc.toxic57:{}
 s.genDay=Number.isFinite(s.genDay)?s.genDay:0
 s.cool=s.cool&&typeof s.cool==='object'?s.cool:{}
 s.recent=Array.isArray(s.recent)?s.recent:[]
 s.params=s.params&&typeof s.params==='object'?s.params:{}
 s.flags=s.flags&&typeof s.flags==='object'?s.flags:{}
 g.arc.toxic57=s
 return s}
// 隐藏参数：依赖/占有/信任/疲惫直接复用已有数值；不安全/怨恨/秘密暴露/公开度为新增派生层。
function toxic57Params(i){
 let s=toxic57State(),r=g.arc.roles[i],l=town().links[i]
 if(!s.params[i]){
  let hurt=(g.v&&g.v[2])||0
  s.params[i]={
   insecure:Math.max(0,Math.min(100,Math.round(r.need*.5+(100-r.trust)*.3+l[2]*.2))),
   resent:Math.max(0,Math.min(100,Math.round(hurt*.8+emoOf(i).fatigue*.25))),
   secretExp:Math.max(0,Math.min(100,Math.round(l[1]*.4+l[2]*.3))),
   public:g.arc.partner===i?45:Math.round(l[0]*.25)}}
 let p=s.params[i]
 return {depend:r.need,possess:l[2],trust:r.trust,fatigue:emoOf(i).fatigue,commit:emoOf(i).commit,
  insecure:p.insecure,resent:p.resent,secretExp:p.secretExp,public:p.public}}
function toxic57Shift(i,d){
 let s=toxic57State();if(!s||!s.params[i])toxic57Params(i)
 let p=s.params[i]
 ;['insecure','resent','secretExp','public'].forEach(k=>{
  if(d[k])p[k]=Math.max(0,Math.min(100,p[k]+d[k]))})}
function toxic57Word(v,words){return v>=70?words[2]:v>=40?words[1]:words[0]}
function toxic57ParamsHtml(i){
 if(!g.arc.roles[i]?.male)return''
 let p=toxic57Params(i)
 let row=(label,v,words)=>'<p><small>'+label+' · '+toxic57Word(v,words)+' '+Math.round(v)+'/100</small></p>'
 let l=town().links[i]||[0,0,0]
 return '<h3>关系暗流</h3><small>这里就是完整档案：状态词 + 精确数值。平时界面仍只显示状态词。</small>'+
  row('好感',l[0],['平淡','心动','深爱'])+
  row('暧昧',l[1],['清白','拉扯','只差挑明'])+
  row('嫉妒',l[2],['大方','吃醋','醋意翻涌'])+
  row('承诺',p.commit,['不太认真','认真','认定了'])+
  row('依赖',p.depend,['克制','黏人','离不开你'])+
  row('占有',p.possess,['大方','在意','查岗成瘾'])+
  row('信任',p.trust,['防备','半信半疑','全然信任'])+
  row('不安全感',p.insecure,['安稳','患得患失','随时怕失去你'])+
  row('情感怨恨',p.resent,['没有积怨','有旧账','怨气很重'])+
  row('关系疲惫',p.fatigue,['状态平稳','有点累','快撑不住了'])+
  row('秘密暴露度',p.secretExp,['藏得住','有迹可循','快瞒不住了'])+
  row('关系公开度',p.public,['地下关系','半公开','愿意官宣'])+
  cityButton('我的反制选择','toxic57Counter('+i+')')}
const toxic57OrigRiverProfile=riverProfile;
riverProfile=function(i){return toxic57OrigRiverProfile(i)+toxic57ParamsHtml(i)};
// ---------- 主控反制选择 ----------
function toxic57Counter(i){
 let name=nameAt(g,i+1),partner=g.arc.partner===i
 pop('我的反制 · '+esc(name),
  '<p>关系是两个人的，但选择权在你手里。选哪条路，都由你定。</p>'+
  cityButton('拒接他的来电','toxic57CounterDo('+i+',0)')+
  cityButton('断联三天，冷静一下','toxic57CounterDo('+i+',1)')+
  (partner?cityButton('官宣我们的关系','toxic57CounterDo('+i+',2)'):'')+
  cityButton('去追求更值得的人','toxic57CounterDo('+i+',3)')+
  cityButton('退出这段复杂关系','toxic57CounterDo('+i+',4)')+
  cityButton('先不做决定','peopleView('+(i+1)+')'),null,true)}
function toxic57CounterDo(i,k){
 let name=nameAt(g,i+1),fx=''
 if(k===0){fx=shiftLink(i,0,0,2);toxic57Shift(i,{insecure:4});tagMemory(i,'cold','他打来电话，你选择了拒接',1);
  chatPush(chatKeyPrivate(i),{from:'system',type:'system',text:'你拒接了 '+name+' 的来电。',readByMe:true})}
 else if(k===1){let b=behState();b.cold[i]=g.t+2;fx=shiftLink(i,-2,-2,3);toxic57Shift(i,{insecure:6,resent:2});
  tagMemory(i,'cold','你主动断联三天，把节奏拿回自己手里',2)}
 else if(k===2){fx=shiftLink(i,3,2,-4);toxic57Shift(i,{public:35,insecure:-8,secretExp:-10});
  tagMemory(i,'promise','你选择官宣，把关系放到阳光下',3);
  bgMomPost({i:-1,slot:slotNow(),place:'雾川',kind:'love',text:'介绍一下，这是我的人。@'+name,img:artAt(schedule(i,4))});
  bgGroupPush('grp',name,'她官宣了。你们都看见了吧。',slotNow(),i)}
 else if(k===3){fx=shiftLink(i,-3,-4,4);toxic57Shift(i,{insecure:8,resent:4});
  tagMemory(i,'dodge','你转身去追求更值得的人，他站在原地',2)}
 else{fx=shiftLink(i,-6,-8,-2);toxic57Shift(i,{public:-20,secretExp:-15,resent:6});
  if(g.arc.partner===i)breakup32(i);
  let c=chatConv(chatKeyPrivate(i));c.pin=false;c.dnd=true;
  tagMemory(i,'cold','你退出这段复杂关系，干脆利落',3)}
 try{save(0,g)}catch{}
 pop('已决定','<p>'+esc(fx)+'</p><p>你的生活你做主，这一步算数。</p>'+cityButton('返回档案','peopleView('+(i+1)+')'),null,true)}
// ---------- 专项事件 ----------
function toxic57Mail(i,type,line,options,j){
 if(messages().some(m=>m.i===i&&m.kind==='toxic57'))return false
 bondMail(i,line,options,'toxic57')
 let z=town();if(z.mail&&z.mail.i===i)z.mail.toxic={type,j:j??-1}
 return true}
function toxic57Candidates(){
 let s=toxic57State(),roles=g.arc.roles,links=town().links,partner=g.arc.partner,out=[]
 let coolOk=(type)=>g.t-(s.cool[type]||-99)>=paceWin(4)
 roles.forEach((r,i)=>{
  if(!r.male||bondRetreat(i))return
  let l=links[i],p=toxic57Params(i)
  if(coolOk('hotcold')&&(i===partner||l[0]>=55)&&r.need>=40)out.push({type:'hotcold',i,sev:r.need+l[0]/2})
  if(coolOk('intermittent')&&(isCold(i)||p.fatigue>=50||p.resent>=45)&&l[0]>=40)out.push({type:'intermittent',i,sev:p.resent+p.fatigue/2})
  if(coolOk('digitalwar')&&i===partner&&(r.trust<=38||p.fatigue>=55))out.push({type:'digitalwar',i,sev:p.fatigue+(40-r.trust)})
  if(coolOk('contrast')&&(i===partner||l[1]>=35)&&r.need>=45)out.push({type:'contrast',i,sev:r.need})})
 // 隐藏关系：两人暧昧高，同地点照片推理
 if(coolOk('hidden')&&roles.length>=2){
  let best=null
  roles.forEach((r,i)=>roles.forEach((q,j)=>{if(j<=i)return;let pair=webPair(i,j)
   if(pair&&(pair.amb||0)>=25&&(!best||pair.amb>best.amb))best={i,j,amb:pair.amb}}))
  if(best)out.push({type:'hidden',i:best.i,j:best.j,sev:best.amb})}
 // 三角刺激：嫉妒者高醋意，心动对象另有其人
 if(coolOk('triangle')){
  let crush=partner>=0?partner:roles.map((r,i)=>i).filter(i=>roles[i].male).sort((a,b)=>links[b][1]-links[a][1])[0]
  let jea=roles.map((r,i)=>i).find(i=>i!==crush&&roles[i].male&&links[i][2]>=40)
  if(jea!=null&&crush!=null&&crush>=0)out.push({type:'triangle',i:jea,j:crush,sev:links[jea][2]})}
 // 分手后纠缠：前任未断联
 let ex=g.arc.exMan
 if(coolOk('exEntangle')&&ex&&ex.i>=0&&!ex.cut&&g.arc.partner!==ex.i)
  out.push({type:'exEntangle',i:ex.i,sev:60})
 return out.sort((a,b)=>b.sev-a.sev)}
function toxic57Fire(c){
 let s=toxic57State(),i=c.i,j=c.j??-1,name=nameAt(g,i+1)
 let slot=Math.min(slotNow(),4),place=districts[schedule(i,slot)][1]
 s.cool[c.type]=g.t;s.recent.push(c.type);s.recent=s.recent.slice(-8)
 if(c.type==='hotcold'){
  bgGroupPush('grp',name,'刚忙完。晚上谁去江边？我请奶茶。',slot,i)
  chatPush(chatKeyPrivate(i),{from:'system',type:'system',text:'对方已读了你昨晚的消息，没有回复。他在群里很活跃。',readByMe:true})
  toxic57Shift(i,{insecure:3})
  toxic57Mail(i,c.type,'（昨夜聊到凌晨，今天私聊已读不回，群里却聊得热闹）……你找我有事？',
   ['「昨晚聊到凌晨，今天装不认识？」','「没事了。你忙你的。」','直接断联，今天不回他'],j)}
 else if(c.type==='hidden'){
  let other=nameAt(g,j+1)
  bgMomPost({i,slot,place,kind:'sour',text:place+'的雨停了。',img:artAt(schedule(i,slot))})
  bgMomPost({i:j,slot,place,kind:'daily',text:'路过'+place+'，风有点大。',img:artAt(schedule(j,slot))})
  let d=dynState();d.list.push({day:g.t,i,time:bgSlotTime(slot),place,text:'和'+other+'前后脚出现在'+place+'，照片定位一模一样',tpl:'toxic-hidden'})
  toxic57Shift(i,{secretExp:8});toxic57Shift(j,{secretExp:8})
  toxic57Mail(i,c.type,'你看朋友圈了吗？我和'+other+'就是碰巧都在'+place+'。',
   ['「定位、时间、角度都一样。碰巧？」','「我信你。下次一起去。」','装没看见，记在心里'],j)}
 else if(c.type==='intermittent'){
  let amt=52+Math.floor(bgSeed(57+i)*200)
  chatPush(chatKeyPrivate(i),{from:i,name,type:'transfer',text:'拿去买热的。别跟我客气。',amt,status:'pending',readByMe:false})
  chatPush(chatKeyPrivate(i),{from:i,name,type:'image',text:'旧合照',imgKind:'couple',img:artAt(schedule(i,4)),readByMe:false})
  toxic57Shift(i,{resent:-6,insecure:-4})
  toxic57Mail(i,c.type,'沉默了这么多天，是我不对。转账你收下，合照我一直留着。……我们还能好好说话吗？',
   ['收下转账，但把话说清楚','退回转账：「温柔不是间歇性的。」','「合照删了吧。向前看。」'],j)}
 else if(c.type==='triangle'){
  let crush=nameAt(g,j+1)
  bgGroupPush('grp',name,'上次在'+place+'，'+crush+'把外套披她肩上那一下，我可都看见了。有些事，不用我说太明吧？',slot,i)
  toxic57Shift(i,{insecure:5});toxic57Shift(j,{secretExp:5})
  toxic57Mail(i,c.type,'群里那句你看见了。我不是挑事，我就是……看不惯他一边吊着你，一边装没事。',
   ['「谢谢你提醒。我会自己判断。」','「你说这些，是想让我选你？」','群里公开回应，划清界限'],j)}
 else if(c.type==='digitalwar'){
  let conv=chatConv(chatKeyPrivate(i));conv.pin=false
  let m=momState(),couple=m.list.find(p=>p.i<0&&!p.deleted&&(p.kind==='love'||/我的人|合照/.test(p.text||'')))
  if(couple)couple.deleted=true
  let ms=mom51State();ms.blockedBy['p'+i]=g.t+paceWin(2)
  chatPush(chatKeyPrivate(i),{from:'system',type:'system',text:name+' 取消了置顶，删掉了合照动态，并限制了你看他的朋友圈。',readByMe:true})
  s.flags.readd={i,day:g.t+1}
  toxic57Shift(i,{resent:6,public:-15})
  toxic57Mail(i,c.type,'别找我了。……（一小时后）你为什么不找我？',
   ['「你删合照、限可见，还怪我不找你？」','冷处理，等他自己想清楚','「要么好好谈，要么就散。」'],j)}
 else if(c.type==='exEntangle'){
  bgGroupPush('friend','唐棠','他托我带句话：旧聊天他还留着，问你最近过得好不好。我只传话，不站队。',slot)
  chatPush(chatKeyPrivate(i),{from:i,name,type:'image',text:'旧聊天截图',imgKind:'screenshot',img:artAt(schedule(i,4)),readByMe:false})
  let d=dynState();d.list.push({day:g.t,i,time:bgSlotTime(slot),place,text:'在'+place+'和你偶遇，站了很久才走',tpl:'toxic-ex'})
  toxic57Shift(i,{insecure:4,secretExp:4})
  toxic57Mail(i,c.type,'截图你看了吧。那时候我们多好。……我不是来打扰你的，就是想确认，你还记得。',
   ['「记得。但都过去了。」','「你想复合，就拿出诚意来谈。」','彻底断联，删掉旧聊天'],j)}
 else if(c.type==='contrast'){
  bgGroupPush('grp',name,'@'+(g.me||'她')+' 工作的事群里说就行，别私聊。',slot,i)
  toxic57Shift(i,{public:-8,insecure:5})
  toxic57Mail(i,c.type,'（私聊）刚才群里那句别往心里去。……你今晚别跟别人走太近，我受不了。只对我一个人好，行吗？',
   ['「群里疏远、私下占有，你选一个。」','「好。但你要给我安全感。」','「我对谁好，我自己决定。」'],j)}
 tagMemory(i,'toxic57','病态关系专项 · '+({hotcold:'忽冷忽热',hidden:'隐藏关系同地点',intermittent:'间歇性温柔',triangle:'三角刺激',digitalwar:'数字冷战',exEntangle:'分手后纠缠',contrast:'公开私下反差'}[c.type]||c.type),2)
 try{save(0,g)}catch{}
 return c}
function toxic57Tick(){
 if(!g?.arc||!g.t)return []
 let s=toxic57State();if(!s)return []
 // 数字冷战次日：拉黑又加回
 if(s.flags.readd&&g.t>=s.flags.readd.day){
  let i=s.flags.readd.i;delete s.flags.readd
  let conv=chatConv(chatKeyPrivate(i));conv.blocked=false;conv.friend='friend'
  chatPush(chatKeyPrivate(i),{from:i,name:nameAt(g,i+1),text:'……我把你加回来了。昨天是我冲动。',readByMe:false})
  toxic57Shift(i,{resent:-4})}
 if(s.genDay>=g.t||g.t<2)return []
 s.genDay=g.t
 let cands=toxic57Candidates().filter(c=>!s.recent.slice(-3).includes(c.type))
 if(!cands.length)return []
 // 状态驱动但不天天轰炸：种子决定今天是否触发
 if(bgSeed(5701)>.65)return []
 return [toxic57Fire(cands[0])]}
const toxic57OrigBgTick=bgTick;
bgTick=function(){let r=toxic57OrigBgTick();try{toxic57Tick()}catch{}return r};
// ---------- 专项选择结算 ----------
const TOXIC57_FX={
 hotcold:[[1,1,2,'他愣住：「……昨晚是我失控了，今天不知道怎么面对你。」',{insecure:-4}],[-1,0,3,'他回了个「嗯」，群里却又发了条语音。',{resent:4}],[0,-2,-2,'你一整天没回。晚上他连发三条：「人呢？」',{insecure:8}]],
 hidden:[[2,0,-2,'他沉默很久：「……不是碰巧。但我没想瞒你太久。」',{secretExp:-10,public:6}],[2,1,-1,'「好。」他松了口气，定位却悄悄关了。',{secretExp:4}],[-1,0,2,'你什么都没说。他反而开始主动报备行程。',{insecure:5}]],
 intermittent:[[2,1,-2,'「好，把话说清。」他把这几天的沉默一条条解释完。',{resent:-8,trust:0}],[-2,-1,3,'转账被退回。他盯着屏幕很久：「你还是这么狠。」',{resent:6}],[0,-3,1,'合照删了。他说：「行。那我以后只拍新的。」',{public:-6}]],
 triangle:[[2,0,-2,'「……你比我想的清醒。」他把群里那句撤回了。',{insecure:-4}],[-1,2,4,'他笑了一下：「被你看穿了。那你选谁？」',{insecure:6}],[1,0,-3,'你在群里把话说清，两个人都安静了。',{public:8,secretExp:-8}]],
 digitalwar:[[2,0,-3,'他半天回：「……合照我恢复了。置顶也加回来了。」',{resent:-8,public:10}],[-1,0,2,'你冷处理到晚上，他发来小作文道歉。',{insecure:7}],[1,0,-2,'「谈。」他秒回，「现在就谈，我去找你。」',{resent:-5}]],
 exEntangle:[[1,-2,-1,'「过去了……」他重复了一遍，截图撤回了。',{resent:3}],[3,2,0,'「诚意我有。」他发来一张车票，「明天到雾川，当面谈。」',{insecure:-4}],[ -4,-4,-2,'旧聊天删干净。他最后发了句「保重」。',{secretExp:-12}]],
 contrast:[[2,0,-2,'他沉默后在群里补了句：「刚才那句撤回。她是我的人。」',{public:18,insecure:-6}],[2,2,2,'「安全感我给。」他把定位和行程全发了过来。',{insecure:-8}],[0,-1,3,'「……行，你决定。」他回得很慢，占有欲却没退。',{resent:4}]]};
const toxic57OrigAnswerCity=answerCity;
answerCity=function(k,idx=0,chat=false){
 let inbox=messages(),a=inbox[idx]
 if(!a||a.kind!=='toxic57')return toxic57OrigAnswerCity(k,idx,chat)
 let z=town();if(z.pending)return
 if(g.done&&!daily().ward||!effort(2,0,true))return
 let type=a.toxic?.type||'hotcold',row=(TOXIC57_FX[type]||TOXIC57_FX.hotcold)[Math.min(k,2)]
 let after=row[3],fx=shiftLink(a.i,row[0],row[1],row[2])
 toxic57Shift(a.i,row[4]||{})
 if(type==='intermittent'&&k===1){ // 退回转账走钱包规则
  let conv=chatConv(chatKeyPrivate(a.i)),m=conv.msgs.filter(x=>x.type==='transfer'&&x.status==='pending').at(-1)
  if(m)m.status='returned'}
 if(type==='exEntangle'&&k===2){let e=g.arc.exMan;if(e)e.cut=true}
 tagMemory(a.i,'toxic57','你对「'+({hotcold:'忽冷忽热',hidden:'隐藏关系',intermittent:'间歇性温柔',triangle:'三角刺激',digitalwar:'数字冷战',exEntangle:'分手后纠缠',contrast:'公开私下反差'}[type]||type)+'」的选择：'+a.options[k],2)
 recordChat(a.i,a.line,a.options[k],after)
 cityNote(a.line+'\n你　'+a.options[k]+'\n'+fx,a.i)
 inbox.splice(idx,1);z.mail=inbox.shift();z.queue=inbox;questDone(1);commitCity();chat?thread(a.i):mobile()};
// 旧档场景名兼容：读取时映射（sceneStyle 查表前先归一）
const toxic57OrigSceneStyle=typeof sceneStyle==='function'?sceneStyle:null;
if(toxic57OrigSceneStyle)sceneStyle=function(name){return toxic57OrigSceneStyle(name===TOXIC57_OLD_SCENE?TOXIC57_NEW_SCENE:name)};
toxic57RenameWorld();
