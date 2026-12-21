// 雾川市 · 职业、居所和城市生活
const levels=[
 [0,0,6000,0],[60,70,8000,0],[120,74,11000,0],[200,78,15000,0],
 [400,82,20000,1],[600,86,25000,2],[800,90,30000,3]
]
const realty=[
 ['云栖 · 合租房',0,'窗下的书桌刚好放得下一盏灯。房东在冰箱上给你留了一层。',0],
 ['青梧 · 晴窗一居',26800,'靠近大学城的小套间，朝南的阳台能看见图书馆顶楼的灯。',1],
 ['南艺 · 画廊公寓',56800,'老厂房改建的挑高公寓。整面白墙可以用来放电影。',2],
 ['临江 · 澜庭平层',109800,'落地窗外能看见两岸灯火，厨房和客厅之间隔着一座长岛台。',3],
 ['西郊 · 听松别墅',256000,'山路拐弯处的独栋住宅，雨落在玻璃花房上，像一阵掌声。',4]
]
const motors=[
 ['暂无车辆',0,'步行和公共交通可以抵达所有普通地点。',0],
 ['霁蓝 · 双门小车',12800,'好停也好开。副驾手套箱里藏着一张旧城地图。',1],
 ['霜银 · 旅行车',32800,'后排可以放平，宽大的天窗适合在山顶看星星。',2],
 ['曜夜 · 行政轿车',69800,'深色内饰，后排有独立阅读灯。车门合上，街声就远了。',3],
 ['白昼 · 限量跑车',168000,'象牙白车身，酒红色座椅。只给另一个人留了位置。',4]
]
function jobTitle(r=life().rank){
 if(life().student)return '在校生'
 let art=assignment().includes('工作室')
 return (art?['新人','资深成员','主创','项目负责人','创意总监','工作室副经理','工作室总经理']:['新人','骨干','主管','负责人','总监','副经理','总经理'])[r]
}
function money(v){return '¥'+v.toLocaleString('zh-CN')}
function pay(){return life().student?6000:levels[life().rank][2]}
function assetIndex(type){return life()[type]||0}
function assetName(type){return (type==='flat'?realty:motors)[assetIndex(type)][0]}
function bothTiers(){return Math.min(assetIndex('flat'),assetIndex('car'))}
function grade(n){return ['普通','一星','二星','三星','四星'][n]}
function promoStats(){
 const custom=[
 [/国际超模|国家级运动员|知名导演|舞蹈演员|模特|演员|律师|分析师|教练|摄影师/,talent(g.job)],
 [/店员|店长|店主|接待|销售|主理人|顾问|经纪|公关|市场|运营|领队|导游/,[4,3]],
 [/金融|法务|财务|造价|经理|制片人|发行|策划/,[2,3]],
 [/主唱|贝斯手|陶艺|漆艺|修复师|作家|编辑|记者|作者|摄像|灯光|收音|调音|调香|设计|策展|建筑师/,[5,2]],
 [/主持|讲解|讲师|解说|主播|翻译|译者/,[1,4]],
 [/化妆|造型/,[0,5]],
 [/工程|研究|配方|机械|气象|地质|观测|大副|通信|设备|项目专员|行政/,[2,7]],
 [/咖啡|花艺|面包|烘焙|甜点/,[4,5]],
 [/医生|兽医|咨询师|饲养|志愿者|队医|老师|教师/,[2,4]],
 [/选手|救生|队员|巡逻|船员|保护员|体能师|定线员|攀岩/,[6,7]]
 ]
 return (custom.find(([re])=>re.test(g.job))?.[1]||talent(g.job)).slice(0,2)
}
function promotion(){
 const l=life(),r=l.rank+1
 if(l.student||!levels[r])return null
 let [xp,target,salary,tier]=levels[r]
 let rows=[['职场经验',l.xp,xp],...promoStats().map(i=>[skills[i],permanent(i),target])]
 if(tier)rows.push(['房产星级',assetIndex('flat'),tier],['车辆星级',assetIndex('car'),tier])
 return {r,rows,ok:rows.every(([,v,n])=>v>=n),salary}
}
function promote(){
 const x=promotion()
 if(!x?.ok||g.done||g.end!=null||town().pending)return
 life().rank=x.r
 let msg='晋升为'+jobTitle()+'，下期月薪 '+money(pay())+'。'+(x.r===4?'高端场所和四星房车已解锁。':'')
 cityNote(msg);lobby();pop('晋升通知','<p>'+msg+'</p>'+cityButton('返回职业','career()')+(x.r>=4?cityButton('查看高端场所','salon()'):''))
}
function promotionView(){
 const x=promotion()
 if(life().student)return '<p>生活费按月发放。在校期间可做兼职、购置房车。</p>'
 return (x?'<section class="progress24"><b>下一级 · '+jobTitle(x.r)+'</b><small>月薪 '+money(x.salary)+'</small>'+x.rows.map(([key,v,n])=>'<div><label>'+key+'</label><progress value="'+Math.min(v,n)+'" max="'+n+'"></progress><strong>'+(v>=n?'✓ ':'')+v+' / '+n+'</strong></div>').join('')+cityButton(x.ok?'申请晋升':'尚未达到条件','promote()',!x.ok||g.done)+'<small>按职业加成后的永久属性考核。服饰加成和临时增益不计入。</small></section>':'<p>已达到当前职业最高级别。</p>')+
 '<details><summary>职级与待遇</summary>'+levels.map(([xp,n,s,tier],r)=>'<p>'+jobTitle(r)+'　'+money(s)+(r?' · 经验 '+xp+' · 双属性 '+n+(tier?' · 房车各至少'+grade(tier):''):'')+'</p>').join('')+'<small>工作日自动出勤 +4 经验，今日实践 +6 经验，每天可另做一次专项训练 +4 经验。每月末奖金为月薪的 10%，第 360 天额外发一个月工资，此后每年相同。</small></details>'
}
function careerDrills(){
 if(life().student)return ''
 return '<h3>专项训练</h3><small>每天二选一 · 每次 1 点，职场经验 +4</small>'+promoStats().map((i,j)=>cityButton(['镜头仪态','现场陈述','案例拆解','谈判推演','合作复盘','创作打磨','耐力训练','限时交付','细节追踪'][i]+' · '+skills[i]+' +1','drill('+j+')',g.done||!g.ap||life().drilled===g.t)).join('')
}
function drill(j){
 let l=life(),i=promoStats()[j]
 if(l.student||g.done||!g.ap||l.drilled===g.t||town().pending||i==null)return
 l.drilled=g.t;l.xp+=4;g.ap--
 let msg='专项训练 · −1 点 · 职场经验 +4 · '+grow(i,1,1)
 cityNote(msg);lobby();career()
}
function bonusPay(l){
 if(l.student||g.t%30!==0||l.rewarded===g.t)return
 l.rewarded=g.t
 let month=pay()/10
 post(month,'月末奖金');cityNote('月末奖金 +'+money(month))
 if(g.t%360===0){post(pay(),'年终奖金');cityNote('年终奖金 +'+money(pay()))}
}
function calendarButton(){
 return g.t>=71&&!g.done&&g.end==null?'<button class="shiftTag" onclick="lifeCalendar()">继续生活</button>':''
}
function lifeCalendar(){
 if(town().pending)return encounter()
 pop('生活日历','<p>今天是第 '+g.t+' 天。结局选择会保留到你主动回应时。跳过的日子只计算出勤、薪资与奖金，不替你做感情选择。剩余活动点不结转。</p><small>下次发薪 · 第 '+(31+30*life().paid)+' 天　年末 · 第 '+(360*(1+Math.floor(g.t/360)))+' 天</small>'+[...new Set([1,7,30-g.t%30,31+30*life().paid-g.t])].map(n=>cityButton('度过 '+n+' 天 · 至第 '+(g.t+n)+' 天'+((g.t+n)%360===0?' · 年末':(g.t+n)%30===0?' · 月末':(g.t+n)%30===1?' · 发薪日':''),'advanceCity('+n+')')).join('')+cityButton('返回结局选择','render()'))
}
function advanceCity(n){
 if(!Number.isInteger(n)||n<1||n>30||g.t<71||g.done||g.end!=null||town().pending||g.t+n>100000)return
 let amount=balance(),xp=life().xp
 for(let j=0;j<n;j++){
 let p=g
 p.log.push({t:p.t,event:'城市生活',k:null,rest:true,txt:'保留结局选择',story:'第 '+p.t+' 天 · '+(life().attend?'已出勤':'休息日'),out:'',echo:'',inner:'',notes:town().book.filter(b=>b.day===p.t).map(b=>b.msg),actions:p.spent.slice(),moves:p.moves,delta:[0,0,0,0,0]})
 p.t++;p.ap=5;p.spent=[];p.moves={};delete p.startValues
 onDay()
 }
 lobby();pop('第 '+g.t+' 天','<p>度过 '+n+' 天<br>经验 +'+(life().xp-xp)+'　收入 +'+money(balance()-amount)+'</p>'+cityButton('查看钱包','walletCity()')+cityButton('继续生活','lifeCalendar()')+cityButton('回到大厅','modal.close()'))
}
function market(type='flat'){
 let list=type==='flat'?realty:motors,active=assetIndex(type),title=type==='flat'?'房产':'车辆'
 pop('雾川置业与车行','<div class="row"><button aria-pressed="'+(type==='flat')+'" onclick="market(\'flat\')">房产</button><button aria-pressed="'+(type==='car')+'" onclick="market(\'car\')">车辆</button><button onclick="shop()">百货</button></div><p>可用资金 '+money(balance())+'</p><small>每类持有一件，可按原价 80% 出售或换购。出售会关闭对应私会入口，已解锁的回忆保留。</small>'+list.map(([name,price,desc,tier],j)=>{
 let locked=j===4&&life().rank<4,own=j===active,net=price-list[active][1]*.8
 if(!j)return ''
 return '<section class="listing24"><small>'+grade(tier)+' · '+title+(own?' · 已持有':'')+'</small><h3>'+name+'</h3><p>'+desc+'</p><b>'+money(price)+'</b>'+cityButton(own?'出售 · 收回 '+money(price*.8):locked?'总监级开放':net>balance()?'余额不足':active?'换购':'购买','quoteTrade('+Number(type==='car')+','+(own?0:j)+','+active+')',(!own&&(locked||net>balance()))||g.end!=null)+'</section>'
 }).join('')+cityButton('我的家与车库','myPlace()'))
}
function quoteTrade(car,j,old,confirmed=false){
 let type=car?'car':'flat',list=car?motors:realty,l=life()
 if(town().pending||g.end!=null||old!==assetIndex(type)||!list[j]||j===old||j===4&&l.rank<4)return
 let back=list[old][1]*.8,price=list[j][1],net=price-back
 if(balance()<net)return
 let msg=(old?'出售 '+list[old][0]+'　+'+money(back)+'\n':'')+(j?'购买 '+list[j][0]+'　−'+money(price):'')
 if(!confirmed)return pop('确认交易','<p>'+msg+'</p><p>交易后余额 '+money(balance()-net)+'</p>'+cityButton('确认'+(j?old?'换购':'购买':'出售'),'quoteTrade('+[car,j,old,true]+')')+cityButton('取消','market(\''+type+'\')'))
 if(old)post(back,'出售 '+list[old][0])
 if(j)post(-price,'购买 '+list[j][0])
 l[type]=j;cityNote(msg);lobby()
 pop('交易完成','<p>'+msg+'</p><p>余额 '+money(balance())+'</p>'+cityButton('我的家与车库','myPlace()')+cityButton('继续选购','market(\''+type+'\')'))
}
function myPlace(){
 let flat=realty[assetIndex('flat')],car=motors[assetIndex('car')]
 pop('我的家','<div class="window24" style="background-image:linear-gradient(transparent,#17111ef0),url(wide'+roseClock().light+'.webp)"><small>雾川市 · '+roseClock().time+'</small><h3>'+flat[0]+'</h3></div><p>'+flat[2]+'</p><p>'+car[0]+' · '+car[2]+'</p>'+
 cityButton('房产交易','market()')+cityButton('车辆交易',"market('car')")+
 [0,1].map(c=>cityButton((c?'车内私会':'邀请到家')+' · '+(quietReason(c,0)||'私会 2 点'),'guestList('+c+')',!!quietReason(c,0))).join('')+privateAlbum()+
 '<h3>一个人的时间</h3>'+homeProjects.map(([name,price,i],j)=>cityButton(name+' · '+(price?money(price):'免费')+' · '+skills[i]+' +'+(j===2?2:1)+' · 1 点','soloHome('+j+')',!g.ap||g.done||life().atHome===g.t||balance()<price)).join('')+cityButton('回到地图','cityMap()'))
}
const homeProjects=[
 ['整理书桌',0,7,'你把一沓没寄出去的明信片按日期排好，决定今晚不再给其中任何一张补写落款。'],
 ['试做新菜',85,4,'照着食谱做完才发现是两人份。你把另一份放进冰箱，给明天的自己留了张便签。'],
 ['冲洗旧照片',220,5,'最后一张底片慢慢显影。画面边缘有个按快门时没来得及躲开的人，正在看你。']
]
function soloHome(j){
 let [name,fee,i,line]=homeProjects[j],l=life()
 if(!g.ap||g.done||l.atHome===g.t||balance()<fee||town().pending)return
 g.ap--;l.atHome=g.t;if(fee)post(-fee,name)
 let msg=line+'\n'+grow(i,j===2?2:1)+' · −1 点'+(fee?' · −'+money(fee):'')
 cityNote(name+' · '+msg);lobby();pop(name,'<p>'+msg+'</p>'+cityButton('回家','myPlace()'))
}
const evenings=[
 [
 ['第二只枕头','新床上并排放着两只枕头。他捏了捏枕角，问你是哪一只。你说靠窗那只。他把另一只往窗边挪了半寸，抬眼等你的意思。','「今晚留下，好吗？」','「好。」他先握住你的手，等你凑近才吻下来。窗帘被风掀起，床头灯暗了下去。\n后来你靠在他肩头，听他承认，刚才其实想把枕头挪得更近些。','「陪我挑一盏阅读灯吧。」','你们并肩坐在地毯上，翻到最后一页，才发现一直看的是两本不同的目录。','那只枕头，能不能一直给我留着？','我投暖黄色那盏一票。'],
 ['半首慢歌','他帮你洗完杯子，衬衣袖口洇湿了一圈。音箱放起一首老歌，你牵着他的袖子退了一步，他顺势领你转了个圈。','「我想吻你。你呢？」','他轻声说「我也想」。你吻上去，舞步停在卧室门边。唱针转完了剩下半首，谁都没再去换面。\n不知过了多久，他从被子里摸出你的发圈，套在自己腕上。','「教我跳完这一支。」','他数着拍子，数到最后，你终于没再踩到他的脚。他郑重地鞠了一躬，向唯一的舞伴谢幕。','你忘在我手腕上的东西，打算什么时候来取？','下一支换你领舞。']
 ],
 [
 ['熄灯以后','车已经在私人车库里停稳熄火，卷帘门落下。他的手搭在门把上，听见你叫他的名字，又慢慢松开。「还想再待一会儿吗？」','「想。可以靠近一点吗？」','「过来吧。」他朝你伸出手。你们在熄灭的顶灯下接了一个很长的吻。玻璃一点点蒙上白雾。\n再亮灯时，歪掉的衣领怎么也理不平。他索性低下头，让你替他扣好最后一颗扣子。','「再听完一首歌就走。」','他把手机放进杯架，选了首足足八分钟的现场版。前奏响起，你们都没忍住笑。','我到家才发现，第二颗扣子还是扣错了。','还有一个十二分钟的版本。下次听吗？'],
 ['后座的纸袋','私人车库的门已经关好，车停稳熄了火。两个人坐在后座拆刚买的书。夹页里掉出一张手写的书签，上面是你的名字。','「想亲我就告诉我。」','「想。」他答得比你预料的快。你说「我也是」，把书合上，先吻了他。纸袋滑到脚边，书签也跟着不见了。\n很久以后，他枕着你的膝盖，在座椅缝里找到那张皱巴巴的书签。','把书签翻过来，也写上他的名字。','他看了很久，问能不能把书借走。你说不行，只能来这里读。他当真翻回了第一页。','那张书签，我夹在最喜欢的一页了。','明天能接着读第二章吗？']
 ]
]
function privateAlbum(){
 let entries=Object.entries(life().memories||{}).sort((a,b)=>b[1]-a[1])
 if(!entries.length)return ''
 return '<details><summary>私会纪念册 · '+entries.length+' 段回忆</summary>'+entries.map(([key,day])=>{
 let [c,i,id,k]=key.slice(1).split('').map(Number),[title,line,yes,a,no,b]=evenings[c][id]
 return '<div class="note"><small>第 '+day+' 天 · '+esc(nameAt(g,i+1))+' · '+(c?'车库':'家中')+'</small><h3>'+title+'</h3><p>'+line+'</p><b>'+(k?no:yes)+'</b><p>'+(k?b:a)+'</p></div>'
 }).join('')+'</details>'
}
function guestOK(i){
 return g.age>=18&&!!town().links[i]&&(i===0?g.hage>=18:rival(g,i-1)?.sex==='男')
}
function quietReason(c,i){
 return !guestOK(i)?'仅限成年异性恋爱线':!assetIndex(c?'car':'flat')?(c?'需自有车辆':'需自有住宅'):g.done||g.end!=null?'今天已结束':life()[c?'driveDay':'visitDay']===g.t?'今天已赴约':g.ap<2?'活动点不足':''
}
function quietButton(c,i,showName=false){
 let why=quietReason(c,i)
 return cityButton((showName?nameAt(g,i+1):c?'私人车库':'我的卧室')+' · '+(why||'私会 2 点'),'privatePass('+[c,i]+')',!!why)
}
function guestList(c){
 pop(c?'私人车库':'邀请到家','<p>选定回应后扣 2 点，离开不消耗活动点。与其他人私会仍可能被意中人发现。</p>'+town().links.map((_,i)=>guestOK(i)?quietButton(c,i,true):'').join('')+cityButton('返回','myPlace()'))
}
function privatePass(c,i,k){
 if(town().pending||quietReason(c,i))return
 let z=town(),l=life(),key='e'+c+i,count=l.visits?.[key]||0
 let [title,line,yes,a,no,b,x,y]=evenings[c][count%evenings[c].length]
 if(k==null)return pop(title,'<small>'+esc(nameAt(g,i+1))+'　/　'+assetName(c?'car':'flat')+'　/　2 点</small><p>'+line+'</p>'+[yes,no].map((s,j)=>cityButton(s,'privatePass('+[c,i,j]+')')).join('')+cityButton('暂不赴约','myPlace()'))
 if(k!==0&&k!==1)return
 g.ap-=2;l[c?'driveDay':'visitDay']=g.t;(l.visits??={})[key]=count+1
 let memory=key+(count%evenings[c].length)+k
 ;(l.memories??={})[memory]??=g.t
 let msg='私会 · '+title+'　−2 点\n'+line+'\n'+(k?no:yes)+'\n'+(k?b:a)+garmentStory()+'\n'+shiftLink(i,k?4:3,k?1:5,0)
 if(z.mail)(z.queue??=[]).push(z.mail)
 z.mail={i,day:g.t,line:k?y:x,options:([
  [[['「留着了，不许借给别人。」','「看你下次几点来。」'],['「听你的，暖黄。」','「那你负责来装灯。」']],
   [['「明天，顺便把歌听完。」','「先借你戴两天。」'],['「好，你别笑我。」','「得先把拍子数对。」']]],
  [[['「下次换我来。」','「别乱动，等我看看。」'],['「发给我，路上听。」','「留到我们下次见面。」']],
   [['「哪一页？我想知道。」','「好好收着，别再弄丢了。」'],['「可以，老地方见。」','「先猜猜结局。」']]]
  ])[c][count%2][k]}
 if(i>0&&z.links[0][0]>80&&Math.random()<.38)z.pending={i,j:0,m:1,onsite:false,via:(c?'有人看见你们一起开车回来':'邻居看见你们并肩进了电梯')+'，把这件事告诉了'+g.him+'。'}
 cityNote(msg,i);lobby()
 if(!z.pending)pop(title,'<p>'+esc(msg)+'</p>'+cityButton('查看消息','thread('+i+')')+cityButton('返回住处','myPlace()'))
}
const clubs=[
 ['中央 · 云顶酒店','在三十九层的落地窗前，整座城的灯像倒映在水里。',[
 ['主厨餐桌',980,4,'主厨请你为今晚最后一道甜品起名。你指着窗外亮到最后的那间办公室，说，就叫「终于下班」。'],
 ['商务圆桌',2200,3,'合作方第三次改口时，你请侍者撤掉空椅子。对方这才承认，一直没来的那位没有决定权。'],
 ['露台晚宴',4600,1,'开场嘉宾堵在路上。你举起杯子，用走错会场的故事替所有人解了围。']
 ]],
 ['南艺 · 棱镜艺廊','闭馆以后，修复师才会打开通向库房的门。',[
 ['修复室旁听',860,2,'侧光扫过画布，露出第一层草稿。一幅无人的海景下，竟还藏着两个人的背影。'],
 ['策展人夜游',1800,0,'你将两幅颜色相近的肖像并排挂起，灰色的那一幅忽然有了血色。'],
 ['版画工坊',3800,5,'压印机慢慢退开。你给这幅独版画盖上骑缝章，油墨沾在指腹上，几乎洗不掉。']
 ]],
 ['临江 · 银湾游艇会','从江面望回去，熟悉的街区换了一个方向。',[
 ['水上摄影',1280,8,'一只白鸟贴着水面飞过。你检查照片，发现翅尖正好碰到桥塔的影子。'],
 ['帆船训练',2600,6,'教练让你松一点绳。风把帆撑满，船头干脆地切开了一道浪。'],
 ['掌舵体验',5200,7,'回程时起了横风。你跟着领航员一点一点修正航向，最后稳稳地对准了浮标。']
 ]]
]
function salon(){
 let lock=life().rank<4
 pop('雾川 · 会员场所','<p>'+(lock?'达到总监级开放。可在职业面板查看要求。':'余额 '+money(balance())+' · 每处每天限一次，每次 1 点')+'</p>'+clubs.map(([name,desc,options],d)=>'<section class="listing24"><h3>'+name+'</h3><small>'+desc+'</small>'+options.map(([s,fee,i],k)=>cityButton(s+'　'+money(fee)+' · '+skills[i]+' / '+techniques[i]+'技能 +'+(k?2:1),'clubVisit('+[d,k]+')',lock||life()['club'+d]===g.t||!g.ap||g.done||balance()<fee)).join('')+'</section>').join('')+cityButton('学业与职业','career()')+cityButton('回到地图','cityMap()'))
}
function clubVisit(d,k){
 let l=life(),[title,fee,i,story]=clubs[d][2][k],n=k?2:1
 if(l.rank<4||g.done||town().pending||l['club'+d]===g.t||!g.ap||balance()<fee)return
 l['club'+d]=g.t;g.ap--;post(-fee,title)
 let msg=story+'\n−1 点 · −'+money(fee)+' · '+grow(i,n,n)
 cityNote(title+' · '+msg);lobby();pop(title,'<p>'+msg+'</p>'+cityButton('继续参观','salon()'))
}
function assetButtons(){
 return '<div class="shelf24">'+cityButton('房产交易','market()')+cityButton('车辆交易',"market('car')")+cityButton('高端场所','salon()')+'</div>'
}
function mapEntry(i,m){
 if(i>=0)return m&&guestOK(i)?'<div class="shelf24">'+quietButton(0,i)+quietButton(1,i)+'</div>':''
 return '<div class="shelf24">'+cityButton('我的家','myPlace()')+cityButton(assignment(),'career()')+cityButton('高端场所','salon()')+cityButton('兼职公告','jobsBoard()')+cityButton('今日行程','agenda()')+cityButton('雾川百货','shop()')+'</div>'
}
const zoneNames=['青梧大学城','中央商务区','临江 · 云栖','旧城区','星港商业区','南艺街区','西郊','临江新区','夜阑街区']
