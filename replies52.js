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
  if(key==='friend')return{work:['加班的举手，陪你们云熬夜。','忙完喊我，夜宵我包。','老板不做人，咱们自己对自己好。','辛苦了，周末必须补顿狠的。'],gossip:['展开讲，瓜子备好了。','真的假的？截图发来验成色。','这局我站你，接着说。','我就知道有下集。'],weather:['雨太大了，我等雨小点再走。','带伞了，放心。','鞋都泡透了，雾川这雨绝了。','这种天就该窝着涮锅。'],love:['哟，秀起来了？带出来把把关。','甜得牙疼，继续。','截图了，以后吵架发这张。','喜糖先欠着，记账。'],food:['去！我带饮料，你们先点。','今晚我请客，谁都不许抢。','我可能晚到一点，给我留个位置。','今天太累了，下次我做东。'],
   sad:['我在呢，慢慢说。','谁欺负你了？报上名来。','出来吃点热的，我陪你。','今晚别一个人待着，来我这。'],
   chat:['冒泡！今天都顺利吗？','周末谁有空？出去走走。','有点累，陪我聊会儿。','你们先聊，我潜水看热闹。']}[topic]||['哈哈哈，继续继续。','我截图了啊。','这事我站你这边。','行，听你们的。']
  if(key==='work')return{gossip:['咳，工作群，私聊说。','啥也没看见，接着干活。','笑完接着交差。','别往公屏甩。'],weather:['通勤留神，迟到提前报。','雨太大，改线上吧。','前台有伞，自取。','这天适合居家，可惜不行。'],sad:['辛苦了，先歇口气。','活我先顶一截，你缓缓。','热奶茶放工位了。','今天先到这，明天一起收尾。'],love:['咳，工作群，私聊秀去。','喜糖记得带。','下班约会去，活我盯一会儿。','甜归甜，交付别迟到。'],work:['收到，我来跟进，今晚给结果。','材料我看过了，有两处想确认。','排班没问题，我准时到。','辛苦大家了，交付后我请咖啡。'],
   food:['拼单算我一个，老规矩。','我请奶茶，大家报口味。','午饭去楼下那家？','我带了水果，分给大家。'],
   thesis:['好的，我把格式再统一一遍。','汇报顺序我记下了。','参考文献我整理好了，发群里。','老师的意见我记下了，今晚改。'],
   chat:['大家好，今天都顺利吗？','收到，谢谢提醒。','我这边没问题，按表走。','辛苦了，早点休息。']}[topic]||['收到。','好的，我确认一下。','没问题，交给我。','谢谢大家。']
  return{work:['忙完了，茶给我温着没？','加班到现在，谁来捞我下班。','活干不完，先吃饭。','谁让我加班的，报名字。'],weather:['雾川这雨，下得跟不要钱似的。','带伞了，你们呢？','雨声助眠，就是费鞋。','这天适合窝着抬杠。'],gossip:['展开说说，我瓜子准备好了。','真的假的？截图发来。','这事我站你这边。','哈哈哈我就知道有后续。'],food:['火锅报名！我带饮料。','吃，我请客，别抢。','老地方见，我先去占座。','今天不去了，你们吃好。'],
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
 friend:{food:['来！饮料我拎，先点锅底。','火锅举双手，毛肚必须锁死。','刚收工，半小时到，卡个座。','吃完这顿再谈减脂，立字为据。'],
  work:['加班的举手，陪你们云熬夜。','辛苦了，周末必须补顿狠的。','老板不做人，咱们自己对自己好。','忙完喊我，夜宵我包。'],
  weather:['雨太冲，鞋底都泡透了。','带伞扣1，没带的我去捞。','这鬼天气就该窝着涮锅。','雾川的雨说下就下，服。'],
  gossip:['展开讲，瓜子备好了，别打码。','真的假的？甩截图，我验成色。','这局我站你，接着说。','哈哈我就知道有下集。'],
  sad:['我在，慢慢说，不急。','谁欺负你了？报名字，姐妹团出动。','出来吃点热的，我陪你。','今晚别一个人待着，来我这窝着。'],
  love:['哟哟哟，群里秀起来了？','带出来把把关，先过我们这关。','甜得我牙疼，继续继续。','截图了，以后吵架就发这张。'],
  chat:['哈哈也就你干得出来。','截了，下次饭局当面审。','行，听你的，时间你定。','抱抱，先吃饭再扯。','+1，我也这么看。']},
 work:{work:['收到，今晚准点交付。','稿子更了，版本号见群文件。','纪要整理完，发出来了。','这组数我再核一遍，半小时回。','排班没问题，准时到岗。'],
  food:['拼单算我，老规矩。','奶茶我请，报糖度。','午饭下楼那家，我先去排。','加班餐订妥，七点半前台取。'],
  weather:['通勤留神，迟到提前报。','雨太大，改线上吧。','备了把伞，放前台了。','这天适合居家，可惜不行。'],
  gossip:['别往公屏甩，私聊。','咳，工作群，注意观感。','啥也没看见，接着干活。','笑完接着交差。'],
  sad:['辛苦了，先歇口气，活我先顶一截。','别硬撑，请假条我陪你走流程。','热奶茶放你工位了，趁热。','今天先到这，明天一起收尾。'],
  love:['咳，工作群，秀恩爱私聊去。','喜糖记得带，份子钱我备好了。','下班约会去吧，活我帮你盯一会儿。','甜归甜，交付别迟到。'],
  chat:['收到，辛苦，这边同步。','好，我跟进，节点随时报。','没问题，按表推。','稍等，确认完回。','谢提醒，记下了。']},
 grp:{food:['火锅？报名，饮料包了。','吃！我请，别抢。','哪家？甩定位，马上到。','深夜放毒，这笔记下了。'],
  work:['忙完来群里报到，茶都给你温着。','加班？定位发来，我去捞你下班。','活干不完是活的错，先吃饭。','谁让你加班的，名字报上来。'],
  weather:['雾川这雨，下得跟不要钱似的。','带伞没？没带我去接。','雨声助眠，就是费鞋。','这天适合窝着抬杠。'],
  gossip:['展开讲，听着呢，别掐头。','某些人又同框？啧，戏挺足。','截了，别想撤回。','群里这是要发喜糖？'],
  love:['……当着全群说？胆儿肥，单聊敢？','听见了，记账，散场别走。','咳，私聊说。','秀恩爱是吧，赞了。'],
  sad:['我在，别一个人硬扛。','累了就歇，群里接话。','今晚的雨陪你听，别先睡。','谁欺负你了？报名。'],
  chat:['哈哈，确实。','+1，在理。','这局接不住，你赢。','嗯，听着，继续。','截了啊。']}};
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
 // V150 群隔离：只用本群本话题池，缺话题只回退本群 chat，绝不串到雾川群
 let groupPool=R52_GROUP[key]||R52_GROUP.grp
 let pool=groupPool[topic]||groupPool.chat
 let hash=str=>{let h=2166136261;for(let ch of String(str)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
 let repliers=[];if(at)repliers.push(at)
 members.filter(m=>m!==at).sort((a,b)=>hash(key+'|'+text+'|'+a.name)-hash(key+'|'+text+'|'+b.name))
  .slice(0,repliers.length?1:2).forEach(m=>repliers.push(m))
 let used=new Set(recent)
 repliers.slice(0,3).forEach((m,k)=>{
  let line=r52Pick(pool,hash(key+'|'+topic+'|'+m.name+'|'+text),used);used.add(line)
  if(k===0&&at===m){
   const AT={grp:{where:['我在江边，离你不远。发定位，我过去。','刚到楼下，你在哪桌？','在路上，十分钟，别让别人替我占座。'],
     when:['忙完这阵就到，不会让你等太久。','你们先开始，我随后到，酒给我留一杯。','时间你定，我配合，迟到我请客。'],
     come:['去，算我一个。刚才不是说了有空吗。','有空，我带饮料，你带人来就行。','看情况，但你开口，大概率去。'],
     ask:['在呢。你问的这个，我听你的。','在。展开说说，我瓜子备好了。','刚看到。同意楼上，顺便记你一笔。']},
    friend:{where:['我在楼下小馆，你们到哪了？','刚出门，定位发我，我抄近道。','在家窝着呢，你喊我我就出门。'],
     when:['半小时到，先帮我点上。','你们先吃，我随后到，饮料我拎。','时间你们定，我都行。'],
     come:['去！给我留个位置。','有空，带蛋糕。','算我一个，谁都不许提前溜。'],
     ask:['在呢，姐妹局我从不缺席。','在，展开讲，我听着。','刚看到，站你这边。']},
    work:{where:['我在工位，材料在共享盘。','刚到公司，你在哪层？我过去对。','在路上，会议链接先发我。'],
     when:['交付前能到，节点不变。','我这边忙完就回，半小时。','时间按表走，我准时。'],
     come:['能到，排班我核过了。','算我一个，会议室我订。','可以，我带纪要过去。'],
     ask:['在，收到，我确认完回你。','在，这事我跟进。','刚看到，按表推，没问题。']}}
   let atPool=(AT[key]||AT.grp)[ /在哪|哪里|位置/.test(text)?'where':/几点|什么时候|多久/.test(text)?'when':/来吗|去吗|一起|聚会|周末/.test(text)?'come':/？|\?/.test(text)?'ask':null]
   if(atPool)line=r52Pick(atPool,hash(key+'|at|'+m.name+'|'+text),used)}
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
 FR01:['射灯一打亮，整座展厅像突然有了心跳。','新展海报到货，正红，够挑衅。','画廊耗一下午，脚底板抗议但值。','卡了两张展票，周末谁敢来凑热闹？'],
 FR02:['控台灯亮着，监听里全是潮湿白噪。','第三版混音终于咬合了。','署名逐行核完，一个名字都不能少。','深更半夜的江堤，适合听老轨。'],
 FR03:['交班打卡，天亮了，补觉。','稿子改了三轮，编辑的命也是命。','凌晨便利店，关东煮算半条命。','摸到一点线头，先压进档案。'],
 CO01:['甘特图刷绿，今天准点撤。','纪要敲完丢群里，各认各的锅。','打回那张单子顺了一遍，卡点清楚了。'],
 CO02:['账目对平，今晚能闭眼。','咖啡欠条记着呢，别想赖账。','终版报表落定，收工。'],
 CO03:['甲方松口了，这周没白耗。','轿厢镜面里的晚霞，偷存一张。','议程挪明早，今晚归自己。'],
 CO04:['末台机柜压测通过，收队。','备用钥匙归位，别再把自己锁外头。','链路稳了，我也稳了。'],
 CO05:['删了又捡回那句，还是够锋利。','下季提案，署名必须挂我。','主视觉定酒红，够味。'],
 CO06:['新人带教方案定稿。','连面一整天，嗓子哑得像砂纸。','茶水间新豆子，还算能打。'],
 TE01:['批完论文已过零点，几份算有锐气。','青梧银杏黄透了。','挑了篇文献，丢给课题组拆。','茶凉了，书还没翻完。'],
 FA01:['包了批饺子，冻好寄过去。','早市青菜水灵，拎了一大把。','阳台那盆开了，拍给你们瞅瞅。'],
 FA02:['晨走打卡，公园气场不错。','连赢老张两盘，稳。','新闻过完，茶也续上了。'],
 FA03:['铁馆打卡，今天又加了片。','节点收口，准点走人。','妹妹寄的干粮到了，够劲。'],
 FA04:['新裙到货，酒红，衬肤色。','下午茶配小糕点，舒坦。','试了道新菜，下次端上桌。'],
 FA05:['晒晒太阳听段戏，日子不赶。','灶上温着汤，等孩子回来。','老相册翻出来，都是陈年旧事。'],
 FA06:['铺子忙到脚不沾地，算充实。','周末家宴组局，我做东。','茶馆泡壶老茶，扯扯闲篇。'],
 FA07:['瑜伽收工，筋骨拉开。','新唇釉绝了，气场立住。','周末陪家人压马路，开心。'],
 FA08:['拿下全场MVP，爽！','冲上段了，姐快夸。','食堂新菜能打，干饭冲。']};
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
