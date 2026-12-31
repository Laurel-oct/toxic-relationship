// V69 探秘任务板：引导主控探秘每个人的秘密。复用秘密池/事件链/剧本进度判定，不重复结算。
// 大厅「今日探秘」卡（合并首日任务入口，不改主页五钮/大厅图/原布局）+ 任务板页。
// 每日推荐 3 个防 overwhelm，可跳过不强制；奖励领取一次，旧档兼容。
function quest69State(){
 if(!g?.arc)return null
 g.arc.quest69??={claimed:{},skipped:{}}
 g.arc.quest69.claimed??={};g.arc.quest69.skipped??={}
 return g.arc.quest69
}
const QUEST69_STAGE=['线索','碎片','真相']
const QUEST69_REWARD=[
 {text:'智慧 +1 · 观察技能 +1',apply:()=>grow(2,1,1)},
 {text:'情商 +1 · 沟通技能 +1',apply:()=>grow(4,1,1)},
 {text:'¥500 · 情商 +1 · 沟通技能 +1',apply:()=>{post(500,'探秘奖励 · 真相揭露');return grow(4,1,1)+'　¥500'}}
]
function quest69SecretTasks(){
 let out=[]
 if(typeof secretState!=='function')return out
 let s=secretState();if(!s)return out
 let st=quest69State(),links=town().links
 g.arc.roles.forEach((r,i)=>{
  (s.per[i]||[]).forEach((sec,idx)=>{
   let name=nameAt(g,i+1),cat=secretPools[sec.id]?.cat||'秘密'
   for(let stage=0;stage<3;stage++){
    let key='sec-'+i+'-'+idx+'-'+stage
    let done=sec.stage>stage
    if(done&&st.claimed[key])continue
    if(!done&&stage>sec.stage)continue // 只显示当前段，未解锁段不提前剧透
    let how,go,goLabel,where
    if(stage===0){where='手机 · 城市动态 / 地图';how='盯城市动态或去地图偶遇，好感越高越容易撬出痕迹。';go='cityDynamics()';goLabel='看城市动态'}
    else if(stage===1){where='微信私聊 · '+name;how='信任达标会私信试探，接住话头别逼太紧；先聊、先约把筹码养够。';go='thread('+i+')';goLabel='去私聊试探'}
    else{where='微信私聊 · '+name;how='信任再深会主动摊牌；你怎么接招，他会记一笔。';go='thread('+i+')';goLabel='去私聊等他开口'}
    out.push({id:key,cat:'secret',i,idx,stage,done,
     title:name+'的秘密 · '+QUEST69_STAGE[stage]+(sec.stage>0?'（'+cat+'）':''),
     where,who:name,how,reward:QUEST69_REWARD[stage].text,go,goLabel,
     prog:sec.stage+'/3',claimable:done&&!st.claimed[key],
     next:stage<2?'下一段：'+QUEST69_STAGE[stage+1]:'揭开后可去他的档案「秘密档案」调阅',
     score:(g.arc.partner===i?100:g.arc.focus===i?60:0)+(links[i]?.[0]||0)-stage*5-idx*2})
   }
  })
 })
 // 去重：同一人多条秘密只显示一行（可领奖优先，其次当前段最低）
 let byPerson={}
 out.forEach(t=>{let cur=byPerson[t.i]
  if(!cur||(t.claimable&&!cur.claimable)||(t.claimable===cur.claimable&&t.stage<cur.stage))byPerson[t.i]=t})
 return Object.values(byPerson).sort((a,b)=>b.score-a.score)
}
function quest69MainTasks(){
 let out=[],st=quest69State()
 // 剧本幕
 try{
  let s67=typeof script67State==='function'?script67State():null
  if(s67&&s67.id==='free'){
   out.push({id:'main-free',cat:'main',done:false,title:'自由人生 · 过好今天',where:'大厅 / 地图 / 手机',who:'你自己',
    how:'不靠主线牵着走：见人、练级、跑图，或拆穿谁的底牌。',reward:'生活事件随机触发',go:'cityMap()',goLabel:'去地图逛逛',prog:'进行中',score:50})
  }else if(s67&&typeof SCRIPTS67!=='undefined'&&SCRIPTS67[s67.id]?.chain&&!s67.done){
   let s=SCRIPTS67[s67.id]
   out.push({id:'main-script',cat:'main',done:false,title:'剧本《'+s.name+'》· 第 '+(s67.stage+1)+' / '+s.chain.length+' 幕',
    where:'大厅（到日子自动弹出）',who:nameAt(g,1),how:'推进日子、过好日常，下一幕会在大厅出现，三选一决定走向。伏笔：'+s.secret,
    reward:'好感 / 信任 / 记忆',go:'lobby()',goLabel:'回大厅等下一幕',prog:s67.stage+'/'+s.chain.length,score:90})
  }
 }catch{}
 // 连续事件链
 try{
  let c=g.arc.chains
  if(typeof chainDefs!=='undefined')chainDefs.forEach(def=>{
   let cs=c?.per?.[def.id]
   if(cs&&!cs.done)out.push({id:'main-chain-'+def.id,cat:'main',done:false,
    title:'连续事件《'+def.title+'》· 第 '+(cs.stage+1)+' / '+def.stages.length+' 段',
    where:'微信私聊 · '+nameAt(g,cs.i+1),who:nameAt(g,cs.i+1),
    how:cs.pendingDay?'他已经发来消息了，去私聊回复，别晾太久。':'过几天他会发下一段，先正常相处。',
    reward:'信任 / 记忆',go:'thread('+cs.i+')',goLabel:'去私聊',prog:cs.stage+'/'+def.stages.length,score:85})
  })
 }catch{}
 // 今日主线
 if(!g.done&&g.end==null)out.push({id:'main-today',cat:'main',done:false,title:'今日主线 · '+esc(g.event||'继续剧情'),
  where:'大厅 · 继续剧情',who:nameAt(g,(g.arc.focus||0)+1),how:'选回应推进今天。注意：主线会关掉当天，行动点先花在想干的事上。',
  reward:'剧情推进',go:'render()',goLabel:'继续剧情',prog:'DAY '+g.t,score:70})
 return out
}
function quest69SideTasks(){
 let out=[],st=quest69State(),links=town().links
 let focus=g.arc.partner>=0?g.arc.partner:(g.arc.focus||0),fname=nameAt(g,focus+1)
 let favor=links[focus]?.[0]||0
 ;[[50,'关系升温','先搭上线：回消息、逛朋友圈点赞，把好感从零抬起来。'],[80,'关系深入','再往里走一步：约见面、深聊和评论留印，稳住高好感。']].forEach(([bar,label,how])=>{
  let key='side-favor-'+bar
  if(st.claimed[key])return
  out.push({id:key,cat:'side',done:favor>=bar,title:label+' · 与'+fname+'好感达到 '+bar,
   where:'邀约 / 微信私聊 / 朋友圈',who:fname,how:how,
   reward:'¥300',go:'invite()',goLabel:'约他见面',prog:favor+'/'+bar,claimable:favor>=bar,score:40})
 })
 let bal=balance()
 ;[[120000,'小金库','准点打卡、接兼职，先攒出能随时抽身的本金。'],[200000,'底气十足','存款吃息、兼职叠满，让账面厚度替你兜底。']].forEach(([bar,label,how])=>{
  let key='side-money-'+bar
  if(st.claimed[key])return
  out.push({id:key,cat:'side',done:bal>=bar,title:label+' · 资金达到 ¥'+bar.toLocaleString('zh-CN'),
   where:'学业与职业 / 钱包存款',who:'你自己',how:how,
   reward:'意志 +1 · 执行技能 +1',go:'career()',goLabel:'去搞事业',prog:'¥'+bal.toLocaleString('zh-CN')+'/'+bar.toLocaleString('zh-CN'),claimable:bal>=bar,score:30})
 })
 out.push({id:'side-moments',cat:'side',done:false,title:'在朋友圈露个面',where:'微信 · 发现 · 朋友圈',who:'朋友们',
  how:'翻动态、点评论或发条自拍。谁秒赞、谁酸，都是风向。',reward:'社交声望 / 关系线索',
  go:'moments()',goLabel:'去朋友圈',prog:'日常',score:35})
 out.push({id:'side-group',cat:'side',done:false,title:'去群聊说句话',where:'微信 · 群聊',who:'朋友 / 同事',how:'朋友群、同事群、雾川群都行。起哄和试探里常漏秘密。',
  reward:'人缘 / 线索',go:'groupChat()',goLabel:'去群聊',prog:'日常',score:34})
 return out
}
function quest69NewbieTasks(){
 if(g.t>3)return []
 let out=[]
 if(g.t===1&&typeof questState==='function'){
  let q=questState()
  if(q)questSteps.forEach(([name,desc,cost],i)=>{
   out.push({id:'new1-'+i,cat:'newbie',done:!!(q.bits>>i&1),title:'第 1 天 · '+name,where:'大厅任务',who:'你自己',
    how:desc+(cost?'（'+cost+'）':''),reward:'熟悉核心系统',go:'questGo('+i+')',goLabel:'去完成',prog:(q.bits>>i&1)?'已完成':'待完成',score:95-i})
  })
 }
 if(g.t===2){
  out.push({id:'new2-mom',cat:'newbie',done:false,title:'第 2 天 · 逛朋友圈',where:'微信 · 发现',who:'所有人',how:'看谁发动态、谁撞地点，赞和评都会留档。',reward:'社交线索',go:'moments()',goLabel:'去朋友圈',prog:'待完成',score:94})
  out.push({id:'new2-grp',cat:'newbie',done:false,title:'第 2 天 · 群聊冒泡',where:'微信 · 群聊',who:'朋友 / 同事',how:'在朋友群或同事群丢句话，看谁接招、谁探风。',reward:'人缘',go:'groupChat()',goLabel:'去群聊',prog:'待完成',score:93})
  out.push({id:'new2-sec',cat:'newbie',done:false,title:'第 2 天 · 盯一条秘密线索',where:'手机 · 城市动态',who:nameAt(g,(g.arc.focus||0)+1),how:'秘密先在城市动态露边角，去翻今天有没有他的动静。',reward:'智慧 +1（线索段）',go:'cityDynamics()',goLabel:'看城市动态',prog:'待完成',score:92})
 }
 if(g.t===3){
  out.push({id:'new3-date',cat:'newbie',done:false,title:'第 3 天 · 约一个人',where:'邀约 / 地图',who:nameAt(g,(g.arc.focus||0)+1),how:'挑地点约他，见面 1 点。好感和信任是撬锁的钥匙。',reward:'好感 / 信任',go:'invite()',goLabel:'去邀约',prog:'待完成',score:94})
  out.push({id:'new3-file',cat:'newbie',done:false,title:'第 3 天 · 看他的档案',where:'人物 · 完整档案',who:nameAt(g,(g.arc.focus||0)+1),how:'看数值、记事与秘密进度，动手前先摸清底牌。',reward:'知己知彼',go:'peopleView('+((g.arc.focus||0)+1)+')',goLabel:'看档案',prog:'待完成',score:93})
  out.push({id:'new3-train',cat:'newbie',done:false,title:'第 3 天 · 练习一次',where:'养成',who:'你自己',how:'挑一项练，属性技能一起涨。自己变强，关系才有底气。',reward:'属性 / 技能',go:'training()',goLabel:'去养成',prog:'待完成',score:92})
 }
 return out
}
function quest69All(){
 return [...quest69NewbieTasks(),...quest69MainTasks(),...quest69SecretTasks(),...quest69SideTasks()]
}
function quest69Recommend(){
 let st=quest69State(),all=quest69All().filter(t=>!t.done&&st.skipped[t.id]!==g.t)
 let pick=cat=>all.filter(t=>t.cat===cat).sort((a,b)=>b.score-a.score)[0]
 let rec=[]
 let n=pick('newbie');if(n)rec.push(n)
 let m=pick('main');if(m&&rec.length<3)rec.push(m)
 let s=pick('secret');if(s&&rec.length<3)rec.push(s)
 for(let t of all.sort((a,b)=>b.score-a.score)){if(rec.length>=3)break;if(!rec.includes(t))rec.push(t)}
 return rec.slice(0,3)
}
function quest69Claimable(){return quest69All().filter(t=>t.claimable)}
function quest69Row(t,compact){
 let st=quest69State()
 let btn=t.claimable?'<button class="q69claim" onclick="quest69Claim(\''+t.id+'\')">领奖励</button>'
  :t.done?'<span class="q69done">✓ 已完成</span>'
  :'<button class="q69go" onclick="'+t.go+'">'+esc(t.goLabel)+'</button>'
 let skip=!t.done&&!compact?'<button class="q69skip" onclick="quest69Skip(\''+t.id+'\')">今天先跳过</button>':''
 return '<div class="q69row'+(t.done?' done':'')+'"><div class="q69main"><b>'+(t.done?'✓ ':'')+esc(t.title)+'</b>'+
  '<small>去哪：'+esc(t.where)+'　找谁：'+esc(t.who)+'</small>'+
  (compact?'':'<small>怎么做：'+esc(t.how)+'</small>')+
  '<small>奖励：'+esc(t.reward)+'　进度：'+esc(t.prog)+(t.next&&!compact?'　'+esc(t.next):'')+'</small></div>'+
  '<div class="q69btns">'+btn+skip+'</div></div>'
}
let quest69Msg91=''
function quest69BoardHTML(msg){
 let rec=quest69Recommend(),all=quest69All()
 let sec=(title,list)=>list.length?'<h3>'+title+'</h3>'+list.map(t=>quest69Row(t)).join(''):''
 return (msg?'<p class="q69msg">'+esc(msg)+'</p>':'')+
  '<p>不用全做。每天推荐 3 个，跳过不扣任何东西，日子按你的节奏过。秘密分线索→碎片→真相三段，段段有奖励。</p>'+
  '<h3>今日推荐</h3>'+(rec.length?rec.map(t=>quest69Row(t)).join(''):'<p>今天推荐的都跳过了，明天再说。</p>')+
  sec('秘密探秘 · 每人一条线',all.filter(t=>t.cat==='secret'))+
  sec('新手引导 · 前 3 天',all.filter(t=>t.cat==='newbie'))+
  sec('主线',all.filter(t=>t.cat==='main'))+
  sec('关系与生活',all.filter(t=>t.cat==='side'))
}
let quest69Collapsed139=(()=>{try{return localStorage.getItem('quest69Collapsed139')==='1'}catch{return false}})()
function quest69Toggle139(){
 quest69Collapsed139=!quest69Collapsed139
 try{localStorage.setItem('quest69Collapsed139',quest69Collapsed139?'1':'0')}catch{}
 if(document.querySelector('.rose'))lobby()
}
function quest69Card(){
 if(!g?.arc)return ''
 let rec=quest69Recommend(),claim=quest69Claimable().length
 let sec141=[];try{sec141=quest69SecretTasks()}catch{}
 let first=rec[0]
 return '<div class="quest69Wrap91 '+(quest69Collapsed139?'collapsed139':'open')+'"><div class="quest69Open" role="button" tabindex="0" aria-label="打开任务板" onclick="quest69Open141(event)"><span>今日探秘 · 推荐 '+rec.length+' 个'+(claim?' · '+claim+' 份奖励可领':'')+
  (first?'<small>'+esc(first.title)+' — '+esc(first.where)+'</small>':'<small>秘密都探完了，去过自己的日子</small>')+
  '</span><span class="quest69Secret141">'+(sec141.length?'秘密线 '+sec141.length+' 条':'秘密已探完')+'</span><span class="quest69Tag91">任务板</span><button type="button" class="quest69Toggle139" onclick="quest69Toggle139()" aria-expanded="'+(!quest69Collapsed139)+'">'+(quest69Collapsed139?'展开':'收起')+'</button></div>'+
  '<div class="quest69Panel91">'+quest69BoardHTML(quest69Msg91)+'</div></div>'
}
// V141 竖版任务板：按键紧邻玩法说明/结局图鉴行，点击跳出任务页面，右上角叉号关闭回大厅；横版保持右侧常驻可收起
function quest69Portrait141(){return window.matchMedia('(orientation:portrait)').matches}
function quest69Page141(msg){
 quest69Msg91=msg||''
 pop('今日探秘 · 任务板',quest69BoardHTML(quest69Msg91),null,true)
}
function quest69Open141(e){
 if(!quest69Portrait141())return
 if(e&&e.target.closest('.quest69Toggle139'))return
 quest69Page141()
}
function openQuest69(msg){
 quest69Msg91=msg||''
 if(quest69Portrait141()){quest69Page141(msg);return}
 if(document.querySelector('.rose')){lobby();return}
 pop('探秘任务板',quest69BoardHTML(msg)+cityButton('回大厅','lobby()'),null,true)
}
function quest69Skip(id){
 let st=quest69State();if(st)st.skipped[id]=g.t
 openQuest69('已跳过，今天不再推荐它。')
}
function quest69Claim(key){
 let st=quest69State();if(!st||st.claimed[key])return
 let t=quest69All().find(x=>x.id===key)
 if(!t||!t.claimable)return
 st.claimed[key]=g.t
 let got=''
 try{
  if(key.startsWith('sec-'))got=QUEST69_REWARD[t.stage].apply()
  else if(key.startsWith('side-favor-')){post(300,'探秘任务奖励 · 关系');got='¥300'}
  else if(key.startsWith('side-money-'))got=grow(7,1,1)
 }catch{}
 try{save(0,g)}catch{}
 openQuest69('奖励到账：'+(got||t.reward)+'。'+(t.next||''))
}
// 大厅任务区只有一个格位：探秘卡合并首日任务入口，布局不动
if(typeof lobbyQuest44==='function'){
 const q69OrigLobbyQuest=lobbyQuest44
 lobbyQuest44=function(){
  try{return quest69Card()}catch{return q69OrigLobbyQuest()}
 }
}
