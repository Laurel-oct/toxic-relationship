// 手册中的选择只更新当前弹窗。查询其他人不会改动关注对象。
function endSrc36(){return read('endSrc')||{}}
function lit36(){
 return [...new Set((read('ends')||[]).filter(i=>validNum(i,ends.length-1)))]
}
function bookButtons36(){
 return '<div class="books36"><button onclick="handbook36()">'+icon(6)+'玩法说明 · 新手必看</button><button aria-label="结局图鉴" onclick="album()">'+icon(7)+'结局图鉴<small>'+lit36().length+'/'+ends.length+'</small></button></div>'
}
function forecast36(i){
 const s=finale32(part32(i)),r=g.arc.roles[i],ready=canLove32(i)
 return s.opts.map((o,k)=>{
  const v=g.v.slice()
  let need=r.need
  for(const x of changes32(s,o)){
   if(x.obj===g.v)v[x.key]=x.to
   if(x.obj===r&&x.key==='need')need=x.to
  }
  return endingId36(i,k,ready,v,need)
 })
}
function gaps36(i){
 const r=g.arc.roles[i],a=g.arc,m=mate32(i),[f,,j]=town().links[i]
 const action=r.ex?'复合':'告白',bar=r.ex?[45,30]:[50,25],steps=[]
 if(!m){
  if(f<bar[0])steps.push('好感还差 '+(bar[0]-f))
  if(r.trust<bar[1])steps.push('信任还差 '+(bar[1]-r.trust))
  if(r.ex&&r.split===g.t)steps.push('分手后最快下一回合可复合')
  if(a.partner>=0)steps.push('在感情关系中先与'+who32(a.partner)+'分手')
 }
 if(g.end!=null)steps.push('先在结局页点「继续当前游戏」')
 else if(g.done||r.decision===g.t)steps.push('本回合已结束或已谈过关系，下一回合再谈')
 const lead=m?'你们正在交往':canLove32(i)?action+'数值已达标':action+'需要好感 '+bar[0]+'、信任 '+bar[1]
 const hints=[]
 if(!m&&f<bar[0])hints.push('从「邀约」约他见面，普通约会可加 6 或 9 点好感，最高到 100。')
 if(!m&&r.trust<bar[1])hints.push('在「午夜电台」收到他的留言时，选 C 请他直接说，信任可加 6。')
 if(j>=8)hints.push('醋意已到 8，有其他男角色时可能触发修罗场。')
 const risk=a.partner>=0&&a.partner!==i?'终场 A 会先结束你和'+who32(a.partner)+'的关系，即使新告白失败也一样。':''
 const titles=['明确选择','独自离开','停在今晚','交换真话']
 return '<div class="person36">'+portraitAt(i)+'<div><strong>'+esc(r.kind)+' · '+esc(current32(i))+'</strong><span>好感 '+f+'　信任 '+r.trust+'</span><span>依赖 '+r.need+'　醋意 '+j+'</span></div></div>'+
 '<b>'+esc(lead)+'</b><p>'+esc(steps.length?steps.join('。')+'。':m?'在「感情关系」中可谈分手与挽留。':'进入「感情关系」，打开他的感情线，选择'+(r.ex?'「提出复合」':'「向他告白」')+'。')+'</p>'+
 (hints.length?'<small>'+hints.join('')+'</small>':'')+
 (g.end!=null?'':'<details class="forecast36"><summary>预览他的 4 个终场选择 · 含剧透</summary><small>假设现在就进入终场，已计入每项选择的变化。后续行动可能改变结果。</small>'+
 forecast36(i).map((id,k)=>'<div class="pair36"><span>'+'ABCD'[k]+' · '+titles[k]+'</span><b>'+esc(ends[id][0])+'</b></div>').join('')+(risk?'<p>'+esc(risk)+'</p>':'')+'</details>')
}
function switchGuide36(i){
 if(g?.t&&g.arc&&men32().includes(i))$('person36').innerHTML=gaps36(i)
}

// 第一天新手任务链：只引导不锁玩法，乱序完成照样记账。
const questSteps=[
 ['出勤打卡','先去上班或上课，奖金和经验都从这里来','1 点'],
 ['回一条手机消息','打开手机回复一条，天气消息也算，先让对话动起来',''],
 ['去地图做一件事','选个地点完成一次行动，独行也算','1 点'],
 ['养成练习一次','挑一项顺眼的练，属性和技能一起涨','1 点'],
 ['约一个人见面','约会、私会、专属情节都算，选好回应才结算','1 点'],
 ['做主线选择','回到剧情选回应，会结束今天，所以放最后','']
]
let questCollapsed=false,questCelebrate=false
function questState(){
 if(!g?.arc)return null
 let l=life()
 if(l.quest1)return l.quest1
 if(g.t!==1)return null
 let z=town(),bits=0
 if(l.attend||l.classDay===today())bits|=1
 if((z.book||[]).some(b=>b.day===1&&b.d!=null)||Object.keys(z.dates||{}).length||Object.keys(z.privateCount||{}).length||z.seen?.length)bits|=4
 if((z.trained||[]).some(v=>v===1))bits|=8
 if(Object.keys(z.dates||{}).length||Object.keys(z.privateCount||{}).length||z.seen?.length||Object.keys(l.visits||{}).length||Object.keys(l.memories||{}).length||Object.keys(g.arc.events||{}).some(k=>/^(personal|rival)/.test(k)))bits|=16
 if(g.done||g.log?.length)bits|=32
 return l.quest1={bits,skip:false,seen:false}
}
function questDone(i){
 let q=questState()
 if(!q||g.t!==1||q.bits>>i&1)return false
 q.bits|=1<<i
 if(q.bits===63&&!q.seen)questCelebrate=true
 return true
}
function questCount(q){return questSteps.filter((_,i)=>q.bits>>i&1).length}
function questGo(i){[()=>career(),()=>mobile(),()=>cityMap(),()=>training(),()=>invite(),()=>render()][i]()}
function questSkip(){let q=questState();if(q)q.skip=true;lobby()}
function questReopen(){let q=questState();if(q)q.skip=false;questCollapsed=false;lobby()}
function questDismiss(){let q=questState();if(q)q.seen=true;questCelebrate=false;lobby()}
function questCard(){
 let q=questState()
 if(!q||g.t!==1||q.skip||q.bits===63&&q.seen)return ''
 if(q.bits===63)return '<section class="quest1 done"><div class="questHead"><b>第一天 · 先把日子过起来</b><span>6 / 6</span></div><p>今天这座城市，算是被你走出了一条路。剩下的时间，留给想见的人。</p><button onclick="questDismiss()">收起任务</button></section>'
 let next=questSteps.findIndex((_,i)=>!(q.bits>>i&1))
 let flavor={reunion:'第一天 · 雨夜重逢之后',newcomer:'第一天 · 新城初到',shura:'第一天 · 修罗场开局',career:'第一天 · 事业优先'}[g.arc.script]||'第一天 · 先把日子过起来'
 return '<section class="quest1"><div class="questHead"><b>'+flavor+'</b><span>'+questCount(q)+' / 6</span><button onclick="questCollapsed=!questCollapsed;lobby()">'+(questCollapsed?'展开':'收起')+'</button></div>'+
 (questCollapsed?'<p>下一步：'+questSteps[next][0]+(questSteps[next][2]?' · '+questSteps[next][2]:'')+'</p>':'<p>六步共耗 4 点，还留 1 点随你安排。顺序随便，任务不锁玩法，也不用为了它结束今天。</p><ol>'+
 questSteps.map(([name,desc,cost],i)=>{let done=q.bits>>i&1;return '<li class="'+(done?'done':i===next?'next':'')+'"><span>'+(done?'✓':'○')+'</span><div><b>'+name+'</b><small>'+desc+'</small></div><em>'+cost+'</em>'+(done?'':'<button onclick="questGo('+i+')">去完成</button>')+'</li>'}).join('')+'</ol>')+
 '<button class="questSkip" onclick="questSkip()">先自己逛逛</button></section>'
}
function questHandbook(){
 let q=g?.t===1?questState():null
 if(!q||!q.skip||q.bits===63)return ''
 return '<section class="live36"><button onclick="questReopen()">重新打开第一天任务</button></section>'
}
function handbook36(fromHome){
 const active=g?.t&&g.arc,i=active?g.arc.focus:0
 const panel=questHandbook()+(active?'<section class="live36"><label>本局攻略 · 仅查看，不切换主线<select onchange="switchGuide36(+this.value)">'+men32().map(j=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+esc(who32(j))+' · '+esc(g.arc.roles[j].kind)+'</option>').join('')+'</select></label><div id="person36">'+gaps36(i)+'</div></section>':'<section class="live36"><b>第一天怎么安排？</b><p>开局大厅有「第一天任务」：打卡、回手机消息、地图行动、养成练习、约人见面、主线选择，共耗 4 点，还留 1 点随你安排。顺序随便，可以先自己逛逛，之后在玩法说明里重新打开。</p><small>选定主线回应就会结束当天，剩余点数不会结转。进入游戏后，这里会按人物显示进度。</small></section>')
 const sections=[
 ['行动点与日常状态','每天恢复到 5 点。打开入口本身不扣点；标明消耗的活动每次用 1 点，约会和私会选好回应后才扣点。主线回应、手机回复、晚安问候、展场群聊、告白/复合、购物穿戴和存取款不扣行动点。','浏览手机不扣体力，互动或购物通常消耗 2 点。休息和进食会显示实际恢复量。过夜后体力增加 22 点，心情增加 6 点，清洁减少 6 点。<br>体力低于 20 或心情低于 30 时需要就医。急诊住院 1–3 天，主线保留。主动住院消耗 1 点行动点和 ¥3,500，体力与心情各恢复 40 点。'],
 ['建档与多线攻略','在建档页选择 1–3 位意中人和 1–3 位嫉妒对象。想走情敌线，就把至少一位嫉妒对象设为男性。女性嫉妒对象有竞争与友情剧情。','点每一格旁的骰子只重选该项。点主控的一项初始属性数值，可以锁定它再重掷其他属性。','在大厅点「感情关系」切换关注对象。终场还能重新选人，部分固定情节保留原来的当事人。'],
 ['告白、复合与修罗场','在「主控档案」查看每个人对你的好感。自填对白时要选择对应行动。约会可收集纪念，购入房车后可解锁相应私会地点。','初次告白要好感 ≥ 50、信任 ≥ 25。复合要好感 ≥ 45、信任 ≥ 30，分手当回合不能复合。每人每回合只能谈一次关系。','想加好感，优先选普通约会。私会还会增加暧昧。其他男角色好感达到 35 可能撞见约会，超过 80 可能发现私会。','想触发修罗场，可以在电台约人，再带另一位男角色去。看选项下方的醋意变化，累积到 8 就有机会触发对峙。'],
 ['疲惫与承诺','反复拉扯会让他情感疲惫：查岗敷衍、冷淡不追问、争吵、翻旧账时否认都会累积；安抚、和好、共同经历能让他缓过来，时间也会慢慢恢复。疲惫高时好感涨得慢、他主动联系变少、更容易冷淡。承诺随交往、共同经历与挽回成功上升，被冷落会下降；承诺高的人挽留更强、危机时更愿意等你，承诺低则分手更干脆、告白更犹豫。平时只显示状态词（有点累/很累/快撑不住了、不太认真/认真/认定了），想看具体数值，去他的完整档案里看。'],
 ['回目三档与节奏','建档可选 14 回合速通、32 回合标准（推荐）、71 回合沉浸。速通适合快速看结局刷图鉴；标准档拉扯、冷淡、和好都有空间；沉浸档是一个夏天的长度，能完整走过交往、危机、分手与前任。','长档节奏更慢：好感、暧昧、信任的正向增长按档位放慢（32 回合约七成半、71 回合约一半），负向变化不放大；事件链间隔更宽，分手预警的挽回窗口更长，告白被拒后的冷却也更久。存款每日计息滚入存款，长档利率更高。旧存档的回合数保持不变，按原节奏走完。'],
 ['连续事件','有些事不会一天说完：连续事件会分几段跨天推进，私信里会出现带标题的消息（如「消失的十一秒」4 段、「雨夜借伞」3 段）。起始日与间隔按回目档位缩放：14 回合第 3/5 天起、间隔 1 天；32 回合第 5/9 天起、间隔 2 天；71 回合第 8/16 天起、间隔 4 天。32/71 回合过半程后，两条链还能再跑一轮。','回复连续事件不扣行动点，只耗体力 2 点，和回普通私信一样。按钮上标的数值变化就是实际结算，往来记录与「他记得的事」记的也是你实际选的那句。当天已经结束时回复按钮会暂时禁用，进入下一天就能回，消息不会丢。','你的选择会影响信任、伤害与他的疲惫/承诺。超过几天一直不回（14 回合 4 天、32 回合 5 天、71 回合 6 天），他会按冷处理推进到下一段（记一条冷落的记忆、疲惫上升，走向偏冷），不会卡死，也不会直接过期消失。每条事件一局只出现一次，进度可在人物档案的「连续事件」里查看。'],
 ['秘密档案','每位主要人物都瞒着几件事——过去、谎言或软肋。揭露分三层：先在城市动态里露出线索，再等他信任你时私信试探，你接住话头才能拼上碎片，最后信任够深，他会自己把真相说出来。长档分段更慢，后日谈里也能继续揭露。','进度在人物档案的「秘密档案」里看：未揭露的只显示「？？？」和状态词式提示，不标数值门槛。追问太急他会冷淡，装作没听懂他会把话收回去，过几天再试探。','知道真相后你可以选择装作不知道、温柔提起，或拿来对质——后果都不同，也会被他记进「他记得的事」，以后翻旧账时可能再提起。十一秒事件链说开过的人，更愿意开口。'],
 ['前任情史','你的前任可能在中途回到雾川（建档时可关「允许前任回归」，默认开）。回归节奏按档位：14 回合第 5 天起、32 回合第 9 天起、71 回合第 16 天起，先在城市动态里留一条无署名的痕迹，过两天他才私信联系你。此前他不会出现在任何名单里。','和他联系会被现任感知：他会吃醋、查岗，你可以选择坦白、隐瞒或当面断联。坦白伤一时、保信任；隐瞒可能被撞见（关系网同框或城市动态都会露馅），被发现后果更重，还会被记进「他记得的事」以后翻旧账。','单身时可以和前任复合（好感 ≥ 45、信任 ≥ 30）；交往中必须先分手才能复合。后日谈里也能换回他，并点亮新的结局。他有自己的档案、记忆与秘密，和其他主要人物一样。'],
 ['开局剧本与命运特质','建档时可选开局剧本：雾川日常（现有开局）、雨夜重逢（与意中人旧识重逢，好感信任高但旧伤在，前任更早回来）、新城初到（陌生人开局，数值低，前三天城市动态多线索，前任更晚）、修罗场开局（多人好感均衡、醋意高，关系网更敌对）、事业优先（学业职业经验高、感情慢热）。每个剧本都有专属私信与第一天任务标题，不是换皮。','命运特质每局随机或自选一个：招醋体质（暧昧与醋意都涨得快）、情感迟钝（醋意与好感都涨得慢）、记仇（酸甜记忆都更深）、事业狂（职业经验高、大幅好感增益打折）、旧情难忘（前任更早回来、余情更浓）、社交名流（朋友与关系网更热络、醋意起步高）。特质没有强弱分级，都有代价面。','本局剧本与特质在主控档案与本局总结里能看到；旧存档默认雾川日常、无特质。'],
 ['沉浸式手机','点「手机」会打开一部虚拟手机：每天第一次打开先到锁屏，显示游戏内时间、日期、天气和通知，上滑或点按解锁；同一天再次打开直接进桌面。桌面有状态栏、时间天气小组件、App 图标、未读角标和 Dock，微信、电话、短信、城市动态、相册、备忘录、日历、邮箱、钱包、地图、招聘、设置都在同一部手机里打开。','锁屏通知和通知中心会汇集微信未读、短信、未接来电与城市动态，点按直达对应 App；新通知会以顶部横幅提醒，可在手机设置里关闭横幅或开启免打扰。App 顶栏可返回上一层，底部 Home indicator 回桌面，Esc 或更多菜单可退出手机。','浏览手机、看通知、回复消息、刷朋友圈和群聊不耗活动点；地图出行、约会、私会、购物等原本标明消耗或费用的行为，仍按原规则结算。手机设置里可换壁纸、调整通知与回复节奏，偏好会随存档保存。'],
 ['微信','消息、朋友圈、群聊和晚安问候已经合并为「微信」：底部四个页签——微信（私聊与群聊混合的会话列表）、通讯录（主要人物、朋友与同事）、发现（朋友圈、晚安问候、城市动态、午夜电台）、我（主控资料与晚安问候入口）。晚安问候在会话列表置顶，也能在发现和我页找到。未读统一汇总到微信角标，点通知直达对应会话。','群聊贴合主控的生活：除了主要人物的雾川群聊，还有朋友日常群和同事群（学生则是同学课题组），成员是你的朋友与同事，聊吃饭聚会、排班会议、天气交通和日常吐槽，也会关心你的感情生活。你可以发言，他们会接话。嫉妒对象和意中人也会主动发微信私聊——查岗试探、邀约关心都有，回复会轻量影响好感、暧昧与醋意并被记住；触发有冷却，不会刷屏。微信浏览与回复不耗活动点。'],
 ['短信与电话','「短信」是独立的系统短信：银行入账与存款利息、快递、医院、学校、公司与招聘的正式通知、陌生号码都在这里，和微信分开，未读有角标，通知中心可直达。重要系统信息不会只埋在微信里。','「电话」有最近通话、未接来电、拨号盘和联系人拨打（联系人页有每个人的号码）；来电全屏显示圆形头像，滑动接听，也可挂断或稍后回拨。还没到时间的来电不会提前露出。通话不耗活动点，耗体力 2。'],
 ['朋友圈','微信「发现」里有「朋友圈」，有新动态会显示未读数。主要人物会把日子发出来：冷淡期发丧、交往后发日常、醋意高时阴阳怪气、前任发旧情难忘，文案和当天城市动态的地点、他的情绪状态联动。每人发圈频率受控，同一句不会短期重复。','你可以点赞、评论（每条三个评论选项），他会回复你；互动会轻量影响好感、信任，并记进「他记得的事」。交往中给别的男性点赞评论，现任会看见、醋意上升，还可能发来查岗私信。','你也能发朋友圈（每天一条）：日常、emo、秀恩爱、仅自己可见。人物会点赞评论；秀恩爱让现任高兴、让其他在意你的人吃醋，emo 会有人来安慰，仅自己可见则谁也看不见。朋友圈不耗活动点。'],
 ['群聊','微信会话列表里有群聊，主要人物都在雾川群聊里，有新消息显示未读数。每天群里会自动热闹起来：日常闲聊、约饭、醋意高时阴阳怪气、交往中被起哄、冷淡期他不说话或只回「嗯」、前任回归后进群搅局、关系网里敌对的两人互呛、暧昧的两人被起哄。长档节奏更慢，同一句不会短期重复。','你可以发言：预设的打招呼、约饭、秀恩爱、求安慰，也可以自己打字。自填按关键词触发接话（聊吃的有人报名、说累有人安慰、说晚安有人回晚安），@某人他必回。发言轻量影响好感与醋意并记进「他记得的事」：群里秀恩爱让现任高兴、让在意你的人吃醋，@别的男性现任也会看见。每天前几次发言有数值影响，之后纯聊天。群聊不耗活动点。'],
 ['来电','手机「电话」有未接会显示条数。他会主动打来：依赖高时深夜来电、醋意高时查岗来电、交往中晚安电话、前任深夜来电、冷淡期试探来电。每天至多一通，同人同类有冷却，长档间隔更宽。来电会全屏弹出，可以接听、挂断或稍后回拨。','接听进入多轮通话对白，你的选择影响好感、暧昧、醋意、信任与依赖，并记进「他记得的事」（深夜通话）。直接挂断或中途挂断他会记仇（挂断电话），未接会进未接列表，随时可回拨。你也可以在手机「来电」或联系人页主动拨打，按他的状态接听与对白不同；冷淡期或他很累时可能无人接听。每人每天主动拨打一次。通话不耗活动点，耗体力 2。'],
 ['午夜电台与指名点播','在大厅或手机打开「午夜电台」。不用等到晚上。看不出地点时，展开背景声提示，再从三个地点中选一个。','猜错仍能回信。每猜对 3 次可以点播一次。选择 A 约好见面后，下一回合点「待赴约」。赴约花 1 点，回信或取消不花行动点。处理完约定后才能收新信。'],
 ['学业与升职','在读期间，学业经验达到 100、论文进度达到 100% 并完成两次汇报才能毕业。论文一到 20% 就去第一次汇报，达到 65% 后可做第二次，两次至少相隔 3 天。','工作日上课或到工位出勤，每次消耗 1 点行动点，增加对应经验 5 点。兼职学生两项可各做一次。打工每次净赚 ¥500，职场经验增加 5 点。<br>新档基础属性为 45–95。首次晋升需要 60 点职场经验、两项职业属性各达 70、两项相关技能合计达到 30。成为项目负责人后可进入高端场所，后续晋升还会考核资金、房车和心腹。具体条件见「学业与职业」。<br>从连续缺勤的第 5 个工作日起，每次缺勤都有 50% 的概率被辞退。重新求职可在手机「招聘」里预约面试。'],
 ['收入与资产','开局有 ¥100,000。点击大厅的资金查看收支、存款或取款。每月 30 天，首笔工资或生活费在第 31 天到账。'+internTerms30()+'<br>上班可获 ¥1,200–2,800 随机奖金，上课可获同额区间的奖学金。周日按有效出勤天数结算，每天 ¥1,000，满 5 天另奖 ¥3,000。管理层有月末奖金，每 360 天结算年终奖。<br>在商城买卖房车，回家时点地图上的「我的家」。','点大厅「资金」可以存取款和买房买车。入门住房和小车共 106,600 元。新档满勤两周，按最低日奖、无其他开销计算，买完可剩 21,400 元。'],
 ['存档与联写','换设备前，在「存档管理」导出 JSON 文件。把文件传到新设备，打开同一网址，选择「导入存档」。点击左上角 TR 可返回标题页。<br>使用长篇联写时，可自行复制原文规则和进度，交给选定的外部写作工具，再把正文粘贴回来。游戏不会自动发送资料。'],
 ['后日谈 · 生活延续','达成结局后二选一：结束本局看总结，或进入后日谈继续生活。不写新主线，日子照常过——活动点、日常、手机、城市动态、查岗冷淡、翻旧账、关系网、疲惫承诺、事件链第二轮全部继续，大厅会标出后日谈已过的天数。节奏沿用本局回目档位。','每 7 天有一个后日谈节点私信，写的是在一起之后或分开之后的日常。后日谈里分手、复合、换恋人，或好感信任跨过阈值，都可能重新判定并点亮新结局进图鉴，不锁死第一个结局。随时可在大厅点「本局总结」看关系历程、关键记忆与点亮列表，也可以结束本局。已结局的旧存档同样可以进入后日谈。'],
 ['一份存档收集多个结局','第 14、32 或 71 回合进入终场（旧存档按原回合数）。先在「存档」里手动保存一次，方便回到选择之前。','A 先判定能否交往，再依次检查复合经历、男性嫉妒对象、第二或第三位意中人，最后看第一位意中人的数值。B 可独自离开。C 看伤害，D 看真实暴露和对方好感。','达成后点「继续当前游戏」保留关系和资产。进入后日谈后，随时点「再次选择结局」。已点亮的结局可以在图鉴重温。']
 ]
 pop(fromHome?'游戏攻略':'玩法说明 · 新手必看','<section class="reader36">'+panel+sections.map(([title,...rows])=>'<details><summary>'+title+'</summary>'+rows.map(x=>'<p>'+x+'</p>').join('')+'</details>').join('')+'</section>',null,true)
}
function album(y=0,filter=0){
 const ids=lit36(),total=ends.length,n=ids.length
 const shown=routes.filter(([i])=>!filter||ids.includes(i)===(filter===1))
 const top='<section class="reader36"><div class="shelf36"><div><b>已点亮 '+n+' / '+total+'</b><progress aria-label="结局收集进度" max="'+total+'" value="'+n+'"></progress></div><button onclick="handbook36()">玩法说明 · 新手必看</button></div>'+
 '<div class="filter36">'+['全部','已点亮','未点亮'].map((name,k)=>'<button aria-pressed="'+(filter===k)+'" onclick="album(0,'+k+')">'+name+' '+[total,n,total-n][k]+'</button>').join('')+'</div>'+
 '<small>第 14、32 或 71 回合可选结局（旧存档按原回合数）。A 在回应前检查交往门槛，其余数值按回应后计算。同一选项下优先命中靠前的条件。重温不会改变游戏进度。</small>'
 const cards=shown.map(([i,path,rule])=>{
  const lit=ids.includes(i),full=routes.find(r=>r[1][0]===path[0])[1]
  return '<article class="end36'+(lit?' lit36':'')+'"><div class="pair36"><small>'+esc(full)+'</small><span>'+(lit?'已点亮':'未点亮')+'</span></div><h3>'+esc(ends[i][0])+'</h3><p>'+esc(rule)+'</p>'+
   (lit?'<button onclick="replay('+i+','+filter+')">▷　重温'+(read('memory'+i)?.l?'首次达成片段':'结局正文')+'</button>':'')+'</article>'
 }).join('')
 pop('结局图鉴',top+(cards||'<p class="live36">'+(filter===1?'还没有点亮结局。点「全部」可以查看达成条件。':'恭喜，已点亮全部 '+total+' 个结局。')+'</p>')+'</section>',null,true)
 $('modal').scrollTop=y
}

