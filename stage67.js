// V120 开局润色补齐（陌生的旧爱/镜头之外/亲密陌生人/第三个人全四幕+free_life 12条；数值不变）
// V67 剧本化开局：指定/随机/自由人生。原主线失物招领为可选剧本之一，新增六剧本各4幕连续链。
// 与身份/背景/开局生活脚本解耦；旧档默认失物招领，不改数值。防重复：单存档不重复、主题间隔、同地点不连超2天、跨周目优先未体验。
const SCRIPTS67={
 lost:{name:'失物招领',desc:'原主线：匿名录音、被剪掉的十一秒、展览署名。',open:'内部场明明只对策展人开放，你却还是来了——展场失物招领处多了一盘没有署名的录音，第十一秒是空白。',secret:'十一秒里藏着没说出口的话，而剪掉它的人刚好知道你的动线。',end:'倾向：说开的共生，或留白的秘密。',init:{favor:0,trust:0,need:0,jeal:0},chain:null},
 letter:{name:'未寄出的情书',desc:'校园暗恋：多年前的情书被退回，收信人就在雾川。',open:'搬家时翻出一封没寄出的情书，邮戳是七年前，收件地址却是你后来亲手补上的他现在的住处。',secret:'他其实回过一封，只是被退回了两次。',end:'倾向：迟到七年的告白，或体面封存。',init:{favor:8,trust:2,need:4,jeal:0},chain:[
  ['退回的信','信封上「查无此人」四个字褪了色。他站在图书馆门口，像是早就知道你会来。',[['把信递给他「迟到了七年，还收吗？利息得算清」','他双手接过，指尖发抖。「收。等多久都收——不过债得你亲自讨。」',5,4,'sweet'],['藏进包里「没什么，路过；倒是你怎么知道我会来？」','他看着你的包，笑了笑没拆穿。「那陪我走一段？顺便对口供。」',2,0,'dodge'],['当面撕掉「过期了，现在重写得加筹码」','碎片落了一地。他蹲下，一片一片捡起来，抬头盯你：「撕得这么狠，是怕我留着当把柄？」',-2,2,'cold']]],
  ['他的回信','他说当年回过信，寄到你旧宿舍，被退回两次。信他还留着，问你要不要看。',[['「看。现在就看，少一个字算你赖账」','字迹青涩，最后一句是：等我考上，就去找你——没拆完的那半页还夹着你的旧门禁卡。',5,5,'sweet'],['「先欠着，我怕哭；哭花了妆你得赔」','「好。」他把信收好，顺手替你理了理发梢，「哭的时候，我在——也别想跑。」',3,2,'scene'],['「都过去了，别拿旧账哄我」','他点头，把信放回抽屉最里面，却没锁上：「那我留着当备忘。」',0,-2,'cold']]],
  ['同学聚会','老同学起哄你们当年的事，有人说他那时就喜欢你，全班都知道，就你不知道。',[['挽住他「现在知道了，全场都听见了」','起哄声里，他耳朵红透，却握紧了你的手，低声补了一句：「别想甩开。」',5,3,'sweet'],['笑而不语，看他怎么圆场','他替你挡了酒：「别闹她，她脸皮薄——不过今晚账单归我。」',3,2,'scene'],['起身离席，把酒杯扣在桌上','他追出来，雨里站了很久：「我又说错话了？那我罚站到你消气。」',-3,0,'cold']]],
  ['新的信','他写了封新信，没有邮票，亲手递来：「这次不寄了，当面给你。」',[['当面拆开读完，顺手折好收进贴身口袋','最后一句：余生请多指教。他看着你，等答案，喉结微动：「收了就不许退。」',6,5,'sweet'],['收下「回家慢慢看，写得不好要扣分」','「好。」他笑，耳根泛红，「这次我等得起，反正你跑不掉。」',3,3,'scene'],['退回去「我还没想好，先吊着你」','他收回信：「没关系，信和我都在——看你什么时候肯签收。」',-1,1,'dodge']]]]},
 accomplice:{name:'利益共犯',desc:'职场权力：共同的秘密把你们绑在一起，爱与利益难分。',open:'季度报表里有一笔对不上的账，只有你和他知道是谁动的手脚——而你恰好留了备份。',secret:'那笔账其实是替你挡的。',end:'倾向：共犯变共生，或利益散场。',init:{favor:4,trust:-4,need:6,jeal:4},chain:[
  ['对不上的账','他把报表推过来，声音很低：「这笔账，我们得一起圆。」',[['「圆。但你要告诉我全部，别留底牌」','他沉默片刻，把底牌一张张摊开，顺手锁了会议室门：「现在我们是一条绳上的了。」',4,4,'scene'],['「我什么都不知道，你自己掂量」','「好。」他收起报表，「那我一个人扛——不过你那份备份，别丢。」',0,-3,'cold'],['反将一军「你欠我一次，先预支」','他笑了：「记着。慢慢还——今晚先从加班陪我开始。」',3,0,'scene']]],
  ['审计进场','审计组明天进场，他连夜改了三版口径，凌晨发你：「对一下，别露馅。」',[['陪他对到天亮，顺手替他改掉破绽','天亮时他睡着在桌边，你替他盖了外套；他半梦半醒抓住你手腕：「别走。」',5,4,'sweet'],['只回「知道了」，把主动权留给自己','他回了个「嗯」，再没多说，却在早上把咖啡放到了你工位最显眼处。',0,-1,'cold'],['劝他自首止损，看他敢不敢赌','「你想让我进去？」他盯着你，半晌笑了，「行，听你的——但你得来探监。」',2,5,'scene']]],
  ['升职名额','只有一个名额，你们是竞争对手。名单公布前夜，他约你天台见。',[['「公平竞争，输赢都认；输了归我」','「好。」他碰了碰你的杯子，「输了请我吃饭——顺便认栽。」',3,4,'scene'],['主动退出竞争，把筹码压在他身上','他愣住：「你为了我？」风把话吹散了，他却扣住你手背没放。',4,2,'sweet'],['暗中使绊，拿回属于自己的那份','名单公布，你赢了。他看你的眼神凉了下去，却又在走廊低笑：「真狠。」',-4,-5,'cold']]],
  ['真相','原来那笔账是他替你挡的——你刚入职时签错的那份合同。',[['「为什么不早说？想让我欠你一辈子？」','「说了，你就不会留下了。」他说得很轻，耳根却有点热。',6,6,'sweet'],['把钱补上，两清「账结了，人呢？」','他收下钱：「两清？那感情也清一下——今晚别回各自住处。」',2,2,'scene'],['转身离开公司，不给他收尾的机会','电梯门合上前，他说：「我等你回来算账——钥匙还在我这儿。」',-2,0,'cold']]]]},
 oldlove:{name:'陌生的旧爱',desc:'破镜重圆：分手三年重逢，熟悉又陌生。',open:'雨夜便利店，他站在你常买的那排货架前，像三年前一样伸手拿了两份关东煮——你却没打算轻易放过他。',secret:'分手那天他其实回过头。',end:'倾向：破镜重圆，或彻底告别。',init:{favor:10,trust:-6,need:8,jeal:2},chain:[
  ['两份关东煮','他递来一份：「还是不要辣？」三年了，他还记得。',[['接过纸杯碰了碰他指节：「你也还是老样子，记性倒是没丢。」','你们站在屋檐下吃完，谁都没提从前，可他把伞柄大半都偏给了你。',4,2,'sweet'],['拿过辣酱包撕开：「我现在吃辣了，别再用老眼光算我。」','他一怔，笑了：「好，那我重新记——连你变心后的口味一起。」',3,1,'scene'],['绕开他走，鞋跟没在门垫上停一秒','雨幕里他的声音追上来：「伞拿着——别连旧账也丢在雨里。」',-2,0,'cold']]],
  ['旧物','搬家公司把他落下的箱子送错到你家，里面是你们的合照和没送出的戒指。',[['打电话让他来拿，把箱子直接抵在门缝边','他站在门口，看见戒指盒，半天没说话，喉结滚得发沉。',4,3,'scene'],['封死胶带把箱子寄回去，连单号都没留','快递签收那天，他发来消息：「都收到了，包括没说的话——你打算怎么赔？」',2,1,'dodge'],['打开戒指盒戴上试试，指节却微微发僵','尺寸刚好。你对着镜子，笑得有点难看，没来得及摘下来门铃就响了。',3,0,'scene']]],
  ['新欢传闻','朋友说他最近和一个女生走得很近，你心里像被针扎了一下。',[['直接问他，指尖却还扣着那张聚会照的边缘','「是同事。」他顿了顿，目光锁住你：「你吃醋了？那可算违规。」',4,3,'sweet'],['装作不在意，只把聊天记录置顶往下滑了一屏','他却主动解释了一整晚，连行程和定位都发你，像怕你真断联。',3,2,'scene'],['也去相亲，故意把座位选在落地窗边','相亲桌对面的人很好，你却一直看手机，直到余光瞥见门外熟悉的车影。',-2,-1,'cold']]],
  ['回头','他说分手那天他回过头，看见你上了别人的车——那其实是你哥。',[['扣住他的手腕：「那现在，还回头吗？别再半路撒手。」','他伸出手反握住你：「这次不走了——哪怕是你哥来拦。」',6,5,'sweet'],['把戒指盒推回他掌心：「错过就是错过，别拿旧账绑我。」','他点头：「好。那祝你幸福，是真心的——只是我大概还得缓很久。」',1,2,'scene'],['抱住他哭一场，额头抵着他锁骨不肯松','三年的话都化在眼泪里，他一下下拍你的背，低声哄你别再推开他。',5,4,'sweet']]]]},
 camera:{name:'镜头之外',desc:'娱乐圈地下恋：他的名字在热搜上，你的名字不能出现。',open:'他的新剧爆了，庆功宴照片里，你是角落里模糊的侧脸。',secret:'他早就准备好公开，只是怕你受伤。',end:'倾向：公开官宣，或退回幕后。',init:{favor:6,trust:0,need:6,jeal:8},chain:[
  ['模糊的侧脸','粉丝把照片放大了八百倍，问这个女生是谁。他发消息：「别看评论。」',[['回他截图：「我看了，没事——就是有点想把镜头砸了。」','他沉默很久：「委屈你了，今晚别再一个人待在酒店。」',4,3,'sweet'],['删掉所有社交动态，连头像也换成了黑框','他打来电话，声音发紧：「你别躲我，躲进暗处只会更疼。」',1,-2,'cold'],['开玩笑回一句：「要出道了，记得给我买热搜。」','他笑了，却笑得很勉强，指尖在键盘上删删改改好几遍。',2,0,'scene']]],
  ['绯闻女主','剧组炒CP，他和女主的合照挂了一天热搜。',[['等他解释，却把手机扣在枕头下没回消息','他凌晨收工就打来：「假的。真的是你——门外停着我的车。」',4,4,'sweet'],['冷战三天，连他的行程提醒都静音了','第四天他出现在你家楼下，帽子口罩捂得严严实实，像在等宣判。',0,0,'cold'],['去片场探班宣示主权，踩着场记牌走过去','全组都看见他牵你的手，热搜当晚就爆了，公关电话直接打炸。',5,2,'scene']]],
  ['经纪人的话','经纪人约你喝茶：「现在公开，他的事业就完了。」',[['推开杯子：「我等他站稳，但别拿我的名字当挡箭牌。」','经纪人叹气：「他也是这么跟我说的，说不能委屈你——可他快撑不住了。」',3,3,'scene'],['站起身留下一句：「那就分手吧，省得算账。」','他当晚就知道了，砸了庆功宴的酒杯，碎片溅到保安脚边。',-3,0,'cold'],['把录音笔放回包里：「让他自己选，我不管公关。」','他选了你。经纪人连夜写了三版声明，手抖得连字都敲错。',5,4,'sweet']]],
  ['官宣','颁奖礼上他拿了奖，致谢名单最后念了你的名字，全场哗然。',[['在台下哭着鼓掌，直到聚光灯打过来也不低头','镜头扫过来，你没有躲，他隔着人海朝你举了举奖杯。',6,5,'sweet'],['提前离场，高跟鞋在走廊敲出急促的拍子','他追到停车场：「我念了，你听见了吗？别再退回幕后。」',2,1,'dodge'],['发朋友圈官宣，顺手把访谈片段设为仅他可见','配图是那张模糊的侧脸，文案：是我——评论区瞬间炸穿。',6,4,'sweet']]]]},
 neighbor:{name:'亲密陌生人',desc:'邻居暧昧：隔着一堵墙，听得见彼此的生活。',open:'隔壁新搬来的人，半夜练琴，曲子是你最喜欢的那首。',secret:'他搬来这栋楼，是因为听说你住这里。',end:'倾向：敲开那扇门，或继续隔墙。',init:{favor:5,trust:2,need:3,jeal:0},chain:[
  ['隔墙的琴声','琴声停在最动人的地方，敲墙三下，像在问：听见了吗？',[['抬手敲回去三下，掌心贴着冰凉的墙面','那边安静了几秒，琴声重新响起，更温柔了，像在哄你别睡。',4,2,'sweet'],['贴张纸条在门上，只留了半个句号','第二天纸条下多了行字：谢谢，明晚继续——字迹压得很深。',3,2,'scene'],['戴上耳机睡觉，把音量推到最高','琴声还是漏进来，梦里都是那首曲子，醒来时墙面还留着余温。',0,0,'dodge']]],
  ['快递送错','他的快递送到你家，收件名写着你的名字——是他买给你的花。',[['抱着花去敲门，顺便把快递单扣在指缝里','他开门时耳根通红：「……被你发现了，进来坐坐？」',5,3,'sweet'],['把花插好，拍照发朋友圈，故意不屏蔽他','他秒赞，评论：花选得不错——下一秒门铃就响了。',3,1,'scene'],['退回快递柜，连花刺都没碰一下','晚上琴声没响，你失眠到天亮，走廊监控里多了一道久站的人影。',-2,-1,'cold']]],
  ['停电夜','整栋楼停电，他敲门借蜡烛，顺便带了两碗热汤。',[['请他进来一起吃，把门锁拨到防盗扣上','烛光里聊到半夜，原来你们听同一档电台，连作息都像共谋。',5,4,'sweet'],['只借蜡烛不留人，把门缝卡得死死的','他站在门口：「那……晚安。」脚步声很慢，却没回自己家。',1,0,'dodge'],['去他家蹭发电机，顺手看一眼他的书架','他家阳台正对你的窗，原来他一直看得见你的灯，连窗帘角度都熟。',4,2,'scene']]],
  ['搬走的传闻','物业说他租约到期要搬走，你站在他门口，手抬了三次没敲下去。',[['敲门按住门把：「别搬了，墙空了我会吵。」','门开了，他笑：「我续租了。就等你这句话——合同我都签好了。」',6,5,'sweet'],['留纸条：祝好，顺手把备用钥匙放回信箱','第二天纸条下回复：不好。没你，琴都不响了——钥匙我没还。',3,2,'scene'],['默默看着他搬，直到电梯门合上','最后一箱搬走时，他回头：「新地址，发你了——你逃不掉的。」',0,1,'cold']]]]},
 third:{name:'第三个人',desc:'多男主博弈：两个人同时走近，你的选择牵动所有人。',open:'同一天，两个人约你去同一个地方，时间只差半小时。',secret:'他们早就认识，还打过一个赌。',end:'倾向：选定一人，或谁都不选。',init:{favor:6,trust:0,need:4,jeal:10},chain:[
  ['两个邀约','一个约你看展，一个约你吃饭，地点在同一条街。',[['都去，时间错开，把行程表排成走钢丝','看展时心不在焉，吃饭时手机震个不停，两边的目光都在算账。',2,0,'scene'],['选先约的那个，直接发消息告知另一位','另一个回了句「好」，然后一整晚没消息，像在憋着更大的局。',3,1,'scene'],['都推掉，自己逛，故意绕开那条街','两个人在街角撞见彼此，你在对面奶茶店看得清清楚楚，局势变了。',1,2,'dodge']]],
  ['他们的赌','你无意听见：他们早就认识，还赌过谁先让你心动。',[['当面对质，把录音或酒杯重重放在桌上','两个人同时沉默。先开口的说：「赌是真的，心动也是——现在归你定。」',2,3,'scene'],['装作不知道，暗中观察他们递眼色的频率','越观察越心惊：他们连你的喜好都共享，像早就联手设了套。',0,0,'dodge'],['拉黑两个，顺便把定位权限全关掉','三天后，两个人轮流出现在你楼下，连保安都分不清谁先到。',-2,1,'cold']]],
  ['修罗场','朋友局上两个人一左一右给你夹菜，桌上安静得可怕。',[['把菜分给朋友们，顺手把两双公筷都扣在盘边','笑声打破僵局，两个人对视一眼，都笑了，笑意却带着较劲。',3,2,'scene'],['吃左边那份，咽下去时还看了一眼右边','右边那位放下筷子，提前离席，临走前把账单替你结了。',3,-1,'scene'],['起身离席，把外套搭在椅背上不带走','两个人同时追出来，在门口互相让路，谁都不肯让你一个人走。',0,1,'cold']]],
  ['选择','他们说：你选谁，另一个就退出，绝不纠缠。',[['选心动对象，扣住他的指节不放','另一个笑着祝福，转身时肩膀垮了下去，像输掉了整盘棋。',6,4,'sweet'],['谁都不选，把筹码推回桌心','「我的人生不是奖品。」两个人愣住，然后都笑了，局势彻底失控。',4,5,'scene'],['「再给我点时间」，指尖却没离开任何一边','「好。」异口同声。这次没人赌，可空气里全是未完的债。',2,2,'dodge']]]]}
}
const FREE67=[
 ['life','家里','周末大扫除翻出旧照片，角落里那张没寄出的明信片还夹在书页里。'],['work','公司','项目顺利收尾，同事请你喝奶茶，杯套上却多了一行陌生字迹。'],
 ['friend','咖啡馆','朋友约你吐槽近况，笑到肚子疼，抬眼却撞见窗外熟悉的背影。'],['rain','江边','雨后江边空气清冽，你慢慢走了一圈，身后脚步声始终隔着半臂。'],
 ['study','图书馆','在图书馆坐了一下午，心里很静，直到合上书听见对面轻响。'],['food','夜市','夜市新摊子排长队，味道对得起等待，有人替你把最后一串留到了队尾。'],
 ['music','唱片店','淘到一张绝版唱片，老板说你有眼光，唱针落下时像旧梦重演。'],['sport','江边','晨跑遇见熟人，互相打了招呼，擦肩时风里还残留着熟悉的气息。'],
 ['family','家里','妈妈打来电话，聊了半小时家常，挂断后你盯着门锁发了会儿呆。'],['trip','火车站','临时起意去邻市转了一圈，当天往返，检票口却像有人刚离开。'],
 ['shop','商场','试到一件很衬你的裙子，决定奖励自己，试衣镜外多了一道停驻的影子。'],['night','天台','天台看星星，城市灯火像倒过来的海，风里混着谁没说出口的靠近。']]
let script67Mode='pick',script67Id='lost'
function setScript67Mode(m){script67Mode=m;if(typeof setupRoll==='function')setupRoll()}
function setScript67Id(id){script67Id=id;script67Mode='pick';if(typeof setupRoll==='function')setupRoll()}
function script67Cross(){let s=null;try{s=read('script67')}catch{};if(!s||typeof s!=='object')s={seen:{},scripts:{}};s.seen??={};s.scripts??={};return s}
function script67SaveCross(s){try{save('script67',s)}catch{}}
function script67CreateHtml(){
 let cross=script67Cross()
 let modes=[['pick','指定剧本'],['random','随机剧本'],['free','自由人生']]
 let html='<div class="ach66create s67create"><b>剧情剧本</b><small>与身份、背景解耦。指定一部、随机抽一部，或自由人生不强制主线，由生活与感情触发事件。已体验剧本会标注，随机优先未体验。</small>'+
  '<div class="row castBar" style="flex-wrap:wrap">'+modes.map(([m,t])=>'<button type="button" style="white-space:nowrap;width:auto;min-width:76px;padding:0 12px" aria-pressed="'+(script67Mode===m)+'" onclick="setScript67Mode(\''+m+'\')">'+t+'</button>').join('')+'</div>'
 if(script67Mode==='pick'){
  html+='<div class="s67grid">'+Object.entries(SCRIPTS67).map(([id,s])=>'<button type="button" class="s67card" aria-pressed="'+(script67Id===id)+'" onclick="setScript67Id(\''+id+'\')"><b>'+esc(s.name)+(cross.scripts[id]?' · 已体验':'')+'</b><small>'+esc(s.desc)+'</small><small>'+esc(s.end)+'</small></button>').join('')+'</div>'
 }else if(script67Mode==='random'){
  html+='<small>开局随机抽取，优先你没体验过的剧本，抽中后在档案里能看到是哪一部。</small>'
 }else{
  html+='<small>自由人生：没有强制主线，日子由你的生活、事业与感情选择触发事件，结局照常判定。</small>'
 }
 return html+'</div>'
}
function script67State(){
 if(!g?.arc)return null
 g.arc.script67??={id:'lost',mode:'pick',stage:0,nextDay:0,done:false,flags:[],seen:{},themeDay:{},placeStreak:{place:'',n:0},applied:false,pending:false}
 return g.arc.script67
}
// 防重复调度：单存档不重复、相似主题间隔3天、同地点不连超2天（连续链除外）、跨周目优先未体验
function script67Pick(pool,st){
 let cross=script67Cross()
 let cand=pool.filter(e=>!st.seen[e.id])
 cand=cand.filter(e=>g.t-(st.themeDay[e.theme]??-99)>=3)
 cand=cand.filter(e=>!(st.placeStreak.place===e.place&&st.placeStreak.n>=2))
 if(!cand.length)cand=pool.filter(e=>!st.seen[e.id])
 if(!cand.length)return null
 cand.sort((a,b)=>(cross.seen[a.id]||0)-(cross.seen[b.id]||0))
 return cand[0]
}
function script67Record(st,e){
 st.seen[e.id]=g.t;st.themeDay[e.theme]=g.t
 if(st.placeStreak.place===e.place)st.placeStreak.n++;else st.placeStreak={place:e.place,n:1}
 let cross=script67Cross();cross.seen[e.id]=(cross.seen[e.id]||0)+1;script67SaveCross(cross)
}
function script67Apply(){
 let st=script67State();if(!st||st.applied)return
 st.applied=true
 if((g.t||0)>1){st.id='lost';st.mode='pick';st.done=true;return} // 旧档默认原主线，不改数值
 let id=script67Id
 if(script67Mode==='free')id='free'
 else if(script67Mode==='random'){
  let cross=script67Cross(),ids=Object.keys(SCRIPTS67)
  let fresh=ids.filter(x=>!cross.scripts[x])
  let pool=fresh.length?fresh:ids
  id=pool[Math.floor(Math.random()*pool.length)]
 }
 st.id=id;st.mode=script67Mode;st.stage=0;st.nextDay=(g.t||1)+2;st.done=id==='lost'
 let cross=script67Cross();if(id!=='free')cross.scripts[id]=(cross.scripts[id]||0)+1;script67SaveCross(cross)
 let s=SCRIPTS67[id]
 if(s){
  try{
   let links=town().links,r=g.arc.roles[0]
   if(links[0]){links[0][0]=Math.max(0,Math.min(100,links[0][0]+s.init.favor));links[0][2]=Math.max(0,Math.min(100,(links[0][2]||0)+s.init.jeal))}
   if(r){r.trust=Math.max(0,Math.min(100,(r.trust||50)+s.init.trust));r.need=Math.max(0,Math.min(100,(r.need||30)+s.init.need))}
  }catch{}
  if(typeof cityNote==='function')cityNote('剧本《'+s.name+'》：'+s.open)
 }else if(typeof cityNote==='function')cityNote('自由人生：没有剧本，日子由你自己过。')
}
function script67Gap(){let s=g.arc.span||32;return s<=14?2:s<=32?3:s<=71?5:8}
function script67Tick(){
 let st=script67State();if(!st||st.pending||!g.t)return
 if(st.id==='free'){
  if(g.t<(st.nextDay||0))return
  let pool=FREE67.map(([theme,place,text],i)=>({id:'free'+i,theme,place,text}))
  let e=script67Pick(pool,st);if(!e)return
  st.pending=true;st.freeEvent=e
  pop('自由人生 · '+e.place,'<p>'+esc(e.text)+'</p><small>没有主线催你，这就是生活本身。</small>'+
   cityButton('好好享受这一刻','script67FreeChoose(0)')+cityButton('记进手记','script67FreeChoose(1)')+cityButton('分享给在意的人','script67FreeChoose(2)')+cityButton('稍后再说','script67Later()'))
  return
 }
 let s=SCRIPTS67[st.id];if(!s?.chain||st.done||st.stage>=s.chain.length)return
 if(g.t<(st.nextDay||0))return
 let [title,line,opts]=s.chain[st.stage]
 st.pending=true
 pop('剧本《'+s.name+'》· '+title+'（'+(st.stage+1)+'/'+s.chain.length+'）',
  '<p>'+esc(line)+'</p><small>伏笔：'+esc(s.secret)+'</small>'+
  opts.map((o,i)=>cityButton(o[0],'script67Choose('+i+')')).join('')+cityButton('稍后再说','script67Later()'))
}
function script67Later(){let st=script67State();if(st){st.pending=false;st.nextDay=g.t+1}if(typeof closePop==='function')closePop();else if(typeof lobby==='function')lobby()}
function script67Choose(k){
 let st=script67State(),s=SCRIPTS67[st.id];if(!s?.chain)return
 let [title,,opts]=s.chain[st.stage],o=opts[k];if(!o)return
 st.pending=false
 script67Record(st,{id:st.id+st.stage,theme:st.id,place:title})
 st.flags.push(o[4]);st.stage++;st.nextDay=g.t+script67Gap()
 if(st.stage>=s.chain.length)st.done=true
 try{
  let links=town().links,r=g.arc.roles[0]
  if(links[0])links[0][0]=Math.max(0,Math.min(100,links[0][0]+o[2]))
  if(r)r.trust=Math.max(0,Math.min(100,(r.trust||50)+o[3]))
  if(typeof tagMemory==='function')tagMemory(0,o[4],'《'+s.name+'》·'+title+'：'+o[0],2)
  if(typeof cityNote==='function')cityNote('《'+s.name+'》'+title+'：'+o[1],0)
 }catch{}
 pop('剧本《'+s.name+'》· '+title,'<p>'+esc(o[1])+'</p><small>'+(st.done?esc(s.end):'故事还在继续，几天后会有下一幕。')+'</small>'+cityButton('继续过日子','script67Later()'))
}
function script67FreeChoose(k){
 let st=script67State(),e=st.freeEvent;if(!e)return
 st.pending=false;st.nextDay=g.t+script67Gap()
 script67Record(st,e)
 let after=['你把这一刻认真过完，心里很满。','你写进手记，字里行间都是自己。','你分享出去，很快收到回复，心里一暖。'][k]
 try{
  if(typeof daily==='function')daily().mood=Math.min(100,(daily().mood||80)+3)
  if(k===2){let links=town().links;if(links[0])links[0][0]=Math.min(100,links[0][0]+2)}
  if(typeof cityNote==='function')cityNote(e.text+' '+after)
 }catch{}
 pop('自由人生','<p>'+esc(after)+'</p>'+cityButton('继续过日子','script67Later()'))
}
if(typeof castControls32==='function'){
 const s67OrigCast=castControls32
 castControls32=function(){return s67OrigCast()+script67CreateHtml()}
}
const s67OrigPop=pop
pop=function(t,h,music,bare){
 try{
  if(t==='主控档案'&&typeof h==='string'&&!h.includes('script67Card')&&g?.arc){
   let st=script67State(),s=SCRIPTS67[st.id]
   let card='<div class="s64card" id="script67Card"><b>剧情剧本</b><span class="s64word">'+esc(s?s.name:'自由人生')+'</span><small>'+esc(s?s.desc+' '+s.end:'不强制主线，由生活与感情触发事件。')+(s?.chain&&!st.done?' · 已推进 '+st.stage+'/'+s.chain.length+' 幕':'')+'</small></div>'
   h=h.replace('<h3>我的情绪</h3>',card+'<h3>我的情绪</h3>')
  }
 }catch{}
 return s67OrigPop(t,h,music,bare)
}
const s67OrigLobby=lobby
lobby=function(){
 let r=s67OrigLobby()
 try{script67Apply();script67Tick()}catch{}
 return r
}
// V67 作者三项：朋友圈保滚动、封面裁剪（CSS）、创建随机键
function mom67ScrollSave(){
 let els=[...document.querySelectorAll('.phoneAppContent,.wxPage,.phoneScreen,dialog,main,#app')]
 let el=els.filter(e=>e.scrollTop>0).sort((a,b)=>b.scrollTop-a.scrollTop)[0]
 return {el,top:el?el.scrollTop:window.scrollY}
}
function mom67ScrollRestore(s){
 if(!s)return
 let apply=()=>{try{if(s.el&&document.contains(s.el))s.el.scrollTop=s.top;
  document.querySelectorAll('.phoneAppContent,.wxPage,.phoneScreen,dialog,main,#app').forEach(e=>{if(e.scrollHeight>e.clientHeight)e.scrollTop=Math.min(s.top,e.scrollHeight-e.clientHeight)});
  window.scrollTo(0,s.top)}catch{}}
 requestAnimationFrame(apply);setTimeout(apply,60);setTimeout(apply,180)
}
// V68：朋友圈已改单条局部更新（moments51.js mom51RefreshPost），旧整页保滚动包装移除，避免恢复逻辑干扰
function roll67Fields(list){for(let k of list){try{if(document.getElementById(k))rollOne(k)}catch{}}}
function roll67Face(){let ids=Array.from({length:femaleCount},(_,i)=>i).filter(i=>i!==faceID&&!occupied('女',i,-1,false));if(ids.length)setFace(ids[Math.floor(Math.random()*ids.length)],false)}
function roll67Bg(){try{pickSetting(Math.floor(Math.random()*25))}catch{}}
function roll67Script(){let ids=Object.keys(SCRIPTS67);setScript67Id(ids[Math.floor(Math.random()*ids.length)])}
function roll67Person(who){
 if(who==='me'){roll67Face();roll67Fields(['me','age','job','look','face','inner','att','past','other'])}
 else if(who==='him'){roll67Fields(['him','hage','role','nature','ha','call','nick'])}
 else if(String(who).startsWith('extra')){let j=+String(who).slice(5);roll67Fields(['extraName'+j,'extraAge'+j,'extraJob'+j,'extraTone'+j,'extraStyle'+j,'extraTie'+j,'extraType'+j])}
 else{let j=+who;for(let z=0;z<6;z++)roll67Fields(['n'+j+z]);roll67Fields(['rAge32'+j,'rStyle32'+j])}
 try{updateAges();syncPortraits()}catch{}
}
function roll67All(){
 roll67Bg();roll67Script();roll67Person('me');roll67Person('him')
 for(let j=0;j<(typeof countNPC!=='undefined'?countNPC:1);j++)roll67Person(j)
 try{rollGroup('types');rollGroup('why')}catch{}
 let n=document.getElementById('rollNote');if(n)n.textContent='已一键随机全部人物与剧本背景。单格骰子只改该格，人物总随机只改该人物。'
}
// V72 作者拍板：删独立「随机」大面板，骰子移到各区块标题最右端；每格小骰子保留，全局随机只留底部「随机生成档案」。
function roll72Inject(){
 document.querySelectorAll('h2,h3,summary,.s67create>b').forEach(h=>{
  if(h.querySelector('.die72'))return
  let t=h.textContent.trim(),fn=null,label=''
  if(t.startsWith('你的角色')){fn="roll67Person('me')";label='主控全部'}
  else if(t.startsWith('心动对象一')){fn="roll67Person('him')";label='心动对象一全部'}
  else if(t.startsWith('心动对象二')){fn="roll67Person('extra0')";label='心动对象二全部'}
  else if(t.startsWith('心动对象三')){fn="roll67Person('extra1')";label='心动对象三全部'}
  else if(/^嫉妒对象\s*([ABC])$/.test(t)){let L=t.match(/([ABC])$/)[1];fn='roll67Person('+'ABC'.indexOf(L)+')';label='嫉妒对象'+L+'全部'}
  else if(t.startsWith('选择你们的世界')){fn='roll67Bg()';label='背景'}
  else if(t.startsWith('剧情剧本')){fn='roll67Script()';label='剧本'}
  if(!fn)return
  h.style.display='flex';h.style.alignItems='center';h.style.justifyContent='space-between';h.style.gap='12px'
  h.insertAdjacentHTML('beforeend','<button type="button" class="die72" title="随机'+label+'" aria-label="随机'+label+'" style="flex:none;width:34px;height:34px;padding:0;border-radius:50%;font-size:17px;line-height:1;cursor:pointer" onclick="event.preventDefault();event.stopPropagation();'+fn+'">🎲</button>')
 })
}
if(typeof setupRoll==='function'){const roll72OrigSetup=setupRoll;setupRoll=function(){let r=roll72OrigSetup();try{roll72Inject()}catch{}return r}}
if(typeof baseWorld==='function'){const roll72OrigBase=baseWorld;baseWorld=function(i){let r=roll72OrigBase(i);try{roll72Inject()}catch{}return r}}

// V74：心动对象二/三标题由 drawExtras32 在注入后绘制，绘制后补骰子与一/嫉妒ABC一致
if(typeof drawExtras32==='function'){const roll74OrigDraw=drawExtras32;drawExtras32=function(){let r=roll74OrigDraw();try{roll72Inject()}catch{}return r}}
