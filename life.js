// 首次载入旧存档时保留原有款项，不按新价追扣。
const goods=[
 ['黑绒颈链',0,1,0,'贴合锁骨的一道暗线，像无声划出的边界。'],['月光耳坠',880,0,1,'玻璃晃出冷银。他低头替你摸了半晌耳背，耳堵其实早捏在掌心。'],
 ['蔷薇胸针',1280,4,2,'刺尖勾住袖口。各自往后撤半步，反倒被那根线拽得更紧。'],
 ['星轨手链',1690,8,2,'链扣磕响杯沿。对面用指节回敲两下，像在偷对暗号。'],
 ['细框眼镜',1050,2,1,'镜片隔开一半情绪，看人时却更像在审账。'],['黑曜石戒指',1890,3,2,'冷硬的戒面压在指根，抬手谈条件时格外有分量。'],['白茶香水',1390,1,2,'转过街角，他忽然刹步：「刚撞见这股味，就知道你到了。」'],
 ['复古腕表',2150,7,2,'秒针走得克制，赴约迟到三分钟也像你算准的节拍。'],['雾蓝衬衫',1480,4,1,'领口扣到第二颗，留出足够让人猜你底牌的余地。'],['露背缎面裙',2880,1,2,'风掀开下摆，你想起试衣间那张没发出的图；有人低声说，今晚的色很衬你。'],
 ['灰调西装',2580,7,2,'肩线利落，坐下时不必迁就谁的视线。'],['芭蕾练功服',1620,5,2,'收腰勾出核心线条，每一次转身都像在试探重心。'],['晨跑套装',1380,6,2,'风吹过汗意，先把体能拉满，再谈别的。'],['云朵针织衫',1580,0,1,'软糯却不塌肩，靠近时才露出一截冷感。'],['长款风衣',3290,0,2,'衣兜多出颗糖，剥开锡纸，背面写着今晚碰面的钟点。'],
 ['学院短外套',2280,2,2,'下摆卡在腰际，清爽得像随时能抽身。'],['夜色连身裤',2480,3,2,'一气呵成的剪裁，进场就占了半数目光。'],['流苏舞裙',3150,5,2,'步伐一偏，流苏扫过小腿，连停顿都带钩子。']
]
goods.push(['星屑钻石耳夹',26800,0,2,'暗场里跳出一点碎芒，有人压声问：今晚算什么日子？'],['浮光翡翠手镯',68800,4,2,'玉色沉润，抬手挡酒时连沉默都像裁决。'],['月相珠宝腕表',138000,1,2,'两块表差了三分钟，干脆把这局多拖三分钟。'],['绸光高定长裙',39800,1,2,'反光随呼吸起伏，不用开口也像在主导场域。'],['雪松定制套装',88000,7,2,'木质尾调混着挺括面料，谈判桌上先赢一半。'],['银线刺绣礼服',168000,0,2,'银丝掠过舞池逐朵亮起，开场那支舞自然归你定。'])
function isDress25(j){return j>=8&&j<18||j>=21}
const techniques=['审美','表达','研究','谈判','沟通','创作','运动','执行','观察']
const courses=['个人色彩诊断','声音表现课','逻辑推理研修','博弈策略课','冲突调解工作坊','舞台即兴课','力量训练营','专注力训练','自然观察课']
const elixirs=['凝露丸','含香丹','明心丹','玲珑丸','解语丹','灵音丹','元气丸','定神丹','流星丹']
const courseDesc143=["拆解冷暖与明度，让每一套出场都像算准了光影。", "练胸腔共鸣与留白，一句轻声也能压住整间屋子。", "从错漏时间线里揪出谎言，比追问更让人发毛。", "先看底线再出牌，把情绪留在牌桌之外。", "不急着息事宁人，学会在拉扯里保住自己的筹码。", "把突发状况顺成台词，临场改写剧本。", "耐力与爆发兼修，抽身或扛事都不虚。", "砍掉杂念，把定下的事闭环。", "盯紧微表情与动线，细节自己会招供。"]
const elixirDesc143=["清凉入喉，熬夜后的气色也能稳住锋芒。", "润喉降噪，开口前先夺走一半注意。", "脑雾退散，断案与算账都快半拍。", "舌尖带刺却不失体面，进退由己。", "听懂弦外之音，也留好抽身台阶。", "灵感起势，连沉默都像在谱曲。", "迅速回血，连轴转也不掉链子。", "压住心悸，拍板时手不抖。", "眼底掠过微光，谁在撒谎一眼看穿。"]
function life(p=g){
 let z=town(p)
 if(!z.life){
 let job=p.job||'',study=/学生|在读|本科生|研究生|硕士生|博士生|[大研博][一二三四五1-5]/.test(job)
 let work=/职员|兼职|实习|上班|工程师|设计师|演员|专员|老师|教师|助教|辅导员|讲师|副教授|雇员|公司|助理|员工|经理/.test(job)
 let student=study&&!work
 z.life={student,dual:(study&&work)||!!z.students[0],rank:0,xp:0,work:0,points:skills.map(()=>0),ledger:[],last:0,paid:Math.floor((Math.max(1,p.t)-1)/30),costume:-1,opening:p.t>1||p.done||p.log.length||z.book.length?3280:100000}
 let l=z.life
 if(l.opening===3280)z.cash-=(p.rose?.owned||[]).reduce((s,i)=>s+([0,360,580,820][i]||0),0)
 }
 migrate31(p,z.life)
 return z.life
}
function post(amount,label){
 let l=life();town().cash+=amount;l.ledger.unshift({day:today(),amount,label});l.ledger=l.ledger.slice(0,150)
 if(typeof document!=='undefined')document.querySelectorAll('[data-balance],.wallet34 strong').forEach(el=>el.textContent=money(balance()))
}
function assignment(){
 if(daily().out)return "招聘中心"
 let l=life()
 return l.student?'青梧大学':/小学老师/.test(g.job)?'青梧小学':/中学老师/.test(g.job)?'青梧中学':(typeof teacher86Of==='function'&&teacher86Of(g.job))?'青梧大学':/烘焙|面包|甜点/.test(g.job)?'烘焙工作室':/演员|歌手|设计|摄影|插画|模特|舞|编剧|艺术|导演|乐手|作家|创作|主播/.test(g.job)?'个人工作室':'公司'
}
function balance(){let l=life();return l.opening+town().cash}
function walletCity(msg=''){
 let l=life()
 pop('钱包 · '+money(balance()),(msg?'<div class="note" role="alert">'+esc(msg)+'</div>':'')+walletPanel34()+wages25()+cityButton('投资理财','invest70()')+cityButton('我的副业 / 创业','biz70()')+cityButton('查看学业与职业','career()')+cityButton('返回手机','mobile()')+l.ledger.map(x=>'<div class="line">第 '+x.day+' 天　'+esc(x.label)+'　'+(x.amount>0?'+':'−')+'¥'+Math.abs(x.amount)+'</div>').join(''))
}
function permanent(i){return Math.min(100,town().base[i]+bonus(g.job,i)+town().gain[i])}
function outfit(){return [g.rose?.wear||0,life().costume].filter(x=>x>=0)}
function valueAt(i){return Math.min(100,permanent(i)+homeBoost()+outfit().reduce((v,x)=>v+(goods[x]?.[2]===i?goods[x][3]:0),0))}
function grow(i,n,skill=0){
 let l=life(),v=permanent(i),inc=Math.min(n,100-v)
 town().gain[i]+=inc;l.points[i]+=skill
 return skills[i]+(inc?' +'+inc:' 已满')+(skill?' · '+techniques[i]+'技能 +'+skill:'')
}
function career(){
 if(resting())return hospital()
 if(daily().out)return hiring()
 let l=life()
 pop(assignment(),schoolPanel31()+'<p>'+esc(g.job)+' · '+jobTitle()+'　'+incomeLine30()+'</p><small>周一至周五在大厅或本页打卡，上课和工位出勤各需 1 行动点，对应经验 +5。兼职不算出勤。</small>'+bonusPanel34()+careerStatus()+
  promotionView()+careerDrills()+personalMenu()+'<h3>职业技能</h3><div class="nine">'+techniques.map((s,j)=>'<span>'+s+' '+l.points[j]+'</span>').join('')+'</div><p>'+assetName('flat')+'　/　'+assetName('car')+'</p>'+assetButtons()+calendarButton()+cityButton('我的副业 / 创业','biz70()')+cityButton('查看钱包','walletCity()')+cityButton('查看兼职','jobsBoard()')+cityButton('返回地图','cityMap()'),score37.cue(l.student?'spring':'city',l.student?'':'午后'))
}
function shop(tab=0){
 let l=life(),owned=g.rose.owned
 pop(tab===2?'随身衣橱':'雾川选品',(tab===2?'':assetButtons()+cityButton('私会礼物','itemShop25()'))+'<p>余额 ¥'+balance()+(tab===2?'':'　'+esc(outfit().map(j=>goods[j][0]).join(' · ')))+'</p><div class="row">'+['饰品','服装','衣柜','成长商店'].map((s,j)=>'<button aria-pressed="'+(tab===j)+'" onclick="'+(j===3?'training(true)':'shop('+j+')')+'">'+s+'</button>').join('')+'</div><small>可同戴饰品与服装各一；卸下即撤加成。带故事的单品首赴约触发。</small><div class="catalog">'+goods.map(([name,price,i,n,story],j)=>{
 let own=owned.includes(j),used=outfit().includes(j)
 if(tab===2?!own:tab!==Number(isDress25(j)))return ''
 return '<div class="note"><b>'+name+'</b><p>'+ (n?skills[i]+' +'+n:'初始款')+(story?' · 专属故事':'')+'</p>'+cityButton(used?(j?'换下':'已佩戴'):own?'穿戴':balance()<price?'余额不足 · ¥'+price:'购买并穿戴 ¥'+price,'dress('+j+','+tab+')',used&&!j||!own&&balance()<price||g.end!=null)+'</div>'
 }).join('')+'</div>',null,true)
}
function dress(j,tab){
 let l=life(),r=g.rose,[name,price]=goods[j]
 if(town().pending||g.end!=null)return
 if(!r.owned.includes(j)&&balance()<price||!effort(2,0,true))return
 if(!r.owned.includes(j)){
 if(balance()<price)return
 post(-price,name);r.owned.push(j);cityNote('购入'+name+' −¥'+price)
 }
 if(isDress25(j))l.costume=l.costume===j?-1:j
 else r.wear=r.wear===j?0:j
 lobby();shop(tab)
}
function garmentStory(){
 let l=life(),seen=(l.worn??=[])
 let j=outfit().find(j=>goods[j][4]&&!seen.includes(j))
 if(j==null)return ''
 seen.push(j);return '\n'+goods[j][0]+' · '+goods[j][4]
}
function training(store=false,tab=0){
 if(resting()&&(!store||!tab))return hospital()
 currentRose=4
 let list=tab?elixirs:courses
 pop(store?'成长商店':'个人养成','<p>'+(store?'余额 ¥'+balance():'活动点 '+g.ap)+'</p>'+(store?'<div class="row"><button onclick="training(true)">课程</button><button onclick="training(true,1)">丹药</button><button onclick="shop()">百货</button></div>':'')+'<small>'+(store?'课程 +4 属性 / +2 技能，丹药 +2 属性；共享每日限额。':'自主练习加 3 点属性、2 点技能。满属性也能练技能。')+' 每项每天一次。</small><div class="catalog">'+skills.map((s,i)=>{
 let price=store?(tab?1280:680)+i*20:0,used=town().trained[i+9*Number(store)]===g.t
 return '<div class="note"><b>'+(store?list[i]:techniques[i]+'练习')+'</b>'+(store?'<small>'+(tab?elixirDesc143:courseDesc143)[i]+'</small>':'')+'<p>'+s+' '+valueAt(i)+(valueAt(i)!==permanent(i)?'（'+permanent(i)+'）':'')+(store?'':' · 耗 1 点')+'</p>'+cityButton(used?'今日已完成':store?'¥'+price+' · 体力 −2 · '+s+' +'+Math.min(100-permanent(i),tab?2:4)+(tab?'':' · '+techniques[i]+' +2'):'练习','train('+[i,store,tab]+')',g.done||used||tab&&permanent(i)>=100||(store?balance()<price:!g.ap))+'</div>'
 }).join('')+'</div>'+(store?'':cityButton('自习室阅读 · 学识 +'+Math.max(0,Math.min(4,100-daily().knowledge))+' · 表达 +2 · 1 点 · 体力 −4','houseAct(2,0)',g.done||!g.ap)+cityButton('成长商店','training(true)')+cityButton('学业与职业','career()')+activityButton(2)+activityButton(0)),null,true)
}
function train(i,store=false,tab=0){
 let z=town(),a=i+9*Number(store),price=store?(tab?1280:680)+i*20:0
 if(g.done||z.pending||z.trained[a]===g.t||tab&&permanent(i)>=100||(store?balance()<price:!g.ap))return
 let name=store?(tab?elixirs:courses)[i]:techniques[i]+'练习'
 if(!effort(store?2:6,0,store&&!!tab))return
 if(store)post(-price,name);else g.ap--
 z.trained[a]=g.t
 cityNote(name+(price?' −¥'+price:' −1 点')+' · '+grow(i,tab?2:store?4:3,tab?0:2));questDone(3)
 lobby();training(store,tab)
}
// 25 种背景，每行对应三个可独立参与的项目。
const contexts=[
'查阅校史|你在毕业照背面发现一份被遗忘的社团名单，顺着名字找回了失散的手稿。|模拟答辩|老师追问最薄弱的一页。你合上讲稿，用自己跑过的案例解释清楚。|图书助管|一批书贴错索书号，你赶在闭馆前把它们送回原架。',
'探索旧巷|导航尽头是一家只开半天的早茶铺。老板在餐巾纸上画了条近路。|街拍课|你等了三个红灯，终于拍到玻璃里两辆车擦肩的瞬间。|市集摊主|风吹乱价签，你用粉笔把今日菜单写在桌面，反而排起了队。',
'旁听围读|同一句台词换了三个人读，你第一次听出最后一个停顿里的恶意。|镜头实训|红灯一亮你就忘了台词。导演留下的偏偏是这几秒空白。|临时场记|两条镜头里杯子的位置变了，你在撤景前叫住了道具师。',
'旁听例会|两份交付清单日期不同。你翻出往来邮件，截住了一次无效返工。|提案演练|对方把预算砍掉一半。你划掉装饰页，留下唯一能落地的方案。|项目助理|报表里的合计差了一行。你找到了被隐藏的退款记录。',
'探访后台|旧拨片夹在谱架里，背面刻着乐团第一次巡演的城市。|编排安可曲|鼓手提议空出两拍。观众在彩排厅外接上副歌。|整理巡演器材|你重新编号每一根线，开场前找回失声的返听。',
'观摩训练赛|你发现队员每次失误都发生在同一个视野盲区。|战术推演|你把最后一波团战倒回去，改用牵制，终于保住了高地。|赛事记录员|暂停席少记了一次换人。你找出录像时间戳补齐记录。',
'潮池观察|潮水退去，寄居蟹拖着一只粉色的壳钻进石缝。|水下摄影课|教练带你在浅水练习，光斑正好落在镜头中央。|潜店接待|两个团都订了同一时段。你核对预约单，安排错峰出海。',
'雪场踏勘|缆车上望下去，昨夜的风在雪面写满细纹。|转弯训练|你终于不再盯着板尖，顺着教练的手势滑过最后一面旗。|雪具登记|一双刻了名字的雪鞋被放错架，你在末班车前追回了失主。',
'看匠人开窑|釉色从灰变成青，师傅笑着让你摸杯底那道小裂痕。|修补手作课|碎片合拢的最后一刻，你决定留下那条金线。|工坊包装|你改用交错纸托，终于让整套薄瓷安稳装箱。',
'甲板观星|远处的灯塔每隔十秒闪两下，正好够你认出北斗。|海上礼仪课|临时换桌时你用一句玩笑化解了两家人的尴尬。|邮轮翻译|你画出换乘码头的位置，让走散的祖孙赶上了接驳车。',
'参观维修区|你在一排旧轮胎中认出上一场雨战留下的磨痕。|模拟器训练|提前一点松开油门，你的圈速第一次快过基准线。|计时助理|计时表多出一圈，你对照进站录像修正了成绩。',
'观察康复区|那只总缩在角落的鸟，今天第一次站上了高枝。|科普讲解课|你把迁徙路线画成一串脚印，孩子们跟着走到了终点。|领养回访|你耐心听完一段语音，替新主人约好了复查时间。',
'旁听夜播|匿名听众点了一首没有歌词的歌，说想给今晚留点空白。|录制片头|你把气口放慢一拍。耳机里终于传来导播的掌声。|听众热线|来电的人一路沉默。你没有挂断，直到那端说出第一句话。',
'参观展舱|你对照冰芯照片，读出几十年前一次罕见的降雪。|气象读图课|两条曲线看似冲突，你查到其中一台仪器慢了十分钟。|整理观测档案|你给褪色的记录补上编号，接回中断的时间线。',
'观摩联排|一排舞者同时停住，你终于看懂镜墙里多出的那个空位。|双人舞课|你放下数拍的习惯，第一次靠呼吸跟上搭档。|排练助理|地板标记被擦掉，你照着昨天的录像重新贴好。',
'看定线示范|两种颜色在高处交叉，定线员指给你看藏起来的最后一块岩点。|抱石体验|你换了支撑脚，终于够到那块蓝色岩点。|前台排班|周末体验组临时加人，你重新排出三轮空档。',
'参观穹顶|红光熄掉以后，第一颗星从狭窄的天窗露出来。|星轨合成课|几十张照片叠到一起，城市的光终于让出一片天空。|夜场讲解|小朋友问星星会不会迟到。你借手电筒演示光走过的路。',
'翻旧书|书页里压着一张旧船票，背面写着书店以前的地址。|独立出版课|你删掉序言，改让一张海岸地图作第一页。|书店值班|最后一位客人只记得封面的蓝。你从退货箱里找到了那本书。',
'看公开训练|冰面布满细碎的弧线，唯独中间留着一条笔直的路。|滑行基础课|教练扶你站稳。你沿挡板滑完了第一个完整的圈。|音乐剪辑|你把鼓点向后挪了半秒，落冰终于踩在重音上。',
'看片会|镜头外传来一声笑，本来要删的空镜成了最动人的结尾。|声音采集课|你把话筒藏在窗下，录到老街醒来时的第一声吆喝。|字幕校对|方言里那个地名一直听不清，你找来当地人补上了字。',
'旁听庭审|证人说的时间对不上。你在笔记里圈出了那段空白。|交叉询问课|你放弃长篇陈述，用一张收据让模拟证人改了口。|整理卷宗|散落的附件按日期重排后，缺少的那一页一目了然。',
'香材试闻|原以为是梨，散开以后才闻出潮湿的木头。|调香实验|你在最后一滴前停手，留住了雨后石阶的气味。|香水分装|你发现两批试管标签颠倒，赶在寄出前重新封好。',
'试吃新品|切开面包，淡淡的柑橘香藏在最里面。|翻糖课|花瓣断了一角，你把它改成一只缺翼的蝴蝶。|烘焙店早班|赶车的客人排到门外，你分开取餐和点单的队伍。',
'参观样板间|模型背面有一截窄梯，通向图纸没画出的花园。|采光分析|你调整天窗角度，下午的光终于能照到书桌。|模型制作|最后一片屋顶总是翘起，你重新量了一遍檐口。',
'观摩布展|画框挪开后，墙上留下上一场展览的浅色痕迹。|策展工作坊|你把两幅互不相干的作品并排挂起，观众开始讨论它们的联系。|展厅导览|一位老人停在最后一幅画前，讲起了画中的老街。'
].map(x=>x.split('|'))
function sceneNo(p=g){let n=specials.findIndex(x=>x[0]===p.world);return p.w<4?p.w:n<0?1:4+n}
function personalMenu(){

 return '<h3>'+esc(g.world)+' · 今日实践</h3>'+'<small>每天任选一项，兼职不代替打卡。</small><br>'+projectMenu(9)
}
const excursions=[
 '参观珍本室|夹页里的铅笔字指向另一册绝版书。|古籍修复课|一层薄纸托起了快碎掉的书角。|整理馆藏|你在归还箱里发现一本被误报遗失的书。',
 '参观城市展厅|从顶层沙盘上看，你找到了自己每天绕远的路。|商务谈判课|你用错峰交付换回一半预算。|会务接待|两家客户的名牌放反了，你在开场前纠正过来。',
 '花房散步|藤蔓背后开出一朵迟到的白花。|插花沙龙|你剪掉最长的枝条，整束花忽然有了呼吸。|照顾花苗|你按光照重排花架，蔫掉的幼苗撑过了午后。',
 '品尝单品|尾韵里意外有一点桃子的甜。|拉花工坊|奶泡晕开成一颗歪心，老板笑着替你拍照。|咖啡店代班|你记住了常客哪杯不要糖，忙过整场午高峰。',
 '看经典修复片|被删掉的三秒钟里，女主回了一次头。|映后辩论|你替片中始终沉默的人讲完了那封信。|检票引导|走错厅的观众终于赶上期待已久的片头。',
 '参观服装间|镜子后面藏着上一任演员留下的鼓励。|即兴表演课|台词突然断了，你顺手把停顿演成告别。|后台协助|你按出场顺序挂好服装，救回了一次紧张的换场。',
 '寄明信片|邮戳落下，恰好盖住那个没写完的名字。|手工装帧|你用蜡线把半年的散页缝在一起。|信件分拣|两封地址相近的家书差点寄往不同城市。',
 '沿江夜跑|拐过最后一盏灯，呼吸慢慢稳下来。|城市速写|你在船靠岸之前画完对面的灯影。|市集收摊|你搬完最后一箱货，摊主留给你一瓶温水。',
 '试听黑胶|空白音轨尽头藏着录音师的一声晚安。|混音课|你关掉人声，第一次听见低音线的回答。|唱片店轮班|你用一段哼唱替客人找到找了三年的歌。'
].map(x=>x.split('|'))
const learning=[[2,5,7],[8,3,4],[4,5,7],[8,5,4],[2,1,7],[0,1,6],[4,5,7],[6,5,7],[8,5,4]]
function projectData(d,k){
 let i=d===9?[8,life().student?talent(g.job)[0]:promoStats()[0],[7,4,7,2,7,2,4,7,7,4,2,4,4,2,7,4,1,4,5,2,7,7,7,5,1][sceneNo()]][k]:learning[d][k],row=d===9?contexts[sceneNo()]:excursions[d]
 if(d===9&&k!==1&&i===(life().student?talent(g.job)[0]:promoStats()[0]))i=k===0?6:4===i?7:4
 let fee=k===2?-500:(d===9?100:+districts[d][4])+(k?350:0)
 return {i,name:row[2*k],story:row[2*k+1],fee,n:k===1?2:1}
}
function reason(d,k){
 let a=projectData(d,k)
 return (resting()?'住院中':d===9&&daily().out?'待业中':'')||(d<9?hours(d):'')||(g.done?'今日已结束':!g.ap?'活动点不足':balance()<a.fee?'余额不足':town().book.some(x=>x.day===g.t&&x.d===d)?'今日已到访':'')
}
function projectMenu(d){
 return [0,1,2].map(k=>{
 let a=projectData(d,k),why=reason(d,k)
 return cityButton(a.name+'　'+(k===2?'打工 +¥500 · 职场经验 +'+partTimeXP26:'¥'+a.fee+(d===9&&!life().student?' · 职场经验 +6':''))+' · '+skills[a.i]+' +'+Math.min(100-permanent(a.i),a.n)+' · '+techniques[a.i]+'技能 +'+a.n+(k===2?' · 体力 −12 · 心情 −5':' · 体力 −7 · 心情 +'+Math.min(2,100-daily().mood))+'　'+(why||'1 点'),'project('+d+','+k+')',!!why)
 }).join('')
}
function project(d,k){
 if(town().pending||reason(d,k))return
 let {i,name,story,fee,n}=projectData(d,k),l=life()
 if(!effort(k===2?12:7,k===2?-5:2))return
 g.ap--;post(-fee,name)
 let msg=name+' · −1 点 · '+(fee<0?'+¥500':'−¥'+fee)+'\n'+story+'\n'+grow(i,n,n)
 if(k===2){
 l.work++;l.xp+=partTimeXP26
 if(l.student||daily().out)l.jobCredit+=partTimeXP26
 msg+=' · 职场经验 +'+partTimeXP26+'（累计 '+l.xp+'）'
 }else if(d===9&&!l.student){l.xp+=6;msg+=' · 职场经验 +6'}
 if(d===0)town().students.forEach((v,j)=>{if(v&&!town().known.includes(j)){town().known.push(j);msg+='\n'+(j?'他在借阅台收起学生证。原来他还在这里念书。':'你刷了学生证，读卡器亮起。你的另一重身份终于藏不住了。')}})
 cityNote(msg);town().book.at(-1).d=d;if(d<9)questDone(2);lobby();pop(name,'<p>'+esc(msg)+'</p>'+cityButton('回到地图','cityMap()'))
}
function jobsBoard(){
 if(resting())return hospital()
 pop('兼职公告','<p>每次打工消耗 1 点，净收入 ¥500，职场经验 +'+partTimeXP26+'。无需购买门票。打工不代替出勤。</p>'+[...districts.map(d=>d[1]),assignment()].map((s,d)=>{let a=projectData(d,2),why=reason(d,2);return cityButton(s+' · '+a.name+'　'+skills[a.i]+' +1 · '+techniques[a.i]+'技能 +1　'+(why||'接班'),'project('+d+',2)',!!why)}).join(''))
}
const forecasts={
 晴:['阳光落在玻璃上，你眯起眼。身边的人往前挪了一步，替你挡住那道光。','有人举起相机拍日落。快门响起时，你们的影子恰好叠在一起。','夕阳把窗边的座位晒得滚烫。你们挤在阴凉的另一头，谁都没说换地方。'],
 小雨:['雨点砸在伞面上。你回过头才发现，身边那半边肩膀已经湿透了。','门口的伞架上只剩两把一模一样的黑伞。你们拿反了，走出好远又折回来换。','你正翻包找纸巾，一方叠得很整齐的手帕先递到眼前。'],
 多云:['云把最后一点太阳吞没。你举着手机等光，对方举着手替你托住发酸的手肘。','天阴得像快要下雨，你们各自带了伞。风掀动衣角，两把伞倒成了累赘。','你们对着低垂的云争了很久。你觉得像船，对方却说，那是没拆封的信。'],
 大风:['风把你的话吹散了。对方侧过脸，把耳朵凑过来。「再讲一遍？」','门口贴的海报被风撕开一角，你们一人按住一端，等店员拿胶带回来。','一阵风卷走收据。两个人追到转角撞在一起，都笑得喘不过气。']
}
function weatherBeat(d){let a=forecasts[roseClock().sky];return a[(g.t+d+Math.floor(g.t/7))%a.length]}
const intimate=[
 ['书架尽头的感应灯灭了。他把摊开的书挡在两人面前。「我能牵你的手吗？」','把手伸进他的掌心','拿书签轻点他的指尖','他一根一根扣住你的手指。灯又亮了，你们谁也没有翻页。','他收回手。书签被他仔细夹进写着「想念」的那页。'],
 ['电梯开了又合。玻璃上映着他低下来的脸。「可以抱你一下吗？」','轻轻点头，靠进他怀里','替他把领口理好，退开半步','他抱得很轻，呼吸却乱了。电梯报了两次楼层，他才松开手。','他笑了下，指腹碰了碰你刚才整理过的衣领。'],
 ['花房里有一扇被藤蔓遮住的小窗。他摘下粘在你发梢的叶片，手指停在半空。','靠近一点，问他闻到了什么','把薄荷叶夹在他的指间','「是你身上的香味。」他答得很轻，近得你能看见睫毛颤了一下。','他把叶子收进钱包。「今晚的事，我就带走这个。」'],
 ['最里面的卡座只亮着一盏灯。他在桌下摊开手心，等你的回答。','在他掌心写一个「吻」字','写下自己的名字，让他猜','他问了一遍「真的？」你点头，他才低头吻了吻你写字的指尖。','他念出了你的名字，尾音低得像在讲不能让别人知道的事。'],
 ['最后一排没人。他侧过头，停在很近的地方，低声问：「能亲你吗？」','轻声说好，闭上眼睛','靠在他肩头。「先看完这场。」','吻很短。等你重新看清银幕，他的手还紧紧攥着那张票。','他安静下来。片尾响起，你才发现他的肩膀一直没动过。'],
 ['幕布垂下来，隔开了外面的脚步声。他向你伸手：「陪我跳完最后八拍？」','把手搭到他肩上','只握住他两根手指，转个圈','最后一步停得太近，他的鼻尖轻轻蹭过你的额头。','你松开手，他还站在原地数着第九拍。'],
 ['他挡住信纸，只露出最后一句「想吻你」。目光越过纸沿，落在你脸上。','轻轻说「我也是」','抽出信纸，折起来收好','你先靠了过去。唇边的温度只停留了一瞬，他却把日期写错了两次。','他把笔盖扣上。「那我就当你签收了。」'],
 ['桥洞隔开了路灯。他停下脚步，问你介不介意再靠近一点。','挽住他的手臂','伸出小指和他拉钩','他把你的手拢进外套口袋。走出桥洞，你们默契地放慢了脚步。','他勾住你的小指。「约好了，下次还从这儿走。」'],
 ['隔音间里放着一首慢歌。他摘下你的耳机，问能不能把后半句唱给你听。','偏过头，把耳朵凑近','让他隔着耳机唱','尾音贴着耳畔落下，你下意识缩了缩肩。他低声笑了。','耳机里只传来很轻的一声「想你」，隔着玻璃他先移开了目光。']
]
function meeting(d,i,m){
 if(i<0)return null
 const z=town(),key=d+'-'+i,rec=z.dates?.[key]
 if(m){
 if(Object.keys(z.privateCount||{}).some(x=>x.startsWith(d+'-')))return encore32(d,i,m)
 const r=intimate[d]
 return {line:r[0],opts:r.slice(1,3),out:r.slice(3),reply:['回去的路上，我忍不住回了好几次头。','今天那句话，你还记得吗？'],answers:['「下次见面，再说给我听。」','「我想先把今晚留在这里。」']}
 }
 if(rec?.keepsake||rec?.alternate||(!visited(d,i)&&z.seen?.some(x=>x.startsWith(d+'-'))))return encore32(d,i,m)
 return datePage(d,i)
}
function routeInfo(i){
 let n=Object.entries(town().dates||{}).filter(([k,v])=>k.endsWith('-'+i)&&v.keepsake).length
 return '<small>共同纪念 '+n+' / 9　'+(n?'已发现江畔天台':'同一地点完成两次公开约会，解锁天台')+'</small>'
}
function secretButton(){
 let a=town().links.map((_,i)=>Object.entries(town().dates||{}).some(([k,v])=>k.endsWith('-'+i)&&v.keepsake)?cityButton('江畔天台 · '+nameAt(g,i+1)+' · 17:30 开放','roof('+i+')',slotNow()!==3||life().roof===g.t):'').join('')
 return a||'<small>隐藏地点 · 收集一份双人纪念后解锁</small>'
}
function roof(i,k){
 if(slotNow()!==3||life().roof===g.t||town().pending)return
 let f=i&&rival(g,i-1)?.sex==='女',close=town().links[i][0]>=50
 let opts=[f?'「有些话，我只想和你说。」':'「我想见的是你。」','「你为什么总挑没人的时候来？」','一起拍张天台合照']
 if(k==null)return pop('江畔天台','<p>'+esc(weatherBeat(7))+'\n'+esc(nameAt(g,i+1))+'靠在门边。「你找我，是为了让谁看见吗？」</p>'+opts.map((x,j)=>cityButton(x+' · 1 点 · ¥'+[80,120,260][j]+' · '+['情商 +1','心机 +1','才艺 +2'][j],'roof('+i+','+j+')',balance()<[80,120,260][j])).join(''))
 let fee=[80,120,260][k];if(balance()<fee)return
 if(!effort(7,2))return
 post(-fee,'江畔天台');g.ap--;life().roof=g.t
 let line=k===2?'快门响起时，你对着镜头笑。拿到照片才发现，身边的人根本没在看镜头。':k?'「因为人一多，你就不看我了。」':f?'她笑着拆开一包糖，像从前一样把第一颗留给你。':close?'他走近一步。「那下次见面，我可以当作你也喜欢我吗？」':'他看着你。「再给我点时间。我不想一直猜。」'
 let msg='天台 · −1 点 −¥'+fee+' · '+grow([4,3,5][k],k===2?2:1)+'\n'+opts[k]+'\n'+line+'\n'+shiftLink(i,k?1:3,k||f?0:2,0)
 cityNote(msg,i);questDone(4);lobby();pop('天色渐暗','<p>'+esc(msg)+'</p>')
}
function validLife(p){
 let z=p.city,l=z.life
 if(!validDaily25(p)||!validTower25(l))return false
 if(l?.edition===31&&(typeof l.graduated!=='boolean'||typeof l.fullTime!=='boolean'||l.fullTime&&(!l.graduated||l.student||p.city.daily?.out||l.rank<1)||!l.fullTime&&l.rank>=1))return false
 if(l?.edition>=29&&(!seq(l.edu,2)||l.edu.length!==2+p.npc.length||!validNum(l.classDay,p.t+(z.daily?.offset||0))))return false
 let maxDay=p.t+(z.daily?.offset||0)
 if(l?.deposit34!=null&&!validNum(l.deposit34,Number.MAX_SAFE_INTEGER))return false
 const week=l?.pay34
 if(week&&(!validNum(week.week,Math.ceil(maxDay/7))||!validNum(week.days,5)||!validNum(week.last,maxDay)||!validNum(week.closed,maxDay)))return false
 if(l?.edition===31&&!validPaper31(l,maxDay))return false
 let keyed=(a,fn)=>!a||typeof a==='object'&&Object.entries(a).every(([k,v])=>fn(k,v))
 if(l?.quest1!=null&&(!l.quest1||typeof l.quest1!=='object'||Array.isArray(l.quest1)||!validNum(l.quest1.bits,63)||typeof l.quest1.skip!=='boolean'||typeof l.quest1.seen!=='boolean'))return false
 if(l?.photoAlbum!=null&&(!Array.isArray(l.photoAlbum)||l.photoAlbum.length>27||!l.photoAlbum.every(r=>r&&validNum(r.day,maxDay)&&(r.who===-1||validNum(r.who,p.npc.length))&&typeof r.text==='string'&&r.text.length<=2000)))return false
 if(l&&(!['flat','car'].every(k=>l[k]===undefined||validNum(l[k],5))||!['atHome','rewarded','drilled','visitDay','driveDay','club0','club1','club2'].every(k=>l[k]===undefined||validNum(l[k],maxDay))||!keyed(l.memories,(k,v)=>/^e(?:0[0-5][0-9ab]|1[0-5][01])[01]$/.test(k)&&+k[2]<=p.npc.length&&validNum(v,maxDay))||!keyed(l.visits,(k,v)=>/^e[01][0-6][0-6]?$/.test(k)&&validNum(v,maxDay))))return false
 if(l&&(!seq(l.points,1000000)||l.points.length!==9||!validNum(l.rank,l.edition>=25?10:6)||!validNum(l.xp,10000000)||!validNum(l.work,500000)||![100000,5000,3280].includes(l.opening)||!validNum(l.paid,100000)||!validNum(l.last,p.t)||!(l.costume===-1||validNum(l.costume,goods.length-1)&&isDress25(l.costume)&&p.rose?.owned?.includes(l.costume))||!Array.isArray(l.ledger)||!l.ledger.every(x=>validNum(x?.day,maxDay)&&Number.isSafeInteger(x.amount)&&typeof x.label==='string')||l.worn&&!seq(l.worn,goods.length-1)))return false
 return (!z.chat||Array.isArray(z.chat)&&z.chat.every(x=>x&&validNum(x.day,maxDay)&&validNum(x.i,p.npc.length)&&strings([x.line,x.reply,x.after])))&&keyed(z.calls,(k,v)=>/^[0-6]$/.test(k)&&validNum(v,maxDay))&&keyed(z.privateCount,(k,v)=>/^[0-8]-[0-6]$/.test(k)&&validNum(v,100000))
}

// 每次赴约才推进共同索引。查看地点、退出和读档都不会刷新剧情。
const encores32=[
 '他把你的聊天框往左划了一下，手却故意停在半空。「取消置顶以后，你的名字能在第一排待几天？」|当面发个句号，替自己占回第一排|他把句号也收藏了。「再发一个吧。」|你猜我把那个句号备注成了什么？|「先划掉。让我看看谁在第二排。」|他把手机扣住，隔了一会儿自己翻回来。第二排是他的文件助手。|现在还想查第二排吗？|下一回换我给你看。|下次见面再聊你的聊天框。',
 '他等你接完电话，才问那声「好啊」到底是答应了谁。你说是外卖要放门口。他笑到一半，脸忽然红了。|「连送饭的醋都吃？」|他承认得很轻。「你对他比对我客气。」|我也可以给你送饭。|把备注改成「记得好好说话」，拿给他看|他念了两遍，嘴角总算松下来。「这个先别改回去。」|那个备注能让我再看一遍吗？|下次记得提醒我。|那你先说句好听的。',
 '你说今天得早走。他点点头，手指把一张纸巾慢慢折成小船，又拆开，从第一步重新折起。|把纸船推回去。「再陪你折一只。」|他立刻抽了张新纸。「这个很难学，你得慢慢来。」|小船到家了。|在船底写下你下次有空的时间|他只展开看了一次，船就再没折回去。|那天我整天都有空。|我还没学会。|留一张纸给下次吧。',
 '他刚开口叫你，背后有人同时回了头。你们三个都笑了。他偏要你再想个只有他能叫的名字。|凑过去，告诉他你小时候的乳名|他低声试着叫了一次。你应了，他愣了几秒，又叫一次。|我能再叫一次吗？|「先拿你的来换。」|他把脸藏进围巾，闷声报出两个字。你一笑，他也跟着笑了。|答应我，别拿它做来电铃声。|只许私下叫。|以后这就是我们的秘密。',
 '他的手背有一排浅浅的圆珠笔印。借着灯光，你认出那是他写了又擦的三个字，最后一个像「我」。|握住他的手，把缺的两字写成「抱抱」|他没等墨干就把你抱住了。「你怎么知道？」|字洗不掉了，怎么办？|「写的是不是，别管我？」|「差一个字。别忘我。」他把手摊开给你看。|你说差一个字能差多远？|明天我检查。|下次写在纸上给我。',
 '人群里有人喊他，他下意识往你这边走了一步。等对方走远了才发现，你们的袖扣扣在了一起。|让他慢点解|他认真地解了很久。最后你才发现，他已经把另一颗也扣上了。|到家才发现掉了颗扣子。|「故意的吧？」|「第一颗真是意外。」他说完，等着你发现第二颗。|第一颗你得信我。|下次我来扣。|第二颗的账还没算。',
 '你们各自拿了瓶水，他悄悄把两只瓶盖对调。你望过去，他只好承认，想弄混了让你带走他的。|在两只盖子上都画颗星|他把喝空的瓶子扔了，星星装进衣兜。|那颗星我留着了。|「你想给我什么，为什么不能直说？」|他在口袋里摸了半天，递出一只小得可怜的平安结。|平安结是我自己编的。|下回我也给你带个小东西。|今天的事只告诉你一个人。',
 '你试着把两个人的影子拍进手机。回看时，他的影子离你很远。你回过头，他正看着你，脚还站在原地。|倒退两步，站进他的影子里|他低头看着地上，只说了一句。「原来你会回来找我。」|照片给我留一张。|「你站那么远，我怎么拍？」|他一步走过去。再抬手机，镜头里只剩贴在一起的两张脸。|最后一张能发给我吗？|只给你看。|你来选哪张好。',
 '一枚硬币从他指间滚出来，停在你的鞋边。他说正面就送你回家，反面就再走一圈。硬币正好卡在砖缝里。|扶正硬币。「今天我送你。」|他报了个离家还有两条街的路口。被你发现，又报出真正的门牌号。|你转身的时候我其实还站在那儿。|把硬币收进口袋，绕远路走|他很快跟上来。「明天我再带一枚。」|还要再走一圈吗？|明天走另一条路。|那枚硬币先寄放在我这里。',
 '他忽然说起一个没头没尾的梦。梦里你结了婚，他坐了整晚的末班车，没能赶到。|「新郎是谁？」|「我。」他眼角还带着笑，手却攥着车票不肯松。|梦里我还穿着一双拖鞋。|「那我在等你吗？」|「等。整个礼堂走空了你还在等。」他的声音越来越低。|我醒来第一件事是看时间。|以后我去车站接你。|这次你可别迟到。',
 '你们为了最后一块薄荷糖推来推去。他拿出两颗一模一样的，说其实一直都有。「就是喜欢你刚才让我先挑。」|把三颗全放回他掌心|他挑了一颗，把剩下的留给你。「那现在轮到我了。」|口袋里还有一颗。|「那你说，还想让我先让什么？」|他看了你半天。「下次吵架，让我先道歉。」|那句话是认真的。|我记下了。|糖先欠着。',
 '他问可不可以借你手机打个电话。两秒后，他自己的口袋响了。屏幕亮起，来电人只有一个字，家。|「别接，我想再看一会儿。」|铃声响到自动挂断。周围安静下来，你听见他说了一声「到了」。|我到家了。你呢？|「什么时候改的？」|「有天我从外地回来，手机上只有你问落地了没。」|下次落地还问我吗？|记得报平安。|把航班提前发给我。',
 '他给你看一张截过的照片。画面里只有你低头系鞋带的背影。玻璃反光里，他正伸着手替你挡上面的桌角。|索要原图，连他一起留下|他很快发过来。刚才裁掉的那一半，原来他笑得这么傻。|原图别给别人看。|「下次就直接叫住我。」|他叫了一声你的全名。你刚抬头，他把手放在桌角上方。「看着点。」|叫你的时候你回头好快。|因为是你叫的。|照片拍得不错。',
 '你问他为什么频繁看表。他把表解下来给你。倒计时还有四分钟。「我跟自己说，今天肯定能撑过一小时不问你想不想我。」|「想。」把倒计时按停|他看你一眼，把表收起来。「我输了。刚才我就在等你说。」|这五十六分钟可真长。|陪他静静坐完最后四分钟|提示音一响，他连一个字都不肯省。「你今天有没有想我？」|这次算我赢了吧？|明天换我计时。|现在轮到我问了。',
 '他把一张折起来的纸放到你手里。「哪天你要是不想见我了，再打开。」纸薄得透光，你一眼看见背面那个求字。|当场打开，替他念出「求你再想一天」|他伸手来抢，听见最后一个字却松了手。「那就从明天算。」|纸条没扔吧？|把纸推回去。「我想听你自己说。」|他把纸一点点撕碎，声音很慢。「我能不能，明天也见你？」|明天还是这个时间？|我自己来找你。|先让我好好睡一觉。',
 '临走时，他忽然叫你闭上眼睛数到十。你数到七，听见有人很急地往回跑。|睁眼看是谁先反悔|他跑得有点喘。「走了三步，还是想看你会不会追。」|你是数到几睁眼的？|一直数完，再问他去了哪里|「试试不回头能走多远。」他伸出三根手指。「不太行。」|走远一点，你看得见我吗？|三步已经够远。|下次别跑了。'
].map(x=>x.split('|'))
function encore32(d,i,m){
 let z=town(),a=g.arc,x=encores32[(a.seed+(z.encoreCount||0))%encores32.length],r=a.roles[i]
 let lead=r.ex?'分开后又见面，'+who32(i)+'还是留了你习惯坐的那一边。':m?'你和'+who32(i)+'避开人群，绕到安静的一侧。':who32(i)+'比你早到了十分钟。'
 return {title:'后来那天',line:lead+x[0],opts:[x[1],x[4]],out:[x[2],x[5]],reply:[x[3],x[6]],answers:x.slice(7),collect:!m&&visited(d,i)&&!z.dates?.[d+'-'+i]?.keepsake,encore:true}
}

function walletPanel34(){
 const l=life(),cash=balance(),reserve=l.deposit34||0,need=(l.flat?0:realty[1][1])+(l.car?0:motors[1][1]),gap=cash-need
 const transfer=(n,txt)=>cityButton(txt+' '+money(Math.abs(n)),'deposit34('+n+')',g.end!=null||!n||(n>0?n>cash:-n>reserve))
 let span=g.arc?.span||32,rate=span>=71?.002:span>=32?.0015:.001,expect=reserve*rate,recent=l.ledger.filter(x=>x.label==='存款利息').slice(0,5)
 return '<div class="row"><b>存款 '+money(reserve)+'</b><span>现金与存款合计 '+money(cash+reserve)+'</span></div><small>购物仅使用钱包余额。日利率 '+(rate*100).toFixed(2)+'%（14回合0.10%、32回合0.15%、71回合0.20%），预计每日利息 约¥'+expect.toFixed(2)+(expect<10&&reserve>0?'（满 ¥10 才到账，未满部分不累计）':'')+'，每日结算一次并滚入存款。</small>'+
 '<div class="row"><input id="depositAmt40" type="number" inputmode="numeric" min="1" step="1" placeholder="输入金额" aria-label="存取金额" style="flex:1;min-width:120px">'+cityButton('存入','depositCustom40(1)',g.end!=null)+cityButton('取出','depositCustom40(-1)',g.end!=null||!reserve)+'</div>'+
 '<div class="bank34">'+transfer(5000,'存入')+transfer(10000,'存入')+transfer(-5000,'取出')+transfer(-reserve,'全部取出')+'</div>'+
 '<h3>最近利息记录</h3>'+(recent.length?recent.map(x=>'<div class="line">第 '+x.day+' 天　存款利息　+'+money(x.amount)+'</div>').join(''):'<p><small>还没有利息到账。存入存款后，每日结算一次，满 ¥10 滚入存款。</small></p>')+
 (need?'<p>购齐入门房车还需 '+money(need)+'。'+(gap>=0?'买完钱包可剩 '+money(gap):'钱包还差 '+money(-gap))+'。</p>':'<p>已拥有住房和车辆。</p>')+
 '<div class="bank34">'+cityButton('房产','market(\'flat\')')+cityButton('车辆','market(\'car\')')+'</div>'+bonusPanel34()
}
function depositInterest34(){let l=life(),reserve=l.deposit34||0;if(reserve<=0||l.interestDay===g.t)return 0
 l.interestDay=g.t;let span=g.arc?.span||32,rate=span>=71?.002:span>=32?.0015:.001
 let amount=Math.floor(reserve*rate);if(amount<10)return 0
 l.deposit34=reserve+amount;l.ledger.unshift({day:today(),amount,label:'存款利息'});l.ledger=l.ledger.slice(0,150);return amount}
function depositCustom40(sign){let el=document.getElementById('depositAmt40'),raw=String(el?.value||'').trim(),amt=Number(raw)
 if(!raw||!Number.isFinite(amt))return walletCity('请输入要'+(sign>0?'存入':'取出')+'的金额。')
 if(amt<=0)return walletCity('金额要大于 0，不能填负数或 0。')
 if(!Number.isSafeInteger(Math.floor(amt))||amt!==Math.floor(amt))return walletCity('金额请填整数元。')
 deposit34(sign*amt)}
function deposit34(amount){
 const l=life(),current=l.deposit34||0
 if(g.end!=null)return walletCity('本局已经结束，不能再存取款。')
 if(town().pending)return walletCity('现在有事情要先处理，处理完再来存取款。')
 if(!Number.isSafeInteger(amount)||!amount)return walletCity('金额不对，请填大于 0 的整数。')
 if(amount>0&&balance()<amount)return walletCity('钱包余额只有 '+money(balance())+'，不够存入 '+money(amount)+'。')
 if(amount<0&&current< -amount)return walletCity('存款只有 '+money(current)+'，不够取出 '+money(-amount)+'。')
 l.deposit34=current+amount
 post(-amount,amount>0?'转入存款':'取回存款')
 lobby();walletCity(amount>0?'已存入 '+money(amount)+'，每日计息。':'已取出 '+money(-amount)+' 到钱包。')
}

