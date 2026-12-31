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
 z.life={student,dual:(study&&work)||!!z.students[0],rank:0,xp:0,work:0,points:skills.map(()=>0),ledger:[],last:0,paid:Math.floor((Math.max(1,p.t)-1)/30),costume:-1,opening:p.t>1||p.done||p.log.length||z.book.length?3280:30000}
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
 pop('钱包 · '+money(balance()),(msg?'<div class="note" role="alert">'+esc(msg)+'</div>':'')+walletPanel34()+wages25()+cityButton('投资理财','invest70()')+cityButton('我的副业 / 创业','biz70()')+cityButton('查看学业与职业','career()')+cityButton('返回手机','mobile()')+'<h3>资金流水</h3>'+(l.ledger.length?l.ledger.map(x=>'<div class="line">第 '+x.day+' 天　'+esc(x.label)+'　'+(x.amount>0?'+':'−')+'¥'+Math.abs(x.amount)+'</div>').join(''):'<p><small>暂无流水。工资、兼职、购物、旅行等每笔收支都会记在这里。</small></p>'))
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
 pop(tab===2?'随身衣橱':'雾川选品',(tab===2?'':assetButtons()+cityButton('私会礼物','itemShop25()'))+'<p>余额 ¥'+balance()+(tab===2?'':'　'+esc(outfit().map(j=>goods[j][0]).join(' · ')))+'</p><div class="row">'+['饰品','服装','衣柜','成长商店'].map((s,j)=>'<button aria-pressed="'+(tab===j)+'" onclick="'+(j===3?'training(true)':'shop('+j+')')+'">'+s+'</button>').join('')+'</div><small>购物与穿戴不耗行动点，只花钱、体力 −2。可同戴饰品与服装各一；卸下即撤加成。带故事的单品首赴约触发。</small><div class="catalog">'+goods.map(([name,price,i,n,story],j)=>{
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
'翻阅校史|毕业照背面夹着一份旧社团名单，你顺着名录把失散的手稿追了回来。|预演答辩|评委揪住最薄弱的一页发难，你扣上讲稿，拿亲手跑通的案例拆解。|馆藏助管|整批索书号贴反，你赶在闭馆铃前把错位册子逐一归架。',
'摸底旧巷|导航断在半日营业的早茶铺前，档主在餐巾上划出一条抄近路的线。|街头实拍|熬过三个红灯周期，你抓到橱窗玻璃里双车交错的残影。|摊位主理|横风刮跑价签，你抓粉笔把今日单价写上木板，反而排起长龙。',
'旁听围读|同一句台词过三遍嘴，你听出尾音留白里藏着的刀锋。|机位实训|红灯亮起时词卡空白，导演要的偏偏就是这几秒死寂。|临场场记|两镜之间杯位偏移，你赶在拆景前叫停道具组复位。',
'列席例会|两版交付节点打架，你调出往来邮件，当场砍掉一轮废工。|提案压测|预算被腰斩，你删尽花哨页，只留能跑通的硬核主线。|项目跟单|总账少了一行，你从折叠明细里揪出被藏起的冲销单。',
'后台勘察|旧拨片卡在谱架缝里，背面刻着巡演首站的经纬。|安可编曲|鼓手留出两拍空白，门外听众顺着副歌顶了上来。|线材盘点|重打线缆标签，开场前十分钟把哑掉的返听救活。',
'观摩集训|队员每次掉点都撞进同一块视野死角，你记下秒表。|复盘推演|倒回决胜团，改走分推牵制，硬生生守住高地。|赛事记分|暂停台漏记轮换，你拉出回放帧数补齐官方台账。',
'潮池巡看|落潮后，寄居蟹拖着粉壳钻进礁缝，只留水痕。|浅水跟拍|教练带你在浅区控浮力，碎光正好钉进镜头正中。|潜店调度|双团撞档，你核完气瓶与船期，切出错峰航线。',
'雪道勘线|吊厢升空，昨夜风雪在坡面刻满细密纹路。|刻滑过旗|不再死盯板尖，顺着引带手势切过末道旗门。|雪具核销|刻名雪靴错入返厂架，你在末班车发前物归原主。',
'候窑开封|窑灰褪成天青，匠人让你指试杯底那道细裂。|锔瓷修补|残片合拢最后一刻，你索性把金缮线留作疤痕。|薄胎打包|改用错位纸托垫角，整箱薄瓷稳稳扛过颠簸。',
'甲板定星|远灯塔每十秒双闪，刚好够你校准北斗方位。|席位斡旋|临时并桌僵持，你一句轻描淡写的调侃替两家解套。|码头导译|手绘接驳动线，把走散的祖孙送回末班渡轮。',
'进站巡胎|废胎堆里辨出雨战啃出的胎纹，侧壁还沾着泥。|赛道模拟|提前半秒收油，单圈成绩头一回压过基准线。|圈速校准|应答器多跳一圈，你核对进站镜头修正成绩。',
'笼舍观察|缩在底网的伤鸟，今早第一次跳上最高栖木。|导赏演练|把迁徙航线画成脚印，孩子们顺着线走到展尾。|领养回访|听完长语音记录，替领养人排定下轮复诊档期。',
'旁听深夜档|匿名听众点了一首纯器乐，只求给今晚留白。|台呼试录|气口压慢半拍，监听端终于响起导播的掌声。|热线守夜|来电者沉默良久，你没挂线，等来第一声开口。',
'展舱读芯|对照冰芯层理图，读出几十年前那场罕见暴雪。|曲线排错|双线打架，你顺出某台探头走慢了十分钟。|台账补号|给褪色观测单补齐索引，接上断档的时间轴。',
'观摩合排|整排舞者定格，你才看懂镜墙里那处留白位。|双人合舞|扔掉默数拍子的习惯，第一次靠呼吸咬住搭档。|地胶复标|走位胶带被拖净，你照着昨夜录像重新贴点。',
'看定线走位|双色路线在高处绞缠，定线员点出藏在侧面的终段点。|抱石摸点|换掉支撑脚发力，指尖终于扣住那块蓝点。|场次排班|周末体验团临时加塞，你重新切出三档空位。',
'穹顶熄灯|红光切掉后，首颗星从窄缝天窗探出头来。|星轨叠图|几十帧曝光合拢，城灯终于让出一整片夜空。|夜场导解|孩子追问星光会不会迟到，你拿电筒划出光路。',
'翻检旧册|书夹里掉出旧船票，背面印着书肆早年的门牌。|独立制书|砍掉冗长序言，改用一张海岸线图作开篇。|书肆值守|末位客人只记得封面蓝调，你从退货箱捞出原书。',
'看公开冰训|冰面划满碎弧，唯独正中留下一条笔直航道。|刃感起滑|教练扶稳重心，你贴着护栏滑完首个完整圈。|配乐卡点|鼓点向后挪半秒，落冰终于咬在重拍上。',
'看样片会|画外漏出一声轻笑，原本要剪掉的空镜成了尾声。|环境收音|把话筒悬在窗沿，录下老街苏醒的头一嗓吆喝。|方言校字|生僻地名咬不准，你拉来本地人补齐正字。',
'旁听开庭|证词时段错位，你在卷边圈出那段空白。|反诘实训|抛开长篇铺垫，一张单据逼得模拟证人改口。|卷宗归档|散页按日序重排，缺漏的那一联立刻现形。',
'盲闻香材|初嗅以为是梨，散开后才透出潮湿木质。|配香试滴|末滴前收手，封住雨后青石的凉意。|试香复核|两批管标贴反，赶在出货前逐支重封。',
'试味新品|剖开面团，柑橘皮的清苦藏在最芯。|糖艺塑形|花瓣折了一角，顺势改作缺翼的蝶。|早班分流|赶车客排到门外，你拆出点单与取餐双线。',
'看样板间|模型背侧藏着窄梯，通向图纸漏画的庭院。|日照校算|偏转天窗倾角，午后光斑终于落上案头。|沙盘拼装|末片屋顶总翘边，重卡檐口尺寸才合缝。',
'观摩撤布展|摘下旧框后，墙面还留着上档展签的浅印。|并置策展|两件孤立作品并列挂墙，观众立刻吵起暗线。|展厅导览|老人在压轴画前驻足，开口讲起旧街原貌。'
].map(x=>x.split('|'))
function sceneNo(p=g){let n=specials.findIndex(x=>x[0]===p.world);return p.w<4?p.w:n<0?1:4+n}
function personalMenu(){

 return '<h3>'+esc(g.world)+' · 今日实践</h3>'+'<small>每天任选一项，兼职不代替打卡。</small><br>'+projectMenu(9)
}
const excursions=[
 '探珍本库|夹页铅笔字引向另一册绝版书。|古籍补角|薄绵纸托住将碎的书角。|馆藏核查|还书箱里翻出被错报遗失的册子。',
 '俯瞰沙盘|顶层模型暴露出你日日绕远的路。|错峰谈价|用分段交付换回半数预算。|会务核牌|两家客商席牌调转，开场前赶忙拨正。',
 '花房巡径|藤蔓后冒出一朵迟开的素白。|修枝构图|剪掉最挑刺的枝条，整盆立刻舒展。|照料花苗|按日照重排架位，蔫苗撑过午晒。',
 '试饮单品|尾调里意外泛起蜜桃甜。|拉花试手|奶泡散成歪心，店主笑着举机留影。|吧台代班|熟客免糖口令全记牢，扛过午高峰。',
 '看修复删节|补回的三秒镜头里，女主回过头。|映后交锋|替片中缄口者念完那封信。|检票引流|错厅观众及时归位，赶上片头。',
 '探衣帽间|镜背贴着前任留下的便签。|即兴接戏|台词卡壳，顺手把停顿演成诀别。|后台挂衣|按场序排好戏服，救回险些乱套的换场。',
 '投寄明信片|邮戳盖下，正压住没写完的抬首。|蜡线装订|把半年散稿穿成一本硬壳册。|邮路分拣|两封重名家书差点寄错城。',
 '沿江夜跑|拐过末盏路灯，呼吸终于沉稳。|渡口速写|靠岸前勾完对岸灯影。|夜市收摊|搬完末箱货，摊主递来一瓶温水。',
 '试听母带|尾轨尽头藏着混音师一声晚安。|拆轨混音|静音人声后，低音线才露出锋芒。|唱片店轮值|清唱半句，替客人捞出找了三年的曲。'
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
 if(l&&(!seq(l.points,1000000)||l.points.length!==9||!validNum(l.rank,l.edition>=25?10:6)||!validNum(l.xp,10000000)||!validNum(l.work,500000)||![100000,30000,5000,3280].includes(l.opening)||!validNum(l.paid,100000)||!validNum(l.last,p.t)||!(l.costume===-1||validNum(l.costume,goods.length-1)&&isDress25(l.costume)&&p.rose?.owned?.includes(l.costume))||!Array.isArray(l.ledger)||!l.ledger.every(x=>validNum(x?.day,maxDay)&&Number.isSafeInteger(x.amount)&&typeof x.label==='string')||l.worn&&!seq(l.worn,goods.length-1)))return false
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

