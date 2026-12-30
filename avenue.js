// 雾川市 · 职业、居所和城市生活
const realty=[
 ['云栖 · 一居室',0,'窗下的书桌刚好放得下一盏灯。房东在冰箱上给你留了一层。',0],
 ['青梧 · 晴窗一居',69800,'靠近大学城的小套间，朝南的阳台能看见图书馆顶楼的灯。',1],
 ['南艺 · 画廊公寓',188000,'老厂房改建的挑高公寓。整面白墙可以用来放电影。',2],
 ['临江 · 澜庭平层',398000,'落地窗外能看见两岸灯火，厨房和客厅之间隔着一座长岛台。',3],
 ['西郊 · 听松别墅',898000,'山路拐弯处的独栋住宅，雨落在玻璃花房上，像一阵掌声。',4],
 ['云端 · 江心顶邸',1680000,'私人电梯直达顶层。环形露台可以看完一整场江上烟火。',5]
]
const motors=[
 ['暂无车辆',0,'步行和公共交通可以抵达所有普通地点。',0],
 ['霁蓝 · 双门小车',36800,'好停也好开。副驾手套箱里藏着一张旧城地图。',1],
 ['霜银 · 旅行车',86800,'后排可以放平，宽大的天窗适合在山顶看星星。',2],
 ['曜夜 · 行政轿车',198000,'深色内饰，后排有独立阅读灯。车门合上，街声就远了。',3],
 ['白昼 · 限量跑车',488000,'象牙白车身，酒红色座椅。只给另一个人留了位置。',4],
 ['星轨 · 典藏轿跑',988000,'深蓝车漆映着一排路灯，车钥匙上刻着你的名字。',5]
]
function money(v){return '¥'+v.toLocaleString('zh-CN')}
function assetIndex(type){return life()[type]||0}
function assetName(type){if(type==='flat'&&!assetIndex(type))return leaseTitle();return (type==='flat'?realty:motors)[assetIndex(type)][0]}
function bothTiers(){return Math.min(assetIndex('flat'),assetIndex('car'))}
function grade(n){return ['普通','一星','二星','三星','四星','五星'][n]}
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
function promote(confirmFullTime=false){
 const x=promotion()
 if(!x?.ok||g.done||g.end!=null||town().pending)return
 if(resting())return hospital()
 if(x.r===1&&confirmFullTime!==true){
  return pop('转为全职助理','<p>你已经毕业并通过岗位考核。签订全职合同后，从下个发薪日开始领取助理月薪 '+money(x.salary)+'，不再领取生活费及实习工资。</p><p>'+(life().flat?'已购房，无需支付房租。':life().rent===0?'须搬出学生公寓，入住一居室，月租 ¥1,000。':'保留现有租约，月租 '+money(rent25())+'。')+'</p>'+cityButton('签订全职合同','promote(true)')+cityButton('暂时继续实习','career()'))
 }
 if(!effort(2,4))return
 let l=life(),leaving=l.rent===0&&!l.flat
 l.fullTime=true;l.rank=x.r
 if(x.r===1){l.dual=false;l.primaryStudent=false}
 migrate27(g,l)
 let msg='晋升为'+jobTitle()+'，下期月薪 '+money(pay())+'。'+(x.r===4?'高端场所和四、五星房车已解锁。':'')
 if(x.r===1)msg+=' 自下期起停发生活费和实习工资。'
 if(leaving&&l.rent===1)msg+=' 你交还了学生公寓的钥匙，搬进云栖一居室。下次发薪日起每月扣租 ¥1,000。'
 cityNote(msg);lobby();pop('晋升通知','<p>'+msg+'</p>'+cityButton('返回职业','career()')+(x.r>=4?cityButton('查看高端场所','salon()'):''))
}
function careerDrills(){
 if(life().student)return ''
 return '<h3>专项训练</h3><small>每天二选一 · 每次 1 点，职场经验 +4</small>'+promoStats().map((i,j)=>cityButton(['镜头仪态','现场陈述','案例拆解','谈判推演','合作复盘','创作打磨','耐力训练','限时交付','细节追踪'][i]+' · '+skills[i]+' +'+Math.min(4,100-permanent(i))+' · '+techniques[i]+' +2','drill('+j+')',g.done||!g.ap||life().drilled===g.t)).join('')
}
function drill(j){
 let l=life(),i=promoStats()[j]
 if(l.student||g.done||!g.ap||l.drilled===g.t||town().pending||i==null)return
 if(daily().out||!effort(6,-1))return
 l.drilled=g.t;l.xp+=4;g.ap--
 let msg='专项训练 · −1 点 · 职场经验 +4 · '+grow(i,4,2)
 cityNote(msg);lobby();career()
}
function calendarButton(){
 if(!isFinal32()||g.done||g.end!=null)return ''
 const post=g.arc.after34
 return '<button class="shiftTag" onclick="lifeCalendar()">'+(post?'生活日历':'继续生活')+'</button>'+(post?'<button class="shiftTag" onclick="toggleFinal34()">'+(post.again?'返回后日谈':'再次选择结局')+'</button><button class="shiftTag" onclick="afterSummary()">本局总结</button>':'')
}
function lifeCalendar(){
 if(town().pending)return encounter()
 if(resting())return hospital()
 let d=today()
 pop('生活日历','<p>第 '+d+' 天。'+(g.arc.after34&&!g.arc.after34.again?'跳过这些天的后日谈，关系和资产保留。':'保留最后的感情选择。')+'照常出勤会在工作日自动打卡，每次 1 行动点、对应经验 +5。双重身份默认打卡上班，可另选同时上课。选择不打卡会累计缺勤，住院或被辞退时暂停。行动点不结转。</p><small>下次发薪 · 第 '+(31+30*life().paid)+' 天　年末 · 第 '+(360*(1+Math.floor(d/360)))+' 天</small>'+[...new Set([1,7,30-d%30,31+30*life().paid-d])].map(n=>cityButton('照常出勤 · '+n+' 天 · 至第 '+(d+n)+' 天','advanceCity('+n+')')).join('')+(!life().graduated&&life().dual&&!life().student&&!daily().out?[1,7].map(n=>cityButton('上班并上课 · '+n+' 天 · 每个工作日各 1 点','advanceCity('+n+',2)',g.ap<Number(dueClass29())+Number(dueShift()))).join(''):'')+cityButton('度过今天 · 不补打卡','advanceCity(1,false)')+cityButton(g.arc.after34&&!g.arc.after34.again?'返回后日谈':'返回结局选择','render()'))
}
function advanceCity(n,work=true){
 if(resting())return hospital()
 if(!Number.isInteger(n)||n<1||n>30||!isFinal32()||g.done||g.end!=null||town().pending||g.t+n>100000)return
 if(work&&g.ap<Number(dueShift())+Number(work===2&&!life().student&&dueClass29()))return pop('行动点不足','<p>今天剩余的行动点不足，无法完成所选打卡。可返回日历选择不补打卡。</p>'+cityButton('返回日历','lifeCalendar()'))
 let amount=balance(),xp=life().xp,study=life().studyXP,began=g.t,wasOut=daily().out,wasGrad=life().graduated
 for(let j=0;j<n;j++){
 let p=g
 if(work)attendance(true)
 if(work===2&&!life().student&&dueClass29())attendance(true,true)
 if(resting())break
 finalizeShift()
 p.log.push({t:p.t,event:'城市生活',k:null,rest:true,txt:g.arc.after34&&!g.arc.after34.again?'继续生活':'保留结局选择',story:'第 '+p.t+' 天 · '+([life().attend&&!life().student?'已出勤':'',life().classDay===today()?'已上课':''].filter(Boolean).join(' · ')||(isWeekday()?'未打卡':'休息日')),out:'',echo:'',inner:'',notes:town().book.filter(b=>b.day===p.t).map(b=>b.msg),actions:p.spent.slice(),singleAP:true,moves:p.moves,delta:[0,0,0,0,0]})
 p.t++;p.ap=5;p.spent=[];p.moves={};p.extra='';delete p.startValues;delete p.arc.activity
 onDay()
 if(!wasOut&&daily().out||resting()||!wasGrad&&life().graduated)break
 }
 lobby();if(resting())return hospital()
 pop('第 '+today()+' 天',(!wasGrad&&life().graduated?'<p>'+esc(daily().notice)+'</p>':'')+'<p>度过 '+(g.t-began)+' 天<br>'+('学业经验 +'+(life().studyXP-study)+'　职场经验 +'+(life().xp-xp))+'　收入 +'+money(balance()-amount)+'</p>'+cityButton('查看钱包','walletCity()')+cityButton('继续生活','lifeCalendar()')+cityButton('回到大厅','modal.close()'))
}
function market(type='flat'){
 let list=type==='flat'?realty:motors,active=assetIndex(type),title=type==='flat'?'房产':'车辆'
 pop('雾川置业与车行','<div class="row"><button aria-pressed="'+(type==='flat')+'" onclick="market(\'flat\')">房产</button><button aria-pressed="'+(type==='car')+'" onclick="market(\'car\')">车辆</button><button onclick="shop()">百货</button></div><p>可用资金 '+money(balance())+'</p><small>每类持有一件，可按原价 80% 出售或换购。出售会关闭对应私会入口，已解锁的回忆保留。</small>'+list.map(([name,price,desc,tier],j)=>{
 let locked=j>=4&&life().rank<4,own=j===active,net=price-list[active][1]*.8
 if(!j)return ''
 return '<section class="listing24"><small>'+grade(tier)+' · '+title+(own?' · 已持有':'')+'</small><h3>'+name+'</h3><p>'+desc+'</p><b>'+money(price)+'</b>'+cityButton(own?'出售 · 收回 '+money(price*.8):locked?'项目负责人级开放':net>balance()?'余额不足':active?'换购':'购买','quoteTrade('+Number(type==='car')+','+(own?0:j)+','+active+')',(!own&&(locked||net>balance()))||g.end!=null)+'</section>'
 }).join('')+cityButton('我的家与车库','myPlace()'))
}
function quoteTrade(car,j,old,confirmed=false){
 let type=car?'car':'flat',list=car?motors:realty,l=life()
 if(town().pending||g.end!=null||old!==assetIndex(type)||!list[j]||j===old||j>=4&&l.rank<4)return
 let back=list[old][1]*.8,price=list[j][1],net=price-back
 if(balance()<net)return
 let msg=(old?'出售 '+list[old][0]+'　+'+money(back)+'\n':'')+(j?'购买 '+list[j][0]+'　−'+money(price):'')
 if(!confirmed)return pop('确认交易','<p>'+msg+'</p><p>交易后余额 '+money(balance()-net)+'</p>'+cityButton('确认'+(j?old?'换购':'购买':'出售'),'quoteTrade('+[car,j,old,true]+')')+cityButton('取消','market(\''+type+'\')'))
 if(!effort(3,0,true))return
 if(old)post(back,'出售 '+list[old][0])
 if(j)post(-price,'购买 '+list[j][0])
 l[type]=j;cityNote(msg);lobby()
 pop('交易完成','<p>'+msg+'</p><p>余额 '+money(balance())+'</p>'+cityButton('我的家与车库','myPlace()')+cityButton('继续选购','market(\''+type+'\')'))
}
function myPlace(){
 if(resting())return hospital()
 let flat=assetIndex('flat')?realty[assetIndex('flat')]:[leaseTitle(),0,['窗台上摆满了舍友的多肉植物。学生公寓免租。升至助理时须搬出。','月租 ¥1,000。窗下的书桌刚好放得下一盏灯。','月租 ¥3,000。九项属性各 +3，搬离后取消。'][life().rent]],car=motors[assetIndex('car')]
 pop('我的家','<div class="window24" style="background-image:linear-gradient(transparent,#17111ef0),url(wide'+roseClock().light+'.webp)"><small>雾川市 · '+roseClock().time+'</small><h3>'+flat[0]+'</h3></div><p>'+flat[2]+'</p><p>'+car[0]+' · '+car[2]+'</p>'+
 roomsMenu()+(assetIndex('flat')?'':cityButton('更换租住方式','rentMenu()'))+cityButton('房产交易','market()')+cityButton('车辆交易',"market('car')")+
 [0,1].map(c=>cityButton((c?'车内私会':'邀请到家')+' · '+(quietReason(c,0)||'私会 1 点'),'guestList('+c+')',!!quietReason(c,0))).join('')+privateAlbum()+
 cityButton('回到地图','cityMap()'))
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
 let [c,i,id,k]=key.slice(1).split('').map(x=>parseInt(x,16)),[title,line,yes,a,no,b]=evenings[c][id]
 return '<div class="note"><small>第 '+day+' 天 · '+esc(nameAt(g,i+1))+' · '+(c?'车库':roomNames25[Math.floor(id/2)])+'</small><h3>'+title+'</h3><p>'+line+'</p><b>'+(k?no:yes)+'</b><p>'+(k?b:a)+'</p></div>'
 }).join('')+'</details>'
}
function guestOK(i){
 return g.age>=18&&!!town().links[i]&&(i===0?g.hage>=18:rival(g,i-1)?.sex==='男')
}
function quietReason(c,i){
 return resting()?'住院中':!guestOK(i)?'仅限成年异性恋爱线':!assetIndex(c?'car':'flat')?(c?'需自有车辆':'需自有住宅'):g.done||g.end!=null?'今天已结束':life()[c?'driveDay':'visitDay']===g.t?'今天已赴约':g.ap<1?'活动点不足':''
}
function quietButton(c,i,showName=false){
 let why=quietReason(c,i)
 return cityButton((showName?nameAt(g,i+1):c?'私人车库':'邀请到家')+' · '+(why||'私会 1 点'),'privatePass('+[c,i]+')',!!why)
}
function guestList(c){
 pop(c?'私人车库':'邀请到家','<p>选定回应后扣 1 点，离开不消耗活动点。与其他人私会仍可能被心动对象发现。</p>'+town().links.map((_,i)=>guestOK(i)?quietButton(c,i,true):'').join('')+cityButton('返回','myPlace()'))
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
 pop('雾川 · 会员场所','<p>'+(lock?'达到项目负责人级开放。可在职业面板查看要求。':'余额 '+money(balance())+' · 每处每天限一次，每次 1 点')+'</p>'+clubs.map(([name,desc,options],d)=>'<section class="listing24"><h3>'+name+'</h3><small>'+desc+'</small>'+options.map(([s,fee,i],k)=>cityButton(s+'　'+money(fee)+' · '+skills[i]+' / '+techniques[i]+'技能 +'+(k?2:1),'clubVisit('+[d,k]+')',lock||life()['club'+d]===g.t||!g.ap||g.done||balance()<fee)).join('')+'</section>').join('')+cityButton('学业与职业','career()')+cityButton('回到地图','cityMap()'))
}
function clubVisit(d,k){
 let l=life(),[title,fee,i,story]=clubs[d][2][k],n=k?2:1
 if(l.rank<4||g.done||town().pending||l['club'+d]===g.t||!g.ap||balance()<fee)return
 if(!effort(8,4))return
 l['club'+d]=g.t;g.ap--;post(-fee,title)
 let msg=story+'\n−1 点 · −'+money(fee)+' · '+grow(i,n,n)
 cityNote(title+' · '+msg);lobby();pop(title,'<p>'+msg+'</p>'+cityButton('继续参观','salon()'))
}
function assetButtons(){
 return '<div class="shelf24">'+cityButton('房产交易','market()')+cityButton('车辆交易',"market('car')")+cityButton('高端场所','salon()')+'</div>'
}
function mapEntry(i,m){
 if(i>=0)return m&&guestOK(i)?'<div class="shelf24">'+quietButton(0,i)+quietButton(1,i)+'</div>':''
 return '<div class="shelf24">'+paperLink31()+['我的家',assignment(),'市立医院','雾川百货','高端场所','兼职公告','今日行程','背包'].map((name,j)=>cityButton(name,'mapGo25('+(j+9)+')')).join('')+'</div><small>每天首次到访开放地点，有机会收到私会礼物。</small>'
}
const zoneNames=['青梧大学城','中央商务区','临江 · 云栖','旧城区','星港商业区','南艺街区','西郊','临江新区','夜阑街区']
