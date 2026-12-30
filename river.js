// 日程由档案、天数和时段决定。查看地图和读档不会重掷。
const slotsAt=['07:30','10:00','13:30','17:30','20:00']
// 回目三档节奏（14速通/32标准/71沉浸；旧档28/42插值兼容）：
// 正向好感/暧昧/信任增益按系数放慢，负向变化不放大，避免长档前两周满好感、也避免惩罚翻倍。
function spanDays(){return g.arc?.span||32}
function spanPace(span=spanDays()){return span<=14?1:span<=28?.8:span<=32?.75:span<=42?.65:span<=71?.5:span<=120?.35:.3}
function paceScale(n,cur=0){if(n<=0)return n
 let f=spanPace()*(spanDays()>=32?(cur>=70?.3:cur>=50?.6:1):1) // 高位递减：越接近满格涨得越慢，长档不早早爆表
 return Math.max(cur>=95?0:1,Math.round(n*f))}
function paceWin(base){let s=spanDays();return base+(s>120?6:s>=120?4:s>=71?2:s>=32?1:0)} // 冷却/窗口：长档更宽
function paceCool(){let s=spanDays();return s>120?20:s>=120?16:s>=71?12:s>=32?9:7} // 告白/分手后冷却
function slotNow(){return g.done?5:5-g.ap}
function timeVisible(day,time){if(day<g.t||g.done)return true;let mins=s=>{let p=String(s).split(':').map(Number);return (p[0]||0)*60+(p[1]||0)};return mins(time)<=mins(roseClock().time)}
function schedule(i,h=slotNow()){
 if(h>=5)return -1
 let role=i?g.npc[i-1][1]:g.role
 let salt=Array.from(nameAt(g,i+1)+role).reduce((x,c)=>x+c.codePointAt(0),i*17)
 let weekend=(g.t-1)%7>=5, wet=roseClock().sky==='小雨'
 let student=/同学|学生|课题组|社团|[大研博][一二三四五]/.test(role)||(!i&&town().students[1])
 let stage=/演员|导演|舞|剧|艺人|歌手|乐手|主唱|经纪/.test(role)
 let pool=h===0?[2,3,7]:h===1?[0,1,3,6,7]:h===2?[0,2,3,4,5,6,8]:[2,3,4,5,7,8]
 let d=!weekend&&h===1?(student?0:stage?5:/咖啡|烘焙|花艺/.test(role)?3:1):pool[(salt+g.t*3+h+i)%pool.length]
 if(d===1&&g.t%7===0)d=2
 return d===7&&wet?3:d
}
function crowd(d){return town().links.map((_,i)=>i).filter(i=>schedule(i)===d)}
function present(d){return crowd(d).map(i=>nameAt(g,i+1)).join('、')}
function itinerary(i){
 return '<div class="itinerary">'+slotsAt.map((t,h)=>{
 let d=schedule(i,h)
 return '<button '+(slotNow()===h?'aria-pressed="true" onclick="visit('+d+')"':'disabled')+'><small>'+t+'</small>'+districts[d][1]+'</button>'
 }).join('')+'</div>'
}
function riverProfile(i){
 return cityButton('私信与行程','thread('+i+')')+(i===0&&town().known.includes(1)?'<p>已发现 · 在校生</p>':'')+routeInfo(i)
}
function portraitAt(i){
 return i?rivalPic(rival(g,i-1),54):malePic(g.maleID??0,'width:54px;height:68px;border-radius:10px')
}
function phoneList(){
 return '<div class="contacts">'+mentorCard31()+town().links.map((_,i)=>{
 let unread=messages().filter(m=>m.i===i)
 return '<button onclick="wxContactProfile(\'p'+i+'\')">'+portraitAt(i)+'<span><b>'+esc(wxDisplayName('p'+i))+'</b>'+(wxRemark('p'+i)?'<small>'+esc(nameAt(g,i+1))+'</small>':'')+'<small>'+esc(unread[0]?.line|| (emoOf(i).fatigue>=50?fatigueWord(emoOf(i).fatigue)+' · 回复变慢了':isCold(i)?'回复很慢 · 像在躲你':slotNow()===5?'今天已结束':districts[schedule(i)][1]))+'</small></span>'+(unread.length?'<em>'+unread.length+'</em>':'')+'</button>'
 }).join('')+'</div>'
}
function mobile(){
 if(town().pending)return encounter()
 currentRose=1
 pop('手机','<section class="handset riverPhone" style="background-image:linear-gradient(#14121c44,#14121cdf),url(tall'+g.rose.wall+'.webp)"><div class="clock">'+roseClock().time+'</div>'+(g.done||life().forecast===g.t?'':cityButton(roseClock().sky+' · '+g.him+' 发来消息','forecastText()'))+cityButton(radioLabel35(),'radio35()')+cityButton('失物招领 · 展场群聊','archive32()')+cityButton('城市动态'+(dynUnread()?' · '+dynUnread()+' 条新动态':''),'cityDynamics()')+cityButton('朋友圈'+(momUnread()?' · '+momUnread()+' 条新动态':''),'moments()')+cityButton('群聊'+(grpUnread()?' · '+grpUnread()+' 条新动态':''),'groupChat()')+cityButton('来电'+(callUnread()?' · '+callUnread()+' 条未接':''),'callCenter()')+cityButton('感情关系','network32()')+phoneList()+'<div class="riverApps">'+cityButton('招聘','hiring()')+cityButton('晚安问候','nightList()')+cityButton('背包','bag()')+cityButton('医院','hospital()')+cityButton('今日行程','agenda()')+cityButton('城市地图','cityMap()')+cityButton('双人纪念册','pop(\'相册\',keepsakes())')+cityButton('成长商店','training(true)')+cityButton('兼职公告','jobsBoard()')+cityButton('钱包 ¥'+balance(),'walletCity()')+cityButton('雾川百货','roseOpen(5)')+cityButton('更换壁纸','changeWall25()')+'</div>'+activityButton(1)+activityButton(5)+'</section><details><summary>全部往来记录</summary>'+cityLog()+'</details>',score37.cue('night','远音'),true)
}
function agenda(){
 pop('今日行程','<small>雾川市 · '+roseClock().sky+'　选择当前时段可前往偶遇。主动邀约可另选地点。</small>'+town().links.map((_,i)=>'<h3>'+esc(nameAt(g,i+1))+'</h3>'+itinerary(i)).join('')+secretButton()+cityButton('返回手机','mobile()'))
}
function thread(i){
 if(town().pending)return encounter()
 let all=messages(),inbox=all.map((m,j)=>m.i!==i?'':'<div class="letter"><small>第 '+esc(m.day)+' 天 · 待回复</small><p>'+esc(m.line)+'</p>'+m.options.map((s,k)=>cityButton(s,'answerCity('+k+','+j+',true)',g.done&&!daily().ward)).join('')+'</div>').join('')
 let recent=town().chat?.filter(x=>x.i===i).slice(-12).reverse()||[]
 pop(esc(nameAt(g,i+1)),cityButton('所有联系人','mobile()')+(g.arc?.fm35?.q?.i===i&&g.arc.fm35.q.guess>=0?cityButton(radioLabel35(),'radio35()'):'')+itinerary(i)+routeInfo(i)+
 confessCard(i)+(inbox||'<p>没有待回复的消息。</p>')+(inbox&&g.done&&!daily().ward?'<small>今天已经结束，回复按钮暂时禁用；进入下一天就能回他，消息不会丢。连续事件超过 4 天不回才会按冷处理推进。</small>':'')+
 cityButton('打电话 · 0 点 · 体力 −2','dialCall('+i+')',!canRing(i))+cityButton(g.arc.roles[i].male?'选地点约会 · 1 点':'朋友出行 · 1 点','cityMap('+i+')',resting()||g.done||g.ap<1)+(g.arc.roles[i].male?cityButton('私会 · 1 点','cityMap('+i+',1)',resting()||g.done||g.ap<1):'')+cityButton('关系选择','relation32('+i+')')+
 recent.map(x=>'<div class="letter"><small>第 '+x.day+' 天</small><p>'+esc(x.line)+'</p><p class="mine">'+esc(x.reply)+'</p><p>'+esc(x.after)+'</p></div>').join('')+'<details><summary>共同经历</summary>'+cityLog(i)+'</details>',score37.cue('night','远音'))
}
function recordChat(i,line,reply,after){
 let z=town();(z.chat??=[]).push({i,day:g.t,line,reply,after});z.chat=z.chat.slice(-160)
}
function canRing(i){return (!g.done||daily().ward)&&!town().pending&&town().calls?.[i]!==today()}
function ring(i,k){
 if(!canRing(i))return
 let d=schedule(i,Math.min(slotNow(),4)),name=nameAt(g,i+1),noise=['书页翻动的轻响','电梯抵达的提示音','水壶碰到花架的声音','咖啡机的蒸汽声','检票员在提醒观众关机','有人在试麦','柜员在核对邮编','风把话音吹得断断续续','唱针落下的沙沙声'][d]
 let line='电话接通了。'+noise+'。\n「怎么了？」'
 let options=['「没事，就是想听听你的声音。」','「你旁边还有谁？」','「你先忙，我晚点再找你。」']
 if(k==null)return pop('通话 · '+esc(name),'<p>'+line+'</p>'+options.map((q,j)=>cityButton(q,'ring('+i+','+j+')')).join('')+'<small>体力 −2，每人每天一次。</small>',score37.cue('night','远音'))
 let anxious=g.arc.roles[i].style===attach[0],avoid=g.arc.roles[i].style===attach[1],cold=isCold(i)
 let after=cold?['「嗯。」那边静了很久，雨声比人声清楚。','「没谁。」他答得很快，快得不像没事。','「好。」他先挂了，忙音拖得很长。'][k]:[avoid?'「哦。」那边静了几秒。你正想挂断，又听见一句「等一下」。':anxious?'「我一直以为你不会打了。」':'「那我换个安静的地方，你别挂。」',
 '「连打个电话，也得先问这个吗？」那头的声音远了。',
 anxious?'「晚点是几点？」':'「好。」你们都没有先按下挂断。'][k]
 if(!effort(2,k===1?-3:1,true))return
 let z=town();(z.calls??={})[i]=today();
 recordChat(i,line,options[k],after)
 let msg='通话\n'+options[k]+'\n'+after+'\n'+shiftLink(i,[2,-1,1][k],0,k===1?1:0)
 cityNote(msg,i);lobby();pop('通话结束','<p>'+esc(msg)+'</p>'+cityButton('查看私信','thread('+i+')'),score37.cue('night','远音'))
}
const chanceScenes=[
 ['隔着书架，一本书被往外推了一寸。空隙里露出一双熟悉的眼睛。','抽走那本书，悄声说「找到你了」','把书推回去，绕到另一排等着'],
 ['电梯快合上时，里面的人伸手挡了一下。旁边的同事突然不说话了。','坦然地站到身边','等门合上才发去一句「刚才没看见我？」'],
 ['花房的玻璃蒙着水汽。有人写了你名字里的一个字，见你进来就去擦。','在旁边补上剩下的字','「写给谁的？」'],
 ['店员指着角落问你：「还是送那桌？」靠窗的人也抬起头。','「这次我自己送。」','「你们店里常有人来找这位吗？」'],
 ['取票机吐出两张连座票。你刚要退开，身后有人叫住你。','「有一张是给我的？」','「你约的人迟到了？」'],
 ['后台有人喊你的名字。你探头看，台上只剩一个正在收拾东西的人。','越过一排空座走过去','「你是不是叫错人了？」'],
 ['柜台上压着一封没有寄出的信。熟悉的笔迹写到你的姓就断了。','借出自己的笔','「要我帮你寄吗？」'],
 ['同一段江堤，你们走了相反的方向。擦肩后，脚步声一起停了。','转身倒着走两步','「这次也是碰巧？」'],
 ['试听单上有一首歌被人点了两遍。第二遍响起，那人正好回头。','「再放一次吧。」','「你在等谁来听？」']
]
function chance(d,i,k){
 if(blocked(d,-1)||town().pending||schedule(i)!==d)return
 if(!g.arc.roles[i].male)return friendship32(d,i,k)
 let [line,a,b]=chanceScenes[d],name=nameAt(g,i+1),fee=+districts[d][4]
 if(k==null)return pop('偶遇 · '+esc(name),'<p>'+line+'</p><small>1 点 · ¥'+fee+'</small>'+[a,b].map((s,j)=>cityButton(s,'chance('+[d,i,j]+')')).join('')+cityButton('先离开','cityMap()'))
 let z=town();if(!effort(7,2))return
 g.ap--;post(-fee,districts[d][1]+'偶遇')
 let outcome=k?'对方的笑意停了一下。「你真想知道，还是已经替我想好了？」':'对方低头笑了。「我还在想，今天会不会遇见你。」'
 if(!i&&d===0&&z.students[1]&&!z.known.includes(1)){z.known.push(1);outcome+='\n借阅机提示他取回学生证。你第一次知道他还在这里念书。'}
 let msg=districts[d][1]+' · 偶遇 −1 点 · −¥'+fee+'\n'+[a,b][k]+'\n'+outcome+'\n'+shiftLink(i,k?3:6,0,0)
 cityNote(msg,i);z.book.at(-1).d=d;questDone(2);questDone(4)
 if(z.mail)(z.queue??=[]).push(z.mail)
 z.mail={i,day:g.t,line:k?'刚才我以为你在生气。是我会错意了吗？':'走出去才想起来，刚才忘了问你下次什么时候有空。',options:k?['「有一点。你没猜错。」','「我只是好奇。」']:['「下次你来定。」','「等我忙完找你。」']}
 lobby();pop('擦肩之后','<p>'+esc(msg)+'</p>'+cityButton('查看私信','thread('+i+')'))
}
// 来自不同天气的限时消息。回复不推进时钟。
const weatherMail={
 晴:[['照片右下角那只手是我的。你把我裁掉了？','「留着呢，原图只发你。」','「你不也没发那张合照？」'],['楼下有一小片彩虹，是喷泉照出来的。你看到了吗？','「等我一下，拍给我。」','「我以为你是专程来找我的。」']],
 小雨:[['你上次把伞借给我，自己怎么回去的？','「一路跑回去的。下次记得送我。」','「现在才想起来问？」'],['门卫说有人给你送伞了。那我这把呢？','「留着，我们一起撑。」','「你介意是谁送的？」']],
 多云:[['你发的那片云，我这边也能看见。原来离得这么近。','「你把窗户推开一点。」','「那怎么一次也没碰见？」'],['天暗得像要下雨。今天的日落好像等不到了。','「那就聊到天黑。」','「你等的是日落吗？」']],
 大风:[['楼下的招牌被吹歪了，你走后门吧。','「你还在楼下？」','「怎么对这儿比我还熟？」'],['刚才那条语音全是风声。你最后喊的是谁？','「是你。再喊一次给你听？」','「你猜我会叫谁？」']]
}
function forecastText(k){
 if(g.done||town().pending||life().forecast===g.t)return
 let sky=roseClock().sky,a=weatherMail[sky][Math.floor(g.t/3)%2]
 if(k==null)return pop('来自 '+esc(g.him),'<p>'+a[0]+'</p>'+a.slice(1).map((s,j)=>cityButton(s,'forecastText('+j+')')).join(''))
 if(!effort(2,0,true))return
 life().forecast=g.t
 let after=k?'聊天框里的「正在输入」消失了。过了几分钟，他回了一句「算我多心」。':'「好。」他又撤回，重新发来一句「我等你」。'
 recordChat(0,a[0],a[k+1],after)
 questDone(1);cityNote(sky+' · '+a[0]+'\n'+a[k+1]+'\n'+shiftLink(0,k?0:1,0,k?1:0),0)
 lobby();thread(0)
}

// 城市动态时间线（1A）：NPC 每日自主动向，玩家不操作世界也在变。只播报，不改数值。
const dynPools={
 work:['在{p}把一份文件改到第三版，茶凉了才想起来喝','在{p}开完长会，站在窗边看了很久的雨','在{p}替同事收了尾，功劳簿上没写自己的名字','在{p}赶进度，午饭只啃了半个饭团','在{p}被临时叫去救场，回来时袖口沾了墨','在{p}把日程表排满，又亲手划掉了一格','在{p}对着电脑发了会儿呆，屏幕停在没发出的那行字','在{p}提前交了活，却没急着走，绕去买了杯热的'],
 social:['在{p}和旧识碰了面，聊起从前时笑得有点勉强','在{p}陪朋友挑东西，全程心不在焉地看手机','在{p}被拉去合影，站在了最边上','在{p}听人诉苦到打烊，自己的事一句没提','在{p}偶遇熟人，寒暄三句就找借口先走了','在{p}请人喝了杯东西，账单却一直没等到下文','在{p}和人争了两句，又先低头道了歉','在{p}把聚会推了，理由写得客气又疏远'],
 spend:['在{p}买了件用不上的小东西，结账时没犹豫','在{p}逛了很久，最后只带走一束打折的花','在{p}试了又试，还是把那件外套挂了回去','在{p}订了两张票，选座时在连座上停了很久','在{p}给自己添了副耳机，旧的那副没舍得扔','在{p}把购物车清空了，又一件件加回来','在{p}买了双不合脚的鞋，说是好看就行','在{p}替人垫了钱，转账备注写了句「不用还」'],
 solo:['在{p}一个人坐到天黑，耳机里循环同一首歌','在{p}沿着江边走了很远，鞋边全是水渍','在{p}把旧照片翻出来看，又一张张扣回去','在{p}写了半页字，划掉重写，最后只剩日期','在{p}发了条动态又删掉，什么也没留下','在{p}喂了只流浪猫，蹲到腿麻才起身','在{p}把伞忘在了长椅上，走到街口又折回去','在{p}数了数桥上的灯，数到一半忘了数到哪'],
 mood:['在{p}盯着聊天框看了很久，最后只回了个表情','在{p}把手机调成静音，又忍不住翻过来看','在{p}路过你们去过的地方，脚步慢了半拍','在{p}听见有人喊了个相近的名字，回头太快','在{p}买了两杯喝的，走到半路才想起今天只有一个人','在{p}把对话框里的草稿删了，删之前看了三遍','在{p}站了很久，雨停了才想起来收伞','在{p}把你的备注改了，又改了回来']
}
function dynState(){let a=g.arc;if(!a)return null;a.dynamics??={list:[],lastDay:0,seenDay:0,recent:{}};a.dynamics.list??=[];a.dynamics.recent??={};return a.dynamics}
function dynSeed(n){let x=Math.sin(n)*10000;return x-Math.floor(x)}
function genDynamics(){
 let d=dynState();if(!d||!g.t||d.lastDay>=g.t)return
 d.lastDay=g.t
 town().links.forEach((l,i)=>{
  let r=g.arc.roles[i],cats=['work','work','social','spend','solo','solo']
  if(l[2]>=40||r.need>=50)cats.push('mood','mood')
  if(g.arc.partner===i)cats.push('mood','social')
  if(r.ex)cats.push('mood','solo')
  if(r.style===attach[0])cats.push('mood')
  if(r.style===attach[1])cats.push('solo','work')
  let base=(g.arc.seed||7)*131+g.t*17+i*101
  let cat=cats[Math.floor(dynSeed(base)*cats.length)]
  let h=Math.floor(dynSeed(base+2)*5),place=districts[schedule(i,h)][1]
  // 按模板去重：同一人物 5 天内同一模板句不再出现，即使地点不同（旧记录无 tpl 时由文案反推）
  let tplOf=x=>x.tpl||x.text.replace('在'+x.place,'在{p}')
  let win=spanDays()>=71?9:spanDays()>=32?7:5
  let blocked=new Set(d.list.filter(x=>x.i===i&&x.day>=g.t-win&&x.day<g.t).map(tplOf))
  let order=[cat,...Object.keys(dynPools).filter(c=>c!==cat)],text=null,tpl=null
  for(const c of order){let pool=dynPools[c],start=Math.floor(dynSeed(base+1)*pool.length)
   for(let k=0;k<pool.length;k++){let cand=pool[(start+k)%pool.length];if(!blocked.has(cand)){tpl=cand;text=cand.replace('{p}',place);break}}
   if(text)break}
  if(!text){tpl=dynPools[cat][0];text=(tpl||'').replace('{p}',place)}
  d.recent[i]=[...blocked,tpl].slice(-9)
  d.list.push({day:g.t,i,time:slotsAt[h],place,text,tpl})
 })
 d.list=d.list.slice(-(spanDays()>=71?480:300))
}
function dynUnread(){let d=dynState();return d?d.list.filter(x=>timeVisible(x.day,x.time)&&(x.day>d.seenDay||(x.day===d.seenDay&&slotsAt.indexOf(x.time)>(d.seenSlot??5)))).length:0}
function cityDynamics(){
 let d=dynState();genDynamics()
 let items=d.list.filter(x=>timeVisible(x.day,x.time)).sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time)))
 let html='<small>雾川市 · 你不在场的时候，他们也在过日子。</small>'+(items.length?items.map(x=>'<div class="letter"><small>第 '+x.day+' 天 · '+x.time+' · '+esc(x.place)+'</small><p><b>'+esc(nameAt(g,x.i+1))+'</b> '+esc(x.text)+'</p></div>').join(''):'<p>还没有动态。</p>')+cityButton('返回手机','mobile()')
 d.seenDay=g.t;d.seenSlot=g.done?5:slotNow()
 pop('城市动态',html,score37.cue('night','远音'),true)
 // 打开即已读：同步修正导航栈里手机页快照上的未读数，点 × 返回与「返回手机」一致
 if(typeof navStack!=='undefined')navStack.forEach(e=>{e.html=e.html.replace(/城市动态 · \d+ 条新动态/g,'城市动态')})
}

// 数值驱动行为（1B）：已有数值反过来让人物主动做事。不加新维度、不主动分手/告白。
// 醋意≥40 查岗（冷却3天）；依赖≥55 且信任<45 深夜来电（冷却3天）；
// 伤害累积≥18 且信任≤25、好感≥30 进入冷淡期（持续2天，冷却5天）。每日全员最多2件。
const behPools={
 jealous:[
  ['你今天和谁在一起？我路过的时候，看见你笑了。','「路过？你在哪条路上路过的？」','「普通朋友。你先别急。」'],
  ['定位发我。……算了，你当我没说。发不发？','「发你了。查完记得回我。」','「你这是查岗，还是想我？」'],
  ['他送你到楼下了？我在对面便利店，看得挺清楚。','「那你怎么不过来？」','「你跟踪我？」'],
  ['照片里那只手是谁的？别说是路人，路人不搭你肩膀。','「我把原图发你，你自己看。」','「你放大看了几遍？」'],
  ['你回他消息的速度，比回我快。','「他问的是正事。你问的是什么？」','「那你多发点，我慢慢回。」'],
  ['今晚别跟他走同一条路。我在桥头等你，雨还没停。','「等我，我这就过去。」','「你等多久了？」']],
 need:[
  ['（深夜来电）睡了吗？没事，就是……你别挂，听我把这支烟抽完。','「我陪你。你慢慢抽。」','「抽完就去睡，我数着。」'],
  ['（深夜来电）我刚梦见你走了。醒来第一件事是确认你还在。','「我在。你听，雨声还在。」','「梦里我走去哪了？」'],
  ['你今天没找我。我数了，一整天。','「现在找了，算不算数？」','「你数这个干什么。」'],
  ['（来电）别说话也行。你那边有声音，我就睡得着。','「那我把窗开着，你听雨。」','「明天你得请我喝咖啡。」'],
  ['我把你的备注改成了一个句号。这样找你的时候，看起来没那么急。','「改回来。我不怕你急。」','「句号也挺像你的。」'],
  ['（深夜来电）你要是忙就挂。我就是想确认，这个号码还通。','「通着呢。你说，我听。」','「下次别挑半夜确认。」']],
 cold:[
  ['嗯。','「就一个字？你今天怎么了。」','「好，我不吵你了。」'],
  ['在忙。晚点说。','「晚点是几点？我等。」','「行，你忙完再说。」'],
  ['随便，你决定。','「我决定你先把话说完。」','「那我决定了，你别后悔。」'],
  ['没事。','「没事的人不会隔六个小时回。」','「好，没事就好。」'],
  ['知道了。','「你知道什么了？说给我听听。」','「嗯，知道了就好。」'],
  ['（已读）','「我看见你读了。」','「……我先睡了。」']]
}
function behState(){let a=g.arc;if(!a)return null;a.behavior??={lastDay:0,cool:{},cold:{},recent:{}};a.behavior.cool??={};a.behavior.cold??={};a.behavior.recent??={};return a.behavior}
function isCold(i){let b=g.arc?.behavior;return !!(b&&b.cold&&b.cold[i]>=g.t)}
function genBehavior(){
 let b=behState();if(!b||!g.t||b.lastDay>=g.t)return[]
 b.lastDay=g.t
 let hurt=(g.v&&g.v[2])||0,cands=[]
 town().links.forEach((l,i)=>{
  let r=g.arc.roles[i];if(!r.male||bondRetreat(i))return
  let cool=b.cool[i]||{}
  let fat=emoOf(i).fatigue
  if(hurt>=(fat>=60?14:18)&&r.trust<=25&&l[0]>=30&&g.t-(cool.cold||-99)>=paceWin(5))cands.push({i,kind:'cold',sev:hurt+(25-r.trust)})
  else if(fat>=80)return // 疲惫过高：不再主动联系
  else if(!isCold(i)&&l[2]>=40&&g.t-(cool.jealous||-99)>=paceWin(3))cands.push({i,kind:'jealous',sev:l[2]})
  else if(!isCold(i)&&r.need>=55&&r.trust<45&&g.t-(cool.need||-99)>=paceWin(3))cands.push({i,kind:'need',sev:r.need})
 })
 cands.sort((x,y)=>y.sev-x.sev)
 let fired=cands.slice(0,2),z=town()
 fired.forEach(({i,kind})=>{
  let pool=behPools[kind],base=(g.arc.seed||7)*271+g.t*31+i*57+kind.length*13
  let blocked=new Set(b.recent[i]||[]),pick=null
  for(let k=0;k<pool.length;k++){let c=pool[(Math.floor(dynSeed(base)*pool.length)+k)%pool.length];if(!blocked.has(c[0])){pick=c;break}}
  pick??=pool[0]
  b.recent[i]=[...blocked,pick[0]].slice(-4)
  ;(b.cool[i]??={})[kind]=g.t
  if(kind==='cold')b.cold[i]=g.t+1
  let mail={i,day:g.t,line:pick[0],options:[pick[1],pick[2]],kind}
  if(z.mail)(z.queue??=[]).push(z.mail)
  z.mail=mail
  if(kind==='jealous'){let d=dynState();if(d)d.list.push({day:g.t,i,time:'20:00',place:districts[schedule(i,4)][1],text:'在你常去的地方附近停了很久，像是在等谁，又像只是路过'})}
  cityNote((kind==='cold'?'冷淡期 · ':kind==='need'?'深夜来电 · ':'查岗 · ')+pick[0],i)
 })
 return fired
}

// 主动告白 / 主动分手 / 主控分手挽留。开关 arc.npcConfess / arc.npcBreakup（默认开，旧存档默认开）。
// 告白：焦虑型好感≥55、混合型≥60（醋意≥40 时≥55 逼问）、回避型≥70；且信任≥35 或依赖≥45、伤害<18。
// 三选答应/再想想(3天)/拒绝(退缩3天)；被拒或收回后冷却7天；同时最多一人待处理。
// 分手：伤害≥18 且信任≤25 持续3天→预警→挽回窗口(28天模式2天/14天模式1天)→未拉回则分手进前任。
const confessPools={
 焦虑型:['我数过你回消息的时间，也数过你没回的。……我不想再数了。你愿意跟我在一起吗？','雨下了一整夜，我把想说的话写了又删。删到最后只剩一句：选我，好不好？','你每次说「晚点聊」，我都当真等。等到今天，我想问个准话——我们算什么？'],
 回避型:['有件事我拖了很久。……算了，直说吧。我想跟你在一起。你不用现在回答。','我本来打算一直不说。可是今天路过你楼下，我站了二十分钟。……在一起吧。','别看我，我说完就走。……我喜欢你，想正式一点。'],
 混合型:['我问你一句，你别躲。你对我，到底有没有一点是真的？有的话，我们就在一起。','我受够了猜来猜去。今晚你给我个答案：跟我在一起，还是以后别再对我笑了。','你看着我。……好，我先说。我想要你，不只是暧昧那种要。']}
const warnPools=[
 '我们谈谈吧。今晚，或者明天。有些话我憋了很久，再不说，我怕自己先走。',
 '你最近看我的眼神，像在看一个快要过期的人。……我们谈谈吧，我不想这样耗下去。',
 '我把你的东西收进了一个袋子，又拿出来了。来谈谈吧，在我下次收好之前。']
const breakupPools=[
 '好。那就到这里吧。袋子我放在门卫那儿了，你不用上楼。……以后下雨，记得带伞。',
 '我想了很久，不是冲动。我们分手吧。不是不喜欢了，是喜欢得太累了。',
 '就这样吧。你别送了，我自己走回去。……这条路我陪你走过很多次，记得路。']
const healPools=[
 '……好。我把袋子里的东西又放回去了。这次我们都别先松手。',
 '你来了，我就当你选我了。以后有话直说，别让我一个人猜到天亮。',
 '雨停了。你看，老天都给我们留了台阶。……这次好好走。']
const withdrawPools=[
 '那句话我收回了。你当没看见吧。……我还是会路过你楼下，只是不会再抬头了。',
 '三天到了。没关系，沉默也是一种回答。我把置顶取消了。',
 '算了，我替你把答案说了。就当那天雨太大，我说了胡话。']
function bondState(){let a=g.arc;if(!a)return null;a.bond??={lastDay:0,pending:null,cool:{},retreat:{},crisis:null,streak:0,cooloff:null,aftermath:null,recent:{}};a.bond.cool??={};a.bond.retreat??={};a.bond.recent??={};return a.bond}
const bondOpt=k=>g.arc?.[k]!==false
function bondRetreat(i){let b=g.arc?.bond;return !!(b&&b.retreat&&b.retreat[i]>=g.t)}
function bondMail(i,line,options,kind){let z=town();if(z.mail)(z.queue??=[]).push(z.mail);z.mail={i,day:g.t,line,options,kind};cityNote(line,i)}
function bondPick(pool,i,tag){let b=bondState(),base=(g.arc.seed||7)*389+g.t*41+i*67+tag.length*17,blocked=new Set(b.recent[tag+i]||[]),pick=null
 for(let k=0;k<pool.length;k++){let c=pool[(Math.floor(dynSeed(base)*pool.length)+k)%pool.length];if(!blocked.has(c)){pick=c;break}}
 pick??=pool[0];b.recent[tag+i]=[...blocked,pick].slice(-2);return pick}
function bondMood(i){let b=g.arc?.bond;if(!b)return''
 if(b.crisis&&b.crisis.i===i)return'最近很不安 · 关系岌岌可危'
 if(b.cooloff&&b.cooloff.i===i)return'冷静期中'
 if(b.pending&&b.pending.i===i)return'他好像有话想对你说'
 if(bondRetreat(i))return'最近在躲你'
 return''}
function resolveConfess(i,k){ // k:0答应 1再想想 2拒绝；返回[after,fx]
 let b=bondState(),r=g.arc.roles[i]
 if(k===1){if(b.pending)b.pending.stage='think',b.pending.deadline=g.t+paceWin(3)
  return['「好，我等你三天。」他把手机扣在桌上，又忍不住翻过来看了一眼。「三天后你不说，我就当你说了。」','']}
 if(k===0&&g.arc.partner<0){b.pending=null;pair32(i);tagMemory(i,'confessOk','他告白那天，你答应了他',3);r.trust=Math.min(100,r.trust+4);r.need=Math.min(100,r.need+5)
  return['那边静了两秒，然后是压不住的笑。「你再说一遍？……不用了，我录下来了。」雨声里，他跑起来的脚步声越来越近。',shiftLink(i,4,6,-4)+'　信任 +4　依赖 +5']}
 b.pending=null;b.cool[i]=g.t+paceCool();b.retreat[i]=g.t+paceWin(3);tagMemory(i,'reject','他告白那天，你没有答应',3);r.need=Math.min(100,r.need+3)
 return[k===0?'「……我知道了。他比我先到。」他笑了一下，把伞往你那边推了推，自己走进了雨里。':'「嗯。」他点头点得很快。「我没事，真的。」转身的时候，他把准备好的那束花留在了长椅上。','依赖 +3']}
function bondAnswer(i,k){ // 再想想期间在私信页答应/拒绝
 let b=bondState();if(!b?.pending||b.pending.i!==i)return
 let [after,fx]=resolveConfess(i,k?2:0);recordChat(i,'（他的告白还在等你的答复）',k?'「对不起，我想清楚了。」':'「我想清楚了。我们在一起吧。」',after)
 cityNote(after+(fx?'\n'+fx:''),i);lobby();thread(i)}
function confessCard(i){let b=g.arc?.bond;if(!b?.pending||b.pending.i!==i)return''
 return '<div class="letter"><small>他的告白 · '+(b.pending.stage==='think'?'还剩 '+Math.max(0,b.pending.deadline-g.t)+' 天':'待回复')+'</small><p>'+esc(b.pending.line)+'</p>'+(b.pending.stage==='think'?cityButton('「我想清楚了。我们在一起吧。」','bondAnswer('+i+',0)')+cityButton('「对不起，我想清楚了。」','bondAnswer('+i+',1)'):'<p>在下方消息里回复他。</p>')+'</div>'}
function genBond(){
 let b=bondState();if(!b||!g.t||b.lastDay>=g.t)return
 b.lastDay=g.t
 let a=g.arc,hurt=(g.v&&g.v[2])||0
 // 事后留痕（回避型被分手/强挽留失败后的私信与动态）
 if(b.aftermath&&g.t>=b.aftermath.day){let i=b.aftermath.i,kind=b.aftermath.kind;b.aftermath=null
  if(kind==='avoid'){bondMail(i,'你的伞还在我这儿。不用特意来拿，我放门卫了。……那天我没说完的话，也不用说了。',['「伞我不要了。你把话说完。」','「好，谢谢你。」'],'bondnote')
   let d=dynState();if(d)d.list.push({day:g.t,i,time:'20:00',place:districts[schedule(i,4)][1],text:'在你楼下站了一会儿，把一把伞留在了门卫室，走了'})}
  else bondMail(i,'我把聊天记录翻完了。你说过的每一句「晚点」，我都等到了。……这次等不到了，是吗？',['「别翻了。向前看。」','「对不起。」'],'bondnote')}
 // 冷静期到期
 if(b.cooloff&&g.t>b.cooloff.until){let i=b.cooloff.i;b.cooloff=null
  if(a.partner===i)bondMail(i,'三天到了。我这几天把话想清楚了——你呢？我们还继续吗？',['「继续。这次好好谈。」','「我想清楚了，还是分开吧。」'],'cooloff')}
 // 告白待处理过期收回
 if(b.pending&&g.t>b.pending.deadline){let i=b.pending.i;b.pending=null;b.cool[i]=g.t+paceCool();b.retreat[i]=g.t+paceWin(3)
  bondMail(i,bondPick(withdrawPools,i,'withdraw'),['「对不起，让你等了。」','「……我看见了。」'],'bondnote')}
 if(b.pending&&a.partner>=0&&a.partner!==b.pending.i){b.cool[b.pending.i]=g.t+paceCool();b.pending=null}
 // 主动分手：持续→预警→窗口→分手/和好
 if(bondOpt('npcBreakup')&&a.partner>=0){let i=a.partner,r=a.roles[i]
  if(b.crisis&&b.crisis.i!==i)b.crisis=null
  if(b.crisis){let c=b.crisis,recovered=r.trust>=35||r.trust>=c.baseTrust+10||hurt<12
   if(recovered){b.crisis=null;b.streak=0;r.trust=Math.min(100,r.trust+3)
    tagMemory(i,'heal','差点分手那次，你们和好了',3);bondMail(i,bondPick(healPools,i,'heal'),['「这次我不松手。」','「以后有话直说。」'],'bondnote')}
   else if(g.t>c.deadline){b.crisis=null;b.streak=0;breakup32(i);b.cool[i]=g.t+paceCool();b.retreat[i]=g.t+paceWin(3)
    tagMemory(i,'breakup','你们分手那天，他把东西放在了门卫室',3);bondMail(i,bondPick(breakupPools,i,'breakup'),['「好，我尊重你。」','「我们真的没可能了吗？」'],'breakup')
    let l=town().links[i];l[0]=Math.max(0,l[0]-5);if(i)g.people[i-1][0]=l[0];else g.h=l[0]}}
  else if(hurt>=18&&r.trust<=25){b.streak++
   let needDays=(spanDays()>=71?4:3)-((emoOf(i).fatigue>=70||emoOf(i).commit<25)?1:0)
   if(b.streak>=needDays){let win=(a.span<=14?1:a.span>=71?3:2)+(emoOf(i).commit>=70?1:0);b.crisis={i,warnDay:g.t,deadline:g.t+win,baseTrust:r.trust}
    let beh=behState();if(beh)beh.cold[i]=g.t+1
    bondMail(i,bondPick(warnPools,i,'warn'),['「我们谈谈。今晚我去找你。」','「你先冷静一下，我不打扰你。」'],'warn')}}
  else b.streak=0}
 else if(a.partner<0){b.crisis=null;b.streak=0}
 // 主动告白
 if(bondOpt('npcConfess')&&a.partner<0&&!b.pending&&g.t>=2){
  let cands=[]
  town().links.forEach((l,i)=>{let r=a.roles[i];if(!r.male||isCold(i)||bondRetreat(i)||g.t<(b.cool[i]||0))return
   let need=(r.style===attach[1]?70:r.style===attach[2]?(l[2]>=40?55:60):55)+(emoOf(i).commit<25?5:emoOf(i).commit>=70?-3:0)+(emoOf(i).fatigue>=75?5:0)
   if(l[0]>=need&&(r.trust>=35||r.need>=45)&&hurt<18)cands.push({i,score:l[0]+(l[2]>=40&&r.style===attach[2]?5:0)})})
  cands.sort((x,y)=>y.score-x.score)
  if(cands.length){let i=cands[0].i,r=a.roles[i],line=bondPick(confessPools[r.style]||confessPools[attach[2]],i,'confess')
   b.pending={i,day:g.t,deadline:g.t+paceWin(3),stage:'ask',line}
   bondMail(i,line,['「好，我们在一起吧。」','「让我想想，三天后给你答复。」','「对不起，我现在不能答应你。」'],'confess')}}
}
// 主控提出分手时的挽留：按性格/行动取向分强度，好感低或伤害极高时挽留弱。
const pleadPools={
 strong:['他堵在楼道口，雨伞都没收，水顺着伞尖往下滴。「不许走。你要什么条件，说，我都答应。就是不许说分手。」','手机在他手里震个不停——他把你置顶的聊天打开又关上。「你再想想。我们走到今天，你一句话就想清零？」','「谈条件吧。」他把门带上，声音压得很低。「你要空间、要道歉、要我改哪一点，都行。分手不行。」'],
 need:['他一下就红了眼，抓着你的袖口不放。「我哪里不好你告诉我，我改。你别不要我，我只有你了。」','「求你了。」他蹲下去，脸埋在膝盖里，声音闷闷的。「我昨晚还梦见我们去看海。你别把梦收走。」','他哭得喘不上气，还在替你找理由。「是不是我太粘人了？我以后少发消息，真的，你别走。」'],
 avoid:['他沉默了很久，最后只说：「……好。」他替你把门打开，站在门边，没有看你。','「知道了。」他点点头，转身去倒水，水杯碰出很响的一声。他没有回头。','他笑了一下，很轻。「行。那你路上小心。」说完他先转身，像是怕你看见什么。'],
 direct:['「等一下。」他拦住你，眼睛盯着你。「原因。我要听真话。听完我再争取一次，就一次。」','他把话摊开：「是那件事，还是我这个人？你说清楚，我改得掉的现在就改。」','「我不接受没头没尾。」他站在雨里没躲。「给我十分钟，把话说完，之后你走我不拦。」'],
 pride:['他怔了怔，把到嘴边的话咽了回去。「……我只说一次。留下吧。」说完他别开脸，不再开口。','「好。」他答得干脆，手却在口袋里攥紧了。「但我还是想说，我没想过要换人。就这一句。」','他低头笑了一下。「行，我不缠你。」顿了顿，又补了一句，「……你再想想。想好了告诉我。」'],
 weak:['他听完，慢慢点了点头。「……其实我也想过很多次了。」他没有拦你，只把你的东西递过来。','「好。」他说得很平静，平静得不像他。「我们都累了，就到这里吧。」','他站在原地没动。「你说得对。」雨声里，他的声音很淡。「走吧，我不送了。」']}
function pleadKind(i){let r=g.arc.roles[i],l=town().links[i],hurt=(g.v&&g.v[2])||0
 if(l[0]<35||hurt>=35||emoOf(i).commit<20)return'weak'
 if(emoOf(i).commit>=70&&![0,5].includes(r.type)&&r.style!==attach[1])return r.need>=55?'need':'strong'
 if([0,5].includes(r.type)||r.style===attach[1])return'avoid'
 if([4,8,1].includes(r.type))return'strong'
 if(r.style===attach[0])return r.need>=55?'need':'direct'
 if([3,6].includes(r.type))return'direct'
 return'pride'}
function plead32(i,k){
 let a=g.arc,r=a.roles[i],kind=pleadKind(i)
 if(k==null)return pop(esc(who32(i))+' · 挽留','<p>'+esc(bondPick(pleadPools[kind],i,'plead'))+'</p><small>决定权在你。坚持、被挽回，或者先冷静几天。</small>'+cityButton('「我决定了。分手吧。」坚持分手','plead32('+i+',0)')+cityButton('「……好，我不走了。」被挽回','plead32('+i+',1)')+cityButton('「我们先冷静三天。」冷静期','plead32('+i+',2)'),score37.person(i))
 r.decision=g.t;let b=bondState(),msg,fx=''
 if(k===0){breakup32(i);b.cool[i]=g.t+paceCool();tagMemory(i,'pleadFail','你提分手时，他挽留过，你还是走了',3)
  if(kind==='avoid'||kind==='strong')b.aftermath={i,day:g.t+1,kind:kind==='avoid'?'avoid':'strong'}
  fx=shiftLink(i,-6,0,2);r.trust=Math.max(0,r.trust-5);r.need=Math.min(100,r.need+3)
  msg=kind==='weak'?'他替你拉开门。你走出楼道，楼上的灯一盏一盏亮起来，始终没人关。':kind==='avoid'?'他站在门边目送你。电梯门合上之前，他一直没有动。':'门在身后合上。他的消息一条接一条亮起来，你一条都没有点开。'}
 else if(k===1){tagMemory(i,'pleadOk','你提分手时，他把你挽留了下来',3);fx=shiftLink(i,2,2,-2);r.trust=Math.min(100,r.trust+2);r.need=Math.min(100,r.need+4)
  msg='他愣了两秒，伸手把你拉回来，抱得很紧，紧得有点抖。「你吓死我了。……这次别再吓我了。」'}
 else{b.cooloff={i,until:g.t+3};r.need=Math.min(100,r.need+2)
  msg='「三天。」他重复了一遍，像在确认刑期。「好，我等。三天后你说什么，我都听。」'}
 cityNote(msg+(fx?'\n'+fx:''),i);lobby()
 pop(esc(who32(i))+' · '+current32(i),'<p>'+esc(msg)+'</p>'+cityButton('返回关系','relation32('+i+')')+cityButton('继续剧情','render()'),score37.person(i))
}

// 记忆标签与翻旧账（1C）：关键事件打标签，冷淡/预警/查岗时引用旧账，甜蜜时提起好记忆。
// 标签分酸（sour）/甜（sweet）两类；同人翻旧账冷却4天、甜蜜5天；同一条记忆只翻一次；全员每天至多1件。
const memTagNames={cold:'被冷落',dodge:'敷衍',hurt:'争吵',reject:'告白被拒',warn:'分手预警',breakup:'分手',pleadFail:'挽留失败',soothe:'查岗被安抚',warm:'深夜陪聊',scene:'共同经历',confessOk:'告白成功',heal:'和好',pleadOk:'挽回成功',promise:'答应谈谈',secret:'交出秘密',secretHurt:'秘密对质',exHide:'隐瞒前任',exTell:'坦白前任',moment:'朋友圈互动',momentJealous:'朋友圈吃醋',group:'群聊互动',groupJealous:'群聊吃醋',call:'深夜通话',callHang:'挂断电话'}
const memSour=new Set(['cold','dodge','hurt','reject','warn','breakup','pleadFail','secretHurt','exHide','momentJealous','groupJealous','callHang'])
function memState(){let a=g.arc;if(!a)return null;a.mem??={list:[],lastDay:0,cool:{}};a.mem.list??=[];a.mem.cool??={};return a.mem}
function tagMemory(i,tag,text,strong=1){let m=memState();if(!m||i==null||i<0)return
 if(m.list.some(x=>x.i===i&&x.tag===tag&&x.day===g.t))return
 m.list.push({i,day:g.t,tag,text,strong,sour:memSour.has(tag),flipped:false});m.list=m.list.slice(-120)
 if(typeof emoShift==='function'){let gr=g.arc?.trait==='grudge'?2:0;memSour.has(tag)?emoShift(i,3+strong*2+gr,-strong*2-gr):emoShift(i,-2-strong*2-gr,2+strong*2+gr)}}
const memSourPools=[
 '上次你也是这样。第{d}天，{text}。我当时没说，不代表我忘了。',
 '你还记得第{d}天吗？{text}。今天又来一遍，你是真不怕我记仇。',
 '我把话说在前面：第{d}天那次，{text}，我记到现在。你打算怎么算这笔账？',
 '雨下得跟第{d}天一样。那天{text}。你看，我什么都记得，就你忘得快。']
const memSweetPools=[
 '刚路过那家店，想起第{d}天。{text}。……那天我其实高兴了一整晚。',
 '第{d}天的事我还留着。{text}。你以后要是忘了，我提醒你。',
 '今天心情好，奖励你听一句：第{d}天，{text}。那是我最近最喜欢的一天。']
function memPick(i,sour){let m=memState();if(!m)return null
 let pool=m.list.filter(x=>x.i===i&&x.sour===sour&&!x.flipped&&x.day<g.t)
 pool.sort((a,b)=>b.strong-a.strong||a.day-b.day);return pool[0]||null}
function genMemory(){
 let m=memState();if(!m||!g.t||m.lastDay>=g.t||g.t<3)return null
 m.lastDay=g.t
 let b=g.arc.bond,cands=[]
 town().links.forEach((l,i)=>{let r=g.arc.roles[i];if(!r.male||bondRetreat(i))return
  let cool=m.cool[i]||{}
  let sourTrig=isCold(i)||(b?.crisis&&b.crisis.i===i)||l[2]>=55
  if(sourTrig&&g.t-(cool.sour||-99)>=4){let mem=memPick(i,true);if(mem)cands.push({i,sour:true,mem,sev:mem.strong*10+l[2]})}
  else if(g.arc.partner===i&&l[0]>=65&&!isCold(i)&&!(b?.crisis)&&g.t-(cool.sweet||-99)>=5){let mem=memPick(i,false);if(mem)cands.push({i,sour:false,mem,sev:mem.strong*10+l[0]/10})}
 })
 if(!cands.length)return null
 cands.sort((x,y)=>y.sev-x.sev)
 let {i,sour,mem}=cands[0];mem.flipped=true;(m.cool[i]??={})[sour?'sour':'sweet']=g.t
 let pools=sour?memSourPools:memSweetPools
 let line=pools[Math.floor(dynSeed((g.arc.seed||7)*503+g.t*43+i*71)*pools.length)].replace('{d}',mem.day).replace('{text}',mem.text)
 let options=sour?['「是我不对。那次我一直欠你一句道歉。」','「你记错了，根本不是那样。」','「你翻旧账的样子，倒是一点没变。」']
  :['「我也记得。那天我也不想忘。」','「记得这么清楚，是不是偷偷想了很多遍？」','「……嗯。」']
 bondMail(i,line,options,sour?'memory':'memorySweet')
 return {i,sour,mem}
}
function memListHtml(i){let m=g.arc?.mem,chains=(typeof chainHtml==='function'?chainHtml(i):'')+(typeof secretHtml==='function'?secretHtml(i):'')
 let items=(m?.list||[]).filter(x=>x.i===i).slice().reverse().slice(0,10)
 if(!items.length)return chains
 return '<details><summary>他记得的事 · '+items.length+'</summary>'+items.map(x=>'<div class="note"><small>第 '+x.day+' 天 · '+esc(memTagNames[x.tag]||x.tag)+(x.flipped?' · 已提起':'')+'</small><p>'+esc(x.text)+'</p></div>').join('')+'</details>'+chains}

// 关系网（1D）：主要人物两两独立关系。亲近 v（-100~100，负为敌意）+ 暧昧 amb（0~60 硬封顶）。
// 作者尺度：NPC 之间只到暧昧不真谈——暧昧封顶、不进入恋爱、不抢可攻略人物；与玩家交往中者演化更克制。
// 初始按身份：嫉妒对象对牵涉的心动对象天然敌意、心动对象之间情敌戒备、女性朋友偏亲近。
// 每日小幅漂移 + 事件影响（同框偶遇、玩家亲近某人、醋意指向）；同框条目进城市动态，暧昧联动醋意。
const webPools={
 close:['和{b}在{p}碰了面，聊了很久，临走还替对方把伞撑到了街口','和{b}在{p}分了一份夜宵，账是抢着付的','在{p}替{b}留了个靠窗的位子，自己的咖啡都凉了','和{b}在{p}笑出了声，旁边的人都回头看'],
 ally:['和{b}在{p}低声商量了什么，散场时像达成了某种默契','在{p}把一份资料递给{b}，两人交换了一个眼神','和{b}在{p}并肩站了很久，像在等同一场雨停'],
 hostile:['和{b}在{p}擦肩而过，谁也没先开口，空气都冷了几度','在{p}看见{b}，把手里的东西攥紧了，转身走了另一条路','和{b}在{p}说了两句，句句带刺，店员都不敢插话','在{p}听见{b}的名字，脸色沉下来，茶也没喝完'],
 amb:['和{b}在{p}站得有点近。雨声里，两个人都没有先退开','在{p}替{b}拂掉肩上的雨，手指停了半秒才收回','和{b}在{p}共撑一把伞，伞面大半偏向了对方那边','在{p}和{b}对视了几秒，又同时别开脸，像什么都没发生'],
 distant:['和{b}在{p}打了个照面，点点头就各自走开','在{p}远远看见{b}，没有过去，只把耳机音量调大了一点']}
function webState(){let a=g.arc;if(!a)return null
 a.web??={pairs:{},lastDay:0,lastNote:0,recent:[]};a.web.pairs??={};a.web.recent??=[]
 // 旧存档/新人物补齐：缺哪对按开局设定初始化哪对，不伪造历史演化
 a.roles.forEach((r,i)=>a.roles.forEach((s,j)=>{if(j<=i)return;let k=i+'-'+j
  if(a.web.pairs[k])return
  let v=0,amb=0
  if(isRival32(i)&&r.origin===j||isRival32(j)&&s.origin===i)v=r.male&&s.male?-38:-22 // 嫉妒对象 vs 牵涉的心动对象
  else if(isRival32(i)||isRival32(j))v=(r.male&&s.male)?-16:8
  else v=(r.male&&s.male)?-12:6 // 心动对象之间情敌戒备
  if(r.ex||s.ex)v-=8
  if(a.script==='shura'&&r.male&&s.male)v-=14
  if(a.script==='reunion'&&(i===0||j===0))v-=10
  if(a.script==='newcomer')v+=6
  if(a.script==='career')v+=4
  if(a.trait==='social')amb=Math.max(amb,8)
  v+=Math.round((dynSeed((a.seed||7)*613+i*37+j*91)-.5)*16)
  a.web.pairs[k]={v:Math.max(-100,Math.min(100,v)),amb}
 }))
 return a.web}
function webPair(i,j){let w=webState();if(!w||i===j)return null;return w.pairs[Math.min(i,j)+'-'+Math.max(i,j)]||null}
function webLabel(p){if(!p)return'平淡'
 if(p.amb>=38)return'暧昧'
 if(p.v>=48)return'结盟'
 if(p.v>=20)return'亲近'
 if(p.v<=-48)return'敌对'
 if(p.v<=-20)return'戒备'
 if(p.amb>=20)return'微妙'
 return'平淡'}
function webCap(i,j){return (g.arc.partner===i||g.arc.partner===j)?25:60} // 与玩家交往中者暧昧上限更低
function genWeb(){
 let w=webState();if(!w||!g.t||w.lastDay>=g.t)return null
 w.lastDay=g.t
 let a=g.arc,links=town().links,notable=[]
 a.roles.forEach((r,i)=>a.roles.forEach((s,j)=>{if(j<=i)return
  let p=w.pairs[i+'-'+j];if(!p)return
  let base=(a.seed||7)*719+g.t*53+i*29+j*83
  // 同框：今天任一时段在同一地点
  let together=[0,1,2,3,4].some(h=>schedule(i,h)===schedule(j,h))
  let dv=Math.round((dynSeed(base)-.5)*2) // 每日漂移 -1~1
  if(together)dv+=p.v<-30?0:1 // 敌对者同框不缓和
  // 玩家与某人亲近 → 情敌对他敌意升
  ;[i,j].forEach(x=>{let y=x===i?j:i
   if(links[x][0]>=65&&a.roles[y].male&&a.roles[x].male)dv-=1
   if(a.partner===x&&a.roles[y].male)dv-=1})
  // 醋意指向好感最高者
  ;[i,j].forEach(x=>{let y=x===i?j:i
   if(links[x][2]>=40&&links[y][0]>=Math.max(...links.map(l=>l[0]))-5&&y!==x)dv-=1})
  p.v=Math.max(-100,Math.min(100,p.v+dv))
  // 暧昧演化：亲近为正且同框才缓慢涨，硬封顶；敌对则消退。永不进入恋爱。
  let cap=webCap(i,j)
  if(p.v>10&&together&&dynSeed(base+1)<(cap===25?.18:.4))p.amb=Math.min(cap,p.amb+(spanDays()>=71?1:2))
  else if(p.v<0)p.amb=Math.max(0,p.amb-2)
  p.amb=Math.min(p.amb,cap)
  if(Math.abs(p.v)>=38||p.amb>=38)notable.push({i,j,p,together})
 }))
 // 同框播报：至多每 2 天一条，进城市动态；暧昧联动醋意（克制）
 let note=null
 if(notable.length&&g.t>=2&&g.t-w.lastNote>=(spanDays()>=71?3:2)){
  notable.sort((x,y)=>(Math.abs(y.p.v)+y.p.amb)-(Math.abs(x.p.v)+x.p.amb))
  let {i,j,p}=notable[0],kind=p.amb>=38?'amb':p.v>=48?'ally':p.v>=20?'close':p.v<=-20?'hostile':'distant'
  let pool=webPools[kind],base=(a.seed||7)*827+g.t*61+i*43+j*97
  let blocked=new Set(w.recent),tpl=null
  for(let k=0;k<pool.length;k++){let c=pool[(Math.floor(dynSeed(base)*pool.length)+k)%pool.length];if(!blocked.has(c)){tpl=c;break}}
  tpl??=pool[0];w.recent=[...blocked,tpl].slice(-6);w.lastNote=g.t
  let place=districts[schedule(i,3)][1]
  let text=(tpl||'').replace('{p}',place).replace('{b}',nameAt(g,j+1))
  let d=dynState();if(d)d.list.push({day:g.t,i,time:'17:30',place,text})
  note={i,j,kind,text}
  // 醋意联动：暧昧同框被玩家在意的人看见——与玩家交往/好感高的一方醋意小涨
  if(kind==='amb'){[i,j].forEach(x=>{let y=x===i?j:i
    if(a.partner===x||links[x][0]>=60){links[x][2]=Math.min(100,links[x][2]+2)}})}
 }
 return note
}
function webHtml(){let w=webState();if(!w)return''
 let rows=[]
 g.arc.roles.forEach((r,i)=>g.arc.roles.forEach((s,j)=>{if(j<=i)return
  let p=w.pairs[i+'-'+j];if(!p)return
  let dots='●'.repeat(Math.max(0,Math.round((p.v+100)/40)))+'○'.repeat(Math.max(0,5-Math.round((p.v+100)/40)))
  rows.push({i,j,p,html:'<div class="route32"><div><b>'+esc(nameAt(g,i+1))+' × '+esc(nameAt(g,j+1))+'</b>　'+webLabel(p)+'<small>'+dots+(p.amb>=20?' · 有些微妙的张力':'')+'</small></div></div>'})
 }))
 rows.sort((x,y)=>(Math.abs(y.p.v)+y.p.amb)-(Math.abs(x.p.v)+x.p.amb))
 return '<h3>关系网</h3><small>他们之间也有自己的来往。你不在场的时候，关系也在变。</small>'+rows.map(x=>x.html).join('')
}

// 疲惫/承诺（1E）：每位主要人物情感疲惫 fatigue 与承诺 commitment（0-100）。
// 显示方式（作者拍板）：平时只显示分档状态词，完整档案可看精确数值，并提示玩家去档案看。
// 升降统一挂在记忆标签上：酸事件疲惫升、承诺降；甜事件反之。每日自然恢复一点。
function emoState(){let a=g.arc;if(!a)return null
 a.emo??={lastDay:0,hintShown:false,per:{}};a.emo.per??={}
 let hurt=(g.v&&g.v[2])||0
 a.roles.forEach((r,i)=>{if(a.emo.per[i])return
  let fav=town().links[i]?.[0]??40
  a.emo.per[i]={fatigue:Math.max(0,Math.min(100,Math.round(12+hurt*.5-r.trust*.08))),
   commit:Math.max(0,Math.min(100,Math.round(15+fav*.3+r.trust*.35+(a.partner===i?15:0))))}
 })
 return a.emo}
function emoOf(i){let e=emoState();return e?e.per[i]:{fatigue:0,commit:0}}
function emoShift(i,df,dc){let e=emoState();if(!e||!e.per[i])return
 e.per[i].fatigue=Math.max(0,Math.min(100,e.per[i].fatigue+df))
 e.per[i].commit=Math.max(0,Math.min(100,e.per[i].commit+dc))}
function fatigueWord(v){return v>=75?'快撑不住了':v>=50?'很累':v>=25?'有点累':'状态平稳'}
function commitWord(v){return v>=70?'认定了':v>=35?'认真':'不太认真'}
function emoMood(i){let e=emoOf(i);return fatigueWord(e.fatigue)+' · '+commitWord(e.commit)}
function emoHintHtml(){let e=emoState();if(!e)return''
 let first=!e.hintShown;e.hintShown=true
 return '<small>他累不累、认不认真，平时只看状态词；想看具体数值，去他的档案里看。'+(first?'（第一次提示，之后不再重复）':'')+'</small>'}
function genEmo(){let e=emoState();if(!e||!g.t||e.lastDay>=g.t)return
 e.lastDay=g.t
 g.arc.roles.forEach((r,i)=>{let p=e.per[i];if(!p)return
  p.fatigue=Math.max(0,p.fatigue-(spanDays()>=71?1:2)) // 自然缓慢恢复，长档恢复更慢
  if(g.arc.partner===i&&r.trust>=35&&(spanDays()<71||g.t%2===0))p.commit=Math.min(100,p.commit+1) // 交往中稳步积累承诺
 })}

// 连续事件链（第二阶段）：状态机推进的跨天事件，先验证 2 条，框架可扩展（加定义即可）。
// 每条链一局只跑一次；阶段间隔 1-2 天（14 天模式压缩为 1 天，保证走得完）；
// 通过私信呈现，选项后果写入好感/信任/伤害、记忆标签与疲惫/承诺；
// 与 1B 行为/翻旧账同日不堆叠：当日已有 2 条主动私信则顺延；
// 冷处理：阶段私信 4 天不回自动按冷处理走向推进（酸记忆+疲惫），不卡死。
const chainDefs=[
 {id:'eleven',title:'消失的十一秒',stages:[
  {line:'【连续事件 · 消失的十一秒 1/4】我把那段录音又听了一遍。第十一秒的空白里，有一声很轻的门响。你那天……到底在门外站了多久？',
   options:[
    {label:'「站到雨停。你想听真话，我就说真话。」',after:'那边静了很久。「好。」他说，「那接下来的事，我也只跟你说真话。」',fx:[2,1,-1],trust:4,tag:'scene',tagText:'十一秒的空白里，他先向你交了底',flag:'honest'},
    {label:'「你记错了。那天我根本没去。」',after:'「是吗。」他笑了一声，把录音进度条拖回去，又放了一遍那十一秒。「那这声门响，是谁的？」',fx:[-1,0,2],trust:-3,hurt:2,tag:'dodge',tagText:'他问起十一秒那天，你否认了',flag:'deny'},
    {label:'「你先说。那十一秒里，你在跟谁说话？」',after:'他沉默了几秒。「……你果然听出来了。」录音被暂停，空白被拉得更长。',fx:[1,2,1],trust:1,tag:'scene',tagText:'你反问十一秒里的人，他没有躲',flag:'probe'}]},
  {line:'【消失的十一秒 2/4】线索对上了：门响之后，有人把伞留在了楼道口，伞柄上刻着一个日期——是我们第一次见面那天。这把伞，你见过吗？',
   options:[
    {label:'「见过。是我留的，怕你淋雨。」',after:'「刻日期的人，不像只是怕我淋雨。」他把伞撑开，伞面内侧还有一行小字，他没让你看。',fx:[3,2,-1],trust:3,tag:'scene',tagText:'楼道口那把刻着日期的伞，他收下了',flag:'honest'},
    {label:'「没见过。谁会刻这种东西。」',after:'「也是。」他把伞收好，动作很慢。「刻的人大概也不想被认出来。」',fx:[-1,0,2],trust:-2,hurt:1,tag:'dodge',tagText:'刻着日期的伞，你说没见过',flag:'deny'}]},
  {line:'【消失的十一秒 3/4】今晚对质吧。把录音、那把伞、还有你没说完的话都带上。我在桥头等你，雨不停我不走。',
   options:[
    {label:'「好。今晚把话说完，谁都不许躲。」',after:'桥头的灯一盏盏亮起来。他先到了，伞撑在两个人中间偏你那边。「从哪句开始？」他问。',fx:[3,2,-2],trust:5,tag:'promise',tagText:'桥头对质那晚，你们把话说完了',flag:'honest'},
    {label:'「改天吧。我还没想好怎么说。」',after:'「改天。」他重复了一遍。「十一秒都等了，我再等几天也行。只是别让我等成习惯。」',fx:[0,0,1],trust:-1,tag:'cold',tagText:'桥头对质，你让他再等等',flag:'delay'}]},
  {line:'【消失的十一秒 4/4】最后一件事：那十一秒的空白，我补上了。是我关门之前，说了句没敢让你听见的话。你想知道吗？',
   options:[
    {label:'「想。你说，我听。」',after:'「我说的是——别走。」他把录音的最后一秒放给你听，雨声里那句很轻，却清楚。十一秒，终于满了。',fx:[4,3,-3],trust:6,tag:'scene',tagText:'十一秒补满那天，他说了「别走」',flag:'truth'},
    {label:'「不用了。有些空白，留着也好。」',after:'他点点头，把录音存进了加密相册。「好。那这十一秒，就当我们共同的秘密。」',fx:[2,1,0],trust:2,tag:'scene',tagText:'十一秒的空白，你们决定一起留着',flag:'secret'}]}]},
 {id:'umbrella',title:'雨夜借伞',stages:[
  {line:'【连续事件 · 雨夜借伞 1/3】你上次借我的伞，我还没还。不是不想还——是伞柄上挂着你的发圈，我怕还了，就没理由找你了。',
   options:[
    {label:'「那你留着。理由我再给你一个。」',after:'「说话算话。」他把发圈套在手腕上，拍了张照片发你，「抵押品在我这儿。」',fx:[3,2,0],need:3,tag:'scene',tagText:'雨夜借伞，他把你的发圈留作抵押',flag:'sweet'},
    {label:'「伞还我，发圈也还我。」',after:'「……好。」他答得很快，快得有点委屈。伞送到楼下，人却站在雨里没走。',fx:[0,0,1],trust:1,tag:'cold',tagText:'你让他把伞和发圈都还回来',flag:'sour'}]},
  {line:'【雨夜借伞 2/3】今天又下雨。我在你常去的那家店门口，带了两把伞——一把还你，一把……你猜是给谁的？',
   options:[
    {label:'「我这就过去。你别淋着。」',after:'你到的时候他正把伞往你这边倾，自己半边肩膀全湿了。「习惯了。」他说，「你习惯就好。」',fx:[3,2,-1],trust:3,tag:'scene',tagText:'他带了两把伞在店门口等你',flag:'sweet'},
    {label:'「你先回去吧，我今天不去了。」',after:'「嗯。」他把两把伞都收起来，站在屋檐下看了会儿雨。「那我替你把这场雨看完。」',fx:[-1,0,1],tag:'cold',tagText:'他带了两把伞等你，你没有去',flag:'sour'}]},
  {line:'【雨夜借伞 3/3】最后一件事：以后下雨，你不用带伞了。不是我替你带——是我想让你习惯，有个人会在雨里等你。',
   options:[
    {label:'「好。那你也习惯，我会准时到。」',after:'他笑起来，把伞塞进你手里，自己钻到伞下。「成交。以后这把伞，算我们两个人的。」',fx:[4,3,-2],trust:4,need:3,tag:'scene',tagText:'雨夜借伞的最后，你们约好了一起等雨',flag:'sweet'},
    {label:'「我还是自己带伞吧，比较安心。」',after:'「也好。」他把伞递给你，退后半步。「安心最重要。……我就在你身后，淋不着。」',fx:[1,0,0],trust:1,tag:'scene',tagText:'他说以后不用带伞，你还是留了自己的',flag:'guard'}]}]}
]
function chainState(){let a=g.arc;if(!a)return null;a.chains??={lastDay:0,per:{}};a.chains.per??={};return a.chains}
function chainRunDay(){return typeof run32==='function'&&g.arc?run32():g.t}
function chainGap(){let s=spanDays();return s<=14?1:s<=32?2:s<=42?3:s<=71?4:s<=120?6:8} // 间隔按档位：14:1天 32:2天 71:4天
function chainTarget(id){let a=g.arc,links=town().links
 let men=links.map((l,i)=>i).filter(i=>a.roles[i].male&&!bondRetreat(i))
 if(!men.length)return -1
 if(id==='eleven'){let f=a.focus;if(men.includes(f)&&(links[f][0]>=25||a.roles[f].trust>=25))return f
  men.sort((x,y)=>links[y][0]-links[x][0]);return links[men[0]][0]>=25?men[0]:-1}
 men.sort((x,y)=>(a.partner===y)-(a.partner===x)||links[y][0]-links[x][0])
 return (a.partner>=0&&men.includes(a.partner))||links[men[0]][0]>=45?men[0]:-1}
function chainSend(def,st){let stage=def.stages[st.stage]
 st.pendingDay=g.t;st.sentStage=st.stage
 bondMail(st.i,stage.line,stage.options.map(o=>o.label),'chain')
 let sent=town().mail;if(sent){sent.chain=def.id;sent.chainStage=st.stage} // 邮件自带链/阶段标识，结算与记录同源，不靠当前状态猜
 let d=dynState();if(d&&st.stage===0)d.list.push({day:g.t,i:st.i,time:'20:00',place:districts[schedule(st.i,4)][1],text:'发来一条很长的消息，像是想了很久才按下发送'})
 return {id:def.id,stage:st.stage,i:st.i}}
function chainFinish(def,st,cold){st.done=true;st.pendingDay=0;st.endedDay=g.t
 let sweet=st.flags.filter(f=>['honest','truth','sweet'].includes(f)).length
 st.ending=cold?'cold':sweet>=2?'warm':'mixed'
 let text=cold?'「'+def.title+'」的事，他没再提。有些话等太久，就自己凉了。'
  :st.ending==='warm'?'「'+def.title+'」走到了最后。有些事说开之后，雨都下得轻了一点。'
  :'「'+def.title+'」告一段落。没说完的，留给了以后的日子。'
 cityNote(text,st.i)
 let d=dynState();if(d)d.list.push({day:g.t,i:st.i,time:'20:00',place:districts[schedule(st.i,4)][1],text:'在雨里站了一会儿，像是把一件想了很久的事放下了'})
 return text}
function resolveChain(mail,k){let c=chainState(),def=chainDefs.find(d=>d.id===mail.chain)||chainDefs.find(d=>c?.per[d.id]&&c.per[d.id].i===mail.i&&c.per[d.id].pendingDay)
 if(!def||!c?.per[def.id])return['他回了一个句号。',shiftLink(mail.i,0,0,0),mail.options?.[k]||'']
 let st=c.per[def.id],stage=def.stages[mail.chainStage??st.sentStage??st.stage],opt=stage.options[Math.max(0,Math.min(k,stage.options.length-1))]
 let late=g.t-st.pendingDay>=3
 st.flags.push(opt.flag);st.pendingDay=0
 let r=g.arc.roles[st.i]
 if(opt.trust)r.trust=Math.max(0,Math.min(100,r.trust+paceScale(opt.trust)))
 if(opt.need)r.need=Math.max(0,Math.min(100,r.need+opt.need))
 if(opt.hurt&&g.v)g.v[2]=Math.max(0,Math.min(100,g.v[2]+opt.hurt))
 let fx=shiftLink(st.i,opt.fx[0],opt.fx[1],opt.fx[2])+(opt.trust?'　信任 '+(opt.trust>0?'+':'')+paceScale(opt.trust):'')
 tagMemory(st.i,late&&opt.tag==='scene'?'cold':opt.tag,opt.tagText,2)
 let after=opt.after+(late?'\n（他等了几天才等到这句回复，语气里多了一点凉。）':'')
 if(st.stage>=def.stages.length-1)after+='\n'+chainFinish(def,st,false)
 else{st.stage++;st.nextDay=g.t+chainGap()}
 return[after,fx,opt.label]} // 回显/往来记录/记忆标签共用同一 opt，文案与数值同源
function genChains(){
 let c=chainState();if(!c||!g.t||c.lastDay>=g.t)return null
 c.lastDay=g.t
 let day=chainRunDay(),span=g.arc.span||28
 // 冷处理自动推进：阶段私信 4 天不回，按冷处理走向走，不卡死、不堆叠新私信
 for(const def of chainDefs){let st=c.per[def.id]
  if(st&&!st.done&&st.pendingDay&&g.t-st.pendingDay>=paceWin(4)){
   let z=town(),all=messages().filter(m=>!(m.kind==='chain'&&m.i===st.i))
   z.mail=all.shift();z.queue=all
   st.flags.push('cold');st.pendingDay=0;st.cold=(st.cold||0)+1
   tagMemory(st.i,'cold','「'+def.title+'」的事，你一直没有回他',2)
   cityNote('「'+def.title+'」的消息凉了几天，他把对话框划了过去。',st.i)
   if(st.stage>=def.stages.length-1)chainFinish(def,st,true)
   else{st.stage++;st.nextDay=g.t+1}
   return {id:def.id,cold:true}}}
 // 同日不堆叠：当日主动私信已达 2 条则顺延到明天
 if(messages().filter(m=>m.day===g.t).length>=2)return null
 // 已开始的链优先推进下一阶段
 for(const def of chainDefs){let st=c.per[def.id]
  if(st&&!st.done&&!st.pendingDay&&g.t>=(st.nextDay||0))return chainSend(def,st)}
 // 长档后段第二轮：两条链走完且过半程后，可再跑一轮（走向由新选择决定），避免后40天无主动事件
 if(span>=32&&day>=Math.floor(span*.55))for(const def of chainDefs){let st=c.per[def.id]
  if(st?.done&&!st.round2&&day<=span-(def.stages.length-1)*chainGap()-1){let i=chainTarget(def.id);if(i<0)continue
   Object.assign(st,{stage:0,i,flags:[],pendingDay:0,done:false,round2:true,nextDay:g.t})
   return chainSend(def,st)}}
 // 开新链：起始日按档位后移；太晚不开新链保证能走完
 let startBase=span>=71?[8,16]:span>=32?[5,9]:[3,5]
 let starts={eleven:startBase[0],umbrella:c.per.eleven?.done?Math.min(startBase[1],day):startBase[1]}
 for(const def of chainDefs){if(c.per[def.id])continue
  if(day<starts[def.id])continue
  if(day>span-(def.stages.length-1)*chainGap()-1&&!g.arc.after34)continue
  let i=chainTarget(def.id);if(i<0)continue
  c.per[def.id]={stage:0,i,flags:[],startedDay:g.t,nextDay:g.t,pendingDay:0,done:false}
  return chainSend(def,c.per[def.id])}
 return null}
function chainHtml(i){let c=g.arc?.chains;if(!c?.per)return''
 let rows=chainDefs.filter(d=>c.per[d.id]?.i===i).map(d=>{let st=c.per[d.id]
  return '<div class="note"><small>连续事件 · '+d.title+'</small><p>'+(st.done?'已走完（'+({warm:'说开了',mixed:'告一段落',cold:'凉了下去'}[st.ending]||'告一段落')+'）':'进行中 · 第 '+(st.stage+1)+' / '+d.stages.length+' 段')+'</p></div>'})
 return rows.length?'<details><summary>连续事件 · '+rows.length+'</summary>'+rows.join('')+'</details>':''}

// 后日谈生活延续：不写新主线，结局后日子照常过，系统继续产生故事。
// 每7天一个节点私信（在一起之后/分开之后的日常）；关系变化可重新判定点亮新结局。
const afterNodePools={
 partner:[
  ['后日谈第{d}天。冰箱上多了一张便签，是{n}的字：「牛奶过期了，我扔了。新的在第二层。」落款画了个歪歪扭扭的太阳。','「太阳画得不错。下次画我。」','「你什么时候学会报备了？」','{n}回：「报备是跟你学的。太阳是自学的。」','{n}回：「从发现你会盯着过期牛奶发呆那天起。」'],
  ['{n}把两把钥匙放在桌上，一把新的，一把旧的。「旧的我留着。新的……你想给谁就给谁。」他说完自己先笑了。','把新钥匙推回去：「给你。别弄丢。」','「旧的那把，为什么还留着？」','{n}把钥匙串进自己的环里，动作慢得像在完成什么仪式。','{n}说：「因为那天你开门的时候，我站在门外想了很多。」'],
  ['吵完架的第二天，{n}照常把你的杯子洗了，放在你惯用的位置。什么都没说，像在等你先开口，又像在说他不会走。','「昨天那句，我收回。」','把他的杯子也洗了，并排放在一起','{n}嗯了一声，耳尖红了。「我也收回我的。」','{n}盯着两只杯子看了很久。「……这样挺好。」'],
  ['纪念日快到了。{n}假装随口问：「那天你有安排吗？没有的话，我订了个地方。不去也行。」手机屏幕上是订座成功的页面。','「去。几点？我提前下班。」','「你订都订了，还问我？」','{n}立刻把定位发过来，附带一句「别迟到」。','{n}说：「问是尊重。订是……怕你被别人约走。」'],
  ['{n}半夜醒来，看见你还在改东西，把外套披在你肩上，自己靠着椅背睡着了。呼吸很轻，像怕吵到你。','把外套分他一半，靠着他眯一会儿','「去床上睡，我马上好。」','醒来时天已经亮了，两个人的脖子都僵得不行，他却说睡得很好。','{n}迷迷糊糊地嗯了一声，手还搭在你椅背上没收回去。'],
  ['朋友问你们现在怎么样。{n}看了你一眼，先答：「就……过日子呗。」语气平常得像在说天气，你却听出了炫耀。','「对，过日子。挺好的。」','「你管这叫过日子？」','{n}在桌下碰了碰你的手。','{n}挑眉：「不然呢？要我当场表白吗？」']],
 ex:[
  ['后日谈第{d}天。{n}发来一张照片：你落下的那本书，书签还夹在原来那页。「还要吗？不要我捐了。」','「要。哪天方便，我去拿。」','「捐了吧。书签留着。」','{n}回：「周六。我在楼下等你，不上去。」','{n}回：「书签我留了。书……我再想想。」'],
  ['在常去的店里碰见{n}。他端着两杯喝的，习惯性地往你这边递，递到一半停住了。「……顺手了。」','接过来：「谢了。坐一会儿？」','「你自己喝吧。我走了。」','你们坐了二十分钟，聊的全是无关紧要的事，临走他说「这样也挺好」。','{n}点点头，把两杯都放在自己面前，目送你出门。'],
  ['{n}的朋友圈发了张新照片，背景是你们没去成的那个地方。配文只有两个字：「到了。」','点个赞，什么都不说','私信他：「替我多看两眼。」','过了一会儿，他回赞了你三年前的一条动态。','{n}发来三张照片，最后一张是空着的副驾。'],
  ['深夜收到{n}的消息又撤回了。只剩一行小字：对方撤回了一条消息。你盯着看了很久。','「我看见了。说什么？」','把手机扣过去，睡觉','{n}隔了十分钟回：「没什么。就是想问你睡了没。现在知道了。」','第二天早上，他发来一句「早」，像什么都没发生。']],
 single:[
  ['后日谈第{d}天。你一个人把阳台收拾了出来，摆上椅子，泡了茶。城市在脚下亮着，你忽然觉得这样也不错。','拍张照片发动态：「新据点。」','把茶喝完，早点睡','动态下面很快多了几个赞，还有一条评论：「下次带我。」','你睡了个好觉，梦里没有谁在等你回消息。'],
  ['旧照片洗出来了。那时候的你笑得没心没肺。你把照片收进册子，最新一页空着，留给以后。','在空页上写下今天的日期','合上册子，去给自己买束花','日期写得很工整。往后翻，全是还没发生的故事。','花店老板问送给谁，你说：「我自己。」'],
  ['有人问起你和他的事。你想了想，说：「都过去了。」说完发现，这次是真的不疼了。','「以后别提了。聊点新的。」','笑笑，换了个话题','对方识趣地聊起最近的新店，你记下了地址。','话题转开的时候，你心里那块地方安安静静的。'],
  ['日历翻到新的一页。你在上面标了三个想去的地方，第一个就在下周。日子是自己的了。','把行程发给朋友，约她一起','先订票，再想别的','朋友秒回：「终于！我等你这句话等了好久。」','订票成功的短信跳出来，你对着屏幕笑了一下。']]}
function afterState(){let a=g.arc;if(!a?.after34)return null;let p=a.after34
 p.lit??=[p.id];p.recent??=[];p.lastNode??=0;p.notice??='';return p}
function afterDays(){let p=afterState();return p?Math.max(0,g.t-p.turn):0}
function afterInit(id){let p=afterState();if(p){p.lit=[...new Set([id,...(p.lit||[])])];p.recent??=[];p.lastNode??=0;p.snap=afterSnap()}return p}
function afterSnap(){let a=g.arc,i=a.partner>=0?a.partner:a.focus,r=a.roles[i],l=town().links[i]
 return {partner:a.partner,i,trust:Math.floor(r.trust/16),favor:Math.floor(l[0]/20),hurt:g.v[2]>=32?2:g.v[2]>=24?1:0,truth:g.v[3]>=30?2:g.v[3]>=24?1:0}}
function afterQueueCheck(kind,i){let p=afterState();if(p&&!p.again)p.pendingCheck={kind,i,day:g.t}}
function afterCandidate(kind,i){let a=g.arc
 if(a.partner>=0){let j=a.partner;return endingId36(j,0,true,g.v,a.roles[j].need)}
 if(kind==='break')return 7
 let j=i??a.focus;return endingId36(j,g.v[2]>=32?2:3,false,g.v,a.roles[j].need)}
function afterRelight(kind,i){let p=afterState();if(!p||p.again)return null
 let id=afterCandidate(kind,i);if(id==null||p.lit.includes(id))return null
 let wasLit=lit36().includes(id);p.lit.push(id)
 if(typeof collect==='function')collect(g,id,'后日谈')
 p.noticeDay=g.t;p.notice='后日谈点亮新结局「'+ends[id][0]+'」'+(wasLit?'（图鉴中已有）':'，已记入结局图鉴')
 cityNote(p.notice,i??g.arc.focus)
 let d=dynState();if(d)d.list.push({day:g.t,i:i??g.arc.focus,time:'20:00',place:'后日谈',text:'关系走到了新的岔口——「'+ends[id][0]+'」被点亮了',tpl:'after-lit'})
 return id}
function genAfter(){let p=afterState();if(!p||!g.t||p.again)return null
 if(p.notice&&p.noticeDay<g.t)p.notice=''
 if(p.pendingCheck){let c=p.pendingCheck;delete p.pendingCheck;afterRelight(c.kind,c.i)}
 let snap=afterSnap()
 if(p.snap&&JSON.stringify(snap)!==JSON.stringify(p.snap))afterRelight('threshold',snap.i)
 p.snap=snap
 let days=afterDays()
 if(!days||days%7||p.lastNode===g.t)return null
 p.lastNode=g.t
 let a=g.arc,i=a.partner>=0?a.partner:a.focus,r=a.roles[i]
 let cat=a.partner>=0?'partner':r.ex?'ex':'single',pool=afterNodePools[cat]
 let blocked=new Set(p.recent),idx=pool.findIndex((_,k)=>!blocked.has(cat+k))
 if(idx<0){p.recent=p.recent.filter(x=>!x.startsWith(cat));idx=0}
 p.recent.push(cat+idx);p.recent=p.recent.slice(-12)
 let fill=s=>s.replaceAll('{n}',who32(i)).replaceAll('{d}',days)
 let node=pool[idx],z=town()
 let mail={i,day:g.t,line:'【后日谈 · 第 '+days+' 天】'+fill(node[0]),options:[fill(node[1]),fill(node[2])],kind:'afterNode',after:[fill(node[3]),fill(node[4])]}
 if(z.mail)(z.queue??=[]).push(z.mail);z.mail=mail
 cityNote('后日谈第 '+days+' 天 · '+fill(node[0]),i)
 return mail}
function afterSummary(){let p=afterState();if(!p&&g.end!=null){g.arc.after34={turn:g.t,id:g.end,again:false,lit:[g.end],recent:[],lastNode:0,notice:''};p=afterInit(g.end)}if(!p)return
 let a=g.arc,mem=(a.mem?.list||[]).slice().sort((x,y)=>y.strong-x.strong||y.day-x.day).slice(0,5)
 pop('后日谈 · 本局总结','<p>首个结局「'+esc(ends[p.id][0])+'」之后，你又在这里生活了 '+afterDays()+' 天。</p>'+
 '<p>开局剧本「'+scriptName(a.script)+'」 · 命运特质「'+traitName(a.trait)+'」</p><h3>关系历程</h3><p>'+(a.partner>=0?'现在与 '+esc(who32(a.partner))+' 交往中（'+esc(current32(a.partner))+'）。':'现在没有交往对象。')+'关注对象 '+esc(who32(a.focus))+' · '+esc(current32(a.focus))+'。</p>'+
 '<h3>本局点亮的结局</h3>'+p.lit.map(id=>'<div class="line"><b>'+esc(ends[id][0])+'</b></div>').join('')+
 (mem.length?'<h3>关键记忆</h3>'+mem.map(x=>'<div class="note"><small>第 '+x.day+' 天 · '+esc(who32(x.i))+'</small><p>'+esc(x.text)+'</p></div>').join(''):'')+
 cityButton('继续后日谈生活','modal.close()')+cityButton('结局图鉴','album()')+cityButton('结束本局，返回标题','home()'),null,true)}

// 秘密档案（第二阶段）：每位主要人物 2-3 条秘密（过去/谎言/软肋），分层揭露。
// 线索（城市动态偶遇）→ 碎片（信任达标后私信试探，接住才拼上）→ 真相（高信任时他自己说，或对质逼出来）。
// 未解锁只显示「？？？」与状态词式提示，不显示精确数值门槛；知道真相后可装不知道/温柔提起/拿来对质。
// 长档分段更慢（间隔按档位），后日谈继续揭露；与十一秒事件链、翻旧账联动（秘密入记忆标签）。
const secretPools=[
 {cat:'过去',clue:'{n}在旧物店门口站了很久，橱窗里摆着一台早就停产的相机。他伸手碰了碰玻璃，又收了回去。',
  probe:'有件事我一直没跟人提过。……你先别问，我就是想试试，说出来会不会轻一点。',
  frag:'碎片拼上了一角：那台相机是{n}少年时攒了很久的钱买的，后来为了替家里还一笔债，亲手卖掉了。卖掉那天，他在店门口站到打烊。',
  truth:'真相是：那笔债其实早就还清了。{n}这些年一直往那个账户里存钱，不是为了还债，是怕停下来，就得承认那段日子真的过去了。他说：「我怕的不是穷，是怕自己只剩下那段日子能证明我努力过。」'},
 {cat:'谎言',clue:'群聊里有人随口提了一句，{n}报的那个地址，三年前就拆迁了。他回了个表情，把话题岔开了。',
  probe:'我跟你说的有些事……不全是真的。你要是介意，我现在就说；你不问，我可能一直拖着。',
  frag:'碎片拼上了一角：{n}一直说自己住在城东，其实那是他租来放东西的空房。他真正住的地方小得多，也旧得多，他怕你看见会心疼，更怕你看见会走。',
  truth:'真相是：空房的租约上写的是他母亲的名字。{n}每月按时交租，维持着一个「家还在」的假象，连对自己都演。他说：「我不是想骗你。我是还没想好，怎么把这么难看的一面递到你面前。」'},
 {cat:'软肋',clue:'{n}听见救护车的声音会下意识让到路边，站得很直，像在等什么人下车。车过去了，他才继续走。',
  probe:'我有个毛病，听见某种声音就走不动道。……不是什么大事，就是想让你知道，免得哪天吓着你。',
  frag:'碎片拼上了一角：几年前{n}陪亲人在医院住了很久，走廊尽头那张长椅，他睡了整整一个冬天。现在听见推车轮子的声音，他还是会先找长椅。',
  truth:'真相是：那年冬天他答应过「等春天就带你去看海」，春天到的时候，人已经不在了。{n}说：「我后来一个人去看了。海很好看。我站了很久，想把那句迟到的话说完。」'},
 {cat:'过去',clue:'{n}的钱包夹层里有一张过期的车票，终点站是座小城。票面被摸得发白，日期是好几年前的冬天。',
  probe:'有张票我一直留着。不是舍不得，是……有些话没赶上说，票就成了证据。',
  frag:'碎片拼上了一角：那年{n}买了票想去追一个要走的人，在车站坐了一夜，最后没上车。他说不清是怕被拒绝，还是怕被接受。',
  truth:'真相是：他其实上了车，坐了两站又下来了。{n}说：「我怕的不是她不回头，是她回头了，我却给不了她想要的日子。怯懦这种事，我一直没原谅自己。」'},
 {cat:'谎言',clue:'{n}说自己不喝酒，可酒柜最里面藏着一瓶开过的，瓶口的封蜡是新补的，像怕人看出来动过。',
  probe:'我跟你说我戒了。其实……偶尔还是会喝一点。就一点。你别生气，我先坦白。',
  frag:'碎片拼上了一角：{n}只在睡不着的夜里喝，喝完把瓶子藏回去，早上照常把杯子洗干净。他怕的不是酒，是怕你发现他也会失控。',
  truth:'真相是：他喝酒的那几个夜里，都在写没发出去的消息，收件人是你。{n}把草稿箱给你看：「清醒的时候我太会装了。只有这时候，话才是真的。」'},
 {cat:'软肋',clue:'{n}对数字特别敏感，谁欠他多少记得清清楚楚，唯独对自己花出去的钱，从来不记。',
  probe:'我这个人，账算得清，情算不清。……你要是哪天觉得我小气，先想想这句话。',
  frag:'碎片拼上了一角：{n}小时候家里为钱吵过很多次，他发誓长大后绝不欠人情。所以他对谁都大方，唯独不肯接受别人的好——接受了，就欠了。',
  truth:'真相是：他给你花的每一笔都记在小本子上，不是为了讨回来，是怕自己哪天不够好了，至少还有账能证明他认真过。{n}说：「我学不会理所当然地被爱。只能一笔一笔，慢慢学。」'},
 {cat:'过去',clue:'{n}的旧手机一直没扔，充电口都松了。有人问起，他说：「里面有东西，删不掉，也不想删。」',
  probe:'我有个旧手机，里面存着一段录音。……不是什么见不得人的，就是我一直没敢听完。',
  frag:'碎片拼上了一角：录音是很多年前一段日常对话，背景里有炒菜声和电视声。{n}说那是家里还热闹的时候录的，后来人散了，声音留下了。',
  truth:'真相是：录音最后三十秒，有人喊了他的小名，说「回来吃饭」。{n}说：「我每年只敢听一次。听完那天，我就当自己回过家了。」'},
 {cat:'谎言',clue:'{n}说自己早就把那段过去放下了，可他的歌单里，前十首全是那几年循环过的歌，一首没删。',
  probe:'我说我放下了，其实……歌单出卖我了。你要是听见了，就当没听见，行吗？',
  frag:'碎片拼上了一角：{n}不是放不下那个人，是放不下那时候的自己——敢不管不顾、敢把日子过得热气腾腾的自己。歌一响，他就想起那股劲儿。',
  truth:'真相是：他最近开始往歌单里加新歌了，一首一首，加得很慢。{n}说：「不是替换，是续上。以前的我和现在的我，总得见个面。」'},
 {cat:'软肋',clue:'{n}怕黑怕得不明显：走夜路必开手电，停电时第一件事是找蜡烛，第二件事才是找人。',
  probe:'我怕黑。这事说出来有点丢人，但你迟早会发现，不如我自己说。',
  frag:'碎片拼上了一角：小时候{n}被独自留在停电的屋里一整夜，大人回来时他没哭，只是一直盯着门缝那点光。从那以后，黑暗对他就不是黑，是等不到。',
  truth:'真相是：他现在住的地方，玄关永远留一盏小灯。{n}说：「不是给我留的。是给那个等了一夜的小孩留的，告诉他，这次有人回来。」'},
 {cat:'过去',clue:'{n}路过琴行总会慢下来，隔着玻璃看那架立式钢琴，手指在裤缝上无声地敲，像在跟一段听不见的旋律。',
  probe:'我以前……学过琴。后来不学了。原因说出来有点扫兴，你确定想听？',
  frag:'碎片拼上了一角：{n}少年时拿过奖，家里把奖状贴在客厅最显眼的地方。后来家里出事，琴卖了，奖状也摘了，他从此只在没人的时候哼那首曲子。',
  truth:'真相是：他偷偷在琴行办了张练琴卡，每月去两次，只弹同一首。{n}说：「不是想弹给谁听。是想确认，那个坐在琴凳上的人，还没被生活完全没收。」'},
 {cat:'谎言',clue:'{n}说自己对猫过敏，可他外套口袋里总揣着一小包猫条，包装都磨毛了。',
  probe:'过敏那事……是假的。我就是怕你知道了，会拉我去猫咖。我还没准备好。',
  frag:'碎片拼上了一角：{n}小时候养过一只猫，走丢后再没找回来。他怕的不是猫，是怕又一次把心交出去，又一次站在原地等。猫条是喂楼下流浪猫的，喂了三年，没摸过一下。',
  truth:'真相是：楼下那只流浪猫上个月生了崽，{n}瞒着所有人给它们搭了窝，还起了名字。他说：「我以为我不敢了。原来只是不敢承认，我还敢。」'},
 {cat:'软肋',clue:'{n}被夸的时候总会先笑一下，然后把话题岔开，像夸奖是烫的，得赶紧放下。',
  probe:'你别老夸我。我这个人……听不得好话，听了就想证明给你看，证明着证明着就用力过猛。',
  frag:'碎片拼上了一角：{n}从小得到的肯定都带条件：考好了才有笑脸，懂事了才被抱一下。所以他把夸奖当预付款，听见就慌，怕自己还不上。',
  truth:'真相是：他把你随口夸他的话记在备忘录里，标了日期。{n}说：「不是虚荣。是想练习相信——原来不用先做到什么，也可以被喜欢。」'},
 {cat:'过去',clue:'{n}的抽屉最底层压着一件洗得发白的队服，号码磨没了，叠得却比任何衣服都整齐。',
  probe:'我以前打球的。……不是受伤退的，是自己走的。这事我一直没跟队友说实话。',
  frag:'碎片拼上了一角：决赛前夜，{n}接到家里的电话，在更衣室坐到天亮，第二天发挥失常。赛后他主动退了队，说是腻了，其实是怕再有一次，需要他的时候他不在状态。',
  truth:'真相是：队友们每年聚餐都给他留位置，他一次没去。{n}说：「我怕他们问我为什么走。更怕他们不问，早就原谅我了——那我这几年的躲，算什么。」'},
 {cat:'谎言',clue:'{n}说周末要加班，可他的工牌上周就补办了新的，旧的那张，挂在他家玄关的钥匙串上。',
  probe:'加班那事……有一半是假的。我不是去见谁，我是去了一个地方。说出来你别笑我。',
  frag:'碎片拼上了一角：{n}每周六去城郊的疗养院，陪一位没有血缘的老人下棋。老人是他刚工作时帮过他的门卫大爷，子女都在外地。他怕你觉得他多管闲事，一直没说。',
  truth:'真相是：大爷上个月把存折的密码告诉了他，说「我信你」。{n}当场拒绝了，回家哭了一场。他说：「被人这样信任，比被喜欢还让我手足无措。」'},
 {cat:'软肋',clue:'{n}道歉总是特别快，快得不像认错，像在抢着把气氛按下去，生怕慢一秒就收不回来。',
  probe:'我道歉快，不代表我觉得自己错了。……这话是不是很难听？但我想跟你说实话。',
  frag:'碎片拼上了一角：{n}小时候家里一吵架就冷战好几天，他学会了先低头——不是认错，是灭火。久而久之，他分不清自己是真的错了，还是只是怕安静。',
  truth:'真相是：他最近在练习「慢一点道歉」，先想清楚再开口。{n}说：「跟你吵架我才发现，原来有人等我把话说完，不会转身就走。」'},
 {cat:'过去',clue:'{n}存钱罐里全是硬币，年份很旧。他说攒着玩的，可罐子底下压着一张写了数字的纸条。',
  probe:'那个罐子……是给我弟攒的。他不知道。你也先别告诉他——哦，他不在这座城市。',
  frag:'碎片拼上了一角：{n}和弟弟很多年没好好说话了。当年分家产时他多拿了一份，一直想找机会补回去，又拉不下脸。硬币攒了六年，离那个数字还差一点。',
  truth:'真相是：数字早就攒够了，是他一直往上加。{n}说：「加到多少才算够，我也不知道。可能我攒的不是钱，是一个能开口的理由。」'},
 {cat:'谎言',clue:'{n}说自己厨艺很好，可他冰箱里全是速冻食品，调料瓶的封口膜都没撕。',
  probe:'做饭那事我吹牛了。……我只会煮面。还是那种，水开下面，面熟捞起来的。',
  frag:'碎片拼上了一角：{n}一直想学做饭，报过课，去了一次就没再去——课堂上都是成双成对的人，他一个人站在灶台前，忽然觉得特别没意思。',
  truth:'真相是：他最近在偷偷练一道菜，练了七次，次次拍照存档，就等哪天做给你吃时装作信手拈来。{n}说：「我想让你觉得，跟我过日子，不用将就。」'},
 {cat:'软肋',clue:'{n}睡前必须把手机充上电，电量低于一半就睡不着，哪怕第二天根本没人找他。',
  probe:'我怕手机没电。不是怕错过消息，是怕……万一有人需要我，我却联系不上。',
  frag:'碎片拼上了一角：有一次{n}的手机没电关机，错过了家里打来的十几个电话。从那以后他养成习惯：充电宝两个，电量永远过半，睡觉也不关机。',
  truth:'真相是：那晚其实什么事都没发生，是家里人打错了又连环打。{n}说：「虚惊一场，可我记了这么多年。有些怕，就是这么不讲道理。」'},
 {cat:'过去',clue:'{n}书架上有一本翻烂了的词典，扉页写着别人的名字，字迹被描过很多遍，墨色深浅不一。',
  probe:'那本词典不是我的。是我老师的。……他去世前借给我的，我一直没还成。',
  frag:'碎片拼上了一角：老师生前说「考上好学校就送你」，{n}没考上理想的那所，就一直觉得这本书不该属于他。描名字，是怕字迹淡了，人就真的远了。',
  truth:'真相是：老师的女儿去年联系上他，说父亲遗物里有一封没寄出的信，收件人是他，信里说「书就是给你的，考上哪所都一样」。{n}说：「我迟到了十年，才收到这句话。」'},
 {cat:'谎言',clue:'{n}说自己不记仇，可他手机备忘录里有一页，全是日期和短句，像一本只有他看得懂的账。',
  probe:'备忘录你看见了？……那不是记仇。是我怕自己忘了，又怕自己记得太清楚。',
  frag:'碎片拼上了一角：备忘录记的都是别人对他的好：谁在他低谷时请他吃过饭，谁替他说过话。他怕日子一好，就把雪中送炭的人忘了，所以一笔一笔记下来。',
  truth:'真相是：最新一页记的是你，写了整整一屏。{n}说：「别人的我记恩，你的我记……算了，你自己看吧。反正迟早是你的。」'},
 {cat:'软肋',clue:'{n}在人多的场合总站在靠门的位置，包不离身，像随时准备好体面地离开。',
  probe:'我这个人，热闹待不住。不是不喜欢你们，是电量就这么多，用完就得走。',
  frag:'碎片拼上了一角：{n}小时候被带去各种饭局表演才艺，表演完就被晾在一边。从那以后，人群对他就等于「先被围观，再被遗忘」，他学会了站在离门最近的地方。',
  truth:'真相是：和你在一起时，他第一次把包放下过。{n}说：「我也不知道为什么。可能在你身边，我不用表演，也不用提前想好退场词。」'},
 {cat:'过去',clue:'{n}的相册里有一张被裁掉一半的合影，剩下的人站在画面边缘，笑得很用力。',
  probe:'那张照片……裁掉的是我最好的朋友。我们闹掰了。原因说出来挺小的，小到我都不好意思提。',
  frag:'碎片拼上了一角：闹掰是因为一句话，朋友在酒桌上拿他的痛处开玩笑，他当场翻脸，之后谁也没先低头。一晃好几年，照片裁了，联系方式却一直留着。',
  truth:'真相是：朋友去年结婚，托人带了喜糖给他，没写名字。{n}把糖吃了，糖纸夹在相册里。他说：「有些和好不用说出口。糖是甜的，就够了。」'},
 {cat:'谎言',clue:'{n}说自己睡眠很好，可他眼下的青黑和凌晨三点的在线状态，早就把他出卖了。',
  probe:'失眠那事……我怕你知道了会陪我熬夜。你白天那么累，我不想拖你下水。',
  frag:'碎片拼上了一角：{n}失眠时就去阳台数对面楼的灯，数到最后一盏熄灭才回屋。他说那是他一天里最安静的时候，安静得能听见自己在想什么。',
  truth:'真相是：最近他睡得好些了，因为睡前能跟你说晚安。{n}说：「以前数灯，现在数你回消息的字数。数着数着，就困了。」'},
 {cat:'软肋',clue:'{n}收到礼物总会先问价钱，问完又后悔，赶紧补一句「我就是随口一问」。',
  probe:'我问价钱不是嫌贵。是……我得知道这份心意有多重，才知道该怎么还。',
  frag:'碎片拼上了一角：{n}家里以前收礼都要回礼，回不起的就欠着人情，年年念叨。他把这套学了去，收到好意第一反应不是开心，是算账，算自己配不配。',
  truth:'真相是：你送他的东西，他一样没回礼，全摆在书桌上。{n}说：「我在学着不还。学着相信，有些东西给了，就是给了，不用我拿什么去换。」'},
 {cat:'过去',clue:'{n}走路总绕开一条巷子，哪怕要多走十分钟。巷口有家修鞋铺，老师傅见他就点头，他也点头，就是不进去。',
  probe:'那条巷子……我以前在那儿摆过摊。卖什么不重要，重要的是我没坚持下来。',
  frag:'碎片拼上了一角：{n}创业失败过一次，摊子收了，债还了两年。修鞋的老师傅是当年隔壁摊主，看他从意气风发到收摊走人，一句难听话没说过。',
  truth:'真相是：他每月都给老师傅转一笔钱，备注「摊位费」。{n}说：「当年他替我垫过一个月。我现在还的不是钱，是想告诉他——我没被那次失败打趴下。」'},
 {cat:'谎言',clue:'{n}说自己对生日无所谓，可他的日历上，那一天被圈了又圈，圈外还写着小小的「别忘」。',
  probe:'生日那事……我每年都说无所谓，其实每年都在等。等谁，我也不知道。',
  frag:'碎片拼上了一角：{n}小时候生日总赶上家里忙，蛋糕经常迟到好几天。长大后他学会了先说无所谓，这样没人记得时，也不会显得太难堪。',
  truth:'真相是：他圈日子不是怕别人忘，是怕自己忘——忘掉给自己买个蛋糕。{n}说：「今年不用了。你记得，我就不用自己记了。」'},
 {cat:'软肋',clue:'{n}听不得别人说「你变了」，一听就笑，笑完要沉默很久，像在心里核对自己到底变了多少。',
  probe:'我怕变。不是怕变坏，是怕变成连自己都不认识的人，还觉得理所当然。',
  frag:'碎片拼上了一角：{n}有个习惯，每年给自己写一封信，封起来第二年拆。信里全是「今年别丢掉什么」：别丢掉脾气，别丢掉那点天真，别丢掉想哭就哭。',
  truth:'真相是：今年的信里多了一行，写的是你的名字。{n}说：「我想提醒明年的我——有些变化是好的。比如，学会把一个人放进往后的日子里。」'}]
function secretState(){let a=g.arc;if(!a)return null
 a.secrets??={lastDay:0,lastMail:0,per:{}};a.secrets.per??={}
 let n=spanDays()>=71?3:2 // 长档每人3条，短档2条
 // 无放回分配：全池按种子洗牌后逐人发放，保证每局所有人物秘密互不重合；
 // 旧存档已分配的保持不变，补分配时避开已用 id。按类别轮发，每人尽量集齐不同类别。
 let used=new Set();Object.values(a.secrets.per).forEach(list=>(list||[]).forEach(sec=>used.add(sec.id)))
 let cats=['过去','谎言','软肋'],queues={}
 cats.forEach((c,ci)=>{queues[c]=secretPools.map((d,id)=>id).filter(id=>secretPools[id].cat===c&&!used.has(id))
  queues[c].sort((x,y)=>dynSeed((a.seed||7)*911+ci*1009+x*137)-dynSeed((a.seed||7)*911+ci*1009+y*137))})
 let spare=secretPools.map((d,id)=>id).filter(id=>!used.has(id))
  .sort((x,y)=>dynSeed((a.seed||7)*733+x*149)-dynSeed((a.seed||7)*733+y*149))
 let draw=(i,have)=>{for(let k=0;k<3;k++){let c=cats[(i+have.length+k)%3]
   if(have.some(id=>secretPools[id].cat===c))continue
   let id=queues[c].shift();if(id!=null){spare=spare.filter(x=>x!==id);return id}}
  let id=spare.shift();if(id!=null)queues[secretPools[id].cat]=queues[secretPools[id].cat].filter(x=>x!==id);return id}
 a.roles.forEach((r,i)=>{let list=a.secrets.per[i]??=[]
  while(list.length<n){let id=draw(i,list.map(sec=>sec.id));if(id==null)break
   list.push({id,stage:0,clueDay:0,fragDay:0,truthDay:0,choice:'',cool:0})}
  a.secrets.per[i]=list})
 return a.secrets}
function secretGap(){let s=spanDays();return s<=14?1:s<=32?2:s<=42?3:4}
function secretFill(s,i){return s.replaceAll('{n}',who32(i))}
function secretOf(i,idx){let s=secretState();return s?.per[i]?.[idx]||null}
// 每日推进：线索进城市动态（不堆私信），碎片/真相走私信试探，与主动事件同日不堆叠。
function genSecrets(){
 let s=secretState();if(!s||!g.t||s.lastDay>=g.t)return null
 s.lastDay=g.t
 let a=g.arc,links=town().links,gap=secretGap()
 let clueStart=spanDays()>=71?7:spanDays()>=32?4:2
 // 1) 碎片/真相私信优先于新线索，避免线索连发堵住揭露：当日主动私信已达2条则顺延；每人冷却
 if(messages().filter(m=>m.day===g.t).length>=2)return null
 let mailCands=[]
 a.roles.forEach((r,i)=>{if(!r.male||bondRetreat(i)||isCold(i))return
  s.per[i].forEach((sec,idx)=>{
   if(sec.stage===1&&g.t-sec.clueDay>=gap&&g.t>=(sec.cool||0)){
    let chainBonus=g.arc.chains?.per?.eleven?.i===i&&g.arc.chains.per.eleven.done?10:0 // 十一秒说开过，他更愿意开口
    if(r.trust+chainBonus>=35||links[i][0]>=45)mailCands.push({i,idx,kind:'secretFrag',score:r.trust+links[i][0]})}
   if(sec.stage===2&&g.t-sec.fragDay>=gap&&g.t>=(sec.cool||0)&&(r.trust>=60||(a.partner===i&&r.trust>=50)))
    mailCands.push({i,idx,kind:'secretTruth',score:200+r.trust})})})
 if(mailCands.length){
 mailCands.sort((x,y)=>y.score-x.score)
 let {i,idx,kind}=mailCands[0],sec=s.per[i][idx],def=secretPools[sec.id]
 let line,options
 if(kind==='secretFrag'){line='【秘密 · 试探】'+secretFill(def.probe,i)
  options=['「你慢慢说，我听着。不想说完也没关系。」','「嗯，我什么都没听见。」','「别绕了。到底是什么事？」']}
 else{line='【秘密 · 真相】'+secretFill(def.truth,i)
  options=['装作不知道，像从前一样对他','「谢谢你告诉我。以后不用一个人扛。」','「你瞒了我这么久，凭什么现在才说？」']}
 bondMail(i,line,options,kind)
 let sent=town().mail;if(sent)sent.secretIdx=idx
 return {kind,i,idx}}
 // 2) 线索：每天至多一条，关注/交往对象优先
 let clueCands=[]
 a.roles.forEach((r,i)=>{if(bondRetreat(i))return
  s.per[i].forEach((sec,idx)=>{if(sec.stage===0&&g.t>=clueStart+idx*gap*2&&(links[i][0]>=20||a.partner===i||a.focus===i))
   clueCands.push({i,idx,score:(a.partner===i?100:a.focus===i?50:0)+links[i][0]})})})
 if(clueCands.length){clueCands.sort((x,y)=>y.score-x.score)
  let {i,idx}=clueCands[0],sec=s.per[i][idx],def=secretPools[sec.id]
  sec.stage=1;sec.clueDay=g.t
  let d=dynState();if(d)d.list.push({day:g.t,i,time:'17:30',place:districts[schedule(i,3)][1],text:secretFill(def.clue,i).replace(who32(i),'')||secretFill(def.clue,i),tpl:'secret-clue-'+sec.id})
  cityNote('秘密线索 · '+secretFill(def.clue,i),i)
  return {kind:'clue',i,idx}}
 return null}
function resolveSecret(mail,k){let i=mail.i,idx=mail.secretIdx??0,sec=secretOf(i,idx),r=g.arc.roles[i]
 if(!sec)return['他回了一个句号。','']
 let def=secretPools[sec.id]
 if(mail.kind==='secretFrag'){
  if(k===1){sec.cool=g.t+secretGap()+2 // 装作没听懂：他收回去，过几天再试探
   return['「……好。」他把话咽了回去，笑得有点勉强。「那就当我没说。」','']}
  if(k===2&&r.trust<55){sec.cool=g.t+secretGap()+3
   let beh=behState();if(beh)beh.cold[i]=g.t+1 // 追问太急：冷淡风险
   if(g.v)g.v[2]=Math.min(100,g.v[2]+2)
   tagMemory(i,'secretHurt','他试探着想说秘密时，你追问得太急',2)
   return['他的脸一下子冷下来。「算了，当我没提。」接下来一整天，他的回复都慢得像隔着一层玻璃。',shiftLink(i,-2,0,2)]}
  sec.stage=2;sec.fragDay=g.t
  r.trust=Math.min(100,r.trust+3)
  return[secretFill(def.frag,i)+'\n他说完长出一口气：「剩下的……等我再攒攒勇气。」',shiftLink(i,2,1,-1)+'　信任 +3']}
 // 真相已揭露：玩家选择如何对待这个秘密
 sec.stage=3;sec.truthDay=g.t;sec.choice=['pretend','gentle','confront'][k]
 if(k===0){tagMemory(i,'secret','他把秘密告诉了你，你装作不知道，照常对他',2)
  return['你什么都没说，第二天照常给他带了热的。他盯着你看了很久，忽然笑了：「……谢谢你，不拿它当回事。」',shiftLink(i,1,0,-1)]}
 if(k===1){r.trust=Math.min(100,r.trust+5);r.need=Math.min(100,r.need+3)
  tagMemory(i,'secret','他把瞒了很久的事告诉了你，你接住了',3)
  return['他愣了很久，然后把脸埋进手掌里，肩膀抖了抖——不是哭，是终于松了劲。「早知道……早该告诉你的。」',shiftLink(i,3,2,-2)+'　信任 +5　依赖 +3']}
 // 对质：信任够高是说开，信任不够则冷淡+伤害
 if(r.trust>=65){r.trust=Math.min(100,r.trust+2)
  tagMemory(i,'secret','你拿他的秘密对质，他没有躲，你们说开了',3)
  return['他没有躲。「你骂得对。」他说，「瞒你是我不对。但你愿意当面骂我，而不是转身走——这比什么都强。」',shiftLink(i,1,1,1)+'　信任 +2']}
 let beh=behState();if(beh)beh.cold[i]=g.t+1
 if(g.v)g.v[2]=Math.min(100,g.v[2]+3)
 r.trust=Math.max(0,r.trust-4)
 tagMemory(i,'secretHurt','他交出秘密那天，你拿它对质，他冷了下去',3)
 return['他的脸色一点点白下去。「我把最难看的一面递给你，你就这么接？」那天之后，他回复的速度慢了下来，像在躲你。',shiftLink(i,-3,0,3)+'　信任 −4']}
function secretHtml(i){let s=g.arc?.secrets;if(!s?.per?.[i])return''
 let rows=s.per[i].map(sec=>{let def=secretPools[sec.id]
  if(sec.stage===0)return '<div class="note"><small>秘密档案 · ？？？</small><p>他好像瞒着什么。留意城市动态里的线索——你不在场的时候，痕迹会自己露出来。</p></div>'
  if(sec.stage===1)return '<div class="note"><small>秘密档案 · 线索（第 '+sec.clueDay+' 天）</small><p>'+esc(secretFill(def.clue,i))+'</p><p><small>碎片还没拼上。等他愿意开口时，私信里接住他的试探——别追问太急。</small></p></div>'
  if(sec.stage===2)return '<div class="note"><small>秘密档案 · 碎片（第 '+sec.fragDay+' 天）</small><p>'+esc(secretFill(def.frag,i))+'</p><p><small>真相还差最后一层。信任再深一点，他会自己说；想看他的状态，去完整档案里看。</small></p></div>'
  return '<div class="note"><small>秘密档案 · '+esc(def.cat)+'（第 '+sec.truthDay+' 天得知）</small><p>'+esc(secretFill(def.truth,i))+'</p><p><small>'+({pretend:'你选择装作不知道。',gentle:'你温柔地接住了。',confront:'你拿它对质过。'}[sec.choice]||'')+'</small></p></div>'})
 let known=s.per[i].filter(x=>x.stage>=3).length
 return '<details><summary>秘密档案 · '+known+' / '+s.per[i].length+' 已揭露</summary>'+rows.join('')+'</details>'}

// 前任情史：主控的前任作为独立人物回归。回归前不在人物表里出现，城市动态只有匿名痕迹；
// 联系当天才追加进 npc/roles/links，之后复用好感、记忆、秘密、关系网与复合系统。
const exNamePool=['顾临川','陆则明','沈听澜','江既白','温叙','裴照','谢临渊','程野','苏既明','傅聿']
const exJobPool=['独立音乐人','建筑设计师','出版社编辑','咖啡馆主理人','纪录片导演','软件工程师']
const exReasonPool=['上回分开，是因为他总把「忙」当答案，你等累了。','上回分开，是因为你提了分手，他一句挽留都没说。','上回分开，是因为异地把话都说成了已读不回。','上回分开，是因为他查岗查到你喘不过气，你先放了手。']
const exTracePool=['有人在旧物店问起你。老板说，那人站了很久，最后买走了你以前常看的那张唱片。','便利店的夜班店员说，有个男人买了你以前常喝的那款酸奶，问你最近还来不来。','有人在你常去的桥边站了很久，抽完一根烟，把烟头摁灭在你以前坐过的位置旁边。']
const exContactPool=['好久不见。号码没换，我就试着发了。{reason}我一直没把话说完。','是我。路过我们以前常去的那家店，老板问起你，我才发现我答不上来。','别急着删。我回雾川了。这次回来，有些话想当面说。']
const exChatPool=['今天路过你以前上班的地方，灯还亮着。你最近……过得好吗？','翻到以前的照片了。没别的意思，就是想问问，你还留着吗？','他说他最近总梦见以前的事。「梦里你还没走。」','下雨了。以前这种天你总忘带伞，现在有人给你送吗？']
// 前任形象：从男性形象库随机挑一张未被心动对象/嫉妒对象占用的，生成时定下并存档；
// 追加进人物表与读旧档时再校验，撞脸自动换一张未用的。通讯录/私聊/群聊/来电/档案都走 portraitAt，天然统一。
function usedMaleFaces77(exceptRival=-1){
 let used=new Set([g.maleID??0])
 ;(g.rivals||[]).forEach((x,j)=>{if(j!==exceptRival&&x?.sex==='男'&&Number.isInteger(x.id))used.add(x.id)})
 return used}
function pickExFace77(seed){
 let used=usedMaleFaces77(),free=Array.from({length:maleCount},(_,k)=>k).filter(k=>!used.has(k))
 if(!free.length)return 0
 let h=Math.abs((seed||7)*2654435761%4294967296)
 return free[h%free.length]}
function exFaceFix77(){
 let a=g?.arc,e=a?.exMan;if(!e)return
 if(e.i>=0){
  let cur=g.rivals?.[e.i-1]
  if(!cur||cur.sex!=='男'||!Number.isInteger(cur.id)||usedMaleFaces77(e.i-1).has(cur.id)){
   let id=pickExFace77(a.seed);(g.rivals??=[])[e.i-1]={sex:'男',id};e.face=id
  }else e.face=cur.id
 }else if(!Number.isInteger(e.face)||e.face<0||e.face>=maleCount||usedMaleFaces77().has(e.face)){
  e.face=pickExFace77(a.seed)}
 return e.face}
function exTraceRun(){let s=g.arc.span;return Math.max(3,(s<=14?5:s<=32?9:s<=42?12:16)+(g.arc.exShift||0))}
function exState(){
 let a=g.arc;if(a.exReturn===false)return null
 if(!a.exMan){
  let seed=a.seed||7,pickAt=(pool,k)=>pool[Math.abs(seed*31+k*17)%pool.length]
  let name=exNamePool.find(n=>!g.npc.some(x=>x[0]===n)&&n!==g.him&&n!==g.me)||pickAt(exNamePool,1)
  let traceAt=a.start+exTraceRun()-1;if(traceAt<=g.t)traceAt=g.t+1
  a.exMan={name,job:pickAt(exJobPool,2),tone:['克制','直白','散漫','执拗'][seed%4],style:attach[seed%3],type:[6,4,8,5,1][seed%5],age:22+seed%9,reason:pickAt(exReasonPool,3),stage:0,i:-1,face:pickExFace77(seed),traceAt,contactAt:traceAt+2,contacts:0,hidden:false,hideDay:0,toldTo:-1,cut:false,discovered:false,conflictDay:0,nextChat:0,lastDay:0,recent:[]}
 }
 exFaceFix77();return a.exMan}
function exAppend(e){
 exFaceFix77();let id=e.face
 g.npc.push([e.name,e.job,e.tone,'你的前任，想和你复合','同圈旧识','你的前任，想和你复合'])
 let exAff=g.arc.trait==='oldlove'?48:42;g.rivals.push({sex:'男',id});g.people.push([exAff,0,0]);town().links.push([exAff,18,30])
 g.arc.roles.push({kind:'前任',age:e.age,style:e.style,type:e.type,tie:'你的前任，想和你复合',origin:0,male:true,ex:true,wounds:1,trust:30,need:38,moves:0,since:0,last:-1,chapters:0,flags:{},decision:0,reunions:0})
 if(life().edu)life().edu.push(1)
 e.i=g.arc.roles.length-1;return e.i}
function exCanReunite(){let e=g.arc.exMan;if(!e||e.i<0)return false;let r=g.arc.roles[e.i]
 return g.arc.partner<0&&r.ex&&town().links[e.i][0]>=45&&r.trust>=30}
function exPick(pool,e){let opts=pool.filter((_,k)=>!e.recent.includes(k));if(!opts.length){e.recent=[];opts=pool}
 let k=pool.indexOf(opts[Math.abs((g.arc.seed||7)+g.t*7)%opts.length]);e.recent.push(k);e.recent=e.recent.slice(-3);return pool[k]}
function genEx(){
 let e=exState();if(!e||!g.t||e.lastDay>=g.t)return null;e.lastDay=g.t
 let a=g.arc,today=messages().filter(m=>m.day===g.t).length
 if(e.stage===0){if(g.t<e.traceAt)return null;e.stage=1
  let d=dynState();d.list.push({day:g.t,i:-1,time:'21:40',place:'旧城区',text:exPick(exTracePool,e),tpl:'exTrace'});d.list=d.list.slice(-(a.span>=71?480:300))
  cityNote('城市动态里有一条没有署名的痕迹，像是冲你来的。',0);return 'trace'}
 if(e.stage===1){if(g.t<e.contactAt||today>=2)return null;exAppend(e);e.stage=2;e.nextChat=g.t+paceWin(4)
  bondMail(e.i,exPick(exContactPool,e).replace('{reason}',e.reason),['「好久不见。」回他一句','不回，冷处理','「别再联系了。」'], 'exContact')
  cityNote(e.name+'发来消息。他是你的前任。',e.i);return 'contact'}
 if(e.cut||a.partner===e.i||today>=2)return null
 let partner=a.partner
 if(e.hidden&&partner>=0&&e.toldTo!==partner&&e.hideDay&&g.t>e.hideDay){
  let same=slotsAt.some(s=>schedule(e.i,s)===schedule(partner,s))
  let roll=Math.abs(((a.seed||7)*13+g.t*29)%100)/100
  if(same||roll<0.35){e.hidden=false;e.toldTo=partner;e.discovered=true
   let d=dynState();d.list.push({day:g.t,i:e.i,time:'20:15',place:schedule(e.i,'20:00'),text:'和你站在一起说话，被'+who32(partner)+'撞见了。',tpl:'exFound'})
   bondMail(partner,'我看见了。你和'+e.name+'。你打算瞒我到什么时候？',['道歉，把话说清楚','「只是碰巧遇见。」'], 'exFound')
   return 'found'}}
 if(e.contacts>0&&partner>=0&&e.toldTo!==partner&&e.conflictDay&&g.t>=e.conflictDay){
  e.conflictDay=0;town().links[partner][2]=Math.min(100,town().links[partner][2]+6)
  bondMail(partner,'你最近总看手机。……是'+e.name+'吧？他找你了？',['坦白：他联系了我，我没想瞒你','隐瞒：「没有，你想多了。」','当他的面和前任断联'], 'exConflict')
  return 'conflict'}
 if(g.t>=e.nextChat){e.nextChat=g.t+paceWin(4)
  bondMail(e.i,exPick(exChatPool,e),['回他，聊几句','不回，冷处理','「别再联系了。」'], 'exChat');return 'chat'}
 return null}
function resolveEx(mail,k){
 let e=g.arc.exMan,i=e.i,partner=g.arc.partner
 if(mail.kind==='exContact'||mail.kind==='exChat'){
  if(k===0){shiftLink(i,3,2,0);g.arc.roles[i].trust=Math.min(100,g.arc.roles[i].trust+2);e.contacts++;e.hidden=true
   if(partner>=0&&partner!==i&&e.toldTo!==partner&&!e.conflictDay)e.conflictDay=g.t+1
   tagMemory(i,'scene','他回来联系你，你回了话',1)
   return ['他回得很快，像是一直在等。有些话隔了这么久，还是没说完。','好感 +3']}
  if(k===1){shiftLink(i,-2,0,0);e.nextChat=g.t+paceWin(6);return ['你把对话框划掉。他没再追问，只是「正在输入」亮了很久。','好感 −2']}
  e.cut=true;shiftLink(i,-8,0,0);g.arc.roles[i].need=Math.min(100,g.arc.roles[i].need+3)
  tagMemory(i,'cold','你让他别再联系',2)
  return ['他回了个「好」。隔了很久，又发来一句：「这次我听你的。」','好感 −8']}
 if(mail.kind==='exConflict'){let p=mail.i,r=g.arc.roles[p]
  if(k===0){e.toldTo=p;e.hidden=false;r.trust=Math.min(100,r.trust+4);town().links[p][2]=Math.max(0,town().links[p][2]-3)
   g.v[2]=Math.min(100,g.v[2]+1);tagMemory(p,'exTell','你坦白了前任联系的事',2)
   return ['他沉默了很久。「……谢谢你告诉我。下次别等我问。」','信任 +4 · 醋意 −3']}
  if(k===1){e.hidden=true;e.hideDay=g.t;town().links[p][2]=Math.min(100,town().links[p][2]+3)
   return ['他看了你一会儿，没再问。只是那晚他睡得很晚。','醋意 +3']}
  e.cut=true;e.toldTo=p;e.hidden=false;shiftLink(i,-6,0,0);r.trust=Math.min(100,r.trust+3)
  town().links[p][2]=Math.max(0,town().links[p][2]-4);tagMemory(i,'cold','你当着现任的面和他断了联',2)
  return ['你把话发出去，把手机递给他看。他握住你的手，没说话。','信任 +3 · 醋意 −4']}
 if(mail.kind==='exFound'){let p=mail.i,r=g.arc.roles[p]
  if(k===0){r.trust=Math.max(0,r.trust-4);g.v[2]=Math.min(100,g.v[2]+2);town().links[p][2]=Math.min(100,town().links[p][2]+6)
   tagMemory(p,'exHide','你隐瞒前任的事被发现了',2);emoShift(p,6,-4)
   return ['他听完，点点头。「我气的不是他，是你瞒我。」','信任 −4 · 伤害 +2']}
  r.trust=Math.max(0,r.trust-8);g.v[2]=Math.min(100,g.v[2]+4);town().links[p][2]=Math.min(100,town().links[p][2]+8)
  tagMemory(p,'exHide','你隐瞒前任被发现，还狡辩了',3);emoShift(p,10,-8)
  let b=behState();b.cold[p]=g.t+2
  return ['「碰巧？」他笑了一下，转身走了。那晚他没有回消息。','信任 −8 · 伤害 +4']}
 return ['','']}


// 开局剧本专属事件：每个非默认剧本两段私信（第2天与第4/5天），新城初到另有前3天城市动态线索。
const openingPools={
 reunion:[['昨晚雨那么大，我还是绕去了我们以前常去的那家店。老板问起你，我说……你回来了。','「我回来了。这次不躲了。」','「你怎么知道我回来？」'],
  ['旧照片我还留着。不是舍不得，是那天之后，我再没笑成那样过。','「发给我看看。我也想确认。」','「留着吧，别发了。」']],
 newcomer:[['听说你是新来的。雾川的雨没个准头，伞别离手。……我叫什么，你慢慢会知道的。','「那先谢谢你的天气预报。」','「新来的也值得你特意发消息？」'],
  ['楼下那家便利店的关东煮，晚上九点后半价。算是……新邻居的见面礼。','「九点见。你请客？」','「你对每个新来的都这么好？」']],
 shura:[['你今天和他说话的时候，笑了。我数了，三次。','「你数这个干什么？」','「那你想让我对你笑几次？」'],
  ['群里那张照片，站你旁边的人不是我。……下次，站我这边。','「站哪边，我自己选。」','「你吃醋的样子，藏不住。」']],
 career:[['你忙你的，我不打扰。就是提醒一句：今晚降温，实验室的窗记得关。','「你连这个都替我记着？」','「忙完这阵，我请你吃饭。」'],
  ['项目名单我看见了，你排第一个。……恭喜。等你忙完，有句话想跟你说。','「现在说不行吗？」','「那你排队吧，前面还有论文。」']]}
const newcomerClues=['在便利店学着用自助结账，店员多送了你一颗糖','在桥头看雾川市的地图，手指停在几个地名上','在旧物店问了雨伞的价格，最后买了最便宜的那把']
function genOpening(){
 let a=g.arc;if(!a||!g.t||a.script==='classic'||!openingPools[a.script])return null
 a.openingStep??=0
 if(a.script==='newcomer'&&g.t<=3&&a.openingClue!==g.t){a.openingClue=g.t
  let d=dynState();if(d)d.list.push({day:g.t,i:0,time:'08:10',place:'雾川市',text:newcomerClues[g.t-1],tpl:'openingClue'+g.t})}
 let days=[2,spanDays()<=14?4:5]
 if(a.openingStep>=2||g.t<days[a.openingStep])return null
 if(messages().filter(m=>m.day===g.t).length>=2)return null // 与主动事件不堆叠，顺延
 let pool=openingPools[a.script][a.openingStep];a.openingStep++
 bondMail(0,pool[0],[pool[1],pool[2]],'opening')
 return a.openingStep}
function openingHtml(){let a=g.arc;if(!a)return''
 return '<p>开局剧本「'+scriptName(a.script)+'」 · 命运特质「'+traitName(a.trait)+'」</p>'}


// 朋友圈（第三阶段第一批）：人物把日子发出来，玩家能看见、能互动，也能自己发。
// 动态与当天城市动态地点、情绪状态、关系阶段联动；点赞评论轻量影响数值并记记忆标签；
// 现任看到你给别人点赞评论会吃醋，并可能触发查岗私信。不耗活动点。
const momPools={
 daily:['{p}的雨停了。伞面上的水珠排成一排，像谁没说完的话。','在{p}买到最后一块热的。运气这种东西，今天站在我这边。','{p}的猫又来蹭裤脚了。它认人，我也认。','把{p}的晚霞拍糊了。糊的也好看，不删。','{p}新开的那家店排队好长。排到了，值。','今天的{p}风很大，头发和心情一起乱。','在{p}听见一首老歌，站着听完了整首。','{p}的长椅还空着。坐一会儿再走。'],
 work:['{p}的灯还亮着。最后一版，改完就回家。','方案过了。{p}的咖啡今天格外香。','在{p}被夸了一句，表面平静，心里放了烟花。','加班到现在。{p}的夜景算是加班费。','把{p}的活收尾了。明天想睡个懒觉，谁也别叫我。','{p}的会议开完了，人也快没电了。','新项目落地。{p}的风都带着点成就感。','在{p}学会了一件小事，记下来，怕忘。'],
 emo:['有些话打了又删。算了，雨会替我下完。','今天不想说话。谁也别问，问就是没事。','把聊天记录翻到头，又从头翻回来。','睡不着。窗外的雨下了整夜，我数了半夜。','有些人回消息的速度，够我凉透一杯茶。','把备注改回了全名。改完盯着看了很久。','累了。不是身体累，是心累。','路过老地方，脚步自己慢了下来。'],
 sour:['有些人回别人消息倒是快。呵。','照片拍得不错。旁边那位，挺上镜的。','定位都不用发，我都知道你在哪。别问，问就是路过。','今天的雨真大，大到有人撑伞都撑到别人头上去了。','没什么，就是想提醒某些人：我还在。','合照里笑得那么开心。行，我记住了。','有些位置，坐了就是坐了。别怪我多想。','晚安。跟谁说晚安，自己心里清楚。'],
 sweet:['冰箱上多了张便签。字不好看，心意满分。','有人把伞偏过来了。雨再大也不怕。','今天的晚饭是两个人吃的，菜都变香了。','把合照设成壁纸了。别笑，我乐意。','下班有人等。雾川的雨都温柔了。','他记得我不吃香菜。这种小事，比情话管用。','牵手走过桥头，风都是甜的。','日子普通，但有人陪，就不普通了。'],
 ex:['旧物店的唱片还在。有些东西，扔不掉。','路过以前常去的店，老板问起你。我说……都过去了。','号码没换。有些习惯，改不掉。','把旧照片翻出来了。那时候笑得真傻。','雾川还是老样子。就是身边少了个人。','有些话当年没说完，现在说还来得及吗。','雨又下了。以前这种天气，你总忘带伞。','新生活开始了。旧的……先放一放。'],
 food:['{p}这家面馆，排队一小时也值。','深夜放毒：刚出锅的饺子，醋多放。','奶茶第二杯半价，有人拼单吗？','自己做的饭，卖相一般，味道绝了。','{p}的咖啡拉花，今天超常发挥。','火锅局组起来了，毛肚管够。'],
 travel:['{p}的风是自由的味道。','说走就走，票买了，人出发了。','九宫格装不下今天的晚霞。','在{p}迷路了，但风景很好。','旅行教会我的事：慢慢来。'],
 fit:['今日打卡，汗没白流。','跑完五公里，雾川的夜真好看。','健身房的镜子，今天对我友好。','拉伸完，整个人都松了。'],
 book:['读完一本好书，心里亮堂堂的。','{p}的书店，待一下午不想走。','这句划线了，分享给你们。','读书使人清醒，咖啡使人续命。'],
 goods:['新入的好物，颜值和实力都在线。','这支口红，酒红色，显白一绝。','耳机换新了，世界安静了。','香水到了，前调是雨后的玫瑰。'],
 lyric:['“雨会停，心会晴。”今晚循环这首。','分享一首歌，适合雾川的夜。','歌词写得太准了，像在说我。','耳机里的人，唱出了我的心事。'],
 article:['转发：雾川雨季出行指南，收藏了。','这篇文章写得好，关于如何好好告别。','分享一篇长文，慢慢看。','城市夜跑路线整理，亲测有效。'],
 selfie:['今天状态不错，自拍一张。','新发型，怎么样？','{p}的光线太好了，不拍浪费。','素颜出门，舒服最重要。']}
const momCommentOpts={
 daily:[['拍得真好看，下次带我去。','下次？……好，我记下了。'],['这猫也太会蹭了。','它认人。你来，它也蹭你。'],['糊的晚霞也是晚霞。','你这话，我截图了。']],
 work:[['辛苦了，早点回家。','……嗯，听你的。'],['恭喜！请客吗？','请。你挑地方。'],['别太拼，身体要紧。','你关心我？那我早点走。']],
 emo:[['我在。想说的时候再说。','……谢谢。'],['别一个人扛着。','你这句话，我看了三遍。'],['今晚的雨，我陪你听。','好。不许先睡。']],
 sour:[['阴阳怪气给谁看呢？','给该看的人看。你看到了？'],['我回你不是更快？','……算你有良心。'],['吃醋就直说。','谁吃醋了。我没有。']],
 sweet:[['秀够了没？','不够。明天继续。'],['便签我写的，字哪不好看？','好看。比我写的好看。'],['壁纸换我单人的。','不换。双人的好看。']],
 ex:[['过去的就让它过去吧。','……你说得对。'],['唱片留着吧，歌是无辜的。','嗯，歌无辜。'],['别翻旧照片了。','好。听你的，不翻了。']]}
const momPlayerPools={
 daily:['雾川的雨停了，今天的晚霞值得一张照片。','买到最后一块热的，运气不错。','把日子过成自己喜欢的样子，一点一点来。','今天的咖啡格外香，记录一下。'],
 emo:['有些话说不出口，就发在这里吧。','累了。想被抱一下，又不想开口。','雨下了整夜，心事也下了一整夜。','把难过写下来，好像就轻了一点。'],
 love:['有人把伞偏过来了。雨再大也不怕。','冰箱上的便签，字不好看，心意满分。','下班有人等，雾川都温柔了。','日子普通，有人陪就不普通。'],
 private:['仅自己可见：今天也要好好爱自己。','写给未来的自己：别回头。','秘密基地，只有我知道。','这一条，留给以后看。'],
 food:['今天的饭做得很成功，记录一下。','奶茶第二杯半价，快乐翻倍。','深夜放毒，饺子出锅了。'],
 travel:['说走就走，雾川的风是自由的。','九宫格装不下今天的晚霞。','在路上，心里亮堂堂的。'],
 fit:['今日打卡，汗没白流。','跑完步，整个人都松了。','健身使人清醒。'],
 book:['读完一本好书，分享一句划线。','书店待一下午，不想走。','读书使人清醒，咖啡使人续命。']}
const momReactPools={
 daily:['拍得好看。','下次带我去。','这张我存了。'],
 emo:['我在，别一个人扛。','想说话的时候找我。','今晚别熬太晚。'],
 love:['秀恩爱是吧，我记下了。','……好看。','下次合照带我一个？'],
 sweetPartner:['便签是我写的。字……我练练。','壁纸我也换了。','明天还等你下班。']}
function momState(){let a=g.arc;if(!a)return null;a.moments??={list:[],lastDay:0,lastPost:{},lastPlayerDay:0,jealousDay:0,seq:0};a.moments.list??=[];a.moments.lastPost??={};return a.moments}
function momKind(i){
 let r=g.arc.roles[i],l=town().links[i]
 if(isCold(i)||emoOf(i).fatigue>=60||g.arc.bond?.crisis?.i===i)return'emo'
 if(g.arc.partner===i)return'sweet'
 if(r.ex)return'ex'
 if(r.male&&l[2]>=40)return'sour'
 let dyn=(g.arc.dynamics?.list||[]).find(x=>x.day===g.t&&x.i===i)
 return dyn&&dyn.tpl&&dynPools.work.includes(dyn.tpl)?'work':'daily'}
function genMoments(){
 let m=momState();if(!m||!g.t||m.lastDay>=g.t)return[]
 m.lastDay=g.t
 let win=spanDays()>=71?9:spanDays()>=32?7:5,fired=[]
 town().links.forEach((l,i)=>{
  let seed=dynSeed((g.arc.seed||7)*719+g.t*53+i*97)
  let count=seed<.15?0:seed<.55?1:seed<.85?2:3
  if(emoOf(i).fatigue>=80)count=Math.min(count,1)
  for(let k=0;k<count;k++){
   let baseKind=momKind(i)
   let types=['daily','food','travel','fit','book','goods','lyric','article','selfie','work']
   let kind=k===0&&['sour','emo','sweet','ex'].includes(baseKind)?baseKind
    :types[Math.floor(dynSeed((g.arc.seed||7)*727+g.t*59+i*61+k*37)*types.length)]
   let dyn=(g.arc.dynamics?.list||[]).find(x=>x.day===g.t&&x.i===i)
   let place=dyn?dyn.place:districts[schedule(i,Math.min(slotNow(),4))][1]
   let blocked=new Set(m.list.filter(x=>x.i===i&&x.day>=g.t-win).map(x=>x.tpl))
   let pool=momPools[kind]||momPools.daily
   let start=Math.floor(dynSeed((g.arc.seed||7)*733+g.t*59+i*61+k*41)*pool.length),tpl=null
   for(let j=0;j<pool.length;j++){let c=pool[(start+j)%pool.length];if(!blocked.has(c)){tpl=c;break}}
   tpl??=pool[start]
   let slot=[0,1,3,4,2][(i+k)%5]
   let imgCount=kind==='travel'?9:kind==='food'?2:kind==='article'||kind==='lyric'?0:1
   let imgs=Array.from({length:imgCount},(_,j)=>artAt((schedule(i,slot)+j)%9))
   m.list.push({id:++m.seq,day:g.t,time:slotsAt[slot],i,kind,tpl,text:(tpl||'').replace('{p}',place),
    img:imgs[0]||'',imgs,place,music:kind==='lyric'?'雾川夜曲 · 分享':kind==='article'?'':'',
    article:kind==='article'?(tpl||'').replace('转发：','').replace('分享一篇长文，慢慢看。','如何好好告别 · 长文'):'',
    likes:[],comments:[],liked:false,commented:false,read:false})
   m.lastPost[i]=g.t;fired.push({i,kind})}})
 m.list=m.list.slice(-400)
 return fired}
function momUnread(){let m=momState();if(!m)return 0;genMoments();return m.list.filter(x=>(x.i>=0||x.authorCode)&&!x.read&&timeVisible(x.day,x.time)).length}
function momPartnerJealous(target,what){
 let p=g.arc.partner,m=momState()
 if(p<0||p===target||!g.arc.roles[target].male)return ''
 let fx=shiftLink(p,0,0,2)
 tagMemory(p,'momentJealous','你给'+nameAt(g,target+1)+'的朋友圈'+what+'，他看见了',1)
 let note=nameAt(g,p+1)+'看见了，醋意上升。'
 // 联动查岗：醋意够高且今天还没查过岗，有概率私信查岗
 if(town().links[p][2]>=35&&m.jealousDay!==g.t&&dynSeed((g.arc.seed||7)*751+g.t*71+target*37)<.6){
  m.jealousDay=g.t
  bondMail(p,'朋友圈我看了。你给'+nameAt(g,target+1)+(what==='点了赞'?'点赞':'评论')+'，还挺上心。……我呢？',
   ['「顺手点的。你别多想。」','「你吃醋了？那我以后只给你点。」'],'jealous')
  note+='他发来了查岗私信。'}
 return note+'　'+fx}
function momLike(id){
 let m=momState(),post=m?.list.find(x=>x.id===id)
 if(post&&post.authorCode){if(post.liked)return;post.liked=true;post.likes.push(-1)
  let crew=(g.arc.crew||[]).find(x=>typeof fixedNpcByName==='function'&&fixedNpcByName(x.name)?.code===post.authorCode)
  if(crew)crew.f=Math.min(100,(crew.f||0)+1)
  cityNote('朋友圈点赞 · '+FIXED_NPC[post.authorCode].name,-1);moments();return}
 if(!post||post.i<0||post.liked)return
 post.liked=true;post.likes.push(-1)
 let fx=shiftLink(post.i,1,0,0)
 tagMemory(post.i,'moment','你给他的朋友圈点了赞，他记住了',1)
 let note=momPartnerJealous(post.i,'点了赞')
 cityNote('朋友圈点赞 · '+nameAt(g,post.i+1)+'\n'+fx+(note?'\n'+note:''),post.i)
 moments()}
function momComment(id,k){
 let m=momState(),post=m?.list.find(x=>x.id===id)
 if(post&&post.authorCode){if(post.commented)return;post.commented=true
  let opt=(momCommentOpts[post.kind]||momCommentOpts.daily)[k];if(!opt)return
  post.comments.push({i:-1,text:opt[0]},{i:-3,authorCode:post.authorCode,text:'你来了。回头细聊，我请咖啡。'})
  cityNote('朋友圈评论 · '+FIXED_NPC[post.authorCode].name,-1);moments();return}
 if(!post||post.i<0||post.commented)return
 let opt=(momCommentOpts[post.kind]||momCommentOpts.daily)[k];if(!opt)return
 post.commented=true
 post.comments.push({i:-1,text:opt[0]},{i:post.i,text:opt[1]})
 let r=g.arc.roles[post.i],fx
 if(post.kind==='emo'){r.trust=Math.min(100,r.trust+2);fx=shiftLink(post.i,1,0,-1)+'　信任 +2'}
 else if(k===0){r.trust=Math.min(100,r.trust+1);fx=shiftLink(post.i,2,1,0)+'　信任 +1'}
 else if(k===1)fx=shiftLink(post.i,1,1,0)
 else fx=shiftLink(post.i,1,0,0)
 tagMemory(post.i,'moment','你在他的朋友圈留了言，他回复了你',1)
 let note=momPartnerJealous(post.i,'留了言')
 cityNote('朋友圈评论 · '+nameAt(g,post.i+1)+'\n你　'+opt[0]+'\n'+nameAt(g,post.i+1)+'　'+opt[1]+'\n'+fx+(note?'\n'+note:''),post.i)
 moments()}
function momPost(kind){
 let m=momState();if(!m||!momPlayerPools[kind])return
 genMoments()
 m.lastPlayerDay=g.t
 let pool=momPlayerPools[kind]
 let text=pool[Math.floor(dynSeed((g.arc.seed||7)*757+g.t*73+kind.length*29)*pool.length)]
 let post={id:++m.seq,day:g.t,time:slotsAt[Math.min(slotNow(),4)],i:-1,kind:'player-'+kind,tpl:text,text,
  img:kind==='private'?'':artAt(schedule(0,Math.min(slotNow(),4))),likes:[],comments:[],liked:false,commented:true,read:true}
 m.list.push(post)
 let notes=[]
 if(kind!=='private'){
  let ranked=town().links.map((l,i)=>({i,f:l[0]})).sort((a,b)=>b.f-a.f)
  ranked.forEach(({i,f})=>{
   if(f>=35||dynSeed((g.arc.seed||7)*761+g.t*79+i*41)<.4)post.likes.push(i)})
  let commenters=ranked.filter(x=>post.likes.includes(x.i)).slice(0,kind==='daily'?1:2)
  commenters.forEach(({i},idx)=>{
   let pool2=kind==='love'&&g.arc.partner===i?momReactPools.sweetPartner:momReactPools[kind]
   post.comments.push({i,text:pool2[Math.floor(dynSeed((g.arc.seed||7)*769+g.t*83+i*31+idx)*pool2.length)]})})
  if(kind==='love'){
   let p=g.arc.partner
   if(p>=0){let r=g.arc.roles[p];r.trust=Math.min(100,r.trust+1)
    notes.push(shiftLink(p,2,1,-2)+'　信任 +1')
    tagMemory(p,'moment','你发了秀恩爱的朋友圈，他嘴上没说，心里高兴',2)}
   town().links.forEach((l,i)=>{if(i!==p&&g.arc.roles[i].male&&l[0]>=40){notes.push(shiftLink(i,0,0,3))}})}
  else if(kind==='emo'&&commenters.length){
   let i=commenters[0].i;notes.push(shiftLink(i,1,0,0))
   tagMemory(i,'moment','你发了难过的朋友圈，他第一时间来安慰',1)}
 }
 cityNote('你发了朋友圈'+(kind==='private'?'（仅自己可见）':'')+'\n'+text+(notes.length?'\n'+notes.join('\n'):''),-1)
 moments()}
function moments(){
 let m=momState();genMoments()
 let items=m.list.filter(x=>timeVisible(x.day,x.time)).sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))||b.id-a.id)
 let posted=m.lastPlayerDay===g.t
 let head='<small>雾川市 · 他们把日子发在这里，你也能发。不耗活动点。</small><h3>发一条朋友圈</h3>'+
  (posted?'<p>今天已经发过了，明天再发。</p>':
   [['daily','日常'],['emo','emo'],['love','秀恩爱'],['private','仅自己可见']].map(([k,label])=>cityButton(label,'momPost(\''+k+'\')')).join(''))
 let body=items.length?items.map(post=>{
  let mine=post.i<0,name=mine?esc(g.me||'我'):esc(nameAt(g,post.i+1))
  let likes=post.likes.length?'<p><small>♥ '+(post.likes.map(x=>x<0?esc(g.me||'我'):esc(nameAt(g,x+1))).join('、'))+'</small></p>':''
  let comments=post.comments.map(c=>'<p><b>'+(c.i<0?esc(g.me||'我'):esc(nameAt(g,c.i+1)))+'：</b>'+esc(c.text)+'</p>').join('')
  let actions=mine?'':cityButton(post.liked?'已点赞':'点赞','momLike('+post.id+')',post.liked)+
   (post.commented?'<small>已评论</small>':(momCommentOpts[post.kind]||momCommentOpts.daily).map((o,k)=>cityButton('评论：'+o[0],'momComment('+post.id+','+k+')')).join(''))
  return '<div class="letter"><small>第 '+post.day+' 天 · '+post.time+(post.kind==='player-private'?' · 仅自己可见':'')+'</small>'+
   '<p><b>'+name+'</b></p><p>'+esc(post.text)+'</p>'+
   (post.img?'<img loading="lazy" src="'+post.img+'" style="width:100%;height:140px;object-fit:cover;border-radius:10px" alt="">':'')+
   likes+comments+actions+'</div>'}).join(''):'<p>还没有动态。过一天再来看看。</p>'
 m.list.forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 pop('朋友圈',head+body+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)
 if(typeof navStack!=='undefined')navStack.forEach(e=>{e.html=e.html.replace(/朋友圈 · \d+ 条新动态/g,'朋友圈')})}

// 群聊沉浸（第三阶段第二批）：主要人物的「雾川群聊」，与展场配角群分开。
// 每日按状态自动热闹：日常/约饭/阴阳怪气/起哄恋情/冷场/前任搅局/敌对互呛/暧昧被起哄。
// 玩家可预设或自填发言，@某人他必回；发言轻量影响好感/醋意并记记忆标签。不耗活动点。
const grpPools={
 daily:['雾川这雨，下得跟不要钱似的。','刚路过江边，晚霞绝了，没带相机，气。','谁把伞落在我这了？认领一下。','今天的云像棉花糖，想咬一口。','新开的那家书店不错，推荐。','我把钥匙锁屋里了。在线等，挺急的。','刚听完一首老歌，循环一下午了。','楼下猫又生了，一窝小橘。'],
 food:['今晚火锅，谁来？老地方。','新开的面馆排队一小时，值不值？','想吃烧烤了。举手报名。','谁会做糖醋排骨？在线求教程。','奶茶第二杯半价，拼单的来。','深夜放毒：刚出锅的饺子。'],
 sour:['有些人回群消息倒是快，私聊装死。','照片拍得不错。旁边那位，挺上镜的。','合照发朋友圈了？行，我点赞了。手动微笑。','定位都不用发，我都知道某些人在哪。','没什么，就是提醒某些人：群里还有我。','晚安说得挺早，跟谁说的就不知道了。'],
 tease:['哟，{a}和{b}又同框了？','{a}看{b}的眼神，啧啧。','这群里是不是要发喜糖了？','{a}，你伞是不是又偏到{b}头上去了？','我赌五毛，{a}今晚又要失眠。','某些人嘴上说没事，眼睛都黏人家身上了。'],
 sweet:['她睡了，你们小声点。','伞在我这，她不用带。','她不吃香菜，点菜的注意。','到家了。她让我报平安。'],
 cold:['嗯。','哦。','……','知道了。','嗯嗯。','好。','随便。','再说吧。'],
 ex:['好久不见，这个群还在啊。','路过老地方，想起以前大家常去的那家店。','她以前最怕打雷，现在还怕吗？','号码没换，群也没退。有些习惯改不掉。','听说她最近挺好的。那就好。'],
 fight:['{b}，你刚才那话什么意思？','{a}你别阴阳怪气的，有话直说。','{b}，上次的事还没算完。','{a}，你也就嘴上厉害。','{b}，少在群里装好人。','{a}，你急什么？被说中了？','{b}，咱俩的事私聊，别占群。','{a}，行，你记着今天。'],
 amb:['{a}和{b}刚才站那么近，雨都淋不进去吧？','{a}给{b}拂肩上的雨，我看见了。','{a}和{b}对视那几秒，我数了。','这俩人不对劲，我先说。'],
 replyFood:['火锅？我报名，带饮料。','吃！我请客，别跟我抢。','哪家？发定位，我马上到。'],
 replyComfort:['我在。别一个人扛着。','累了就歇会儿，群里陪你说话。','今晚的雨我陪你听，别先睡。'],
 replyLove:['……这话你当着全群说？','我听见了。记下了。','咳。私聊说。'],
 replyNight:['晚安。做个好梦。','晚安，明天见。','睡吧，雨声陪你。'],
 replyGeneric:['哈哈哈，确实。','+1，说得对。','我截图了啊。','这话我接不住，你赢了。','嗯，我在听。']}
const grpPresets={
 hi:['大家晚上好，今天都过得怎么样？','冒个泡，证明我还活着。'],
 food:['今晚谁有空？一起吃火锅，我请客。','想吃烧烤了，报名的举手。'],
 love:['他把伞偏过来了。雨再大也不怕。','下班有人等，雾川都温柔了。'],
 emo:['有点累。想听你们说说话。','今天不太开心，陪我聊会儿吧。']}
function grpState(){let a=g.arc;if(!a)return null;a.group??={list:[],lastDay:0,seq:0,playerDay:0,playerCount:0};a.group.list??=[];return a.group}
function grpPick(pool,seed,blocked){let start=Math.floor(dynSeed(seed)*pool.length)
 for(let k=0;k<pool.length;k++){let c=pool[(start+k)%pool.length];if(!blocked.has(c))return c}return null}
function grpPush(s,i,kind,tpl,text,timeIdx){s.list.push({id:++s.seq,day:g.t,time:slotsAt[Math.min(timeIdx,4)],i,kind,tpl,text,read:false})}
function genGroup(){
 let s=grpState();if(!s||!g.t||s.lastDay>=g.t)return[]
 s.lastDay=g.t
 let span=spanDays(),win=span>=71?9:span>=32?7:5
 let blocked=new Set(s.list.filter(x=>x.day>=g.t-win).map(x=>x.tpl))
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner
 let msgs=[] // {i,kind,tpl,text}
 let add=(i,kind,tpl,text)=>{if(i==null||i<0||!roles[i]||!tpl)return;msgs.push({i,kind,tpl,text:text||tpl});blocked.add(tpl)}
 let seedBase=(g.arc.seed||7)*887+g.t*97
 let others=roles.map((r,i)=>i).filter(i=>i!==partner&&!isCold(i))
 let pickOther=tag=>others.length?others[Math.floor(dynSeed(seedBase+tag)*others.length)]:-1
 // 交往中：群里起哄 + 现任护短
 if(partner>=0&&dynSeed(seedBase+1)<.8){let t=pickOther(11)
  if(t>=0){let tpl=grpPick(grpPools.tease,seedBase+12,blocked)
   add(t,'tease',tpl,(tpl||'').replace('{a}',nameAt(g,partner+1)).replace('{b}',esc(g.me||'她')))}
  if(!isCold(partner)&&dynSeed(seedBase+13)<.6)add(partner,'sweet',grpPick(grpPools.sweet,seedBase+14,blocked))}
 // 前任搅局（回归后且未断联）
 let exI=roles.findIndex(r=>r.ex)
 if(exI>=0&&!(g.arc.exMan&&g.arc.exMan.cut)&&dynSeed(seedBase+21)<.75)
  add(exI,'ex',grpPick(grpPools.ex,seedBase+22,blocked))
 // 关系网敌对互呛 / 暧昧被起哄
 let fight=null,amb=null
 roles.forEach((r,i)=>roles.forEach((q,j)=>{if(j<=i)return;let p=webPair(i,j);if(!p)return
  if(p.v<=-38&&(!fight||p.v<fight.v))fight={i,j,v:p.v}
  if(p.amb>=38&&(!amb||p.amb>amb.amb))amb={i,j,amb:p.amb}}))
 if(fight&&dynSeed(seedBase+31)<.7&&!isCold(fight.i)&&!isCold(fight.j)){
  let t1=grpPick(grpPools.fight,seedBase+32,blocked)
  add(fight.i,'fight',t1,(t1||'').replace('{a}',nameAt(g,fight.i+1)).replace('{b}',nameAt(g,fight.j+1)))
  let t2=grpPick(grpPools.fight,seedBase+33,blocked)
  add(fight.j,'fight',t2,(t2||'').replace('{a}',nameAt(g,fight.j+1)).replace('{b}',nameAt(g,fight.i+1)))}
 else if(amb&&dynSeed(seedBase+41)<.7){let t=pickOther(42)
  if(t>=0){let tpl=grpPick(grpPools.amb,seedBase+43,blocked)
   add(t,'amb',tpl,(tpl||'').replace('{a}',nameAt(g,amb.i+1)).replace('{b}',nameAt(g,amb.j+1)))}}
 // 醋意高阴阳怪气
 let sourI=-1,sourV=39
 links.forEach((l,i)=>{if(roles[i].male&&i!==partner&&!roles[i].ex&&!isCold(i)&&l[2]>sourV){sourV=l[2];sourI=i}})
 if(sourI>=0&&dynSeed(seedBase+51)<.75)add(sourI,'sour',grpPick(grpPools.sour,seedBase+52,blocked))
 // 冷淡期：不说话或只回嗯
 let coldI=roles.findIndex((r,i)=>isCold(i))
 if(coldI>=0&&dynSeed(seedBase+61)<.5)add(coldI,'cold',grpPick(grpPools.cold,seedBase+62,blocked))
 // 日常/约饭填充到目标条数（71档更慢）
 let target=span>=71?2+Math.floor(dynSeed(seedBase+71)*2):span>=32?3+Math.floor(dynSeed(seedBase+71)*2):3+Math.floor(dynSeed(seedBase+71)*3)
 let speakers=roles.map((r,i)=>i).filter(i=>!isCold(i))
 let guard=0
 while(msgs.length<target&&speakers.length&&guard++<20){
  let i=speakers[Math.floor(dynSeed(seedBase+80+guard*7)*speakers.length)]
  if(msgs.filter(m=>m.i===i).length>=2)continue
  let kind=dynSeed(seedBase+90+guard*7)<.35?'food':'daily'
  add(i,kind,grpPick(grpPools[kind],seedBase+100+guard*7,blocked))}
 msgs.slice(0,6).forEach((m,k)=>grpPush(s,m.i,m.kind,m.tpl,m.text,k%5))
 s.list=s.list.slice(-(span>=71?360:240))
 return msgs}
function grpUnread(){let s=grpState();if(!s)return 0;genGroup();return s.list.filter(x=>x.i>=0&&!x.read&&timeVisible(x.day,x.time)).length}
function grpReplyKind(text){
 if(/吃|饭|火锅|烧烤|奶茶|饿/.test(text))return'food'
 if(/累|难过|不开心|哭|emo|陪/.test(text))return'comfort'
 if(/爱|喜欢|想你|伞偏|有人等/.test(text))return'love'
 if(/晚安|睡了/.test(text))return'night'
 return'generic'}
function grpSpeak(kind,custom){
 let s=grpState();if(!s)return
 genGroup()
 if(s.playerDay!==g.t){s.playerDay=g.t;s.playerCount=0}
 if(s.playerCount>=6){cityNote('群聊里今天说得够多了，明天再聊。',-1);groupChat();return}
 let text=custom!=null?String(custom).trim():(grpPresets[kind]||[])[Math.floor(dynSeed((g.arc.seed||7)*907+g.t*101+s.playerCount*13)*(grpPresets[kind]||['']).length)]
 if(!text)return
 text=text.slice(0,120);s.playerCount++
 let timeIdx=Math.min(slotNow(),4)
 grpPush(s,-1,'player',text,text,timeIdx);s.list[s.list.length-1].read=true
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner
 // @某人他必回（文本含@名字或名字）
 let atI=roles.findIndex((r,i)=>text.includes('@'+nameAt(g,i+1))||text.includes(nameAt(g,i+1)))
 let rk=kind==='love'?'love':kind==='emo'?'comfort':kind==='food'?'food':grpReplyKind(text)
 let pool=rk==='food'?grpPools.replyFood:rk==='comfort'?grpPools.replyComfort:rk==='love'?grpPools.replyLove:rk==='night'?grpPools.replyNight:grpPools.replyGeneric
 let notes=[],repliers=[]
 if(atI>=0)repliers.push(atI)
 let ranked=links.map((l,i)=>({i,f:l[0]})).filter(x=>x.i!==atI&&!isCold(x.i)).sort((a,b)=>b.f-a.f)
 if(partner>=0&&partner!==atI&&!isCold(partner)&&(rk==='love'||rk==='comfort'))repliers.push(partner)
 ranked.slice(0,repliers.length?1:2).forEach(x=>{if(x.f>=30||dynSeed((g.arc.seed||7)*919+g.t*103+x.i*17)<.5)repliers.push(x.i)})
 repliers=[...new Set(repliers)].slice(0,3)
 let fxDay=s.playerCount<=3 // 每天前3次发言有数值影响，防刷
 repliers.forEach((i,k)=>{
  let line=isCold(i)?grpPools.cold[Math.floor(dynSeed((g.arc.seed||7)*929+g.t*107+i)*grpPools.cold.length)]
   :pool[Math.floor(dynSeed((g.arc.seed||7)*937+g.t*109+i*19+k)*pool.length)]
  grpPush(s,i,'reply',line,line,timeIdx);s.list[s.list.length-1].read=true
  if(fxDay&&!isCold(i))notes.push(shiftLink(i,1,0,0))})
 if(fxDay){
  if(kind==='love'||rk==='love'){
   if(partner>=0){notes.push(shiftLink(partner,2,1,-2));tagMemory(partner,'group','你在群里秀恩爱，他嘴上没说，心里高兴',2)}
   links.forEach((l,i)=>{if(i!==partner&&roles[i].male&&l[0]>=40)notes.push(shiftLink(i,0,0,2))})}
  if(atI>=0&&partner>=0&&atI!==partner&&roles[atI].male){
   notes.push(shiftLink(partner,0,0,1));tagMemory(partner,'groupJealous','你在群里@了'+nameAt(g,atI+1)+'，他看见了',1)}
  if(repliers.length&&atI<0)tagMemory(repliers[0],'group','你在群里说话，他接了话',1)}
 cityNote('群聊发言\n你　'+text+(notes.length?'\n'+notes.join('\n'):''),-1)
 groupChat()}
function grpSpeakCustom(){let el=document.getElementById('grpInput');if(el)grpSpeak(null,el.value)}
function groupChat(){
 let s=grpState();genGroup()
 let items=s.list.filter(x=>timeVisible(x.day,x.time)).slice(-60)
 let body=items.length?items.map(m=>{
  let mine=m.i<0,name=mine?esc(g.me||'我'):esc(nameAt(g,m.i+1))
  return '<div class="letter"><small>第 '+m.day+' 天 · '+m.time+'</small><p><b>'+name+'：</b>'+esc(m.text)+'</p></div>'}).join('')
  :'<p>群里还安静着。过一天再来看看。</p>'
 let head='<small>雾川群聊 · 主要人物都在这里。@某人他必回。不耗活动点。</small><h3>说句话</h3>'+
  [['hi','打招呼'],['food','约饭'],['love','秀恩爱'],['emo','求安慰']].map(([k,label])=>cityButton(label,'grpSpeak(\''+k+'\')')).join('')+
  '<p><input id="grpInput" maxlength="120" placeholder="自己打字，@名字他必回" style="width:70%"> '+
  '<button onclick="grpSpeakCustom()">发送</button></p>'
 s.list.forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 pop('群聊',head+body+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)
 if(typeof navStack!=='undefined')navStack.forEach(e=>{e.html=e.html.replace(/群聊 · \d+ 条新动态/g,'群聊')})}
