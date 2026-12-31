// V79 预备回复上下文：按最后一条对方消息的话题/意图生成，带上文实体，
// 已发送过的不再出现，每次打开/刷新轮换一组。私聊与群聊（针对最后话题）通用。
// 剧情待回复选项（pending options）保留原样，保证结算映射不变。
const CTX79_PLACES=['青梧大学','文澜楼','画廊','展厅','江边露台','江边','茶水间','楼道口','图书馆','咖啡馆','火锅店','食堂','办公室','录音棚','便利店','市中心','老地方','楼下','公司','学校','家里','车站','机场','花店','书店','影院','公园','医院','宿舍','前台'];
const CTX79_ITEMS=['咖啡豆','报销单','排班表','参考文献','充电线','奶茶','咖啡','火锅','烧烤','蛋糕','照片','饺子','雨伞','外套','红包','歌单','相机','饮料','材料','纪要','门票','票','伞','汤','裙子','口红','水果','夜宵','外卖','礼物','戒指','钥匙','文件','清单','作业','论文'];
const CTX79_TIMES=['周末','周六','周日','今晚','明早','明天','下午','晚上','中午','十二点','七点半','三点','下班后','放学后','月底','这周'];
// 每类 6+ 变体；{name}=对方/发言人 {place}{time}{item} 从上文抽取，缺省有兜底
const CTX79_POOL={
 invite:['去，{time}见，我提前到。','好啊，{place}见，我带{item}。','{name}都开口了，我哪有不去的道理。','几点？我把后面的事推掉，{time}留给你。','可以，不过这次我请，你别抢。','答应了就不许反悔，我截图存证了。','我可能晚到一点，{place}给我留个位置。','行，定位发我，我直接过去。'],
 exhibit:['展厅的灯都调好了，我必须去看看。','{time}我到，{name}你带我逛一圈。','票给我留好，看完一起吃饭。','这次展的主题我很喜欢，陪我慢慢看。','我带相机去，{place}的光线肯定出片。','去！上次那幅画我还没看够。','你布的展，我当然要捧场。'],
 foodOrder:['{item}算我一个，老规矩。','我请{item}，大家报口味，快。','截止前算我一个，还是那家。','{name}帮我带一份，我转账给你。','三分糖去冰，谢谢{name}。','这次我请，下次你们请回来。','拼单加我，{time}我去拿。'],
 meal:['一起吃，{place}见，我请客。','想吃{item}，{time}陪我去。','你挑地方，我准时到。','我带饮料，你们先点。','今天累了，改天我做东补上。','老地方？还是换一家没去过的。','{name}推荐的肯定好吃，报名。'],
 schedule:['排班我看过了，我那格没问题。','周五那格确实排重了，我作证。','我可以换一班，{name}你先排你的。','收到，{time}我准时到。','排班表发我一份，我存手机里。','这周我值两天，没问题。','谁跟我换周六？我请奶茶。'],
 work:['收到，我来跟进，{time}给结果。','{item}我看过了，有两处想确认。','变更点标红了，我先看标红的。','辛苦了，交付后我请咖啡。','这事我确认完回你，不耽误。','清单我对完了，就差最后一项。','{name}你先忙，我这边顶着。'],
 thesis:['好的老师，我今晚改完发您。','{item}格式我统一好了。','汇报顺序记下了，我提前十分钟到。','这处依据我再补两个来源。','老师，{time}答疑我带问题清单去。','结论的逻辑我再顺一遍。','谢谢老师提醒，我记下了。'],
 photo:['照片发群里，我要存原图。','这张抓拍绝了，{name}你站位有功。','修好的发我一份，我当壁纸。','下次拍照站位听你的，保证好看。','哈哈哈这张我表情管理失败。','存了存了，谢谢摄影师。','合照里我最好看，不接受反驳。'],
 chain:['1，{time}能到，我带{item}。','接龙+1，迟到请奶茶。','投票我投{place}，理由是好吃。','我都行，你们定，我跟上。','2，带相机，谁都不许提前跑。','报名！先说好不许放鸽子。','数我一个，时间地点发群里。'],
 confess:['在一起。但你得把话说清楚，不许猜来猜去。','你逼我表态，我就表态：我选你。','今晚见面说，我当面给你答案。','别用消失威胁我，我在乎你，你知道的。','好。但以后不许拿分开吓我。','你先别急，我想认真回答你。','答案你早就知道，非要我说出口。'],
 secret:['那把{item}……我见过。{time}当面说。','线索对上了，你继续查，我陪你。','日期我记得。是我留的，怕你淋雨。','没见过。谁会刻这种东西。','你查到这一步了？那我不瞒你了。','先别声张，见面我把知道的都告诉你。','这事跟我有关，但不是你想的那样。'],
 jealous:['普通朋友，你别多想。','吃醋了？那我以后只给你报备。','{name}只是顺路，你才是置顶。','别查岗了，我心里只有你。','这事我跟你解释清楚，听完再气。','你这么在意，我是不是可以多想一点？','合照是大家一起的，我站最边上。'],
 apology:['道歉收到了，气消一半，另一半你哄。','好，原谅你。以后有事直说。','别低头了，抱一下翻篇。','我等这句等了很久。','行，这次算了，再有下次没这么好哄。','嗯。我也有不对的地方。','请我喝奶茶，这事就过去了。'],
 sad:['我在呢，慢慢说，不急。','谁欺负你了？报上名来。','出来吃点热的，我陪你。','累了就歇，天塌不下来。','今晚别一个人待着，来我这。','先喝点热水，我陪你熬。','难过就难过，不用装没事。'],
 familyMeal:['饺子给我留一盒，我周末回去拿。','我吃得很好，你们放心。','寄的{item}收到了，今晚就做。','下次回家我下厨，你们等着。','妈妈做的最好吃，外卖比不了。','我最近没瘦，别惦记。','{time}视频，我给你们看我做的饭。'],
 familyHome:['到家了，我报平安，你们放心。','周末视频，我准时上线。','想你们了，忙完这阵就回家。','路上慢着呢，别催。','房间给我留着，我回去住两天。','钱够花，你们别省着。','我过得挺好，真的。'],
 weather:['带伞了，放心，包里常备一把。','雨太大了，我等雨小点再走。','你也带伞，别淋着。','{place}这边雨好大，鞋都湿了。','没带伞……你来接我吗？','多穿了外套，不冷。','这种天适合窝着聊天。'],
 money:['红包我抢了，手气不错。','钱收到了，谢谢{name}。','不用转，我请你。','报销单我留好了，月底一起交。','工资到账了，今晚我请客。','别破费，心意我领了。','退回去了，你赚钱也不容易。'],
 gossip:['展开说说，我瓜子准备好了。','真的假的？截图发来。','这事我站你这边，继续。','哈哈哈我就知道有后续。','同框了？啧啧，有情况。','别在群里说，私聊私聊。','我什么都没看见，你们继续。'],
 love:['想你了，比你想我多一点。','晚安，梦里见，不许梦别人。','抱一下，今天辛苦了。','只许对我说这句。','你再这样，我今晚又睡不着了。','嗯，我也喜欢你。','见面兑现，不许赖账。'],
 refuse:['好，我退一步，但你别把我推太远。','冷静可以，消失不行。','这句话很伤人，你知道吗。','我不纠缠，等你想清楚。','行。……那你照顾好自己。','你每次说结束，我都当没听见。','我们先冷静，{time}再谈。'],
 askInfo:['在{place}呢，你过来找我？','{time}，我提前到，不迟到。','定位发你了，照着走。','快了，十分钟，你先点菜。','我这边忙完就到，你先开始。','时间你定，我配合。','刚到楼下，马上上楼。'],
 fun:['哈哈哈哈笑死，我同事都看我了。','截图了，以后吵架就发这个。','这事必须当面再讲一遍。','你开心我就开心。','行，今天的快乐是你给的。','哈哈哈这事也就你能干出来。','我笑到肚子疼，你负责。'],
 greeting:['冒泡！今天都顺利吗？','刚忙完，陪我聊会儿。','你最近忙什么呢？','我先潜水看热闹，你们继续。','今天过得怎么样？先说好的。','想你了，出来吃饭。','早点休息，别熬夜。'],
 travel:['去{place}？报名，我带相机。','票订好了吗？我转你钱。','{time}出发，我提前收拾行李。','带我一个，攻略我来做。','路上注意安全，到了报平安。','下次旅行我请客，说好了。','照片多拍点，发群里。'],
 health:['多喝热水，早点睡，别硬撑。','吃药了没？我给你点粥。','请假休息吧，天塌不下来。','我陪你去医院，{time}见。','别熬夜了，身体是自己的。','好点了吗？我惦记着呢。','难受就说，我过来陪你。'],
 gift:['礼物收到了，我很喜欢。','你怎么知道我想要这个？','破费了，下次我请你。','惊喜我收下了，记一功。','{item}太好看了，我天天用。','谢谢{name}，有心了。','回礼我准备好了，{time}给你。'],
 ex:['都过去了，吃饭要紧，不翻旧账。','老朋友了，别拘着。','这歌我记得，单曲循环过一夏天。','周末老地方，只吃饭。','你过得好就行，我也挺好。','别提以前了，往前看。','复合的事……见面再说吧。'],
 cohabit:['到家了，饭我来做，你歇着。','钥匙给你一把，别再等门外。','周末大扫除，我负责厨房。','房租我转你了，查收。','今晚早点回家，我炖了汤。','婚戒我看好了，{time}去试。','家里的事我们商量着来。'],
 sticker:['🙂','哈哈哈这个表情绝了。','收到你的表情包，心情好了。','🥺','你发这个，我气都消了。','存了存了，以后就用这个。','😄'],
 image:['照片收到了，拍得不错。','这张好看，存了。','下次带我去现场看。','{place}这光线绝了。','哈哈哈这张我喜欢。','原图发我，我要当壁纸。','拍得比本人好看，夸你。'],
 voice:['听完了，你声音听起来有点累。','听完了，慢慢说，我在听。','语音我听了三遍。','你声音真好听，再说一句。','收到，{time}见面细聊。','听清楚了，听你的。','早点休息，嗓子都哑了。'],
 generic:['嗯，我听着呢，你继续说。','然后呢？展开说说。','行，听你的。','这事有意思，细说。','我刚想给你发，你就先发了。','好，我记下了。','回头细聊，我先忙一下。','抱抱，先吃饭再说。']};
// 话题判定：顺序即优先级（具体在前，泛化在后）
const CTX79_RULES=[
 ['confess',/跟我在一起|在一起，还是|给我个答案|受够了猜|别再对我笑|表白|做我女朋友|答应我/],
 ['secret',/十一秒|线索|伞柄|刻着|秘密|真相|碎片|那天晚上|查到了|见过吗/],
 ['exhibit',/画廊|展厅|布展|新展|看展|展览|海报/],
 ['chain',/接龙|扣1|投票|报名|能到的人/],
 ['photo',/照片|抓拍|合照|修好了|站位|自拍|相册/],
 ['schedule',/排班|换班|值班|班表|排重/],
 ['thesis',/论文|参考文献|答辩|导师|课题|汇报顺序|依据/],
 ['foodOrder',/拼单|奶茶|咖啡豆|补货|报口味|截止|外卖|加班餐/],
 ['familyMeal',/饺子|寄的吃的|冰箱|炖汤|妈妈包|家里寄/],
 ['familyHome',/到家|报平安|视频吗|想家|回家|房间.*留着|钱够不够/],
 ['jealous',/和谁|跟谁|她是谁|他是谁|同框|查岗|吃醋|解释清楚|在哪|位置/],
 ['apology',/对不起|抱歉|我错了|别生气|原谅|说话重了/],
 ['refuse',/分手|结束吧|别找我|不想理|拉黑|消失|冷静一下/],
 ['ex',/前任|复合|以前常去|老朋友|翻旧账|那时候/],
 ['cohabit',/同居|婚戒|结婚|房租|钥匙|大扫除|求婚|婚礼/],
 ['money',/红包|转账|报销|工资|钱够|请客|我请/],
 ['gossip',/听说|八卦|同框|有情况|截图外传|吐槽/],
 ['weather',/下雨|带伞|雨大|天气|冷不冷|外套|雪/],
 ['health',/生病|发烧|头疼|医院|吃药|失眠|身体|不舒服/],
 ['gift',/礼物|惊喜|送你|给你带了|新裙子|口红/],
 ['travel',/旅行|出发|车站|机场|订票|攻略|去玩|露营/],
 ['work',/加班|会议|交付|客户|材料|清单|纪要|需求|主管|项目/],
 ['sad',/累|难过|哭|不开心|压力|委屈|撑不住|心情不好/],
 ['love',/想你|喜欢你|爱你|晚安|抱抱|心动|梦里/],
 ['meal',/吃饭|火锅|烧烤|聚餐|午饭|晚饭|夜宵|小馆子|热汤/],
 ['invite',/来吗|去吗|一起|周末|见面|出来|约|有空|票.*留|留了两张/],
 ['askInfo',/几点|什么时候|多久|在哪|哪里|到了吗/],
 ['fun',/哈哈|笑死|好玩|有趣|绝了/],
 ['greeting',/早上好|晚上好|在吗|忙什么|顺利吗|冒泡/]];
function ctx79LastOther(key){
 let c=typeof chatConv==='function'?chatConv(key):null
 let msgs=(c?.msgs||[]).filter(m=>m.from!=='me'&&m.type!=='system')
 return{conv:c,last:msgs.at(-1)||null,prev:msgs.slice(-3)}}
function ctx79Category(key){
 let{last,prev}=ctx79LastOther(key)
 if(!last)return'generic'
 if(last.type==='sticker')return'sticker'
 if(last.type==='image')return'image'
 if(last.type==='voice')return'voice'
 if(last.type==='redpacket'||last.type==='transfer')return'money'
 if(last.type==='vote')return'chain'
 let text=String(last.text||'')
 // 最后一条优先；最后一条太短（如「1，带蛋糕」）时借前文判定
 for(let[cat,re]of CTX79_RULES)if(re.test(text))return cat
 // 对方只是接话（「我在，你继续说」）时，话题仍是上一条实质消息，按由新到旧回看，
 // 避免旧秘密选项盖住更新的表白/逼问
 if(text.length<24||/继续说|我在|听着|然后呢|说下去/.test(text)){
  for(let m of [...prev].reverse()){let t=String(m.text||'');if(t===text)continue
   for(let[cat,re]of CTX79_RULES)if(re.test(t))return cat}}
 return'generic'}
function ctx79Entities(key){
 let{last,prev}=ctx79LastOther(key)
 let text=prev.map(m=>String(m.text||'')).join(' ')
 let pick=(list,fb)=>list.find(x=>text.includes(x))||fb
 let timeM=text.match(/(周[一二三四五六日天]|今晚|明早|明天|下午|晚上|中午|\d{1,2}点半?|十二点|七点半|三点)/)
 return{name:last?.name||'你',
  place:pick(CTX79_PLACES,'老地方'),
  item:pick(CTX79_ITEMS,'奶茶'),
  time:timeM?timeM[1]:'周末'}}
function ctx79Fill(tpl,ent){
 return tpl.replaceAll('{name}',ent.name).replaceAll('{place}',ent.place)
  .replaceAll('{item}',ent.item).replaceAll('{time}',ent.time)}
function ctx79Quick(key){
 let c=typeof chatConv==='function'?chatConv(key):null
 if(!c)return['嗯，我听着呢。','然后呢？','行，听你的。','想你了。']
 // 剧情待回复：选项与结算一一对应，不轮换不过滤
 if(!chatIsGroup(key)){
  let i=+String(key).slice(1)
  let sent0=new Set((c.msgs||[]).filter(m=>m.from==='me').map(m=>String(m.text||'').trim()))
  let last0=ctx79LastOther(key).last
  let pendings=(typeof messages==='function'?messages():[]).filter(m=>m.i===i&&Array.isArray(m.options)&&m.options.length
   &&!m.options.some(o=>sent0.has(String(o).trim()))) // 答过即清除，不再卡死覆盖普通快捷
  // 只认与最新对方消息对应的那条待回复；更新的消息（如逼问表态）优先于旧秘密选项
  let pending=pendings.find(m=>last0&&String(m.line||'')===String(last0.text||''))
  if(pending){c.quick79={sig:'pending|'+pending.line,rot:0,items:pending.options,cat:'pending',pendingLine:pending.line}
   return pending.options}}
 let cat=ctx79Category(key),ent=ctx79Entities(key),{last}=ctx79LastOther(key)
 let sent=new Set((c.msgs||[]).filter(m=>m.from==='me').map(m=>String(m.text||'').trim()))
 let pool=[...(CTX79_POOL[cat]||[])]
 if(cat==='generic'){let raw=String(last?.text||'').replace(/[「」]/g,'').trim()
  let snip=raw.slice(0,16)||'这件事',q=/[？?]/.test(raw)
  pool=[q?'「'+snip+'」——你问得这么认真，我也认真答：我在意，所以别躲。':'「'+snip+'」这句我记下了，'+ent.name+'，你接着说，我不打断。',
   '所以你真正想说的，是「'+snip+'」背后的那句吧？说清楚，我陪你对峙。',
   ent.name+'，你发「'+snip+'」的时候，心里想的是我吗？别否认得太快。',
   '这事别在屏幕里绕。'+ent.time+'见面，你当面把「'+snip+'」讲完，我看着你讲。',
   '我听懂了。你怕我误会「'+snip+'」，对不对？过来，我慢慢哄你，也慢慢审你。',
   '「'+snip+'」——好，我接住了。下一步你想让我怎么做，抱你，还是追问到底？',
   '只许对我说这句。别人听见「'+snip+'」，我会吃醋，你负责。']}
 // 群聊针对最后话题：补一条点名发言人的
 if(chatIsGroup(key)&&ent.name&&ent.name!=='你')
  pool.push(ent.name+'说得对，我站这边。','@'+ent.name+' 我跟上，算我一个。')
 let items=[...new Set(pool.map(t=>ctx79Fill(t,ent)))].filter(x=>!sent.has(x.trim()))
 if(items.length<6){ // 本类发完也不拿通用寒暄凑数，按最新句续写对题句
  let raw=String(last?.text||'').replace(/[「」]/g,'').trim(),snip=raw.slice(0,16)||'这件事'
  for(let x of ['「'+snip+'」我还没回够，'+ent.name+'，你再靠近一点说。','你这句「'+snip+'」，我可以理解成只对我一个人说的吗？','别停在「'+snip+'」。后面那句，才是我想听的。','好，记账了。「'+snip+'」这笔，见面连本带利算。','你说「'+snip+'」时要是看着我，我未必把持得住。','这事我站你这边。谁让你先来找我说的「'+snip+'」呢。']){
   if(!sent.has(x.trim())&&!items.includes(x))items.push(x)
   if(items.length>=6)break}}
 // 确定性洗牌（同上下文稳定）+ 每次调用轮换窗口
 let seedBase=(last?.id||0)*131+(c.msgs||[]).length*17+[...String(key)].reduce((a,ch)=>a*31+ch.charCodeAt(0),7)+[...String(ent.name)].reduce((a,ch)=>a*17+ch.charCodeAt(0),3)
 let shuffled=items.map((x,k)=>[x,((seedBase+k*2654435761)>>>0)%100000])
  .sort((a,b)=>a[1]-b[1]).map(x=>x[0])
 let sig=key+'|'+(last?.id||0)+'|'+sent.size+'|'+cat+'|'+(c.msgs||[]).length
 let rot=((last?.id||0)*3+sent.size*2+(c.msgs||[]).length)%7
 let out=[]
 for(let k=0;k<Math.min(6,shuffled.length);k++)out.push(shuffled[(rot*2+k)%shuffled.length])
 c.quick79={sig,rot,items:out,cat}
 return out}
const ctx79OrigQuick=chatQuickReplies;
chatQuickReplies=function(key){try{return ctx79Quick(key)}catch(e){return ctx79OrigQuick(key)}};
// 发送用渲染时缓存的那组，避免轮换导致点错句
const ctx79OrigQuickSend=chatQuickSend;
chatQuickSend=function(key,k){
 let c=typeof chatConv==='function'?chatConv(key):null
 let q=c?.quick79?.items?.[k]
 if(q==null)return ctx79OrigQuickSend(key,k)
 if(!chatIsGroup(key)){
  let i=+String(key).slice(1)
  let pending=(typeof messages==='function'?messages():[]).find(m=>m.i===i&&(!c?.quick79?.pendingLine||m.line===c.quick79.pendingLine))
  if(pending&&c?.quick79?.cat==='pending'){let line=c.quick79.pendingLine;c.quick79=null
   chatSend(key,q,{answerK:k,answerLine:line});return}}
 if(c)c.quick79=null
 chatSend(key,q)};
// ---------- V79 追加：暧昧/心动/嫉妒对象拉扯层 ----------
// 乙女文游尺度：成年、暗示不露骨、女本位主控撩人占上风；朋友家人同事保持正常。
const CTX79_FLIRT={
 ambig:['你这句话，我可以理解成你在撩我吗？','靠这么近说话，你是故意的吧。','{time}见面，你敢不敢只看着我一个人？','你再这样，我可要当真了。','心跳这么快，隔着屏幕都听见了。','别躲，我就问你一句：想不想见我？','你发消息的时机，总是刚好在我想你的时候。','{place}见。我穿你上次多看了一眼的那件。','你要是没别的意思，就别用这种语气。','我数三秒，你不否认，我就当你喜欢我。','今晚的梦里，你最好出现。','撩完就跑？没那么容易，{name}。'],
 dating:['过来，抱一下，今天的份还没给。','你是我的人，眼睛不许看别人。','{time}回家，我等你，门不锁。','想你了。不是顺口说的那种。','你衬衫的扣子，我帮你系，顺便多看两眼。','今晚别加班了，陪我，嗯？','你靠近一点，我有话只说给你听。','晚安吻欠着，明天连本带利还。','我吃醋了，你哄，哄到我笑为止。','{place}老位置，我靠着你坐。','你笑起来，我就想把你藏起来。','乖，听话，今晚早点回来。'],
 ex:['这么晚找我，是睡不着，还是想我了？','我们都分开了，你还记得我的习惯？','别用以前的语气跟我说话，我会心软。','你要是想复合，就拿出诚意来追。','我过得很好。……你呢？','那首歌我删了，你还留着？','见面可以，只吃饭，不许碰我手。','你每次出现，我都要重新戒一次。','别试探了，你想要什么直说。','我新男友要是知道你找我，会吃醋的。','嗯，我在听。说完这句，你就走吧。','你欠我的解释，还没还清呢。'],
 jealous:['你这么关心他，是吃醋，还是心虚？','别盯着他看了，看看我，我也不差。','你越拦着，我越想靠近他，怎么办？','查岗查到我这儿来了？胆子不小。','我跟他什么都没有。你呢，你敢说吗？','你这副样子，像极了在乎我。','想让我离他远点？拿你自己来换。','别脑补大戏，主角的位置我留给你。','你再多问一句，我就当你喜欢我。','{name}，你的醋意都溢出屏幕了。','我偏不解释。急死你，活该。','想赢过他？先让我多看你一眼。']};
const CTX79_FLIRT_NPC={
 ambig:['……你这话，是只对我说，还是对谁都说？','别撩了。再撩，我今晚又睡不着。','你靠近一点说话，我听不清。','好，{time}见。你别迟到，我会一直看着门口。','你这样，我会忍不住多想的。','心跳声太大了，你听见没有？','只许对我说。别人听见，我会不高兴。','你赢了。我承认，我在等你消息。'],
 dating:['过来。抱够了再说话。','你是我的人，这话我只说一遍，你记一辈子。','今晚早点回来，我留了灯，也留了位置给你。','别看别人。看我，我好看。','你一撒娇，我什么原则都没了。','晚安。梦里也要想我，听见没？','你靠近的时候，我就不想讲道理了。','乖。明天我去接你，风雨无阻。'],
 ex:['你还敢找我。……说吧，我听着。','别用这种语气，我好不容易才戒掉你。','复合？先把欠我的解释还清。','你过得好，我就放心了。这句是真心的。','见面可以。只吃饭，你别越界，我怕我忍不住。','你每次出现，我都要失眠一整夜。','我有新生活了。你也往前走吧。','……嗯。我也想你。这句不许截图。'],
 jealous:['你盯着他干什么？看看我，我站在这儿呢。','吃醋就直说，别拐弯抹角查岗。','她跟我没什么。你这么急，是在乎我？','你越这样，我越想逗你。','想让我离她远点？行，你陪我。','别脑补了。我的置顶，是你。','你这醋吃得，我还挺受用。','再问，我就亲口跟你解释，凑近了说。']};
function ctx79Stage(key){
 if(chatIsGroup(key)||typeof g==='undefined'||!g?.arc)return null
 let m=String(key).match(/^p(\d+)$/);if(!m)return null
 let i=+m[1],r=g.arc.roles?.[i];if(!r)return null
 if(g.arc.partner===i)return'dating'
 if(r.ex||g.arc.exMan?.i===i)return'ex'
 if(String(r.kind||'').startsWith('嫉妒'))return'jealous'
 if(String(r.kind||'').startsWith('心动'))return'ambig'
 return'ambig'}
const ctx79OrigQuick2=chatQuickReplies;
chatQuickReplies=function(key){
 let stage=null;try{stage=ctx79Stage(key)}catch{}
 if(!stage)return ctx79OrigQuick2(key)
 let base=ctx79OrigQuick2(key) // 上下文话题句（含轮换与已发送过滤）
 let c0=chatConv(key);if(c0?.quick79?.cat==='pending')return base // 剧情选项原样，不掺暧昧句
 let c=chatConv(key),ent=ctx79Entities(key)
 let sent=new Set((c?.msgs||[]).filter(x=>x.from==='me').map(x=>String(x.text||'').trim()))
 let flirt=[...new Set(CTX79_FLIRT[stage].map(t=>ctx79Fill(t,ent)))].filter(x=>!sent.has(x.trim()))
 let rot=c?.quick79?.rot||0,out=[]
 if(c?.quick79?.cat==='generic'){ // 对题句打头，暧昧句穿插，不用通用寒暄凑数
  for(let x of base){if(out.length>=4)break;if(!out.includes(x))out.push(x)}
  for(let k=0;k<flirt.length&&out.length<6;k++){let x=flirt[(rot*2+k)%flirt.length];if(!out.includes(x))out.push(x)}
  for(let x of base){if(out.length>=6)break;if(!out.includes(x))out.push(x)}
 }else{ // 对题句打头，暧昧句穿插
  for(let x of base){if(out.length>=4)break;if(!out.includes(x))out.push(x)}
  for(let k=0;k<flirt.length&&out.length<6;k++){let x=flirt[(rot*2+k)%flirt.length];if(!out.includes(x))out.push(x)}
  for(let x of base){if(out.length>=6)break;if(!out.includes(x))out.push(x)}}
 for(let k=2;out.length<6&&k<flirt.length+2;k++){let x=flirt[(rot*2+k)%flirt.length];if(!out.includes(x))out.push(x)}
 if(c?.quick79)c.quick79.items=out
 return out};
// NPC 回话同样带拉扯感（主要人物私聊；冷战期保留短句张力）
if(typeof chatReplyLines==='function'){
 const ctx79OrigReply=chatReplyLines;
 chatReplyLines=function(i,intent,text){
  let stage=null;try{stage=ctx79Stage('p'+i)}catch{}
  let lines=ctx79OrigReply(i,intent,text)
  if(!stage)return lines
  let c=chatConv('p'+i),ent=ctx79Entities('p'+i)
  let pool=CTX79_FLIRT_NPC[stage].map(t=>ctx79Fill(t,ent))
  let seed=((c?.msgs||[]).length*37+i*101+String(text||'').length*13)%pool.length
  let flirt=pool[seed]
  let first=typeof lines[0]==='string'?lines[0]:null
  // 冷战短句保留，只在后面压一句拉扯；其余以撩人句打头、原句殿后
  if(first&&/^(嗯|哦|好|知道了|算了|……)/.test(first)&&first.length<=4)return[lines[0],flirt]
  return first&&first!==flirt?[flirt,...lines.slice(0,1)]:[flirt]}}
