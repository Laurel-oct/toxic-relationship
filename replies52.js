// V52 回复多样化：人设/关系/时段/意图/上下文驱动，近期句子去重降权
const R52_EXTRA={
 care:['刚忙完就看见你的消息。……我挺好的，你别光顾着问我。','你一关心，我就想把今天的事都讲给你听。','没事，真的。倒是你，声音听起来有点累。','被惦记的感觉不错。晚上一起吃饭？','我刚想给你发，你就先发了。算心有灵犀？','好着呢。伞带了，外套也穿了，别操心。'],
 apology:['道歉收到了。气还没全消，你得哄到我笑出来。','我等这句等了很久。……好，原谅你一半。','别低头了，我不喜欢看你这样。以后有事直说。','嗯。抱一下，这事就翻篇。','你知道我最怕的不是吵架，是你不理我。','行，这次算了。再有下次，我可没这么好哄。'],
 question:['你问得这么急，是吃醋了，还是怕我藏了别人？','我慢慢跟你解释，别先给我定罪——除非你打算亲自审。','答案很简单，就是怕你多想才没说。','你想知道的我都告诉你，但你得听完。','这事跟你想的不一样。见面我当面说。','问吧。问完不许自己生闷气。','你慢回的这几分钟，够我把那个人底细翻完一遍了。'],
 refuse:['好，我退一步。但你别把我推太远，退着退着就又贴回来了。','这句话很伤人，你知道吗？可我偏偏还想听你再说一遍。','我不纠缠。等你想清楚，门还开着。','行。……那你照顾好自己。','你每次说结束，我都当没听见。这次也一样。','冷静可以，消失不行。'],
 invite:['去。时间地点你定，我提前十分钟到。','好啊，正想找借口见你。','可以，不过这次我请，你别抢。','几点？我把后面的事推掉。','老地方？还是换个没去过的，我带路。','答应了就不许反悔，我截图存证了。'],
 flirt:['同一句话你对我说三遍，是在试探我底线，还是想看我失控？','你再这样，我今晚又睡不着了——后果你负责。','嗯，我也想你。比你想我多一点。','嘴这么甜，今天是不是偷吃糖了？','这句只准留在我这儿，转给别人算违约。','好，记下了。见面兑现，不许赖账。','这话听着像甜言蜜语，怎么到你嘴里就成了下套？','别光在对话框里撩，敢不敢把这句放到我耳边说。'],
 sad:['先别哭，告诉我发生什么了，我在。','我过来陪你。你什么都不用说，靠着我就行。','天塌不下来，塌了我顶着。','难过就难过，不用在我面前装没事。','我给你点了热的，到了记得拿。','今晚我陪你熬，困了就睡，我守着。'],
 cold:['就这？多打几个字会累着你，还是怕露馅？','你冷淡起来，我心里就发慌——偏偏还不想放手。','行，我不问了。你想聊的时候我在。','……好。那我也去忙了。','重说一遍，带点温度的那种。','你这样，我会以为你不在乎了。','行，你冷你的。等我把门禁卡换掉，看你还装不装。'],
 fun:['哈哈哈哈你这个人，怎么这么有意思。','笑死，我同事都看我了。','这事必须当面再讲一遍，我要看你表情。','你开心我就开心，简单得很。','截图了，以后吵架就发这个逗你。','行，今天的快乐是你给的，记一功。'],
 chat:['然后呢？我听着呢，别停。','这事有意思，展开说说，我瓜子都准备好了。','嗯，我刚在想你，你就发消息了。','今天过得怎么样？先说好的，再说坏的。','你一提这个，我就想起上次没说完的赌约。','行，听你的。不过你得请我喝杯咖啡。','我刚忙完，正好陪你聊会儿。','你打字的速度变快了，是不是想我了？']};
Object.entries(R52_EXTRA).forEach(([k,arr])=>{let p=chatPools[k];if(p)Object.keys(p).forEach(s=>p[s]=[...p[s],...arr])});
function r52Recent(key){let c=chatConv(key);return new Set((c?.msgs||[]).filter(m=>m.from!=='me').slice(-14).map(m=>m.text))}
function r52Pick(pool,seed,recent){let fresh=pool.filter(x=>!recent.has(x));let arr=fresh.length?fresh:pool;return arr[Math.floor(chatSeed(seed,arr.length)*arr.length)]}
const r52OrigReplyLines=chatReplyLines;
chatReplyLines=function(i,intent,text){
 let key=chatKeyPrivate(i),c=chatConv(key),recent=r52Recent(key)
 let l=town().links[i],partner=g.arc.partner===i,cold=isCold(i),pres=chatPresence(i)
 let pool=[...(chatPools[intent]||chatPools.chat)[chatStyleKey(i)]]
 if(partner)pool.push('你是我的人，有事第一个跟我说，听见没？','回家路上注意安全，到了给我发消息。','今天也想你。不是顺口说的那种。')
 else if(l[1]>=45)pool.push('你这样，我会忍不住多想的。','我们这样……算什么？你说清楚。','别对别人也这样，我会不高兴。')
 if(l[2]>=45&&intent!=='apology')pool.push('回这么慢，是怕我知道你在跟谁耗时间？','我不是查岗，我就是……在意。')
 if(pres.busy)pool.push('我这会儿在忙，看到就回你了。别等太久，先去吃饭。','会议静音了，唯独你的消息震得我走神。')
 let line=r52Pick(pool,i*31+intent.length*7+text.length+c.msgs.length,recent)
 if(/在哪|哪里|位置/.test(text))line=r52Pick(['我在'+districts[schedule(i,Math.min(slotNow(),4))][1]+'。你问这个，是想来找我？','刚到'+districts[schedule(i,Math.min(slotNow(),4))][1]+'，发定位给你？','在外面呢。你在哪，我过去找你。'],i+text.length,recent)
 else if(/几点|什么时候|多久/.test(text))line=r52Pick(['忙完这阵就去找你，别让别人替我占了那个位置。','快了。你先别走，我赶过去。','你定时间，我配合。迟到我请客。'],i+text.length,recent)
 else if(/和谁|跟谁|她是谁|他是谁/.test(text))line=r52Pick(['普通朋友。你这么在意，我是不是可以多想一点？','同事，聊工作的。你吃醋的样子还挺可爱。','没谁。你才是我置顶的那个。'],i+text.length,recent)
 else if(/吃了吗|吃饭|火锅|咖啡|奶茶/.test(text))line=r52Pick(['还没。等你一起？','吃过了，但你请的话我还能再吃点。','正饿着呢，你挑地方，我马上到。'],i+text.length,recent)
 else if(/睡|晚安|困/.test(text))line=r52Pick(['晚安。梦里见，不许梦别人。','睡吧，我守着手机，你醒了找我。','困了就睡，明天我叫你起床。'],i+text.length,recent)
 c.lastReplyLines=[...(c.lastReplyLines||[]),line].slice(-6)
 if(cold)return[intent==='apology'?r52Pick(['……嗯。','知道了。','算了。'],i+c.msgs.length,recent):r52Pick(['嗯。','哦。','……'],i+c.msgs.length,recent)]
 let lines=[line],seed=chatSeed(i,c.msgs.length,52)
 if(seed<.16)lines.push({type:'sticker',text:['🙂','🥺','😄','🫂'][Math.floor(seed*25)%4]})
 else if(seed<.3)lines.push(r52Pick(['对了，你今天吃饭了吗？','你呢？别光问我。','周末有空吗？想见你。','刚才那句话，我还没说完。'],i+9,recent))
 else if(partner&&intent==='flirt')lines.push('只许对我说。')
 else if(intent==='invite')lines.push(r52Pick(['定位发我，我来接你。','我带伞，你别淋雨。','提前到的话我等你，不急。'],i+11,recent))
 else if(intent==='sad')lines.push('别先睡，等我消息。')
 return lines};
// 快捷回复：按场景与话题
function r52Topic(key){let c=chatConv(key);let last=(c?.msgs||[]).filter(m=>m.from!=='me').slice(-3).map(m=>m.text||'').join(' ')
 if(/吃|火锅|聚餐|饭|奶茶|咖啡|烧烤/.test(last))return'food'
 if(/加班|会议|交付|排班|工作|客户|汇报|材料/.test(last))return'work'
 if(/论文|参考文献|汇报|导师|课题|答辩/.test(last))return'thesis'
 if(/听说|八卦|同框/.test(last))return'gossip'
 if(/谁|和谁|在哪|解释|照片|合照/.test(last))return'jealous'
 if(/累|难过|哭|不开心/.test(last))return'sad'
 if(/想你|喜欢|晚安|抱/.test(last))return'love'
 return'chat'}
const r52OrigQuick=chatQuickReplies;
chatQuickReplies=function(key){
 let topic=r52Topic(key)
 if(chatIsGroup(key)){
  if(key==='friend')return{food:['去！我带饮料，你们先点。','今晚我请客，谁都不许抢。','我可能晚到一点，给我留个位置。','今天太累了，下次我做东。'],
   sad:['我在呢，慢慢说。','谁欺负你了？报上名来。','出来吃点热的，我陪你。','今晚别一个人待着，来我这。'],
   chat:['冒泡！今天都顺利吗？','周末谁有空？出去走走。','有点累，陪我聊会儿。','你们先聊，我潜水看热闹。']}[topic]||['哈哈哈，继续继续。','我截图了啊。','这事我站你这边。','行，听你们的。']
  if(key==='work')return{work:['收到，我来跟进，今晚给结果。','材料我看过了，有两处想确认。','排班没问题，我准时到。','辛苦大家了，交付后我请咖啡。'],
   food:['拼单算我一个，老规矩。','我请奶茶，大家报口味。','午饭去楼下那家？','我带了水果，分给大家。'],
   thesis:['好的，我把格式再统一一遍。','汇报顺序我记下了。','参考文献我整理好了，发群里。','老师的意见我记下了，今晚改。'],
   chat:['大家好，今天都顺利吗？','收到，谢谢提醒。','我这边没问题，按表走。','辛苦了，早点休息。']}[topic]||['收到。','好的，我确认一下。','没问题，交给我。','谢谢大家。']
  return{gossip:['展开说说，我瓜子准备好了。','真的假的？截图发来。','这事我站你这边。','哈哈哈我就知道有后续。'],food:['火锅报名！我带饮料。','吃，我请客，别抢。','老地方见，我先去占座。','今天不去了，你们吃好。'],
   jealous:['顺手点的，但你既然问了，算我越界。','吃醋了？那我以后只给你点——顺便把你锁进置顶。','普通朋友，别脑补大戏。','这事我私聊跟你解释。'],
   love:['想你了，当着全群说。','晚安，你们也早点睡。','他把伞偏过来了，雨都不怕。','咳，私聊说。'],
   sad:['有点累，想听你们说说话。','今天不太开心，陪我聊会儿。','我没事，就是想冒个泡。','雨下得人心慌，你们都在真好。'],
   chat:['大家晚上好，今天都过得怎么样？','冒个泡，证明我还活着。','雾川这雨，适合窝着聊天。','你们先聊，我看着就开心。']}[topic]||['哈哈哈，确实。','+1。','我听着呢。','这话我接不住。']}
 let p=typeof bgFixedOfKey==='function'?bgFixedOfKey(key):null
 if(p){
  if(p.code==='TE01')return{thesis:['好的老师，我今晚改完发您。','老师，参考文献格式我统一好了。','老师，汇报时间我记下了，提前到。','老师，这处依据我再补两个来源。'],
   chat:['老师好，最近身体怎么样？','老师，我路过青梧大学，改天去看您。','好的老师，我记下了。','老师辛苦了，早点休息。']}[topic]||['好的老师。','老师，我记下了。','谢谢老师提醒。','老师，我改完发您看。']
  if(p.code.startsWith('FR'))return{food:['去！我带饮料。','今晚我请客。','给我留个位置，我晚到一点。','今天累了，下次我做东。'],
   chat:['你最近忙什么呢？','周末出来走走吗？','想你了，出来吃饭。','我先忙，晚点细聊。']}[topic]||['哈哈哈行。','听你的。','回头细聊。','抱抱。']
  return{work:['收到，我来跟进。','排班我看过了，没问题。','材料我今晚发你。','辛苦了，改天请你喝咖啡。'],
   food:['拼单算我一个。','奶茶我请，报口味。','午饭一起去楼下？','我带了水果，分你一份。'],
   chat:['今天顺利吗？','收到，谢谢。','有事喊我。','早点休息。']}[topic]||['收到。','好的。','没问题。','谢谢。']}
 let i=+key.slice(1),pending=messages().find(m=>m.i===i)
 if(pending)return pending.options
 if(isCold(i))return['我知道你还在生气。我慢慢等，看你撑到几点。','对不起，是我不好——哄完了别再推开。','你不想说话就先休息，我不吵你，但别删我。','等你想聊了，我都在，账单也都在。']
 if(g.arc.partner===i)return{jealous:['顺手点的，你别多想。','吃醋了？那我以后只给你点。','普通朋友。我的置顶只有你，别拿别人气自己。','别脑补，晚上当面跟你解释，先收好你的脾气。'],
  love:['想你了，别让我等太久。','晚安，梦里也得按我的规矩来。','抱一下，今天辛苦了——利息算在明早。','只对你说这句，转给别人算违约。'],
  food:['一起吃饭吗？我请客。','你挑地方，我准时到。','想吃火锅，陪我去。','给你带了奶茶。'],
  chat:['今天过得怎么样？','忙完了吗？陪我聊会儿。','想你了，出来见面吧。','早点休息，别熬夜。']}[topic]||['嗯，我听着呢。','然后呢？','行，听你的。','想你了。']
 return{jealous:['普通朋友，你别多想——倒是你，什么时候轮到你管？','你这么关心，是吃醋了？那我可当真了。','这事我跟你解释清楚，前提是你得听完。','别查岗了，我心里有数，不过你这副样子挺勾人。','旧账可以翻，但利息得你亲自算。','别拿从前那套哄我，我现在吃软不吃硬。','还记得？那你当初怎么没敢留下来。','行，再给你一次机会——这次别再跑。'],
  love:['你这话，我记下了，以后别想赖账。','别闹，见面说——顺便把刚才那句补齐。','嗯，我也想你，别拆穿。','晚安，留盏灯等我。'],
  food:['好啊，你挑地方。','我请客，别抢。','几点？我提前到。','今天累了，改天我做东。'],
  sad:['我在，慢慢说。','别一个人扛，我陪你。','出来走走，我请你喝热的。','今晚我陪你熬。'],
  chat:['你今天忙什么呢？','周末有空吗？','刚看到消息，回复晚了。','这事有意思，展开说说。']}[topic]||['嗯。','然后呢？','行。','想你了。']};
// 群回复：按群与话题，成员接话
const R52_GROUP={
 friend:{food:['来！我带饮料，你们先点锅底。','火锅我举双手，毛肚必须有。','我刚下班，半小时到，给我留位置。','吃完这顿我再减肥，立帖为证。'],
  work:['加班的举手，我陪你们云加班。','辛苦了，周末必须补一顿好的。','老板不做人，咱们自己对自己好点。','忙完喊我，夜宵我请。'],
  weather:['雨太大了，我的鞋已经湿透了。','带伞的扣1，没带的我去接。','这种天就适合窝着吃火锅。','雾川的雨说来就来，服了。'],
  gossip:['展开说说，我瓜子准备好了，细节别打码。','真的假的？截图发来，我帮你验验成色。','这事我站你这边，继续。','哈哈哈我就知道有后续。'],
  chat:['哈哈哈这事也就你能干出来。','我截图了，下次聚会当面审你。','行，听你的，时间你定。','抱抱，先吃饭再说。','+1，我也这么觉得。']},
 work:{work:['收到，我这边今晚交付。','材料我更新了，版本号看群文件。','会议纪要我整理好了，发出来了。','这处数据我再核一遍，半小时内回。','排班没问题，我准时到。'],
  food:['拼单算我一个，老规矩。','奶茶我请，大家报口味。','午饭去楼下那家，排队我先去。','加班餐订好了，七点半前台拿。'],
  weather:['通勤注意安全，迟到提前说一声。','雨太大了，会议改线上吧。','我带了备用伞，放前台了。','今天适合居家办公，可惜不行。'],
  gossip:['这事别在群里说，私聊私聊。','咳，工作群，注意影响。','我什么都没看见，继续干活。','哈哈哈笑完继续交付。'],
  chat:['收到，辛苦了，我这边同步更新。','好的，我来跟进，有节点随时同步。','没问题，按表走。','稍等，我确认完回你。','谢谢提醒，我记下了。']},
 grp:{food:['火锅？我报名，带饮料。','吃！我请客，别跟我抢。','哪家？发定位，我马上到。','深夜放毒是吧，我记仇了。'],
  weather:['雾川这雨，下得跟不要钱似的。','带伞了吗？没带我去接你。','雨声挺好睡的，就是费鞋。','这种天，适合窝着聊天。'],
  gossip:['展开说说，我听着呢，别漏了关键那句。','某些人又同框了？啧，演得挺像。','截图了啊，别想撤回。','这群里是不是要发喜糖了？'],
  love:['……这话你当着全群说？胆子挺大，单聊敢不敢？','我听见了，记下了。散场别走。','咳，私聊说。','秀恩爱是吧，我点赞了。'],
  sad:['我在，别一个人扛着。','累了就歇会儿，群里陪你说话。','今晚的雨我陪你听，别先睡。','谁欺负你了？报上名来。'],
  chat:['哈哈哈，确实。','+1，说得对。','这话我接不住，你赢了。','嗯，我在听，继续。','我截图了啊。']}};
function r52GroupTopic(text,intent){
 if(/吃|火锅|饭|奶茶|咖啡|烧烤|聚餐/.test(text))return'food'
 if(/加班|会议|交付|排班|客户|材料|汇报/.test(text))return'work'
 if(/雨|天气|伞|冷|热|雪/.test(text))return'weather'
 if(/听说|八卦|同框|合照|谁和谁/.test(text))return'gossip'
 if(intent==='sad')return'sad';if(intent==='flirt')return'love';return'chat'}
const r52OrigGroupReply=chatGroupReply;
chatGroupReply=function(key,text,myMsg){
 let members=chatGroupMembers(key),c=chatConv(key),recent=r52Recent(key)
 let at=members.find(m=>text.includes('@'+m.name)),intent=chatIntent(text),topic=r52GroupTopic(text,intent)
 let pool=(R52_GROUP[key==='grp'?'grp':key]||R52_GROUP.grp)[topic]||R52_GROUP.grp.chat
 let repliers=[];if(at)repliers.push(at)
 members.filter(m=>m!==at).sort((a,b)=>chatSeed(c.msgs.length,a.name.length)-chatSeed(c.msgs.length,b.name.length))
  .slice(0,repliers.length?1:2).forEach(m=>repliers.push(m))
 let firstLine=''
 repliers.slice(0,3).forEach((m,k)=>{
  let line=r52Pick(pool,c.msgs.length*3+k*17+m.name.length,recent)
  if(k===0&&at===m){
   if(/在哪|哪里|位置/.test(text))line=r52Pick(['我在市中心，离你们不远。发定位我过去。','刚到楼下，你们在哪桌？','在路上，十分钟。'],k+text.length,recent)
   else if(/几点|什么时候|多久/.test(text))line=r52Pick(['我这边忙完就到，不会迟到太久。','你们先开始，我随后到。','时间你们定，我配合。'],k+text.length,recent)
   else if(/来吗|去吗|一起|聚会|周末/.test(text))line=r52Pick(['去，算我一个。','有空，我带饮料。','看情况，但大概率去。'],k+text.length,recent)
   else if(/？|\?/.test(text))line=r52Pick(['在呢，你问的这个我听你的。','在。展开说说？','刚看到，同意楼上。'],k+text.length,recent)}
  if(k>0&&firstLine)line=r52Pick(['对对对，我也这么想。','同意楼上，+1。','哈哈哈你们继续，我看热闹。','这话说得对，我站这边。','别光说，定下来啊。'],k*13+c.msgs.length,recent)
  if(k===0)firstLine=line
  let lines=[line]
  if(k===0&&chatSeed(c.msgs.length,31)<.15)lines=[{type:'sticker',text:['😄','🙂','🥺'][k%3]},line]
  chatQueueReply(key,m.i!=null?m.i:m.name,m.name,lines,{len:text.length,sourceMsgId:myMsg.id,
   claimMsgId:k===0&&(myMsg.type==='transfer'||myMsg.type==='redpacket')?myMsg.id:null,claimAction:'claim'})})
 if(c.fxDay!==g.t){c.fxDay=g.t;c.fxCount=0}
 if(c.fxCount<3){c.fxCount++
  if(key==='grp'){repliers.forEach(m=>{if(m.i>=0&&!isCold(m.i))shiftLink(m.i,1,0,0)})
   if(intent==='flirt'&&g.arc.partner>=0){shiftLink(g.arc.partner,2,1,-2);tagMemory(g.arc.partner,'group','你在群里秀恩爱，他嘴上没说，心里高兴',2)}}
  else if(key==='friend')(g.arc.crew||[]).forEach(x=>x.f=Math.min(100,(x.f||0)+1))
  else if(Array.isArray(life().team))life().team.forEach(t=>{if(Array.isArray(t))t[0]=Math.min(100,(t[0]||0)+1)})}};
// 固定 NPC 私聊多样回复
const R52_FIXED={
 FR01:['展厅的灯我刚调好，你有空来看看？','哈哈哈行，听你的。周末把时间留给我。','我刚抢到两张票，你陪我去看。','你最近是不是瘦了？出来吃饭，我盯着你吃。'],
 FR02:['刚录完一轨，耳朵都麻了。你呢？','嗯，我在听。慢慢说。','这首歌的混音我调好了，发你听听。','别熬夜了，你的声音听起来很累。'],
 FR03:['夜班刚交班，天都亮了。你醒了？','我查到一点线索，回头跟你细说。','困死了，但你的消息我回完再睡。','今晚的稿子又被改了三遍，服了。'],
 TE01:['收到。把依据写清楚，结论就站得住。','汇报前再读一遍开头和结尾。','这处引用不错，格式再统一一下。','有问题随时来办公室找我。','你进步很快，继续保持。'],
 FA01:['吃饭了没？冰箱里别剩饭。','周末视频，妈妈包了饺子。','累了就歇，别硬撑。','钱够不够花？不够跟家里说。'],
 FA02:['嗯，知道了。照顾好自己。','有事跟家里说，别自己扛。','房间一直给你留着，想回就回。','慢点走，安全第一。'],
 FA03:['谁欺负你了？跟哥说。','又熬夜？我给你点了热乎的。','周末回家不？我去接你。','行，听你的。需要钱吱声。'],
 FA04:['小姨新学了道菜，回来做给你吃。','最近气色怎么样？发张自拍看看。','谁让你受委屈，小姨去收拾他。','周末逛街，小姨给你买裙子。'],
 FA05:['乖乖，吃饭了没？','外婆给你留了好吃的，回来拿。','早点睡，觉睡够了才有精神。','想外婆了就打电话，外婆都在。'],
 FA06:['有难处跟舅舅说，别自己扛。','周末聚聚，舅舅做东。','改天舅舅下厨，你回来吃。','行，舅舅记下了。'],
 FA07:['好好吃饭，别拿咖啡当饭。','累了就请假，天塌不下来。','周末逛街，姐陪你。','有事跟姐说，姐帮你参谋。'],
 FA08:['姐，啥时候请我吃饭？','姐回来带我打游戏！','姐加油，奶茶我请。','哈哈哈姐你最好了。']};
const r52OrigSend=chatSend;
chatSend=function(key,text,opts={}){
 let p=typeof bgFixedOfKey==='function'?bgFixedOfKey(key):null
 if(!p)return r52OrigSend(key,text,opts)
 let c=chatConv(key);if(!c)return false
 text=String(text||'').trim().slice(0,300);if(!text&&!opts.type)return false
 if(c.blocked){chatPush(key,{from:'system',type:'system',text:'你已拉黑对方，解除拉黑后才能发送。',readByMe:true});chatRender(key);return false}
 let msg=chatPush(key,{from:'me',name:g.me||'我',type:opts.type||'text',text,dur:opts.dur,img:opts.img,imgKind:opts.imgKind,amt:opts.amt,
  status:opts.type==='transfer'||opts.type==='redpacket'?'pending':'sent',readByMe:true})
 chatRender(key);phoneSave()
 let pres=bgFixedPresence(p.code),intent=chatIntent(text),recent=r52Recent(key)
 let pool=[...(R52_FIXED[p.code]||[])]
 if(p.code.startsWith('CO'))pool.push('收到，我来跟进，你放心。','材料我看过了，今晚发你。','排班没问题，准时到。','午饭拼单算我一个。','这事我确认完回你。')
 if(intent==='invite')pool=[pres.busy?'我这会儿在'+pres.place+'忙，晚点定时间，我请你。':'好啊，时间你定，我带饮料。','去！给我留个位置。','可以，不过这次我请。']
 else if(intent==='care')pool=['我没事，你别担心。倒是你，吃饭了吗？','被你一问，心情好多了。','好着呢，你也早点休息。']
 else if(intent==='apology')pool=['没事，我没往心里去。','别放在心上，翻篇了。','行，下次请我喝咖啡就行。']
 else if(opts.type==='image')pool=['照片收到了，拍得不错。','这张好看，存了。','下次带我去现场看。']
 else if(opts.type==='voice')pool=['听完了，你声音听起来有点累。','听完了。慢慢说，我在听。']
 let line=r52Pick(pool.length?pool:['收到。'],c.msgs.length*7+p.code.length,recent)
 let lines=[line]
 if(chatSeed(c.msgs.length,52)<.2)lines.push({type:'sticker',text:'🙂'})
 chatQueueReply(key,p.name,p.name,lines,{len:text.length,sourceMsgId:msg.id,
  claimMsgId:opts.type==='transfer'||opts.type==='redpacket'?msg.id:null,claimAction:'claim'})
 return true};
// 固定 NPC 朋友圈多发（取消上限，按作息分布）
const R52_MOM_FIXED={
 FR01:['布展到一半，灯光对了，整个展厅都活了。','新展的海报到了，红得正好。','在画廊待了一下午，脚酸但开心。','抢到两张票，周末有人陪我看展吗？'],
 FR02:['录音棚的夜，耳机里全是雨声。','混音调到第三版，终于顺了。','把每个人的署名都核对了一遍，不能少。','深夜的江边，适合听一首老歌。'],
 FR03:['夜班交班，天亮了，我去睡了。','稿子改了三遍，编辑的命也是命。','凌晨的便利店，关东煮是救赎。','查到一点线索，先记下来。'],
 CO01:['进度表更新完了，今天准时下班。','会议纪要整理好，发群里了。','把被退回的表追溯了一遍，清楚了。'],
 CO02:['账对上了，今晚能睡个好觉。','咖啡欠条记着呢，别想赖。','报表最后一版，收工。'],
 CO03:['客户终于点头了，这周没白熬。','电梯里的晚霞，偷拍一张。','会议挪到明天，今晚属于自己。'],
 CO04:['最后一台设备测试通过，收工。','备用钥匙放好了，别再锁门外。','系统稳了，我也稳了。'],
 CO05:['初稿删了又捡回来，那句还是好。','下一季提案，署名必须是我。','品牌色定下来了，酒红，够味。'],
 CO06:['新人培训方案写完了。','面试了一天，嗓子都哑了。','茶水间的新咖啡豆，不错。'],
 TE01:['批改论文到深夜，学生们进步很大。','青梧大学的银杏黄了。','读到一篇好文章，分享给课题组。','办公室的茶凉了，书还没看完。'],
 FA01:['今天包了饺子，冻了一盒寄出去。','菜市场的青菜新鲜，买了一大把。','阳台的花开了，拍给孩子看看。'],
 FA02:['晨练打卡，公园的空气好。','下棋赢了老张两盘。','新闻看了，茶也喝了。'],
 FA03:['健身打卡，今天加了重量。','项目收尾，准时下班。','妹妹寄的吃的到了，香。'],
 FA04:['新裙子到了，酒红色，显白。','下午茶配小蛋糕，快乐。','新学了道菜，下次做给家人吃。'],
 FA05:['晒晒太阳，听听戏，日子慢悠悠。','灶上炖着汤，等孩子回来。','老照片翻出来了，都是回忆。'],
 FA06:['店里生意不错，忙了一天。','周末全家聚聚，我做东。','茶馆喝茶，聊聊家常。'],
 FA07:['瑜伽打卡，身心舒展。','新口红到了，颜色绝了。','周末陪家人逛街，开心。'],
 FA08:['打球赢了！全场最佳。','游戏上分了，姐快夸我。','食堂新菜不错，干饭人冲。']};
const r52OrigGenMoments=genMoments;
genMoments=function(){
 let out=r52OrigGenMoments()
 let m=momState();if(!m||!g.t)return out
 if(m.lastFixedDay52===g.t)return out
 m.lastFixedDay52=g.t
 Object.values(FIXED_NPC).forEach(p=>{
  let seed=dynSeed((g.arc.seed||7)*811+g.t*97+p.code.charCodeAt(2)*13)
  let count=seed<.25?0:seed<.7?1:seed<.92?2:3
  let pool=R52_MOM_FIXED[p.code]||['今天也要好好过。']
  let recent=new Set(m.list.filter(x=>x.authorCode===p.code&&x.day>=g.t-5).map(x=>x.tpl))
  for(let k=0;k<count;k++){
   let tpl=r52Pick(pool,g.t*31+k*17+p.code.length,recent);recent.add(tpl)
   let slot=p.code==='FR03'?[5,0,4][k%3]:p.code==='TE01'?[1,3,2][k%3]:[0,3,4][k%3]
   m.list.push({id:++m.seq,day:g.t,time:slotsAt[Math.min(slot,4)],i:-2,authorCode:p.code,
    kind:'daily',tpl,text:tpl,img:k===0?artAt((g.t+k)%9):'',imgs:k===0?[artAt((g.t+k)%9)]:[],
    place:bgFixedPresence(p.code,slot).place,likes:[],comments:[],liked:false,commented:false,read:false})}})
 m.list=m.list.slice(-400)
 return out};
