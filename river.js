// 日程由档案、天数和时段决定。查看地图和读档不会重掷。
const slotsAt=['07:30','10:00','13:30','17:30','20:00']
function slotNow(){return g.done?5:5-g.ap}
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
 return '<button onclick="thread('+i+')">'+portraitAt(i)+'<span><b>'+esc(nameAt(g,i+1))+'</b><small>'+esc(unread[0]?.line|| (isCold(i)?'回复很慢 · 像在躲你':slotNow()===5?'今天已结束':districts[schedule(i)][1]))+'</small></span>'+(unread.length?'<em>'+unread.length+'</em>':'')+'</button>'
 }).join('')+'</div>'
}
function mobile(){
 if(town().pending)return encounter()
 currentRose=1
 pop('手机','<section class="handset riverPhone" style="background-image:linear-gradient(#14121c44,#14121cdf),url(tall'+g.rose.wall+'.webp)"><div class="clock">'+roseClock().time+'</div>'+(g.done||life().forecast===g.t?'':cityButton(roseClock().sky+' · '+g.him+' 发来消息','forecastText()'))+cityButton(radioLabel35(),'radio35()')+cityButton('失物招领 · 展场群聊','archive32()')+cityButton('城市动态'+(dynUnread()?' · '+dynUnread()+' 条新动态':''),'cityDynamics()')+cityButton('感情关系','network32()')+phoneList()+'<div class="riverApps">'+cityButton('招聘','hiring()')+cityButton('晚安问候','nightList()')+cityButton('背包','bag()')+cityButton('医院','hospital()')+cityButton('今日行程','agenda()')+cityButton('城市地图','cityMap()')+cityButton('双人纪念册','pop(\'相册\',keepsakes())')+cityButton('成长商店','training(true)')+cityButton('兼职公告','jobsBoard()')+cityButton('钱包 ¥'+balance(),'walletCity()')+cityButton('雾川百货','roseOpen(5)')+cityButton('更换壁纸','changeWall25()')+'</div>'+activityButton(1)+activityButton(5)+'</section><details><summary>全部往来记录</summary>'+cityLog()+'</details>',score37.cue('night','远音'),true)
}
function agenda(){
 pop('今日行程','<small>雾川市 · '+roseClock().sky+'　选择当前时段可前往偶遇。主动邀约可另选地点。</small>'+town().links.map((_,i)=>'<h3>'+esc(nameAt(g,i+1))+'</h3>'+itinerary(i)).join('')+secretButton()+cityButton('返回手机','mobile()'))
}
function thread(i){
 if(town().pending)return encounter()
 let all=messages(),inbox=all.map((m,j)=>m.i!==i?'':'<div class="letter"><small>第 '+esc(m.day)+' 天 · 待回复</small><p>'+esc(m.line)+'</p>'+m.options.map((s,k)=>cityButton(s,'answerCity('+k+','+j+',true)',g.done&&!daily().ward)).join('')+'</div>').join('')
 let recent=town().chat?.filter(x=>x.i===i).slice(-12).reverse()||[]
 pop(esc(nameAt(g,i+1)),cityButton('所有联系人','mobile()')+(g.arc?.fm35?.q?.i===i&&g.arc.fm35.q.guess>=0?cityButton(radioLabel35(),'radio35()'):'')+itinerary(i)+routeInfo(i)+
 (inbox||'<p>没有待回复的消息。</p>')+
 cityButton('打电话 · 0 点 · 体力 −2','ring('+i+')',!canRing(i))+cityButton(g.arc.roles[i].male?'选地点约会 · 1 点':'朋友出行 · 1 点','cityMap('+i+')',resting()||g.done||g.ap<1)+(g.arc.roles[i].male?cityButton('私会 · 1 点','cityMap('+i+',1)',resting()||g.done||g.ap<1):'')+cityButton('关系选择','relation32('+i+')')+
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
  // 按渲染后文案去重：同一人物 5 天内不重复相同文案（含旧存档已生成的记录）
  let blocked=new Set([...(d.recent[i]||[]),...d.list.filter(x=>x.i===i&&x.day>=g.t-5&&x.day<g.t).map(x=>x.text)])
  let order=[cat,...Object.keys(dynPools).filter(c=>c!==cat)],text=null
  for(const c of order){let pool=dynPools[c],start=Math.floor(dynSeed(base+1)*pool.length)
   for(let k=0;k<pool.length;k++){let cand=pool[(start+k)%pool.length].replace('{p}',place);if(!blocked.has(cand)){text=cand;break}}
   if(text)break}
  if(!text)text=dynPools[cat][0].replace('{p}',place)
  d.recent[i]=[...blocked,text].slice(-5)
  d.list.push({day:g.t,i,time:slotsAt[h],place,text})
 })
 d.list=d.list.slice(-240)
}
function dynUnread(){let d=dynState();return d?d.list.filter(x=>x.day>d.seenDay).length:0}
function cityDynamics(){
 let d=dynState();genDynamics()
 let items=d.list.slice().sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time)))
 let html='<small>雾川市 · 你不在场的时候，他们也在过日子。</small>'+(items.length?items.map(x=>'<div class="letter"><small>第 '+x.day+' 天 · '+x.time+' · '+esc(x.place)+'</small><p><b>'+esc(nameAt(g,x.i+1))+'</b> '+esc(x.text)+'</p></div>').join(''):'<p>还没有动态。</p>')+cityButton('返回手机','mobile()')
 d.seenDay=g.t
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
  let r=g.arc.roles[i];if(!r.male)return
  let cool=b.cool[i]||{}
  if(hurt>=18&&r.trust<=25&&l[0]>=30&&g.t-(cool.cold||-99)>=5)cands.push({i,kind:'cold',sev:hurt+(25-r.trust)})
  else if(!isCold(i)&&l[2]>=40&&g.t-(cool.jealous||-99)>=3)cands.push({i,kind:'jealous',sev:l[2]})
  else if(!isCold(i)&&r.need>=55&&r.trust<45&&g.t-(cool.need||-99)>=3)cands.push({i,kind:'need',sev:r.need})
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
