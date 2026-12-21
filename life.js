// 首次载入旧存档时保留原有款项，不按新价追扣。
const goods=[
 ['黑绒颈链',0,1,0],['月光耳坠',880,0,1,'玻璃里闪过一点银光。他低头替你找了半天耳堵，原来一直捏在自己手里。'],
 ['蔷薇胸针',1280,4,2,'胸针钩住了袖口。你们各退了一步，反倒被那根细线牵得更近。'],
 ['星轨手链',1690,8,2,'手链碰响了杯沿。对面的人用指节轻敲两下，偷偷接上了你的节拍。'],
 ['细框眼镜',1050,2,1],['黑曜石戒指',1890,3,2],['白茶香水',1390,1,2,'走过拐角，他忽然回头。「刚才闻见这个味道，就觉得你来了。」'],
 ['复古腕表',2150,7,2],['雾蓝衬衫',1480,4,1],['露背缎面裙',2880,1,2,'风掀起裙摆，你想起试衣间里没发出去的那张照片。有人说，今晚的颜色很衬你。'],
 ['灰调西装',2580,7,2],['芭蕾练功服',1620,5,2],['晨跑套装',1380,6,2],['云朵针织衫',1580,0,1],['长款风衣',3290,0,2,'风衣口袋里多了一颗糖。你剥开糖纸，背面写着今天见面的时间。'],
 ['学院短外套',2280,2,2],['夜色连身裤',2480,3,2],['流苏舞裙',3150,5,2]
]
goods.push(['星屑钻石耳夹',26800,0,2,'钻石在暗处投出一小点光。有人轻声问你，今天是不是特别的日子。'],['浮光翡翠手镯',68800,4,2],['月相珠宝腕表',138000,1,2,'两只表上的时间差了三分钟。你们索性把约会延长了三分钟。'],['绸光高定长裙',39800,1,2],['雪松定制套装',88000,7,2],['银线刺绣礼服',168000,0,2,'金属丝绣成的花经过舞池时一朵朵亮起来。有人把第一支舞留给了你。'])
function isDress25(j){return j>=8&&j<18||j>=21}
const techniques=['审美','表达','研究','谈判','沟通','创作','运动','执行','观察']
const courses=['个人色彩诊断','声音表现课','逻辑推理研修','博弈策略课','冲突调解工作坊','舞台即兴课','力量训练营','专注力训练','自然观察课']
const elixirs=['凝露丸','含香丹','明心丹','玲珑丸','解语丹','灵音丹','元气丸','定神丹','流星丹']
function life(p=g){
 let z=town(p)
 if(!z.life){
 let job=p.job||'',study=/学生|在读|本科生|研究生|硕士生|博士生|[大研博][一二三四五1-5]/.test(job)
 let work=/职员|兼职|实习|上班|工程师|设计师|演员|专员|老师|教师|雇员|公司|助理|员工|经理/.test(job)
 let student=study&&!work
 z.life={student,dual:(study&&work)||!!z.students[0],rank:0,xp:0,work:0,points:skills.map(()=>0),ledger:[],last:0,paid:Math.floor((Math.max(1,p.t)-1)/30),costume:-1,opening:p.t>1||p.done||p.log.length||z.book.length?3280:5000}
 let l=z.life
 if(l.opening===3280)z.cash-=(p.rose?.owned||[]).reduce((s,i)=>s+([0,360,580,820][i]||0),0)
 }
 migrate31(p,z.life)
 return z.life
}
function post(amount,label){
 let l=life();town().cash+=amount;l.ledger.unshift({day:today(),amount,label});l.ledger=l.ledger.slice(0,150)
}
function assignment(){
 if(daily().out)return "招聘中心"
 let l=life()
 return l.student?'青梧大学':/烘焙|面包|甜点/.test(g.job)?'烘焙工作室':/演员|歌手|设计|摄影|插画|模特|舞|编剧|艺术|导演|乐手|作家|创作|主播/.test(g.job)?'个人工作室':'公司'
}
function balance(){let l=life();return l.opening+town().cash}
function walletCity(){
 let l=life()
 pop('钱包 · ¥'+balance(),wages25()+cityButton('查看学业与职业','career()')+cityButton('返回手机','mobile()')+l.ledger.map(x=>'<div class="line">第 '+x.day+' 天　'+esc(x.label)+'　'+(x.amount>0?'+':'−')+'¥'+Math.abs(x.amount)+'</div>').join(''))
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
 pop(assignment(),schoolPanel31()+'<p>'+esc(g.job)+' · '+jobTitle()+'　'+incomeLine30()+'</p><small>周一至周五在大厅或本页打卡，上课和工位出勤各需 1 行动点，对应经验 +5。兼职不算出勤。</small>'+careerStatus()+
  promotionView()+careerDrills()+personalMenu()+'<h3>职业技能</h3><div class="nine">'+techniques.map((s,j)=>'<span>'+s+' '+l.points[j]+'</span>').join('')+'</div><p>'+assetName('flat')+'　/　'+assetName('car')+'</p>'+assetButtons()+calendarButton()+cityButton('查看钱包','walletCity()')+cityButton('查看兼职','jobsBoard()')+cityButton('返回地图','cityMap()'))
}
function shop(tab=0){
 let l=life(),owned=g.rose.owned
 pop(tab===2?'我的衣柜':'雾川百货',(tab===2?'':assetButtons()+cityButton('私会礼物','itemShop25()'))+'<p>余额 ¥'+balance()+'　'+esc(outfit().map(j=>goods[j][0]).join(' · '))+'</p><div class="row">'+['饰品','服装','衣柜','成长商店'].map((s,j)=>'<button aria-pressed="'+(tab===j)+'" onclick="'+(j===3?'training(true)':'shop('+j+')')+'">'+s+'</button>').join('')+'</div><small>可同时穿戴一件饰品和一套服装。换下后加成随之移除。带故事的单品首次赴约时触发。</small><div class="catalog">'+goods.map(([name,price,i,n,story],j)=>{
 let own=owned.includes(j),used=outfit().includes(j)
 if(tab===2?!own:tab!==Number(isDress25(j)))return ''
 return '<div class="note"><b>'+name+'</b><p>'+ (n?skills[i]+' +'+n:'初始款')+(story?' · 专属故事':'')+'</p>'+cityButton(used?(j?'换下':'已佩戴'):own?'穿戴':balance()<price?'余额不足 · ¥'+price:'购买并穿戴 ¥'+price,'dress('+j+','+tab+')',used&&!j||!own&&balance()<price||g.end!=null)+'</div>'
 }).join('')+'</div>')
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
 pop(store?'成长商店':'个人养成','<p>¥'+balance()+'　活动点 '+g.ap+'</p>'+(store?'<div class="row"><button onclick="training(true)">课程</button><button onclick="training(true,1)">丹药</button><button onclick="shop()">百货</button></div>':'')+'<small>'+(store?'课程提升属性与技能各 1 点，丹药提升一项属性 2 点。两者共用每日限额。':'自主练习每次消耗 1 点。')+' 每项每天一次。括号内为基础值含职业加成。</small><div class="catalog">'+skills.map((s,i)=>{
 let price=store?(tab?1280:680)+i*20:0,used=town().trained[i+9*Number(store)]===g.t
 return '<div class="note"><b>'+(store?list[i]:techniques[i]+'练习')+'</b><p>'+s+' '+valueAt(i)+'（'+permanent(i)+'）</p>'+cityButton(used?'今日已完成':permanent(i)>=100?'已满':price?'¥'+price+' · '+(tab?'服用':'学习'):'练习 +1','train('+[i,store,tab]+')',g.done||used||permanent(i)>=100||(store?balance()<price:!g.ap))+'</div>'
 }).join('')+'</div>'+(store?'':cityButton('成长商店','training(true)')+cityButton('学业与职业','career()')+activityButton(2)+activityButton(0)))
}
function train(i,store=false,tab=0){
 let z=town(),a=i+9*Number(store),price=store?(tab?1280:680)+i*20:0
 if(g.done||z.pending||z.trained[a]===g.t||permanent(i)>=100||(store?balance()<price:!g.ap))return
 let name=store?(tab?elixirs:courses)[i]:techniques[i]+'练习'
 if(!effort(store?2:6,0,store&&!!tab))return
 if(store)post(-price,name);else g.ap--
 z.trained[a]=g.t
 cityNote(name+(price?' −¥'+price:' −1 点')+' · '+grow(i,tab?2:1,store&&!tab?1:0))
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
 return cityButton(a.name+'　'+(k===2?'打工 +¥500 · 职场经验 +'+partTimeXP26:'¥'+a.fee+(d===9&&!life().student?' · 职场经验 +6':''))+' · '+skills[a.i]+' +'+a.n+' · '+techniques[a.i]+'技能 +'+a.n+'　'+(why||'1 点'),'project('+d+','+k+')',!!why)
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
 cityNote(msg);town().book.at(-1).d=d;lobby();pop(name,'<p>'+esc(msg)+'</p>'+cityButton('回到地图','cityMap()'))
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
 if(!m)return datePage(d,i)
 let f=i&&rival(g,i-1)?.sex==='女',r=intimate[d],n=town().privateCount?.[d+'-'+i]||0
 let line=f?'她特意等人群散了才过来。「今天就我们两个吧。我有点想念以前，什么事都先跟你说的时候。」':r[0]
 let opts=f?['坐到她身边，聊起只有你们懂的旧事','「我也会在意你先告诉了别人。」']:r.slice(1,3)
 let out=f?['她从手机里翻出一张合照。你才知道，这么多年她一直没换过收藏夹封面。','她愣了愣，往你手里塞了一颗糖。「那我们扯平了。」']:r.slice(3)
 if(n%3===1){line='上次离开'+districts[d][1]+'时，'+nameAt(g,i+1)+'说过「别告诉别人」。今天见面，第一句话却是：「你真的谁也没说？」';opts=['「我以为这是我们之间的约定。」','「听起来，你倒有些失望。」'];out=['对方垂下眼。「我怕你连想起来的时候，都不敢高兴。」','「有一点。」这一次，你没听见惯常的否认。']}
 if(n%3===2){line='来之前你收到一句「算了」。可你刚到，'+nameAt(g,i+1)+'就把藏在身后的热饮递给你。「我还是来了。」';opts=['接过来，问那条消息算什么','「下次换你等我的消息。」'];out=['「怕你先说不来。」杯套上写着你的名字，墨水已经晕开。','对方把剩下那杯放在你手边。「那我先等着。」']}
 return {line,opts,out,reply:['回去的路上，我忍不住回了好几次头。','今天那句话，你还记得吗？'],answers:['「下次见面，再说给我听。」','「我想先把今晚留在这里。」']}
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
 cityNote(msg,i);lobby();pop('天色渐暗','<p>'+esc(msg)+'</p>')
}
function validLife(p){
 let z=p.city,l=z.life
 if(!validDaily25(p)||!validTower25(l))return false
 if(l?.edition===31&&(typeof l.graduated!=='boolean'||typeof l.fullTime!=='boolean'||l.fullTime&&(!l.graduated||l.student||p.city.daily?.out||l.rank<1)||!l.fullTime&&l.rank>=1))return false
 if(l?.edition>=29&&(!seq(l.edu,2)||l.edu.length!==2+p.npc.length||!validNum(l.classDay,p.t+(z.daily?.offset||0))))return false
 let maxDay=p.t+(z.daily?.offset||0)
 if(l?.edition===31&&!validPaper31(l,maxDay))return false
 let keyed=(a,fn)=>!a||typeof a==='object'&&Object.entries(a).every(([k,v])=>fn(k,v))
 if(l&&(!['flat','car'].every(k=>l[k]===undefined||validNum(l[k],5))||!['atHome','rewarded','drilled','visitDay','driveDay','club0','club1','club2'].every(k=>l[k]===undefined||validNum(l[k],maxDay))||!keyed(l.memories,(k,v)=>/^e(?:0[0-3][0-9ab]|1[0-3][01])[01]$/.test(k)&&+k[2]<=p.npc.length&&validNum(v,maxDay))||!keyed(l.visits,(k,v)=>/^e[01][0-3][0-5]?$/.test(k)&&validNum(v,maxDay))))return false
 if(l&&(!seq(l.points,1000000)||l.points.length!==9||!validNum(l.rank,l.edition>=25?10:6)||!validNum(l.xp,10000000)||!validNum(l.work,500000)||![5000,3280].includes(l.opening)||!validNum(l.paid,100000)||!validNum(l.last,p.t)||!(l.costume===-1||validNum(l.costume,goods.length-1)&&isDress25(l.costume)&&p.rose?.owned?.includes(l.costume))||!Array.isArray(l.ledger)||!l.ledger.every(x=>validNum(x?.day,maxDay)&&Number.isSafeInteger(x.amount)&&typeof x.label==='string')||l.worn&&!seq(l.worn,goods.length-1)))return false
 return (!z.chat||Array.isArray(z.chat)&&z.chat.every(x=>x&&validNum(x.day,maxDay)&&validNum(x.i,p.npc.length)&&strings([x.line,x.reply,x.after])))&&keyed(z.calls,(k,v)=>/^[0-3]$/.test(k)&&validNum(v,maxDay))&&keyed(z.privateCount,(k,v)=>/^[0-8]-[0-3]$/.test(k)&&validNum(v,100000))
}
