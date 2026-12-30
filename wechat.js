// 微信合并批：消息/朋友圈/群聊/晚安问候合入微信；朋友群+同事群贴合主控生活；
// 嫉妒对象与意中人可主动私聊；系统短信独立成 App。普通浏览不扣活动点。
function wxState(){let a=g.arc;if(!a)return null
 a.wechat??={};let w=a.wechat
 w.lifeGroups??={};w.sms??={list:[],lastDay:0,seq:0};w.sms.list??=[]
 w.private??={lastDay:0,cool:{},recent:{}};w.private.cool??={};w.private.recent??={}
 return w}
function wxAvatar(name,cls=''){return '<span class="wxAvatar '+cls+'" aria-hidden="true">'+esc(String(name||'雾')[0])+'</span>'}
// 主控头像与创建形象/档案同源：g.faceID -> pic()，旧档缺失或越界时用默认形象 0，不用姓氏字块。
function protagonistAvatar(cls=''){let id=Number.isInteger(g?.faceID)&&g.faceID>=0&&g.faceID<22?g.faceID:0;return '<span class="wxAvatar mine protagonistAvatar '+cls+'" role="img" aria-label="'+esc(g?.me||'我')+'的头像">'+pic(id,'width:100%;height:100%;display:block;border-radius:inherit')+'</span>'}
function wxBadge(n){return n?'<em class="wxUnread">'+(n>99?'99+':n)+'</em>':''}
function wxNav(tab){
 let chat=messages().length+grpUnread()+lifeGroupUnread('friend')+lifeGroupUnread('work')
 let disc=momUnread()
 const item=(id,label,n)=>'<button class="'+(tab===id?'on':'')+'" onclick="wechatHome(\''+id+'\')" aria-pressed="'+(tab===id)+'"><span>'+label+'</span>'+wxBadge(n)+'</button>'
 return '<nav class="wxTabbar" aria-label="微信导航">'+item('chat','微信',chat)+item('contacts','通讯录',0)+item('discover','发现',disc)+item('me','我',0)+'</nav>'}
function wxShell(tab,html){return '<div class="wxPage" data-wx-tab="'+tab+'">'+html+wxNav(tab)+'</div>'}
function wxTimeLabel(day,time){return day===g.t?time:'第'+day+'天'}
function lifeGroupMeta(kind){
 let l=life(),student=l.student&&!l.dual,place=assignment()
 if(kind==='friend')return {title:'朋友日常群',sub:'唐棠、陆谨、郁乔和你 · 吃饭、吐槽、互相捞人',
  members:(g.arc.crew||[]).map(c=>({name:c.name,role:c.role}))}
 return {title:student?'青梧同学 · 课题组':place+'同事群',
  sub:student?'同学、课题与兼职消息都在这里':place+' · 排班、会议、交付与午饭拼单',
  members:coworkers25.map(c=>({name:c[0],role:c[1]}))}}
function lifeGroupState(kind){let w=wxState();if(!w)return null
 let s=w.lifeGroups[kind]??={list:[],lastDay:0,seq:0,playerDay:0,playerCount:0}
 s.list??=[];w.lifeGroups[kind]=s;return s}
const lifeGroupPools={
 friend:[
  '今晚谁有空？楼下那家小馆子，我请一轮热汤。','{me}，你上次说的那家面包店我去了，排队排到怀疑人生。',
  '雾川这雨说下就下，我的伞又落在公司了。','周末去江边走走吗？再宅下去我要长蘑菇了。',
  '谁有靠谱的搬家师傅？先存着，感觉迟早用得上。','刚路过{place}，想起我们上次在那儿笑到肚子疼。',
  '生日局先占个坑，谁都不许提前跑。','我妈寄了吃的来，分你们一点，过期前来拿。',
  '今天{sky}，适合窝着看电影。片单交出来。','{me}最近是不是忙瘦了？出来吃饭，我盯着你吃。',
  '合租群的押金表我更新了，看一眼有没有错。','谁把充电线落我包里了？认领一下。',
  '刚听完一首老歌，突然想起我们以前挤一副耳机。','楼下猫又来蹭饭了，今天带了小伙伴。'],
 work:[
  '明早的会提前十分钟，材料我放共享盘了。','排班表更新了，{me}看一下你那格对不对。',
  '午饭拼单的举手，老规矩十二点截止。','客户把需求又改了一版，我先把变更标红了。',
  '谁有上次会议的纪要？发群里救一下。','打印机又卡纸了，行政说下午来修。',
  '今天{sky}，通勤的路上注意点，别迟到。','交付前最后一遍检查，谁陪我对一下清单？',
  '茶水间有新咖啡豆，先到先得。','{place}的空调太冷了，谁有毯子借我。',
  '周五团建投票，火锅还是烧烤？','报销单记得贴发票，财务月底要封账。',
  '新来的同事下午到，{me}方便带她认认人吗？','加班餐订好了，七点半到前台拿。'],
 student:[
  '明早的课换教室了，通知在群文件里。','课题组汇报顺序排好了，{me}你是第三个。',
  '图书馆占座的举手，我带咖啡过去。','兼职排班出来了，周六谁能跟我换一班？',
  '导师让把参考文献格式再统一一遍。','食堂二楼新开的窗口，排队但值得。',
  '今天{sky}，去青梧大学的路上别淋雨。','小组作业分工表更新了，看一眼。',
  '谁有上次讲座的笔记？借我复印一下。','社团招新摆摊缺人，周末来帮个忙？',
  '考试周自习室要预约，手慢无。','宿舍热水今晚检修，早点洗。'],
 replyFriend:['来！我带饮料。','哈哈哈这事也就你能干出来。','我截图了，下次聚会当面审你。','行，听你的，时间你定。','抱抱，先吃饭再说。'],
 replyWork:['收到，我看一下。','好的，我来跟进。','收到，辛苦了。','我这边没问题，按表走。','稍等，我确认完回你。']}
function lifeGroupPick(pool,seed,blocked){let start=Math.floor(dynSeed(seed)*pool.length)
 for(let k=0;k<pool.length;k++){let c=pool[(start+k)%pool.length];if(!blocked.has(c))return c}return null}
function genLifeGroup(kind){
 let s=lifeGroupState(kind);if(!s||!g.t||s.lastDay>=g.t)return[]
 s.lastDay=g.t
 let meta=lifeGroupMeta(kind),members=meta.members;if(!members.length)return[]
 let student=kind==='work'&&life().student&&!life().dual
 let pool=kind==='friend'?lifeGroupPools.friend:student?lifeGroupPools.student:lifeGroupPools.work
 let win=spanDays()>=71?9:7,blocked=new Set(s.list.filter(x=>x.day>=g.t-win).map(x=>x.tpl))
 let seedBase=(g.arc.seed||7)*(kind==='friend'?1201:1213)+g.t*149
 let target=2+Math.floor(dynSeed(seedBase+1)*3),msgs=[],guard=0
 // 朋友群偶尔关心感情生活，但以日常为主
 if(kind==='friend'&&g.arc.partner>=0&&dynSeed(seedBase+2)<.35){
  let m=members[Math.floor(dynSeed(seedBase+3)*members.length)]
  msgs.push({name:m.name,tpl:'wxPartnerTease',text:'{me}，听说有人下班等你？改天带出来让我们把把关。'.replace('{me}',g.me||'你')})}
 while(msgs.length<target&&guard++<24){
  let m=members[Math.floor(dynSeed(seedBase+10+guard*7)*members.length)]
  if(msgs.filter(x=>x.name===m.name).length>=2)continue
  let tpl=lifeGroupPick(pool,seedBase+20+guard*7,blocked);if(!tpl)break
  blocked.add(tpl)
  let place=districts[schedule(0,Math.min(slotNow(),4))][1]
  msgs.push({name:m.name,tpl,text:tpl.replaceAll('{me}',g.me||'你').replaceAll('{place}',place).replaceAll('{sky}',roseClock().sky)})}
 msgs.forEach((m,k)=>s.list.push({id:++s.seq,day:g.t,time:slotsAt[Math.min(k*2,4)],name:m.name,tpl:m.tpl,text:m.text,read:false}))
 s.list=s.list.slice(-240);return msgs}
function lifeGroupUnread(kind){let s=lifeGroupState(kind);if(!s)return 0;genLifeGroup(kind)
 return s.list.filter(x=>x.name&&!x.read&&timeVisible(x.day,x.time)).length}
function lifeGroupLast(kind){genLifeGroup(kind);let s=lifeGroupState(kind)
 return s.list.filter(x=>timeVisible(x.day,x.time)).at(-1)}
function lifeGroupChat(kind){
 let s=lifeGroupState(kind),meta=lifeGroupMeta(kind);genLifeGroup(kind)
 let items=s.list.filter(x=>timeVisible(x.day,x.time)).slice(-60)
 let body=items.length?items.map(m=>m.name
  ?'<div class="wxBubbleRow">'+wxAvatar(m.name)+'<div><small>'+esc(m.name)+' · 第 '+m.day+' 天 '+m.time+'</small><p class="wxBubble">'+esc(m.text)+'</p></div></div>'
  :'<div class="wxBubbleRow mine"><div><small>第 '+m.day+' 天 '+m.time+'</small><p class="wxBubble mine">'+esc(m.text)+'</p></div>'+protagonistAvatar()+'</div>').join('')
  :'<p class="wxEmpty">群里还安静着。过一会儿再来看看。</p>'
 let presets=kind==='friend'?[['hi','打招呼'],['food','约饭'],['emo','求安慰']]:[['hi','问排班'],['food','拼午饭'],['thanks','道谢']]
 let head='<div class="wxGroupHead"><b>'+esc(meta.title)+'</b><small>'+esc(meta.sub)+'</small><small>成员：'+esc(meta.members.map(m=>m.name+'（'+m.role+'）').join('、'))+'、'+esc(g.me||'我')+'</small></div><h3>说句话</h3>'+
  presets.map(([k,label])=>cityButton(label,"lifeGroupSpeak('"+kind+"','"+k+"')")).join('')+
  '<p class="wxInputRow"><input id="lifeGrpInput" maxlength="120" placeholder="在群里说点什么" aria-label="群聊输入"><button onclick="lifeGroupSpeakCustom(\''+kind+'\')">发送</button></p>'
 s.list.forEach(x=>{if(timeVisible(x.day,x.time))x.read=true})
 pop(meta.title,wxShell('chat',head+body),score37.cue('night','远音'),true)}
const lifeGroupPresets={hi:['大家好，今天都顺利吗？','冒个泡，看看大家都在忙什么。'],
 food:['今晚一起吃饭吗？我请客。','午饭拼单算我一个。'],
 emo:['有点累，陪我聊会儿。','今天不太顺，想听你们说话。'],
 thanks:['辛苦大家了，谢谢配合。','刚才多亏你们，改天请喝咖啡。']}
function lifeGroupSpeak(kind,preset,custom){
 let s=lifeGroupState(kind);if(!s)return;genLifeGroup(kind)
 if(s.playerDay!==g.t){s.playerDay=g.t;s.playerCount=0}
 if(s.playerCount>=6){cityNote('群里今天说得够多了，明天再聊。',-1);lifeGroupChat(kind);return}
 let text=custom!=null?String(custom).trim():(lifeGroupPresets[preset]||[])[Math.floor(dynSeed((g.arc.seed||7)*1223+g.t*151+s.playerCount*13)*(lifeGroupPresets[preset]||['']).length)]
 if(!text)return
 text=text.slice(0,120);s.playerCount++
 let time=slotsAt[Math.min(slotNow(),4)]
 s.list.push({id:++s.seq,day:g.t,time,name:'',tpl:text,text,read:true})
 let meta=lifeGroupMeta(kind),pool=kind==='friend'?lifeGroupPools.replyFriend:lifeGroupPools.replyWork
 let repliers=meta.members.filter((m,k)=>dynSeed((g.arc.seed||7)*1229+g.t*157+k*17+s.playerCount)<.65).slice(0,2)
 if(!repliers.length&&meta.members.length)repliers=[meta.members[0]]
 repliers.forEach((m,k)=>{let line=pool[Math.floor(dynSeed((g.arc.seed||7)*1231+g.t*163+k*19+s.playerCount)*pool.length)]
  s.list.push({id:++s.seq,day:g.t,time,name:m.name,tpl:line,text:line,read:true})})
 if(s.playerCount<=3){
  if(kind==='friend')(g.arc.crew||[]).forEach(c=>c.f=Math.min(100,(c.f||0)+1))
  else if(Array.isArray(life().team))life().team.forEach(t=>{if(Array.isArray(t))t[0]=Math.min(100,(t[0]||0)+1)})}
 cityNote(meta.title+'发言\n你　'+text,-1)
 lifeGroupChat(kind)}
function lifeGroupSpeakCustom(kind){let el=document.getElementById('lifeGrpInput');if(el)lifeGroupSpeak(kind,null,el.value)}

// 嫉妒对象 / 意中人主动私聊：阈值 + 冷却 + 每日上限，回复走 answerCity 结算。
const wxPrivatePools={
 jealous:[
  ['你今天和谁在一起？我路过的时候，看见你笑了。','「路过？你在哪条路上路过的？」','「普通朋友。你先别急。」'],
  ['照片里那只手是谁的？别说是路人。','「原图发你，你自己看。」','「你放大看了几遍？」'],
  ['你回他消息的速度，比回我快。','「他问的是正事。你问的是什么？」','「那你多发点，我慢慢回。」'],
  ['今晚别跟他走同一条路。我在桥头等你。','「等我，我这就过去。」','「你等多久了？」'],
  ['定位发我。……算了，你当我没说。发不发？','「发你了。查完记得回我。」','「你这是查岗，还是想我？」']],
 crush:[
  ['路过你常去的那家店，顺手多买了一杯。你要吗？','「要。你在哪，我去找你。」','「你这是顺手，还是专程？」'],
  ['今天的雨停了。江边走走吗，就一会儿。','「好，老地方见。」','「你约人一直这么突然吗？」'],
  ['你上次说的那本书，我看完了。结尾想跟你聊聊。','「那见面聊，我请咖啡。」','「你真看完了？考考你。」'],
  ['没什么事。就是打字打到一半，发现想找的人是你。','「那就把后半句打完。」','「这话你对几个人说过？」'],
  ['周末有个小展览，票多一张。你来吗？','「来。几点？」','「多一张，还是专门留的？」']],
 care:[
  ['今天降温了。你出门带外套了吗？','「带了。你怎么比天气预报还准？」','「没带。你要来送吗？」'],
  ['你今天看起来有点累。早点休息，别硬撑。','「被你看出来了。谢谢。」','「你一直盯着我看？」'],
  ['吃饭了吗？别又拿咖啡对付。','「吃了。你呢？」','「没吃。你请我？」'],
  ['下雨了，路上慢点。到家发个消息。','「好。你也早点回。」','「你等我消息等到几点？」']]}
function genWechatPrivate(){
 let w=wxState();if(!w||!g.t||w.private.lastDay>=g.t)return[]
 w.private.lastDay=g.t
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner,cands=[]
 roles.forEach((r,i)=>{
  if(bondRetreat(i)||isCold(i))return
  if(r.ex&&(g.arc.exMan?.cut||!g.arc.exReturn))return
  if(messages().some(m=>m.i===i))return
  let l=links[i],kind=null,sev=0
  if(l[2]>=35){kind='wxJealous';sev=l[2]+20}
  else if(r.male&&(l[1]>=25||l[0]>=55||r.need>=50)){kind='wxCrush';sev=l[0]+l[1]}
  else if(i===partner&&l[0]>=45){kind='wxCare';sev=l[0]}
  else if(l[0]>=60){kind='wxCare';sev=l[0]-10}
  if(!kind)return
  if(g.t-(w.private.cool[i]||-99)<paceWin(3))return
  if(emoOf(i).fatigue>=80)return
  cands.push({i,kind,sev})})
 cands.sort((a,b)=>b.sev-a.sev)
 let fired=[]
 for(const c of cands){
  if(fired.length>=2)break
  if(dynSeed((g.arc.seed||7)*1249+g.t*167+c.i*23)>.8)continue
  let poolName=c.kind==='wxJealous'?'jealous':c.kind==='wxCrush'?'crush':'care'
  let pool=wxPrivatePools[poolName],blocked=new Set(w.private.recent[c.i]||[])
  let idx=null,start=Math.floor(dynSeed((g.arc.seed||7)*1259+g.t*173+c.i*29)*pool.length)
  for(let k=0;k<pool.length;k++){let j=(start+k)%pool.length;if(!blocked.has(j)){idx=j;break}}
  if(idx==null)continue
  w.private.recent[c.i]=[...blocked,idx].slice(-3)
  w.private.cool[c.i]=g.t
  bondMail(c.i,pool[idx][0],pool[idx].slice(1),c.kind)
  fired.push(c)}
 return fired}
function wxUnread(){genWechatPrivate();return messages().length+grpUnread()+momUnread()+lifeGroupUnread('friend')+lifeGroupUnread('work')}

// 短信：系统与正式通知独立成 App。
function smsState(){let w=wxState();return w?w.sms:null}
function genSms(){
 let s=smsState();if(!s||!g.t)return[]
 // 旧存档补种不被「今天已生成」拦截：银行/气象基础条目缺失就补，只补一次
 if(!s.seedDone43){s.seedDone43=true
  let seedAdd=(key,from,title,body)=>{if(!s.list.some(x=>x.key===key))s.list.push({id:++s.seq,key,day:g.t,time:slotsAt[Math.min(slotNow(),4)],from,title,body,read:false})}
  seedAdd('seed:bank','雾川银行','账户安全提醒','请勿向任何人透露验证码与密码。存款利息与入账通知会通过短信送达，明细可在钱包查看。')
  seedAdd('seed:weather','雾川气象','天气提醒','今日'+roseClock().sky+'，气温约 '+phoneTemp()+'°。出行请带伞，注意路滑。')}
 if(s.lastDay>=g.t)return[]
 s.lastDay=g.t
 let add=(key,from,title,body,timeIdx)=>{if(s.list.some(x=>x.key===key||(x.day===g.t&&x.from===from&&x.title===title)))return
  s.list.push({id:++s.seq,key,day:g.t,time:slotsAt[Math.min(timeIdx,4)],from,title,body,read:false})}
 let l=life(),ledger=l.ledger||[]
 let interest=ledger.find(x=>x.label==='存款利息'&&x.day>=g.t-1)
 if(interest)add('interest:'+interest.day,'雾川银行','存款利息到账','您的存款利息 ¥'+interest.amount.toLocaleString()+' 已滚入存款账户。余额与明细可在钱包查看。',0)
 let salary=ledger.find(x=>x.amount>0&&x.day===g.t&&/工资|生活费|奖金|奖学金/.test(x.label))
 if(salary)add('salary:'+g.t+':'+salary.label,'雾川银行','入账通知',salary.label+' ¥'+salary.amount.toLocaleString()+' 已入账。',1)
 if(daily().notice)add('notice:'+g.t,assignment(),'正式通知',daily().notice,1)
 if(daily().apply)add('apply:'+daily().apply.day,'雾川招聘','面试提醒','您预约的面试自第 '+daily().apply.day+' 天起可参加，请提前准备材料。',2)
 // 旧存档/新局补基础短信：银行与气象至少各一条真实条目，只补一次
 if(!s.seeded){s.seeded=true
  if(!s.list.some(x=>x.from==='雾川银行'))add('seed:bank','雾川银行','账户安全提醒','请勿向任何人透露验证码与密码。存款利息与入账通知会通过短信送达，明细可在钱包查看。',0)
  if(!s.list.some(x=>x.from==='雾川气象'))add('seed:weather','雾川气象','天气提醒','今日'+roseClock().sky+'，气温约 '+phoneTemp()+'°。出行请带伞，注意路滑。',0)}
 let seedBase=(g.arc.seed||7)*1277+g.t*179
 let pool=[
  ['雾川快递','包裹已到达驿站','您的包裹已到达楼下驿站，凭取件码 8-2-0417 领取，请于三日内取走。'],
  [assignment(),'日程提醒','明日安排已更新，请查看今日行程与日历，提前确认时间。'],
  ['雾川市立医院','健康提醒','近期天气多变，请注意添衣。体力或心情过低时请及时就医。'],
  ['雾川银行','账户安全提醒','请勿向任何人透露验证码与密码。银行不会通过短信索要您的完整卡号。'],
  ['未知号码','陌生短信','「你好，我是上次在江边见过的人。号码没换，方便加个微信吗？」——请谨慎核实对方身份。'],
  ['雾川气象','天气提醒','今日'+roseClock().sky+'，气温约 '+phoneTemp()+'°。出行请带伞，注意路滑。']]
 // 按天轮转类别，银行/快递/医院/学校公司/气象都会真实生成，不一次刷满
 let count=2,start=(g.t*2+Math.floor(dynSeed(seedBase)*pool.length))%pool.length
 for(let k=0;k<count;k++){let item=pool[(start+k*2)%pool.length]
  add('daily:'+g.t+':'+item[0]+item[1],item[0],item[1],item[2],k)}
 s.list=s.list.slice(-160);return s.list}
function smsUnread(){let s=smsState();if(!s)return 0;genSms()
 return s.list.filter(x=>!x.read&&timeVisible(x.day,x.time)).length}
function smsHome(){
 let s=smsState();genSms()
 let items=s.list.filter(x=>timeVisible(x.day,x.time)).slice().reverse()
 let body=items.length?'<div class="wxConvList">'+items.map(x=>
  '<button class="wxConv" onclick="smsDetail('+x.id+')">'+wxAvatar(x.from)+'<span class="wxConvMain"><b>'+esc(x.from)+'</b><small>'+esc(x.title)+' · '+esc(x.body)+'</small></span><span class="wxConvSide"><small>'+wxTimeLabel(x.day,x.time)+'</small>'+wxBadge(x.read?0:1)+'</span></button>').join('')+'</div>'
  :'<p class="wxEmpty">没有短信。银行、快递与正式通知会发到这里。</p>'
 pop('短信','<div class="wxPage"><p class="wxHint">系统短信 · 银行、快递、医院、学校与公司通知都在这里，和微信分开。</p>'+body+'</div>',score37.cue('night','远音'),true)}
function smsDetail(id){
 let s=smsState(),x=s?.list.find(m=>m.id===id);if(!x)return smsHome()
 x.read=true
 pop(esc(x.from),'<div class="wxPage"><div class="wxSmsCard"><small>第 '+x.day+' 天 · '+x.time+'</small><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></div>'+
  cityButton('返回短信列表','smsHome()')+'</div>',score37.cue('night','远音'),true)}

// 微信四页签。
function wxConversationList(){
 genWechatPrivate();genGroup();genLifeGroup('friend');genLifeGroup('work')
 let entries=[]
 entries.push({pin:1,day:g.t,time:'置顶',title:'晚安问候',sub:'每人每天一次 · 在微信里道晚安',unread:0,fn:'nightList()',avatar:'晚'})
 let grpLast=grpState().list.filter(x=>timeVisible(x.day,x.time)).at(-1)
 entries.push({day:grpLast?.day||0,time:grpLast?.time||'',title:'雾川群聊',sub:grpLast?(grpLast.i<0?'我':nameAt(g,grpLast.i+1))+'：'+grpLast.text:'主要人物都在这里',unread:grpUnread(),fn:'groupChat()',avatar:'群'})
 ;['friend','work'].forEach(kind=>{let last=lifeGroupLast(kind),meta=lifeGroupMeta(kind)
  entries.push({day:last?.day||0,time:last?.time||'',title:meta.title,sub:last?(last.name||'我')+'：'+last.text:meta.sub,unread:lifeGroupUnread(kind),fn:"lifeGroupChat('"+kind+"')",avatar:kind==='friend'?'友':'工'})})
 town().links.forEach((l,i)=>{
  let pending=messages().filter(m=>m.i===i),recent=(town().chat||[]).filter(x=>x.i===i).at(-1)
  entries.push({day:pending[0]?.day||recent?.day||0,time:pending.length?'待回复':'',title:nameAt(g,i+1),
   sub:pending[0]?.line||recent?.after||recent?.line||(isCold(i)?'回复很慢 · 像在躲你':districts[schedule(i,Math.min(slotNow(),4))][1]),
   unread:pending.length,fn:'thread('+i+')',i})})
 entries.sort((a,b)=>(b.pin||0)-(a.pin||0)||b.day-a.day||String(b.time).localeCompare(String(a.time)))
 return '<div class="wxConvList">'+entries.map(e=>
  '<button class="wxConv" onclick="'+e.fn+'">'+(e.i!=null?'<span class="wxConvAvatar">'+portraitAt(e.i)+'</span>':wxAvatar(e.avatar))+
  '<span class="wxConvMain"><b>'+esc(e.title)+'</b><small>'+esc(e.sub)+'</small></span>'+
  '<span class="wxConvSide"><small>'+esc(e.time||'')+'</small>'+wxBadge(e.unread)+'</span></button>').join('')+'</div>'}
function wxContactFilter(q){
 q=String(q||'').trim()
 document.querySelectorAll('#wxContactsBody .wxConv').forEach(el=>{el.style.display=!q||el.textContent.includes(q)?'':'none'})}
function wechatHome(tab='chat'){
 genWechatPrivate()
 if(tab==='contacts'){
  let crew=(g.arc.crew||[]).map(c=>'<button class="wxConv" onclick="chatRender(\'friend\')">'+wxAvatar(c.name)+'<span class="wxConvMain"><b>'+esc(c.name)+'</b><small>'+esc(c.role)+' · 朋友日常群</small></span></button>').join('')
  let work=coworkers25.map(c=>'<button class="wxConv" onclick="chatRender(\'work\')">'+wxAvatar(c[0])+'<span class="wxConvMain"><b>'+esc(c[0])+'</b><small>'+esc(c[1])+' · 同事</small></span></button>').join('')
  let star=town().links.map((l,i)=>({l,i})).filter(x=>x.l.aff>=70||g.partner===x.i)
   .map(x=>'<button class="wxConv" onclick="chatRender(\'p'+x.i+'\')"><span class="wxConvAvatar">'+portraitAt(x.i)+'</span><span class="wxConvMain"><b>'+esc(nameAt(g,x.i+1))+'</b><small>'+esc(g.arc.roles[x.i]?.kind||'')+' · 星标朋友</small></span></button>').join('')
  let menu=[['新','新的朋友','好友申请与待回复私聊',"wechatHome('chat')"],
   ['群','群聊','雾川群聊 · 朋友群 · 同事群',"chatRender('grp')"],
   ['签','标签','感情关系与人物联系',"network32()"],
   ['城','公众号','城市动态与公开消息',"cityDynamics()"],
   ['服','服务号','银行、快递与正式通知',"phoneOpenApp('sms')"]]
   .map(x=>'<button class="wxConv" onclick="'+x[3]+'">'+wxAvatar(x[0])+'<span class="wxConvMain"><b>'+x[1]+'</b><small>'+x[2]+'</small></span><span class="wxChevron">›</span></button>').join('')
  pop('微信 · 通讯录',wxShell('contacts',
   '<div class="wxListHead"><b>通讯录</b><button onclick="wechatHome(\'chat\')" aria-label="添加朋友">＋</button></div>'+
   '<div class="chatSearchBar"><input placeholder="搜索" oninput="wxContactFilter(this.value)"></div>'+
   '<div class="wxContactsWrap"><div id="wxContactsBody"><div class="wxConvList">'+menu+'</div>'+
   (star?'<h3>星标朋友</h3><div class="wxConvList">'+star+'</div>':'')+
   '<h3>主要人物</h3>'+phoneList()+'<h3>朋友</h3><div class="wxConvList">'+crew+'</div><h3>同事</h3><div class="wxConvList">'+work+'</div></div>'+
   '<nav class="wxAlpha" aria-label="字母索引">'+'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').map(c=>'<span>'+c+'</span>').join('')+'</nav></div>'),
   score37.cue('night','远音'),true);return}
 if(tab==='discover'){
  let row=(icon,title,sub,fn,side='')=>'<button class="wxConv" onclick="'+fn+'">'+wxAvatar(icon)+'<span class="wxConvMain"><b>'+title+'</b><small>'+sub+'</small></span><span class="wxConvSide">'+side+'</span><span class="wxChevron">›</span></button>'
  pop('微信 · 发现',wxShell('discover',
   '<div class="wxListHead"><b>发现</b></div><div class="wxConvList">'+
   row('圈','朋友圈','看看他们把日子发成了什么样','moments()',wxBadge(momUnread()))+
   row('城','城市动态','你不在场的时候，他们也在过日子','cityDynamics()',wxBadge(dynUnread()))+
   row('台','午夜电台','听一听 · '+esc(radioLabel35()),'radio35()')+
   row('搜','搜一搜','搜索会话与聊天记录',"wechatHome('chat')")+
   row('近','附近','地图与常去的地方','cityMap()')+
   row('游','成长小游戏','训练、技能与日常提升','training()')+
   row('晚','晚安问候','睡前跟在意的人说一句晚安','nightList()')+'</div>'),
   score37.cue('night','远音'),true);return}
 if(tab==='me'){
  let unread=typeof chatUnreadTotal==='function'?chatUnreadTotal():0
  let row=(icon,title,sub,fn,side='')=>'<button class="wxConv" onclick="'+fn+'">'+wxAvatar(icon)+'<span class="wxConvMain"><b>'+title+'</b><small>'+sub+'</small></span><span class="wxConvSide">'+side+'</span><span class="wxChevron">›</span></button>'
  pop('微信 · 我',wxShell('me',
   '<div class="wxMeCard">'+protagonistAvatar('big')+'<div><b>'+esc(g.me||'我')+'</b><small>'+esc(g.job||'')+' · '+esc(g.world||'雾川')+'</small><small>微信号：wuchuan_'+esc(String(g.me||'me'))+'</small>'+
   '<span class="wxStatusPill">＋ 状态 · '+(g.partner>=0?'恋爱中':'想被人好好惦记')+'</span></div></div>'+
   (unread?'<button class="wxNewMsg" onclick="wechatHome(\'chat\')">你有 '+unread+' 条新消息 ›</button>':'')+
   '<div class="wxConvList">'+
   row('付','支付与服务','钱包余额 <span data-balance>'+money(balance())+'</span> · 存款与利息','walletCity()')+
   row('藏','收藏','纪念品与往来记录','keepsakes()')+
   row('圈','朋友圈','我的动态与他们的日常','moments()',wxBadge(momUnread()))+
   row('晚','晚安问候','每人每天一次','nightList()')+
   row('设','设置','壁纸、通知与回复节奏',"phoneOpenApp('settings')")+'</div>'),
   score37.cue('night','远音'),true);return}
 pop('微信',wxShell('chat',wxConversationList()),score37.cue('night','远音'),true)}

// 给旧页面套微信外壳：朋友圈/群聊/晚安/私聊从微信进入时保留底部导航。
function wxDecorate(tab){
 if(typeof phoneOpen==='undefined'||!phoneOpen||typeof phoneCurrent==='undefined'||!phoneCurrent)return
 if(phoneCurrent.html.includes('wxTabbar'))return
 phoneCurrent.html='<div class="wxPage" data-wx-tab="'+tab+'">'+phoneCurrent.html+wxNav(tab)+'</div>';phoneCurrent.wxTab=tab
 phoneRender()}
const wxOrigMoments=moments,wxOrigGroupChat=groupChat,wxOrigNightList=nightList,wxOrigThread=thread
moments=function(){wxOrigMoments();wxDecorate('discover')}
groupChat=function(){wxOrigGroupChat();wxDecorate('chat')}
nightList=function(){wxOrigNightList();wxDecorate('me')}
thread=function(i){wxOrigThread(i);wxDecorate('chat')}
