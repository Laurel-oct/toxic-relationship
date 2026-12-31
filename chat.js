// P0 即时通讯基础：统一消息模型承载私聊/群聊。
// 双时钟：游戏内时间决定消息日期与可见性，现实秒级计时决定正在输入/延迟回复。
// 无 API：意图识别 + 性格/关系状态驱动回复；数值只由本地规则结算。
let chatCurrentKey=null,chatQuoteId=null,chatSearchQ='',chatSilentSettle=false
const chatTimers={}
function chatNow(){return Date.now()}
function chatState(){
 if(!g?.arc)return null
 let s=g.arc.chat43&&typeof g.arc.chat43==='object'?g.arc.chat43:{}
 s.seq=Number.isFinite(s.seq)?s.seq:0
 s.convs=s.convs&&typeof s.convs==='object'?s.convs:{}
 s.pending=Array.isArray(s.pending)?s.pending:[]
 s.migrated=s.migrated&&typeof s.migrated==='object'?s.migrated:{}
 g.arc.chat43=s
 return s
}
function chatConv(key){
 let s=chatState();if(!s)return null
 let c=s.convs[key]&&typeof s.convs[key]==='object'?s.convs[key]:{}
 c.msgs=Array.isArray(c.msgs)?c.msgs:[]
 c.pin=!!c.pin;c.dnd=!!c.dnd;c.blocked=!!c.blocked;c.deleted=!!c.deleted
 c.friend=c.friend||'friend';c.fxDay=c.fxDay||0;c.fxCount=c.fxCount||0
 c.typingUntil=c.typingUntil||0;c.typingName=c.typingName||''
 s.convs[key]=c
 return c
}
function chatKeyPrivate(i){return 'p'+i}
function chatIsGroup(key){return key==='grp'||key==='friend'||key==='work'}
function chatGroupTitle(key){
 if(key==='grp')return '雾川群聊'
 return lifeGroupMeta(key).title}
function chatGroupMembers(key){
 if(key==='grp')return g.arc.roles.map((r,i)=>({i,name:nameAt(g,i+1),role:r.kind}))
 return lifeGroupMeta(key).members}
function chatTitle(key){
 if(chatIsGroup(key)){let n=chatGroupMembers(key).length+1;return chatGroupTitle(key)+'（'+n+'）'}
 return nameAt(g,+key.slice(1)+1)}
function chatHash(s){let h=0;s=String(s);for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h.toString(36)}
function chatPush(key,msg){
 let s=chatState(),c=chatConv(key);if(!s||!c)return null
 msg.id=++s.seq;msg.day=msg.day??g.t;msg.time=msg.time||roseClock().time
 msg.type=msg.type||'text';msg.readByMe=msg.from==='me'?true:!!msg.readByMe
 c.msgs.push(msg);c.msgs=c.msgs.slice(-320)
 return msg}
function chatLast(key){let c=chatConv(key);return c?.msgs.filter(m=>timeVisible(m.day,m.time)).at(-1)}
function chatUnreadConv(key){let c=chatConv(key);if(!c||c.deleted)return 0
 return c.msgs.filter(m=>m.from!=='me'&&m.type!=='system'&&!m.readByMe&&timeVisible(m.day,m.time)).length}
function chatUnreadTotal(){
 if(!g?.arc)return 0
 chatSyncLegacy()
 return Object.keys(chatState().convs).reduce((n,k)=>n+chatUnreadConv(k),0)}

// ---------- 旧数据迁移/同步（幂等，不重复结算） ----------
function chatSyncLegacy(){
 let s=chatState();if(!s||!g.t)return
 try{genWechatPrivate()}catch{}
 // 历史私聊记录：已读导入
 ;(town().chat||[]).forEach((x,idx)=>{
  let key=chatKeyPrivate(x.i),mark='hist:'+idx+':'+x.day+':'+x.i+':'+chatHash(x.line+x.reply)
  if(s.migrated[mark])return;s.migrated[mark]=1
  chatPush(key,{day:x.day,time:'20:00',from:x.i,name:nameAt(g,x.i+1),text:x.line,readByMe:true,legacy:mark})
  if(x.reply)chatPush(key,{day:x.day,time:'20:00',from:'me',name:g.me||'我',text:x.reply,status:'read',legacy:mark})
  if(x.after)chatPush(key,{day:x.day,time:'20:00',from:x.i,name:nameAt(g,x.i+1),text:x.after,readByMe:true,legacy:mark})})
 // 待回复私信：未读导入，选项保留在会话上
 messages().forEach(m=>{
  let key=chatKeyPrivate(m.i),c=chatConv(key),mark='mail:'+m.i+':'+m.day+':'+chatHash(m.line)
  c.pendingOptions=m.options;c.pendingKind=m.kind||''
  if(s.migrated[mark])return;s.migrated[mark]=1
  if(c.blocked){chatPush(key,{from:'system',type:'system',text:'你已拉黑对方，这条消息被拦截了。',readByMe:true,legacy:mark});return}
  chatPush(key,{day:m.day,time:roseClock().time,from:m.i,name:nameAt(g,m.i+1),text:m.line,readByMe:false,legacy:mark,mailMark:mark})})
 // 雾川群聊
 try{genGroup();(grpState()?.list||[]).forEach(x=>{
  let mark='grp:'+x.id;if(s.migrated[mark])return;s.migrated[mark]=1
  chatPush('grp',{day:x.day,time:x.time,from:x.i<0?'me':x.i,name:x.i<0?(g.me||'我'):nameAt(g,x.i+1),text:x.text,readByMe:x.i<0?true:!!x.read,legacy:mark})})}catch{}
 // 朋友/同事群
 ;['friend','work'].forEach(kind=>{try{genLifeGroup(kind);(lifeGroupState(kind)?.list||[]).forEach(x=>{
  let mark='life:'+kind+':'+x.id;if(s.migrated[mark])return;s.migrated[mark]=1
  chatPush(kind,{day:x.day,time:x.time,from:x.name?x.name:'me',name:x.name||(g.me||'我'),text:x.text,readByMe:x.name?!!x.read:true,legacy:mark})})}catch{}})
 // 转账/红包过期退款（主控发出、超过一天未领取）
 Object.entries(s.convs).forEach(([key,c])=>c.msgs.forEach(m=>{
  if((m.type==='transfer'||m.type==='redpacket')&&m.status==='pending'&&g.t>m.day+1){
   m.status='expired'
   if(m.from==='me'&&m.amt>0&&!m.refunded){m.refunded=true;post(m.amt,'微信'+(m.type==='redpacket'?'红包':'转账')+'过期退回')}
   chatPush(key,{from:'system',type:'system',text:(m.type==='redpacket'?'红包':'转账')+'已过期'+(m.from==='me'?'，金额已退回钱包':'')+'。',readByMe:chatCurrentKey===key})}}))
 chatScheduleAll()
}

// ---------- 在线状态与回复节奏 ----------
function chatPresence(i){
 if(i==null||i<0)return{label:'在线',busy:false}
 if(isCold(i))return{label:'回复很慢',busy:true}
 let h=slotNow(),role=g.arc.roles[i]?.role||''
 if(h>=5)return{label:'离线',busy:true}
 if(h===1||h===2)return{label:/学生|同学|课题/.test(role)?'上课中':'上班中',busy:true}
 if(emoOf(i).fatigue>=70)return{label:'忙碌',busy:true}
 return{label:'在线',busy:false}}
function chatPace(){return phoneState()?.prefs.pace||'standard'}
// 纯函数：按节奏/性格/情绪/长度算现实等待毫秒（桩件可测）
function chatDelayFor(pace,style,fatigue,len,busy,seed=0.5){
 let base=pace==='immersive'?3000+seed*20000:pace==='fast'?seed*800:1000+seed*5000
 if(style==='焦虑型')base*=.55
 if(style==='回避型')base*=1.9
 if(fatigue>=70)base*=1.8;else if(fatigue>=50)base*=1.35
 base+=Math.min(6000,(len||0)*45)
 if(busy)base*=2.4
 let cap=pace==='immersive'?45000:pace==='fast'?1000:8000
 return Math.round(Math.max(pace==='fast'?0:600,Math.min(cap,base)))}
function chatSeed(...ns){return dynSeed(ns.reduce((a,n,k)=>a+(Number(n)||0)*(k+3)*7919,(g.arc?.seed||7)*104729+g.t*1299709))}

// ---------- 意图识别（无 API） ----------
function chatIntent(text){
 let t=String(text||'')
 if(/对不起|抱歉|我错了|别生气|原谅/.test(t))return'apology'
 if(/为什么|凭什么|你是不是|解释|说清楚|到底|谁|在哪|和谁/.test(t))return'question'
 if(/不要|别来|滚|分手|结束|不想理|别找我|拉黑/.test(t))return'refuse'
 if(/见面|出来|一起|吃饭|约|江边|咖啡|火锅|周末|今晚/.test(t))return'invite'
 if(/想你|喜欢|爱你|抱抱|亲|心动|晚安|梦里/.test(t))return'flirt'
 if(/累|难过|哭|不开心|生病|疼|失眠|压力/.test(t))return'sad'
 if(/吃了吗|睡了吗|冷不冷|带伞|外套|休息|身体|关心/.test(t))return'care'
 if(/嗯|哦|好吧|随便|知道了|行吧/.test(t)&&t.length<=8)return'cold'
 if(/哈哈|笑死|好玩|有趣/.test(t))return'fun'
 return'chat'}
const chatPools={
 care:{anxious:['你居然记得问我……我没事，倒是你，别拿逞强当关心。','被你一问，突然就不想装没事了。'],avoidant:['还行。比你想象中能扛，不过你问了我就记着。','……嗯，知道了。你也早点休息。'],mixed:['还好。你今天怎么样？','有你问这一句，今天算没白过。']},
 apology:{anxious:['你肯说对不起，我气就消一半了。另一半，你今晚当面哄。','别光道歉。以后别再让我等那么久。'],avoidant:['……算了。下次别用这种招数试探我。','知道了。这事翻篇吧。'],mixed:['好，我接受。但我想听你说清楚。','嗯。以后有事直接跟我说。']},
 question:{anxious:['你问得这么急，是在意我，还是想抓我把柄？','我可以解释。但你先别用这种语气。','这个事我能答，但先换你回答我今晚回不回家。'],avoidant:['没什么好解释的——除非你想听真话。','你想听哪个版本？'],mixed:['你问，我就说。别自己在心里判我刑。','这事一句两句说不清。见面聊？']},
 refuse:{anxious:['你别这样。我哪里做错了，你说，别用推开来罚我。','好……但你别真的消失。'],avoidant:['好。那这笔账我先记着，别指望我彻底退。','知道了。我不打扰你。'],mixed:['行，我尊重你。但这句话我记下了。','你冷静一下。我等你想清楚。']},
 invite:{anxious:['真的？你定时间，我提前半小时到——迟到算你欠我。','好！你别反悔，我截图了。'],avoidant:['看情况吧，不过位置我先帮你留着。','……几点？'],mixed:['好，老地方见。','可以。我请你。']},
 flirt:{anxious:['你再说一遍。我存进备忘录了，删不删看你今晚表现。','这话只能对我说，听见没？'],avoidant:['……别闹。再撩下去，我可不保证还守规矩。','嗯。我也……算了，见面说。'],mixed:['你今天嘴这么甜，是不是有事求我？','好，我记住了。今晚梦里见。']},
 sad:{anxious:['谁欺负你了？报名字，我替你算回去。','别一个人扛，我现在过去陪你。'],avoidant:['我在。不用硬撑，靠过来一点也行。','先喝点热水。我陪你待会儿。'],mixed:['过来，靠一会儿。天塌不下来。','说吧，我听着。今晚我不走。']},
 cold:{anxious:['就一个字？你是不是又在故意吊我胃口。','……你这样我会多想的。'],avoidant:['嗯。别以为敷衍能让我先退。','好。'],mixed:['这么敷衍？重说。','行吧。等你想聊了再找我。']},
 fun:{anxious:['哈哈哈，你笑起来连我那点戒心都跟着塌了。','截图了，你难得这么开心。'],avoidant:['呵。也就你敢这么逗我，换个人早出局了。','……还挺好笑的。'],mixed:['哈哈哈，这事也就你能干出来。','笑够了没？出来吃饭庆祝一下。']},
 chat:{anxious:['嗯，我在听。你打算怎么收尾？','你打字的时候，我一直盯着屏幕。','你刚提的那茬，我记在账上了，改天算。'],avoidant:['嗯。继续说，别把关键那句吞了。','知道了。'],mixed:['哈哈，好。','行，听你的。','这事有意思，展开说说。']}}
function chatStyleKey(i){let st=g.arc.roles[i]?.style;return st==='焦虑型'?'anxious':st==='回避型'?'avoidant':'mixed'}

// V104 微信话题带场景元素
const sceneTopic104={"校园": "图书馆靠窗的位置我帮你占了，顺便把你那本夹着纸条的讲义压在袖口下。", "都市日常": "楼下便利店新上了关东煮，晚上一起去？", "娱乐圈": "围读那页我折了角，今晚要不要按实拍标准对一遍？", "职场": "会议纪要我发你了，那条敏感条款我标了红——今晚单独对口供？", "交响乐团巡演": "下一站的谱子我放你琴盒里了，记得看。", "职业电竞联赛": "今晚双排？我把位置给你留好了。", "海岛潜水基地": "气瓶残压还够，倒是你水下捏我那一下，算不算表白？", "雪山滑雪营地": "雪具我帮你调好了，明早缆车见。", "古镇非遗工坊": "窑里那只杯子烧好了，你来取，还是我送去？", "国际邮轮航线": "靠港那半日，路线我排好了，跟我走。", "赛车围场": "夜赛耳机频道别关，进弯前我只听你的指令。", "野生动物救助站": "小兽今天主动吃东西了，照片发你了。", "深夜电台": "内通麦没关，刚才那句「想你」导播台全录下来了。", "极地科考站": "极光退了，观测簿上你的名字我还留着，没敢划掉。", "现代舞团": "最后八拍再练一次，我在镜墙前等你。", "城市攀岩馆": "新线定好了，第一个保护你的人是我。", "山间天文台": "今晚星云条件最好，望远镜给你留着。", "海边独立书店": "你上次看的那本书，我帮你留了一本。", "花滑训练中心": "冰面刚清好，来滑两圈，我陪你。", "旅行纪录片摄制组": "今天的素材里有你，剪出来先给你看。", "城市律所": "材料我过完了，漏洞替你堵死；代价是今晚别再躲我。", "气味实验室": "那张试香纸还夹在笔记本里，后调越放越像你。", "清晨面包房": "第一炉面包出炉了，最焦脆那只留给你——趁热来拿，别让别人碰。", "建筑事务所": "模型改好了，多了一扇你会喜欢的窗。", "当代美术馆": "夜场导览名额我留了两个，闭馆后那幅画只给你看。"};
function chatReplyLines(i,intent,text){
 let l=town().links[i],partner=g.arc.partner===i,cold=isCold(i)
 let pool=(chatPools[intent]||chatPools.chat)[chatStyleKey(i)]
 let c=chatConv(chatKeyPrivate(i)),recent=(c.lastReplyLines||[])
 let choices=pool.filter(x=>!recent.includes(x));if(!choices.length)choices=pool
 let line=choices[Math.floor(chatSeed(i,intent.length,text.length,c.msgs.length)*choices.length)]
 if(/在哪|哪里|位置/.test(text))line='我在'+districts[schedule(i,Math.min(slotNow(),4))][1]+'。你问这个，是想来找我？'
 else if(/几点|什么时候|多久/.test(text))line='忙完这阵就去找你，别让别人替我占了那个位置。'
 else if(/和谁|跟谁|她是谁|他是谁/.test(text))line='普通朋友。你这么在意，我是不是可以多想一点？'
 else if(/吃饭|火锅|咖啡/.test(text))line='吃。你挑地方，我准时到。'
 c.lastReplyLines=[...(recent||[]),line].slice(-4)
 let lines=[line]
 if(cold)lines=[intent==='apology'?'……嗯。':'嗯。']
 else if(partner&&intent==='flirt')lines.push('只许对我说。')
 else if(l[2]>=45&&intent!=='apology'&&chatSeed(i,7)<.5)lines.push('回这么慢，是怕我知道你在跟谁耗时间？')
 else if(intent==='invite'&&chatSeed(i,11)<.5)lines.push('定位发我，我来接你。')
 else if(intent==='sad')lines.push('别先睡，等我消息。')
 else if(!cold&&sceneTopic104[g.world]&&chatSeed(i,104)<.35)lines.push(sceneTopic104[g.world])
 return lines}
function chatFx(i,intent){
 let c=chatConv(chatKeyPrivate(i))
 if(c.fxDay!==g.t){c.fxDay=g.t;c.fxCount=0}
 if(c.fxCount>=3)return''
 c.fxCount++
 let map={care:[1,0,0],apology:[1,0,-2],question:[0,0,1],refuse:[-1,0,2],invite:[1,1,0],flirt:[1,2,0],sad:[1,0,0],cold:[-1,0,1],fun:[1,0,0],chat:[1,0,0]}
 let [f,a,j]=map[intent]||map.chat
 let r=g.arc.roles[i]
 if(intent==='apology')r.trust=Math.min(100,(r.trust||0)+2)
 if(intent==='refuse')r.trust=Math.max(0,(r.trust||0)-2)
 let fx=shiftLink(i,f,a,j)
 if(['flirt','apology','refuse','invite'].includes(intent))tagMemory(i,'chat43','你们在微信里聊了聊：'+({flirt:'你说了想他',apology:'你向他道了歉',refuse:'你把他推远了',invite:'你约他见面'}[intent]),1)
 return fx}

// ---------- 发送与延迟回复 ----------
function chatSchedule(p){
 let s=chatState();if(!s)return
 if(!s.pending.some(x=>x.id===p.id))s.pending.push(p)
 chatArm(p);phoneSave()}
function chatArm(p){
 clearTimeout(chatTimers[p.id])
 let wait=Math.max(0,p.due-chatNow())
 chatTimers[p.id]=setTimeout(()=>chatProcess(p.id),Math.min(wait,2147483647))}
function chatScheduleAll(){let s=chatState();if(!s)return;s.pending.forEach(p=>{if(!chatTimers[p.id])chatArm(p)})}
function chatProcess(id){
 let s=chatState();if(!s)return
 let idx=s.pending.findIndex(x=>x.id===id);if(idx<0)return
 let p=s.pending[idx]
 if(p.due>chatNow()+50){chatArm(p);return}
 s.pending.splice(idx,1);delete chatTimers[id]
 let c=chatConv(p.conv)
 if(p.stage==='read'){
  c.msgs.forEach(m=>{if(m.from==='me'&&m.status==='sent')m.status='read'})
  // V103 必回复：旧存档里已读不回的待处理也转成正常回复，不再无回复
  c.typingUntil=p.replyDue;c.typingName=p.typingName||''
  chatSchedule({...p,id:++s.seq,stage:'reply',due:p.replyDue})
  chatAfterUpdate(p.conv);phoneSave();return}
 c.typingUntil=0;c.typingName=''
 if(p.stage==='chase'){
  chatPush(p.conv,{from:p.from,name:p.name,text:p.chaseText||'？人呢。',readByMe:chatCurrentKey===p.conv})
  chatAfterUpdate(p.conv,true);phoneSave();return}
 if(p.stage==='recall'){
  let m=c.msgs.find(x=>x.id===p.msgId)
  if(m&&m.status!=='recalled'){m.status='recalled';m.recalledText=m.text;m.text=''
   }
  if(p.followup)chatPush(p.conv,{from:p.from,name:p.name,text:p.followup,readByMe:chatCurrentKey===p.conv})
  chatAfterUpdate(p.conv,true);phoneSave();return}
 if(p.stage==='friendAccept'){
  c.friend='friend';c.deleted=false;c.blocked=false
  chatPush(p.conv,{from:'system',type:'system',text:'对方通过了你的好友申请，现在可以开始聊天了。',readByMe:chatCurrentKey===p.conv})
  chatPush(p.conv,{from:p.from,name:p.name,text:'你把我加回来了？……这次别再删了。',readByMe:chatCurrentKey===p.conv})
  chatAfterUpdate(p.conv,true);phoneSave();return}
 // reply
 if(p.answerMail){
  // 旧待回复私信走原结算，避免重复数值；静默结算不弹窗
  let beforeSeq=s.seq
  let inbox=messages(),j=inbox.findIndex(m=>m.i===p.from&&(!p.answerLine||m.line===p.answerLine))
  if(j>=0){chatSilentSettle=true;try{answerCity(p.answerK,j,true)}finally{chatSilentSettle=false}}
  chatSyncLegacy()
  let cc=chatConv(p.conv)
  // V103 必回复：结算没产生真人气泡（或只有已读不回旁白）时补一条对方回复，来有回
  let fresh=cc.msgs.filter(m=>m.id>beforeSeq&&m.from===p.from)
  let noReply=/正在输入.{0,8}停了|已读不回|没再回|再没有消息|安静下来|沉默了很久|没有回复|一直没回/
  let real=fresh.filter(m=>m.type!=='system'&&!noReply.test(m.text||''))
  if(!real.length||fresh.some(m=>noReply.test(m.text||'')))
   chatPush(p.conv,{from:p.from,name:p.name,text:'……我在。刚才那句，我想了很久才回。你继续说。',readByMe:chatCurrentKey===p.conv})
  if(!messages().some(m=>m.i===p.from))cc.pendingOptions=null
  chatAfterUpdate(p.conv,true);phoneSave();return}
 ;(p.lines||[]).forEach((ln,k)=>{
  let msg=typeof ln==='string'?{text:ln}:ln
  let pushed=chatPush(p.conv,{from:p.from,name:p.name,readByMe:chatCurrentKey===p.conv,...msg})
  if(msg.recallAfter&&pushed)chatSchedule({id:++s.seq,conv:p.conv,stage:'recall',due:chatNow()+msg.recallAfter,msgId:pushed.id,from:p.from,name:p.name,followup:msg.followup})})
 if(p.fxIntent!=null&&p.from>=0)chatFx(p.from,p.fxIntent)
 if(p.claimMsgId){let m=c.msgs.find(x=>x.id===p.claimMsgId)
  if(m&&m.status==='pending'){m.status=p.claimAction==='return'?'returned':'claimed'
   if(p.claimAction==='return'&&m.from==='me'&&m.amt>0&&!m.refunded){m.refunded=true;post(m.amt,'微信转账退回')}}}
 chatAfterUpdate(p.conv,true);phoneSave()}
function chatAfterUpdate(key,notify=false){
 if(chatCurrentKey===key&&phoneOpen){chatRender(key);return}
 if(phoneOpen&&phoneCurrentAppId==='wechat'&&phoneCurrent?.wxTab==='chat'){wechatHome('chat');return}
 if(phoneOpen&&phoneView==='desktop'){phoneRender();return}
 if(notify)try{phoneNotifyCheck()}catch{}}
function chatQueueReply(key,from,name,lines,opts={}){
 let s=chatState(),c=chatConv(key)
 let i=typeof from==='number'?from:-1
 let presence=i>=0?chatPresence(i):{busy:false}
 let style=i>=0?g.arc.roles[i]?.style:'混合型'
 let fatigue=i>=0?emoOf(i).fatigue:30
 let total=chatDelayFor(chatPace(),style,fatigue,opts.len||20,presence.busy,chatSeed(c.msgs.length,from))
 if(opts.angry)total=Math.min(chatPace()==='immersive'?45000:chatPace()==='fast'?1000:8000,total*2)
 let readMs=Math.max(200,total*.35)
 let readNoReply=false // V103 必回复：取消已读不回
 if(!opts.answerMail&&(!lines||!lines.length))lines=['嗯，我在。你继续说。']
 chatSchedule({id:++s.seq,conv:key,stage:'read',due:chatNow()+readMs,replyDue:chatNow()+total,
  from,name,lines,fxIntent:opts.fxIntent,answerMail:opts.answerMail,answerK:opts.answerK,
  claimMsgId:opts.claimMsgId,claimAction:opts.claimAction,sourceMsgId:opts.sourceMsgId,answerLine:opts.answerLine,typingName:name,
  readNoReply,chase:false,chaseMs:total*2+3000,
  chaseText:style==='焦虑型'?'你怎么不回我了？是我说错话了吗。':'？'})
 return total}
function chatSend(key,text,opts={}){
 let c=chatConv(key);if(!c)return false
 text=String(text||'').trim().slice(0,300)
 if(!text&&!opts.type)return false
 if(c.blocked){chatPush(key,{from:'system',type:'system',text:'你已拉黑对方，解除拉黑后才能发送。',readByMe:true});chatRender(key);return false}
 if(c.friend!=='friend'){chatPush(key,{from:'system',type:'system',text:'你们还不是好友，对方通过申请后才能聊天。',readByMe:true});chatRender(key);return false}
 let quote=chatQuoteId?c.msgs.find(m=>m.id===chatQuoteId):null
 let msg=chatPush(key,{from:'me',name:g.me||'我',type:opts.type||'text',text,
  dur:opts.dur,img:opts.img,imgKind:opts.imgKind,amt:opts.amt,
  status:opts.type==='transfer'||opts.type==='redpacket'?'pending':'sent',
  quote:quote?{name:quote.name,text:quote.type==='text'?quote.text:'['+chatTypeLabel(quote.type)+']'}:null,readByMe:true})
 chatQuoteId=null
 chatRender(key);phoneSave()
 // 决定回复
 if(chatIsGroup(key)){chatGroupReply(key,text,msg);return true}
 let i=+key.slice(1),intent=chatIntent(text)
 let pending=messages().find(m=>m.i===i&&(!opts.answerLine||m.line===opts.answerLine))
 if(pending&&opts.type==null){
  let k=opts.answerK!=null?opts.answerK:chatPickOption(pending.options,intent,text)
  chatQueueReply(key,i,nameAt(g,i+1),chatReplyLines(i,intent,text),{len:text.length,answerMail:true,answerK:k,answerLine:pending.line,sourceMsgId:msg.id});return true}
 let angry=intent==='refuse'||isCold(i)
 let lines=opts.type==='image'?['照片收到了。你拍的这个角度……我存下了。','下次当面给我看，别只发照片。']
  :opts.type==='voice'?['听完了。你的声音比文字诚实。','我回听了两遍。没事，就是想确认你还好。']
  :opts.type==='sticker'?['这表情包……你是在撒娇？','收到了。回你一个拥抱，线下兑现。']
  :chatReplyLines(i,intent,text)
 // 偶发语音/图片/转账/撤回，让消息类型真实出现
 let seed=chatSeed(c.msgs.length,i,5)
 if(intent==='care'&&seed<.4)lines=[{type:'voice',text:'我没事，你别担心。倒是你，早点休息。',dur:4+Math.floor(seed*20)},...lines.slice(1)]
 else if(intent==='invite'&&seed<.4)lines=[...lines,{type:'image',text:'老地方，江边。',img:artAt(schedule(i,Math.min(slotNow(),4))),imgKind:'生活照'}]
 else if(intent==='apology'&&town().links[i][0]>=55&&seed<.35)lines=[...lines,{type:'transfer',text:'别生气了，请你喝奶茶。',amt:52,status:'pending'}]
 else if(intent==='flirt'&&seed<.3)lines=[{text:'撤回那句太直白了，怕你今晚睡不着。',recallAfter:1600,followup:'算了，明早当面补你——带利息。'},...lines]
 if(opts.type==='transfer'||opts.type==='redpacket'){
  let claim=chatSeed(c.msgs.length,i,9)<.75?'claim':'return'
  lines=[claim==='claim'?'收到了。……你这是哄我？':'钱退你。我要的不是这个。']
  chatQueueReply(key,i,nameAt(g,i+1),lines,{len:10,fxIntent:intent,claimMsgId:msg.id,claimAction:claim,sourceMsgId:msg.id});return true}
 chatQueueReply(key,i,nameAt(g,i+1),lines,{len:text.length,fxIntent:intent,angry,sourceMsgId:msg.id})
 return true}
function chatPickOption(options,intent,text){
 let exact=options.indexOf(text);if(exact>=0)return exact
 let neg=/不要|别|滚|分手|结束|不想|算了|没空|不去|拒绝/.test(text)
 let pos=/好|可以|想你|喜欢|对不起|抱歉|解释|普通朋友|等我|去|爱/.test(text)
 let scored=options.map((o,k)=>{
  let s=0
  if(pos&&/好|可以|想|喜欢|对不起|等|去|爱|普通朋友|发你|查完/.test(o))s+=2
  if(neg&&/别|不|算了|没|滚|结束/.test(o))s+=2
  if(intent==='question'&&/？|\?/.test(o))s+=1
  return s-k*.01})
 return scored.indexOf(Math.max(...scored))}
function chatGroupReply(key,text,myMsg){
 let members=chatGroupMembers(key),c=chatConv(key)
 let at=members.find(m=>text.includes('@'+m.name))
 let intent=chatIntent(text)
 let pool=key==='grp'?(grpPools[{food:'replyFood',sad:'replyComfort',flirt:'replyLove'}[intent]||'replyGeneric']||grpPools.replyGeneric)
  :(key==='friend'?lifeGroupPools.replyFriend:lifeGroupPools.replyWork)
 if(!pool||!pool.length)pool=['收到，我在。你们继续，我跟上了。']
 let repliers=[]
 if(at)repliers.push(at)
 let ranked=members.filter(m=>m!==at).sort((a,b)=>chatSeed(c.msgs.length,a.name.length)-chatSeed(c.msgs.length,b.name.length))
 ranked.slice(0,repliers.length?1:2).forEach(m=>repliers.push(m))
 repliers.slice(0,3).forEach((m,k)=>{
  let line=pool[Math.floor(chatSeed(c.msgs.length,k,m.name.length)*pool.length)]
  if(k===0&&at===m){
   if(/在哪|哪里|位置/.test(text))line='我在市中心，离你们不远。发定位我过去。'
   else if(/吃|火锅|饭|咖啡|奶茶/.test(text))line='吃，我到。你们先点，我带饮料。'
   else if(/几点|什么时候|多久/.test(text))line='我这边忙完就到，不会迟到太久。'
   else if(/来吗|去吗|一起|聚会|周末/.test(text))line='去。刚才不是说了有空吗，算我一个。'
   else if(/？|\?/.test(text))line='听见了。不过按规矩，先回答我一个问题再谈安排。'
   else line='在呢，刚看到。你们继续，我跟上了。'}
  let lines=[line]
  if(k===0&&intent==='invite')lines.push('定位发群里，我带饮料。')
  if(k===0&&chatSeed(c.msgs.length,31)<.18)lines=[{text:'群里不方便说，单聊才算作数。',recallAfter:1500,followup:'你要是好奇，现在就把话题拉回来。'},line]
  chatQueueReply(key,m.i!=null?m.i:m.name,m.name,lines,{len:text.length,sourceMsgId:myMsg.id,claimMsgId:k===0&&(myMsg.type==='transfer'||myMsg.type==='redpacket')?myMsg.id:null,claimAction:'claim'})})
 // 群聊轻量数值：每天前3次
 if(c.fxDay!==g.t){c.fxDay=g.t;c.fxCount=0}
 if(c.fxCount<3){c.fxCount++
  if(key==='grp'){repliers.forEach(m=>{if(m.i>=0&&!isCold(m.i))shiftLink(m.i,1,0,0)})
   if(intent==='flirt'&&g.arc.partner>=0){shiftLink(g.arc.partner,2,1,-2);tagMemory(g.arc.partner,'group','你在群里秀恩爱，他嘴上没说，心里高兴',2)}}
  else if(key==='friend')(g.arc.crew||[]).forEach(x=>x.f=Math.min(100,(x.f||0)+1))
  else if(Array.isArray(life().team))life().team.forEach(t=>{if(Array.isArray(t))t[0]=Math.min(100,(t[0]||0)+1)})}}

// ---------- 渲染 ----------
function chatTypeLabel(t){return{text:'文字',voice:'语音',image:'图片',transfer:'转账',redpacket:'红包',system:'系统'}[t]||t}

function chatNarration(m){
 if(!m||m.type!=='text'||m.from==='me'||m.recalled)return m
 let t=String(m.text||'').trim()
 let face=t.match(/(?:发来|回了|回一个|发了).{0,6}(笑脸|微笑|笑|哭|生气|害羞|开心|委屈)|^(?:对方)?(?:笑了笑|笑了一下|哭了|生气了)[。！]?$/)
 if(face){let k=face[1]||t;let e=/哭|委屈/.test(k)?'🥺':/生气/.test(k)?'😤':/害羞/.test(k)?'🥺':/开心/.test(k)?'😄':'🙂'
  let q=t.match(/[：:]\s*「([^」]+)」/);return {...m,type:'sticker',text:e,followText:q?q[1]:''}} // V79: 笑脸旁白变表情包，后面的话独立成气泡
 if(/(?:发来|发了|传来).{0,8}(照片|图片|截图|自拍|合照)/.test(t)){let cap=t.split(/[：:]/).slice(1).join('：').replace(/。$/,'');return {...m,type:'image',text:cap||'照片',src:(typeof ART_RAIN!=='undefined'?ART_RAIN:'')}}
 if(/(?:发来|发了).{0,6}语音/.test(t)){let d=t.match(/(\d+)\s*秒/);return {...m,type:'voice',dur:d?+d[1]:5,text:''}}
 if(/正在输入.{0,8}停了|已读不回|沉默了很久|没有回复|一直没回/.test(t)&&t.length<40)return {...m,type:'sys',text:'已读'}
 let money=t.match(/(?:发来|转了|转给你).{0,6}(红包|转账).{0,4}(\d+(?:\.\d+)?)?/)
 if(money)return {...m,type:money[1]==='红包'?'redpacket':'transfer',amount:money[2]?+money[2]:0,text:money[1],state:'pending'}
 return m
}
function chatPreview(m){m=chatNarration(m);
 if(!m)return''
 if(m.status==='recalled')return (m.from==='me'?'你':m.name)+'撤回了一条消息'
 if(m.type==='voice')return '[语音] '+(m.dur||3)+'″'
 if(m.type==='image')return '[图片]'
 if(m.type==='sticker')return '[表情]';if(m.type==='sys')return '已读'
 if(m.type==='transfer')return '[转账] ¥'+m.amt
 if(m.type==='redpacket')return '[红包] '+(m.text||'恭喜发财')
 return m.text||''}
function chatAvatarHtml(key,m){
 if(m.from==='me')return protagonistAvatar()
 if(typeof m.from==='number')return '<span class="chatAvatarImg">'+portraitAt(m.from)+'</span>'
 return wxPersonAvatar(m.name||'雾')}
function chatMsgHtml(key,m,cont=false){
 m=chatNarration(m) // V79: 「他回了个笑脸」等旁白渲染成表情包/图片/语音气泡
 if(m.type==='sticker'&&m.followText&&!cont){
  return chatMsgHtml(key,{...m,followText:''},true)+chatMsgHtml(key,{...m,id:m.id+'f',type:'text',text:m.followText,followText:''},false)}
 // V79: 旧档群聊一条气泡逗号拼接多位成员发言（句末标点+逗号），拆成各自独立气泡轮换发言人
 if(chatIsGroup(key)&&m.type==='text'&&m.from!=='me'&&/[？。！]，/.test(String(m.text||''))){
  let segs=String(m.text).split(/(?<=[？。！])，/).map(x=>x.trim()).filter(Boolean)
  if(segs.length>1){
   let members=chatGroupMembers(key),start=Math.max(0,members.findIndex(x=>x.name===m.name))
   return segs.map((text,k)=>{let mb=members[(start+k)%members.length]||{name:m.name}
    return chatMsgHtml(key,{...m,id:m.id+'c'+k,from:mb.i!=null?mb.i:mb.name,name:mb.name,text},false)}).join('')}}
 // 群聊一条里塞了多位成员发言时，拆成各自独立气泡（带昵称头像）
 if(chatIsGroup(key)&&m.type==='text'&&m.from!=='me'&&String(m.text||'').includes('\n')){
  let members=chatGroupMembers(key),lines=String(m.text).split('\n').map(x=>x.trim()).filter(Boolean)
  let parts=lines.map(line=>{let hit=members.find(x=>line.startsWith(x.name+'：')||line.startsWith(x.name+':'))
   return hit?{member:hit,text:line.slice(hit.name.length+1).trim()}:null})
  if(parts.length>1&&parts.every(Boolean))return parts.map((pt,k)=>chatMsgHtml(key,
   {...m,id:m.id+'s'+k,from:pt.member.i!=null?pt.member.i:pt.member.name,name:pt.member.name,text:pt.text},false)).join('')}
 if(m.type==='system')return '<div class="chatSys">'+esc(m.text)+'</div>'
 if(m.status==='recalled')return '<div class="chatSys">'+esc(m.from==='me'?'你':m.name)+' 撤回了一条消息'+(m.from!=='me'?' <button class="chatInlineBtn" onclick="chatAskRecall(\''+key+'\')">追问</button>':'')+'</div>'
 let mine=m.from==='me',group=chatIsGroup(key)
 let inner=''
 if(m.quote)inner+='<div class="chatQuote">'+esc(m.quote.name)+'：'+esc(m.quote.text)+'</div>'
 if(m.type==='voice')inner+='<details class="chatVoice"><summary>'+(mine?'':'')+''+(m.dur||3)+'″<span class="chatVoiceBars">▂▄▆▄▂</span></summary><p>'+esc(m.text)+'</p></details>'
 else if(m.type==='image')inner+='<button class="chatImgBtn" onclick="chatViewImage(\''+key+'\','+m.id+')"><img src="'+esc(m.img||ART_RAIN)+'" alt="'+esc(m.imgKind||'图片')+'"></button>'+(m.text?'<p class="chatImgCap">'+esc(m.text)+'</p>':'')
 else if(m.type==='transfer'||m.type==='redpacket'){
  let st={pending:mine?'待对方领取':'待领取',claimed:'已领取',returned:'已退回',expired:'已过期'}[m.status]||m.status
  inner+='<div class="chatMoney '+(m.type==='redpacket'?'packet':'')+'"><b>'+(m.type==='redpacket'?'红包':'¥ 转账')+' ¥'+m.amt+'</b><small>'+esc(m.text||'')+'</small><small>'+st+'</small>'+
   (!mine&&m.status==='pending'?'<span class="chatMoneyBtns"><button onclick="chatClaimMoney(\''+key+'\','+m.id+',\'claim\')">领取</button><button onclick="chatClaimMoney(\''+key+'\','+m.id+',\'return\')">退回</button></span>':'')+'</div>'}
 else if(m.type==='sticker')inner+='<div class="chatSticker">'+esc(m.text)+'</div>'
 else inner+='<p>'+esc(m.text).replace(/@([^\s@]+)/g,'<span class="chatAt">@$1</span>')+'</p>'
 let meta=mine?'<small class="chatMeta">'+(m.status==='read'?'已读':m.status==='pending'?'待领取':'已发送')+'</small>':''
 let actions='<div class="chatActions" id="chatActions-'+m.id+'" hidden>'+
  '<button onclick="chatQuoteMsg(\''+key+'\','+m.id+')">引用</button>'+
  '<button onclick="chatCopyMsg(\''+key+'\','+m.id+')">复制</button>'+
  (mine&&m.type==='text'?'<button onclick="chatRecallMine(\''+key+'\','+m.id+')">撤回</button>':'')+'</div>'
 return '<div class="chatRow '+(mine?'mine':'')+(cont?' cont':'')+'">'+(mine?'':chatAvatarHtml(key,m))+
  '<div class="chatCol">'+(group&&!mine?'<small class="chatName">'+esc(wxRemarkByName(m.name))+'</small>':'')+
   '<div class="chatBubble '+(mine?'mine':'')+(m.type==='sticker'?' sticker':'')+'" tabindex="0" role="button" aria-label="消息操作" '+
  'onclick="chatToggleMsgActions('+m.id+',event)" oncontextmenu="return chatToggleMsgActions('+m.id+',event)" '+
  'onpointerdown="chatPressMsg('+m.id+',event)" onpointerup="chatReleaseMsg()" onpointercancel="chatReleaseMsg()" '+
  'onkeydown="if(event.key===\'Enter\'||event.key===\' \')chatToggleMsgActions('+m.id+',event)">'+inner+'</div>'+actions+meta+'</div>'+
  (mine?chatAvatarHtml(key,m):'')+'</div>'}
let chatPressTimer=null,chatSuppressClick=0
function chatToggleMsgActions(id,event){
 if(Date.now()<chatSuppressClick)return
 if(event?.target?.closest?.('button,details,a,input,textarea,select'))return true
 event?.preventDefault?.();event?.stopPropagation?.()
 document.querySelectorAll('.chatActions').forEach(el=>{if(el.id!=='chatActions-'+id)el.hidden=true})
 let el=document.getElementById('chatActions-'+id);if(el)el.hidden=!el.hidden
 return false}
function chatPressMsg(id,event){
 if(event.pointerType==='mouse'&&event.button!==0)return
 clearTimeout(chatPressTimer)
 chatPressTimer=setTimeout(()=>{chatToggleMsgActions(id,null);chatSuppressClick=Date.now()+700},520)}
function chatReleaseMsg(){clearTimeout(chatPressTimer)}
function chatCopyMsg(key,id){
 let m=chatConv(key)?.msgs.find(x=>x.id===id);if(!m)return
 let text=m.type==='text'||m.type==='voice'?m.text:chatPreview(m)
 let done=()=>{let el=document.getElementById('chatActions-'+id);if(el)el.hidden=true}
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text||'').then(done).catch(done);else done()}
function chatQuickReplies(key){
 if(chatIsGroup(key)){
  let presets=key==='grp'?['大家晚上好，今天都过得怎么样？','今晚谁有空？一起吃火锅，我请客。','有点累。想听你们说说话。']
   :key==='friend'?['大家好，今天都顺利吗？','今晚一起吃饭吗？我请客。','有点累，陪我聊会儿。']
   :['大家好，今天都顺利吗？','午饭拼单算我一个。','辛苦大家了，谢谢配合。']
  return presets}
 let i=+key.slice(1),pending=messages().find(m=>m.i===i)
 if(pending)return pending.options
 return['你今天没去公司？','只是普通朋友。你怎么突然关心这个？','这和你有什么关系？','想你了。','晚安。']}
function chatRender(key){
 chatSyncLegacy()
 let c=chatConv(key);if(!c)return
 chatCurrentKey=key
 c.msgs.forEach(m=>{if(m.from!=='me')m.readByMe=true})
 // 同步旧未读
 if(key==='grp')(grpState()?.list||[]).forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 if(key==='friend'||key==='work')(lifeGroupState(key)?.list||[]).forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 let group=chatIsGroup(key),i=group?-1:+key.slice(1)
 let presence=group?null:chatPresence(i)
 let typing=c.typingUntil>chatNow()
 let msgs=c.msgs.filter(m=>timeVisible(m.day,m.time)).slice(-80)
 let lastDay=null,body=''
 let prev=null
 msgs.forEach(m=>{
  if(m.type==='system'&&/撤回了一条消息/.test(m.text)&&prev?.status==='recalled')return
  if(m.day!==lastDay){lastDay=m.day;body+='<div class="chatTime">'+(m.day===g.t?m.time:'第 '+m.day+' 天 '+m.time)+'</div>';prev=null}
  body+=chatMsgHtml(key,m,false)
  if(m.type!=='system')prev=m})
 if(typing)body+='<div class="chatRow">'+(group?wxPersonAvatar(c.typingName):chatAvatarHtml(key,{from:i,name:c.typingName}))+
  '<div class="chatCol">'+(group?'<small class="chatName">'+esc(wxRemarkByName(c.typingName))+'</small>':'')+
  '<div class="chatBubble chatTyping"><i></i><i></i><i></i></div></div></div>'
 let quote=chatQuoteId?c.msgs.find(m=>m.id===chatQuoteId):null
 let otherUnread=Math.max(0,chatUnreadTotal()-chatUnreadConv(key))
 let head='<div class="chatHead"><button class="chatBack" onclick="chatBack()" aria-label="返回">‹'+(otherUnread?'<em class="chatBackBadge">'+(otherUnread>99?'99+':otherUnread)+'</em>':'')+'</button>'+
  '<div class="chatHeadMain">'+(group?chatGroupAvatar(key):'')+'<span class="chatHeadText"><b>'+esc(chatTitle(key))+'</b>'+(group?'':'<small>'+esc(presence.label)+'</small>')+'</span></div>'+
  '<button class="chatMore" onclick="chatManage(\''+key+'\')" aria-label="更多">···</button></div>'
 let foot=''
 if(c.blocked)foot='<div class="chatFoot"><div class="chatBlockedBar">你已拉黑对方。<button onclick="chatToggleBlock(\''+key+'\')">解除拉黑</button></div></div>'
 else if(c.friend!=='friend')foot='<div class="chatFoot"><div class="chatBlockedBar">'+(c.friend==='pendingOut'?'好友申请已发送，等待对方通过。':'你们还不是好友。')+
   (c.friend!=='pendingOut'?'<button onclick="chatReAdd(\''+key+'\')">发送好友申请</button>':'')+'</div></div>'
 else foot='<div class="chatFoot"><div id="chatMorePanel"></div><div id="chatAtPicker"></div>'+
  '<div class="chatQuick">'+chatQuickReplies(key).map((q,k)=>
   '<button onclick="chatQuickSend(\''+key+'\','+k+')">'+esc(q)+'</button>').join('')+'</div>'+
  (quote?'<div class="chatQuoteBar">引用 '+esc(quote.name)+'：'+esc(quote.type==='text'?quote.text:'['+chatTypeLabel(quote.type)+']')+
   '<button onclick="chatClearQuote(\''+key+'\')">×</button></div>':'')+
  '<div class="chatInputBar"><button class="chatVoiceBtn" onclick="chatVoicePanel(\''+key+'\')" aria-label="语音">🎙</button>'+
  '<input id="chatInput" maxlength="300" placeholder="'+(group?'发送群消息，输入 @ 选择成员':'发送消息')+'" aria-label="聊天输入" oninput="chatInputChanged(\''+key+'\',this)" onkeydown="if(event.key===\'Enter\')chatSendFromInput(\''+key+'\')">'+
  '<button class="chatEmojiBtn" onclick="chatEmojiPanel(\''+key+'\')" aria-label="表情">☺</button>'+
  '<button class="chatPlusBtn" id="chatPlusBtn" onclick="chatMorePanel(\''+key+'\')" aria-label="更多功能">＋</button>'+
  '<button class="chatSendBtn" id="chatSendBtn" hidden onclick="chatSendFromInput(\''+key+'\')">发送</button></div></div>'
 let notice=group?'<div class="chatNotice">群公告 · '+(key==='grp'?'雾川夜话：有话好好说，别让醋意替你打字。':key==='friend'?'朋友日常群：吃饭、吐槽、互相捞人。':'工作群：排班、会议与交付都在这里确认。')+'</div>':''
 let html='<div class="wxPage chatPage" data-wx-tab="chat">'+head+notice+'<div class="chatBody" id="chatBody">'+(body||'<p class="wxEmpty">还没有消息。打个招呼吧。</p>')+'</div>'+foot+'</div>'
 pop(chatTitle(key),html,score37.cue('night','远音'),true)
 // V141 竖版回复后弹顶修复：只让 chatBody 一个滚动层滚到最新消息，
 // 外层 phoneAppContent 固定在顶部不再参与滚动，避免双层滚动互相弹回。
 const pin141=()=>{let b=document.getElementById('chatBody');if(b)b.scrollTop=b.scrollHeight
  let c=document.getElementById('phoneAppContent');if(c&&c.querySelector('.chatPage'))c.scrollTop=0}
 pin141();requestAnimationFrame(pin141);setTimeout(pin141,80)
 phoneSave()}
function chatBack(){chatCurrentKey=null;chatQuoteId=null;wechatHome('chat')}
function chatSendFromInput(key){
 let el=document.getElementById('chatInput');if(!el||!el.value.trim())return
 chatSend(key,el.value)}
function chatQuickSend(key,k){
 let q=chatQuickReplies(key)[k];if(!q)return
 if(!chatIsGroup(key)){
  let i=+key.slice(1),pending=messages().find(m=>m.i===i)
  if(pending){chatSend(key,q,{answerK:k});return}}
 chatSend(key,q)}
function chatQuoteMsg(key,id){chatQuoteId=id;chatRender(key);document.getElementById('chatInput')?.focus()}
function chatClearQuote(key){chatQuoteId=null;chatRender(key)}
function chatAskRecall(key){chatSend(key,'你刚才撤回了什么？我都看见了。')}
function chatRecallMine(key,id){
 let c=chatConv(key),m=c.msgs.find(x=>x.id===id);if(!m||m.from!=='me'||m.status==='recalled')return
 let wasRead=m.status==='read'
 m.status='recalled';m.recalledText=m.text;m.text=''
 let s=chatState();s.pending=s.pending.filter(x=>{if(x.sourceMsgId===id){clearTimeout(chatTimers[x.id]);delete chatTimers[x.id];return false}return true})
 chatRender(key);phoneSave()
 if(!chatIsGroup(key)&&wasRead&&chatSeed(id,3)<.7){
  let i=+key.slice(1)
  chatQueueReply(key,i,nameAt(g,i+1),['我看见了。你撤回也没用。'],{len:8})}}
function chatViewImage(key,id){
 let m=chatConv(key).msgs.find(x=>x.id===id);if(!m)return
 pop(m.imgKind||'图片','<div class="wxPage"><img src="'+esc(m.img||ART_RAIN)+'" style="width:100%;border-radius:16px" alt="">'+
  (m.text?'<p>'+esc(m.text)+'</p>':'')+cityButton('返回聊天',"chatRender('"+key+"')")+'</div>',score37.cue('night','远音'),true)}
function chatClaimMoney(key,id,action){
 let c=chatConv(key),m=c.msgs.find(x=>x.id===id)
 if(!m||m.from==='me'||m.status!=='pending')return
 m.status=action==='claim'?'claimed':'returned'
 if(action==='claim'&&m.amt>0)post(m.amt,'微信'+(m.type==='redpacket'?'红包':'转账')+' · '+m.name)
 chatPush(key,{from:'system',type:'system',text:action==='claim'?'你领取了 ¥'+m.amt:'你退回了 ¥'+m.amt,readByMe:true})
 chatRender(key);phoneSave();
 if(!chatIsGroup(key)){let i=+key.slice(1)
  chatQueueReply(key,i,nameAt(g,i+1),[action==='claim'?'收了就好。别跟我客气。':'退回来干什么……行，我记下了。'],{len:8})}}
function chatInputChanged(key,el){
 let btn=document.getElementById('chatSendBtn');if(btn)btn.hidden=!el.value.trim()
 let plus=document.getElementById('chatPlusBtn');if(plus)plus.hidden=!!el.value.trim()
 let box=document.getElementById('chatAtPicker');if(!box)return
 if(!chatIsGroup(key)){box.innerHTML='';return}
 let m=el.value.match(/@([^\s@]*)$/)
 if(!m){box.innerHTML='';return}
 let members=chatGroupMembers(key).filter(x=>x.name.includes(m[1]))
 box.innerHTML=members.length?'<div class="chatAtList"><small>选择要 @ 的成员</small>'+members.map(x=>'<button onclick="chatPickAt(\''+key+'\',\''+esc(x.name)+'\')">'+esc(x.name)+'<small>'+esc(x.role||'')+'</small></button>').join('')+'</div>':''}
function chatPickAt(key,name){
 let el=document.getElementById('chatInput');if(!el)return
 el.value=el.value.replace(/@[^\s@]*$/,'@'+name+' ');el.focus();chatInputChanged(key,el)}
function chatEmojiPanel(key){
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatEmojiGrid">'+['🥺','😊','😭','🥰','😳','🫂','🌙','🍵','💗','🙈'].map(e=>'<button onclick="chatSendSticker(\''+key+'\',\''+e+'\')">'+e+'</button>').join('')+'</div>'}
function chatSendSticker(key,e){chatSend(key,e,{type:'sticker'})}
let chatVoiceStart=0
function chatVoicePanel(key){
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatVoicePanel"><b>语音消息</b><small>按住说话，松开发送；也可以选时长模拟发送。</small>'+
  '<button class="chatHoldVoice" onpointerdown="chatVoiceDown(event)" onpointerup="chatVoiceUp(\''+key+'\',event)" onpointercancel="chatVoiceCancel()">按住 说话</button>'+
  '<div class="chatVoiceDurs">'+[3,5,10,15].map(d=>'<button onclick="chatSendVoiceDur(\''+key+'\','+d+')">'+d+'″</button>').join('')+'</div></div>'}
function chatVoiceDown(e){e.preventDefault();chatVoiceStart=Date.now();e.currentTarget.textContent='松开 发送'}
function chatVoiceCancel(){chatVoiceStart=0}
function chatVoiceUp(key,e){
 if(!chatVoiceStart)return
 let dur=Math.max(1,Math.min(30,Math.round((Date.now()-chatVoiceStart)/1000)));chatVoiceStart=0
 if(dur<1)return
 chatSendVoiceDur(key,dur)}
function chatSendVoiceDur(key,dur){
 let el=document.getElementById('chatInput'),text=el?.value.trim()||'听得见吗？我想听听你的声音。'
 chatSend(key,text,{type:'voice',dur})}
function chatMorePanel(key){
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatMoreGrid">'+
  '<button onclick="chatSendImage(\''+key+'\',\'自拍\')">自拍</button>'+
  '<button onclick="chatSendImage(\''+key+'\',\'合照\')">合照</button>'+
  '<button onclick="chatSendImage(\''+key+'\',\'生活照\')">生活照</button>'+
  '<button onclick="chatSendImage(\''+key+'\',\'截图\')">截图</button>'+
  '<button onclick="chatMoneyPanel(\''+key+'\',\'transfer\')">转账</button>'+
  '<button onclick="chatMoneyPanel(\''+key+'\',\'redpacket\')">红包</button>'+
  '<button onclick="chatSearchPanel(\''+key+'\')">搜记录</button>'+
  '<button onclick="chatManage(\''+key+'\')">会话设置</button></div>'}
function chatSendImage(key,kind){
 let d=schedule(0,Math.min(slotNow(),4))
 chatSend(key,kind==='合照'?'上次那张合照，我还留着。':kind==='自拍'?'刚拍的，只发你。':'随手拍的。',
  {type:'image',img:artAt(d),imgKind:kind})}
function chatMoneyPanel(key,type){
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatMoneyPanel"><b>'+(type==='redpacket'?'发红包':'转账')+'</b><small>钱包余额 ¥'+balance().toLocaleString()+'</small>'+
  '<input id="chatMoneyAmt" type="number" min="1" step="1" placeholder="金额（元）">'+
  '<input id="chatMoneyNote" maxlength="30" placeholder="备注，如：请你喝奶茶">'+
  '<button onclick="chatSendMoney(\''+key+'\',\''+type+'\')">确认发送</button><p id="chatMoneyErr" class="chatErr"></p></div>'}
function chatSendMoney(key,type){
 let amt=Math.floor(Number(document.getElementById('chatMoneyAmt')?.value))
 let note=document.getElementById('chatMoneyNote')?.value.trim()||(type==='redpacket'?'恭喜发财，大吉大利':'转账')
 let err=document.getElementById('chatMoneyErr')
 if(!Number.isSafeInteger(amt)||amt<=0){if(err)err.textContent='请输入大于 0 的整数金额。';return}
 if(balance()<amt){if(err)err.textContent='钱包余额不足，最多可发 ¥'+balance().toLocaleString()+'。';return}
 post(-amt,'微信'+(type==='redpacket'?'红包':'转账')+' · '+chatTitle(key))
 chatSend(key,note,{type,amt})}
function chatSearchPanel(key){
 let el=document.getElementById('chatMorePanel');if(!el)return
 el.innerHTML='<div class="chatMoneyPanel"><b>搜索聊天记录</b>'+
  '<input id="chatSearchInput" placeholder="关键词 / 人物 / 第几天，如：火锅、3">'+
  '<button onclick="chatSearchRun(\''+key+'\')">搜索</button><div id="chatSearchResults"></div></div>'}
function chatSearchRun(key){
 let q=document.getElementById('chatSearchInput')?.value.trim()||''
 let hits=chatSearch(key,q)
 let el=document.getElementById('chatSearchResults');if(!el)return
 el.innerHTML=hits.length?hits.map(m=>'<div class="chatSearchHit"><small>第 '+m.day+' 天 '+m.time+' · '+esc(m.name)+'</small><p>'+esc(chatPreview(m))+'</p></div>').join('')
  :'<p class="wxEmpty">没有找到相关记录。</p>'}
function chatSearch(key,q){
 let c=chatConv(key);if(!c||!q)return[]
 return c.msgs.filter(m=>m.type!=='system'&&(String(m.text||'').includes(q)||String(m.name||'').includes(q)||String(m.day)===q.replace(/第|天/g,''))).slice(-30)}
function chatManage(key){
 let c=chatConv(key),group=chatIsGroup(key)
 let row=(label,fn,on)=>'<button class="wxConv wxToggleRow" onclick="'+fn+'"><span class="wxConvMain"><b>'+label+'</b></span><span>'+(on?'已开':'')+'</span></button>'
 pop('会话设置','<div class="wxPage" data-wx-tab="chat"><div class="wxConvList">'+
  row(c.pin?'取消置顶':'置顶聊天',"chatTogglePin('"+key+"')",c.pin)+
  row(c.dnd?'关闭免打扰':'消息免打扰',"chatToggleDnd('"+key+"')",c.dnd)+
  row('搜索聊天记录',"chatRender('"+key+"');setTimeout(()=>chatSearchPanel('"+key+"'),50)",false)+
  (group?'':row(c.blocked?'解除拉黑':'拉黑对方',"chatToggleBlock('"+key+"')",c.blocked))+
  row('删除会话',"chatDeleteConv('"+key+"')",false)+
  '</div><p class="wxHint">免打扰后不弹横幅，但消息照常收到并计未读。拉黑后对方消息被拦截；删除后可在通讯录重新添加。</p>'+
  cityButton('返回聊天',"chatRender('"+key+"')")+'</div>',score37.cue('night','远音'),true)}
function chatTogglePin(key){let c=chatConv(key);c.pin=!c.pin;phoneSave();chatManage(key)}
function chatToggleDnd(key){let c=chatConv(key);c.dnd=!c.dnd;phoneSave();chatManage(key)}
function chatToggleBlock(key){
 let c=chatConv(key);c.blocked=!c.blocked
 if(c.blocked&&!chatIsGroup(key)){let i=+key.slice(1);shiftLink(i,-2,-2,2);tagMemory(i,'chat43','你把他拉黑了',2)}
 chatPush(key,{from:'system',type:'system',text:c.blocked?'你已拉黑对方，不再接收他的消息。':'已解除拉黑，可以继续聊天。',readByMe:true})
 phoneSave();chatRender(key)}
function chatDeleteConv(key){
 let c=chatConv(key);c.deleted=true;c.friend='deleted';c.pin=false
 phoneSave();chatBack()}
function chatReAdd(key){
 let c=chatConv(key);if(c.friend==='pendingOut')return
 c.friend='pendingOut';c.deleted=false
 chatPush(key,{from:'system',type:'system',text:'你发送了好友申请，等待对方通过。',readByMe:true})
 let i=+key.slice(1),s=chatState()
 chatSchedule({id:++s.seq,conv:key,stage:'friendAccept',due:chatNow()+chatDelayFor(chatPace(),'混合型',30,10,false,chatSeed(i,17)),from:i,name:nameAt(g,i+1)})
 chatRender(key);phoneSave()}

// ---------- 会话列表（置顶/免打扰/搜索/最后消息） ----------
function chatConvEntries(){
 chatSyncLegacy()
 let entries=[]
 entries.push({key:'night',pin:2,title:'晚安问候',sub:'每人每天一次 · 在微信里道晚安',unread:0,fn:'nightList()',avatar:'晚',day:g.t,time:'置顶'})
 ;['grp','friend','work'].forEach(key=>{
  let c=chatConv(key);if(c.deleted)return
  let last=chatLast(key)
  entries.push({key,pin:c.pin?1:0,dnd:c.dnd,title:chatGroupTitle(key),
   sub:last?(last.from==='me'?'我':last.name)+'：'+chatPreview(last):'群里还安静着',
   unread:chatUnreadConv(key),fn:"chatRender('"+key+"')",avatar:key==='grp'?'群':key==='friend'?'友':'工',
   day:last?.day||0,time:!last?'':last.day===g.t?last.time:last.day===g.t-1?'昨天':'第'+last.day+'天'})})
 town().links.forEach((l,i)=>{
  let key=chatKeyPrivate(i),c=chatConv(key);if(c.deleted)return
  let last=chatLast(key),pending=messages().some(m=>m.i===i)
  entries.push({key,i,pin:c.pin?1:0,dnd:c.dnd,blocked:c.blocked,title:wxDisplayName(key),searchText:nameAt(g,i+1),
   sub:c.blocked?'已拉黑':last?chatPreview(last):chatPresence(i).label+' · '+districts[schedule(i,Math.min(slotNow(),4))][1],
   unread:chatUnreadConv(key),fn:'thread('+i+')',day:last?.day||0,time:pending?'待回复':!last?'':last.day===g.t?last.time:last.day===g.t-1?'昨天':'第'+last.day+'天'})})
 Object.entries(chatState().convs).forEach(([key,c])=>{
  if(!key.startsWith('fx:')||c.deleted||typeof FIXED_NPC==='undefined')return
  let npc=FIXED_NPC[key.slice(3)];if(!npc)return
  let last=chatLast(key);if(!last)return
  entries.push({key,fxCode:npc.code,pin:c.pin?1:0,dnd:c.dnd,blocked:c.blocked,title:wxDisplayName(key),searchText:npc.name,
   sub:c.blocked?'已拉黑':chatPreview(last),unread:chatUnreadConv(key),
   fn:"chatRender('"+key+"')",day:last.day,time:last.day===g.t?last.time:last.day===g.t-1?'昨天':'第'+last.day+'天'})})
 entries.sort((a,b)=>b.pin-a.pin||b.day-a.day||String(b.time).localeCompare(String(a.time)))
 if(chatSearchQ){
  let q=chatSearchQ
  entries=entries.filter(e=>e.title.includes(q)||(e.searchText||'').includes(q)||e.sub.includes(q)||
   (e.key!=='night'&&chatSearch(e.key,q).length))}
 return entries}
function chatGroupAvatar(key,label){
 if(!chatIsGroup(key))return wxAvatar(label)
 let members=[{me:true,name:g.me||'我'},...chatGroupMembers(key)].slice(0,9)
 let n=members.length,layout=n<=2?'n2':n===3?'n3':n===4?'n4':'n9'
 let cell=m=>'<span class="wxGroupCell">'+(m.me?pic(Number.isInteger(g?.faceID)&&g.faceID>=0&&g.faceID<22?g.faceID:0,'width:100%;height:100%;display:block')
   :m.i!=null?portraitAt(m.i):(typeof fixedNpcByName==='function'&&fixedNpcByName(m.name)?fixedNpcImg(m.name):pic(wxFaceId(m.name),'width:100%;height:100%;display:block')))+'</span>'
 return '<span class="wxGroupAvatar '+layout+'" role="img" aria-label="'+esc(chatGroupTitle(key))+'群头像">'+members.map(cell).join('')+'</span>'}
function chatListHtml(){
 let entries=chatConvEntries()
 let row=e=>'<button class="wxConv'+(e.pin?' pinned':'')+'" onclick="if(Date.now()<chatSuppressClick)return;'+e.fn+'"'+
  (e.key!=='night'?' oncontextmenu="chatManage(\''+e.key+'\');return false" onpointerdown="chatConvPress(\''+e.key+'\',event)" onpointerup="chatReleaseMsg()" onpointercancel="chatReleaseMsg()" title="长按管理会话"':'')+'>'+
  (e.fxCode?wxPersonAvatar(FIXED_NPC[e.fxCode].name):e.i!=null?'<span class="wxConvAvatar">'+portraitAt(e.i)+'</span>':chatGroupAvatar(e.key,e.avatar))+
  '<span class="wxConvMain"><b>'+esc(e.title)+(e.dnd?' <span class="chatPinTag" title="消息免打扰">免打扰</span>':'')+'</b><small>'+esc(e.sub)+'</small></span>'+
  '<span class="wxConvSide"><small>'+esc(e.key==='night'?'':e.time||'')+'</small>'+wxBadge(e.unread)+'</span></button>'
 return '<div class="chatSearchBar"><input id="chatListSearch" placeholder="搜索" value="'+esc(chatSearchQ)+
  '" oninput="chatListSearch(this.value)"></div><div id="chatConvList">'+
  '<div class="wxConvList wxFlatList">'+entries.map(row).join('')+'</div></div>'}
function chatConvPress(key,event){
 if(event.pointerType==='mouse'&&event.button!==0)return
 clearTimeout(chatPressTimer)
 chatPressTimer=setTimeout(()=>{chatSuppressClick=Date.now()+700;chatManage(key)},560)}
function chatListSearch(q){
 chatSearchQ=q.trim()
 let el=document.getElementById('chatConvList')
 if(el){let tmp=document.createElement('div');tmp.innerHTML=chatListHtml()
  el.replaceWith(tmp.querySelector('#chatConvList'))}}

function momRelative(day,time){
 let mins=t=>{let m=String(t||'').match(/(\d+):(\d+)/);return m?+m[1]*60+ +m[2]:0}
 if(day===g.t){let d=Math.max(0,mins(roseClock().time)-mins(time));return d<2?'刚刚':d<60?d+'分钟前':Math.floor(d/60)+'小时前'}
 if(day===g.t-1)return '昨天 '+time
 return (g.t-day)+'天前'}
// ---------- 朋友圈排版对齐参考图（封面/双图/灰色点赞评论区） ----------
function chatMoments(){
 let m=momState();genMoments()
 let items=m.list.filter(x=>timeVisible(x.day,x.time)).sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))||b.id-a.id)
 let posted=m.lastPlayerDay===g.t
 let cover='<div class="momCover momCover142"><img src="'+(typeof MOM_COVER_SNOW142!=='undefined'?MOM_COVER_SNOW142:MOM_COVER_CAT)+'" alt=""><div class="momCoverMe"><span>'+esc(myWxName())+'</span>'+protagonistAvatar('big')+'</div></div><p class="momSig142">'+esc(bgStatus())+'</p>'
 let head=cover+'<div class="momPostBar"><span>'+(posted?'今天已经发过了，明天再发。':'发一条朋友圈')+'</span>'+
  (posted?'':[['daily','日常'],['emo','emo'],['love','秀恩爱'],['private','仅自己可见']].map(([k,label])=>'<button onclick="momPost(\''+k+'\')">'+label+'</button>').join(''))+'</div>'
 let body=items.length?items.map(post=>{
  let mine=post.i<0&&!post.authorCode,name=post.authorCode?esc(FIXED_NPC[post.authorCode].name):mine?esc(myWxName()):esc(nameAt(g,post.i+1))
  let dyn=(g.arc.dynamics?.list||[]).find(x=>x.day===post.day&&x.i===post.i)
  let place=post.place||(dyn?dyn.place:districts[schedule(Math.max(post.i,0),Math.min(slotNow(),4))][1])
  let rel=momRelative(post.day,post.time)
  let imgs=post.img?'<div class="momImgs"><img loading="lazy" src="'+post.img+'" alt=""><img loading="lazy" src="'+artAt((schedule(Math.max(post.i,0),Math.min(slotNow(),4))+3)%9)+'" alt=""></div>':''
  let likes=post.likes.length?'<div class="momLikes">♥ '+post.likes.map(x=>x<0?esc(myWxName()):esc(nameAt(g,x+1))).join('、')+'</div>':''
  let comments=post.comments.map(c=>'<p><b>'+(c.authorCode?esc(FIXED_NPC[c.authorCode].name):c.i<0?esc(myWxName()):esc(nameAt(g,c.i+1)))+'：</b>'+esc(c.text)+'</p>').join('')
  let actions=mine?'':'<div class="momActions"><button onclick="momLike('+post.id+')" '+(post.liked?'disabled':'')+'>'+(post.liked?'已点赞':'点赞')+'</button>'+
   (post.commented?'<small>已评论</small>':(momCommentOpts[post.kind]||momCommentOpts.daily).map((o,k)=>'<button onclick="momComment('+post.id+','+k+')">评论：'+esc(o[0])+'</button>').join(''))+
   '<span class="momCommentRow"><input id="momCommentInput-'+post.id+'" maxlength="120" placeholder="写评论…" aria-label="写评论" onkeydown="if(event.key===\'Enter\')momFreeComment('+post.id+')"><button onclick="momFreeComment('+post.id+')">发送</button></span></div>'
  return '<article class="momItem">'+(post.authorCode?wxPersonAvatar(FIXED_NPC[post.authorCode].name):mine?protagonistAvatar():'<span class="chatAvatarImg">'+portraitAt(post.i)+'</span>')+
   '<div class="momMain"><b class="momName">'+name+'</b><p>'+esc(post.text)+'</p>'+imgs+
   '<div class="momMeta"><small>'+rel+' · '+esc(place)+(post.kind==='player-private'?' · 仅自己可见':'')+'</small><span>···</span></div>'+
   ((likes||comments||actions)?'<div class="momGrey">'+likes+comments+actions+'</div>':'')+'</div></article>'}).join('')
  :'<p class="wxEmpty">还没有动态。过一天再来看看。</p>'
 m.list.forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 pop('朋友圈',wxShell('discover',head+body),score37.cue('night','远音'),true)
 if(typeof navStack!=='undefined')navStack.forEach(e=>{e.html=e.html.replace(/朋友圈 · \d+ 条新动态/g,'朋友圈')})}

function momFreeComment(id){
 let el=document.getElementById('momCommentInput-'+id),text=el?.value.trim();if(!text)return
 let m=momState(),post=m?.list.find(x=>x.id===id);if(!post)return
 if(post.authorCode){post.comments.push({i:-1,text})
  if(!post.commented){post.commented=true;post.comments.push({i:-3,authorCode:post.authorCode,text:'你来了。回头细聊，我请咖啡。'})
   let crew=(g.arc.crew||[]).find(x=>typeof fixedNpcByName==='function'&&fixedNpcByName(x.name)?.code===post.authorCode)
   if(crew)crew.f=Math.min(100,(crew.f||0)+1)}
  moments();return}
 if(post.i<0){post.comments.push({i:-1,text});moments();return}
 if(post.commented){post.comments.push({i:-1,text});moments();return}
 post.commented=true
 let replies=['你来了。','这句我收下了。','嗯，听你的。','下次当面说。']
 let reply=replies[Math.abs(id+text.length)%replies.length]
 post.comments.push({i:-1,text},{i:post.i,text:reply})
 let fx=shiftLink(post.i,1,0,0)
 tagMemory(post.i,'moment','你在他的朋友圈留了言，他回复了你',1)
 let note=momPartnerJealous(post.i,'留了言')
 cityNote('朋友圈评论 · '+nameAt(g,post.i+1)+'\n你　'+text+'\n'+nameAt(g,post.i+1)+'　'+reply+'\n'+fx+(note?'\n'+note:''),post.i)
 moments()}
// ---------- 接管旧入口 ----------
const chatOrigWxUnread=wxUnread,chatOrigPhoneCollect=phoneCollectNotifications,chatOrigPhoneShowBanners=phoneShowBanners
wxUnread=function(){try{return chatUnreadTotal()+momUnread()}catch{return chatOrigWxUnread()}}
wxNav=function(tab){
 let chat=0,disc=0
 try{chat=chatUnreadTotal();disc=momUnread()}catch{}
 const item=(id,label,n)=>'<button class="'+(tab===id?'on':'')+'" onclick="wechatHome(\''+id+'\')" aria-pressed="'+(tab===id)+'"><span class="wxTabIcon">'+wxIcon(id)+wxBadge(n)+'</span><span class="wxTabLabel">'+label+'</span></button>'
 return '<nav class="wxTabbar" aria-label="微信导航">'+item('chat','微信',chat)+item('contacts','通讯录',0)+item('discover','发现',disc)+item('me','我',0)+'</nav>'}
wxConversationList=function(){return chatListHtml()}
thread=function(i){
 if(chatSilentSettle)return
 if(town().pending)return encounter()
 chatRender(chatKeyPrivate(i))}
groupChat=function(){chatRender('grp')}
lifeGroupChat=function(kind){chatRender(kind)}
moments=function(){chatMoments()}
phoneCollectNotifications=function(){
 let out=chatOrigPhoneCollect()
 try{chatSyncLegacy()
  Object.entries(chatState().convs).forEach(([key,c])=>{
   if(c.deleted||key.startsWith('fx:'))return
   c.msgs.filter(m=>m.from!=='me'&&m.type!=='system'&&!m.readByMe&&!m.legacy&&timeVisible(m.day,m.time)).slice(-4).forEach(m=>{
    out.push({key:'chat43:'+m.id,app:'wechat',appName:'微信',i:typeof m.from==='number'?m.from:-1,
     title:chatIsGroup(key)?chatGroupTitle(key):m.name,summary:chatPreview(m),day:m.day,time:m.time,
     groupKey:chatIsGroup(key)?key:null,route:chatIsGroup(key)?(key==='grp'?'group':'lifeGroup'):'thread',arg:chatIsGroup(key)?key:+key.slice(1),dnd:c.dnd})})})
 }catch{}
 return out.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))).slice(0,24)}
phoneShowBanners=function(list){
 // 会话免打扰：不弹横幅，但仍进通知中心计未读
 chatOrigPhoneShowBanners(list.filter(n=>!n.dnd))}
setInterval(()=>{if(g?.arc)chatScheduleAll()},5000)
