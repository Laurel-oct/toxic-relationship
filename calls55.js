// V55 P1 来电通话完整版：忙线/关机/无人接听、横幅+全屏铃声震动、
// 通话选项+自由输入、群语音/视频、第三方打断、深夜/醉酒/分手后/未知号码、
// 拒接重拨或留言短信、通话记录与语音留言文字回放。
// 复用 calls.js 对白池与结算；数值只由本地规则控制，不耗活动点。
Object.assign(callKindLabel,{unknown:'未知号码',drunk:'醉酒来电',late:'深夜来电',
 breakup:'分手后来电',group:'群语音通话',video:'视频通话',groupVideo:'群视频通话'})
function c55State(){
 if(!g?.arc)return null
 let s=g.arc.calls55&&typeof g.arc.calls55==='object'?g.arc.calls55:{}
 s.vm=Array.isArray(s.vm)?s.vm:[]
 s.seq=Number.isFinite(s.seq)?s.seq:0
 s.specialDay=Number.isFinite(s.specialDay)?s.specialDay:0
 s.redialDay=s.redialDay&&typeof s.redialDay==='object'?s.redialDay:{}
 g.arc.calls55=s
 return s}
function c55Seed(...ns){return dynSeed(ns.reduce((a,n,k)=>a+(Number(n)||0)*(k+3)*7919,(g.arc?.seed||7)*104729+g.t*1299709))}
// 纯函数：按作息状态决定拨打结果（桩件可测）
// pres: {label,busy,online}；cold/fatigue/seed 决定无人接听概率
function c55Outcome(pres,cold,fatigue,seed){
 // V150 深夜离线不再 100% 关机：关机 35% / 无人接听 35% / 被吵醒接听 30%
 if(pres&&(pres.online===false||/离线|补觉|休息|还没起/.test(pres.label||'')))
  return seed<.35?'off':seed<.7?'noanswer':'answered'
 if(pres&&pres.busy)return seed<.72?'busy':'answered'
 if(fatigue>=85)return seed<.65?'noanswer':'answered'
 if(cold)return seed<.55?'noanswer':'answered'
 return seed<.12?'noanswer':'answered'}
function c55Presence(i){
 try{return bgMainPresence(i)}catch{return chatPresence(i)}}
function c55Name(p){
 if(!p)return'未知号码'
 if(p.kind==='unknown'||p.i==null||p.i<0)return p.name||'未知号码'
 if(p.members)return p.title||'群通话'
 return nameAt(g,p.i+1)}
function c55Avatar(p,cls=''){
 if(p?.members)return '<span class="c55GroupAvatars">'+p.members.slice(0,4).map(m=>
  '<span class="c55MiniAvatar">'+(m.i!=null?portraitAt(m.i):wxPersonAvatar(m.name))+'</span>').join('')+'</span>'
 if(!p||p.kind==='unknown'||p.i==null||p.i<0)return iosSilhouette(cls)
 return '<span class="iosAvatar '+cls+'">'+portraitAt(p.i)+'</span>'}
function c55Head(p,sub){
 return '<div class="callHead"><div class="callAvatar c55CallAvatar">'+c55Avatar(p)+'</div>'+
  '<div class="callWho"><h2>'+esc(c55Name(p))+'</h2><small>'+esc(sub)+'</small></div></div>'}
function c55Sms(from,title,body){
 try{let s=smsState();if(!s)return
  s.list.push({id:++s.seq,key:'c55:'+g.t+':'+(++c55State().seq),day:g.t,
   time:roseClock().time,from,title,body,read:false})
  s.list=s.list.slice(-160)}catch{}}
function c55Vm(p,text,dur){
 let s=c55State();if(!s)return null
 let v={id:++s.seq,i:p.i??-1,name:c55Name(p),kind:p.kind,day:g.t,
  time:roseClock().time,text,dur:dur||12,read:false}
 s.vm.unshift(v);s.vm=s.vm.slice(0,40);return v}
function c55VmText(p){
 const pool={
  need:'刚拨过去，就想确认你还在。看见回个字。',
  jealous:'不接电话更让人发疯，回一句，哪怕是敷衍。',
  night:'没接上，那就记一笔：晚安，明早算账。',
  ex:'号没换，试着拨了。不回也行，就当借个声。',
  cold:'……打错了。骗你的，回不回随你。',
  drunk:'喝多了，话有点沉。别嫌烦，就想听你开口。',
  late:'吵到你了，睡不着，满脑子都是你。',
  breakup:'散场后头一回拨，不求复合，补句实话。',
  unknown:'江边见过那位，号码没换，方便回个线吗？',
  dial:'刚没接通，看到回个信，不急。'}
 return pool[p.kind]||pool.dial}
// ---------- 特殊来电生成（深夜/醉酒/分手后/未知） ----------
const c55OrigGenCalls=genCalls;
genCalls=function(){
 let r=c55OrigGenCalls()
 try{
  let s=callState(),st=c55State()
  if(!s||s.pending||!g.t||g.t<2)return r
  if(g.t-st.specialDay<3)return r
  if(c55Seed(55,1)>.42)return r
  let links=town().links,partner=g.arc.partner,ex=g.arc.exMan
  let cands=[]
  if(ex&&ex.i>=0&&!ex.cut)cands.push({i:ex.i,kind:c55Seed(55,2)<.5?'drunk':'breakup',time:'22:30'})
  if(partner>=0&&links[partner][0]>=55)cands.push({i:partner,kind:'late',time:'22:30'})
  let needy=g.arc.roles.findIndex((x,i)=>x.male&&x.need>=65&&!isCold(i))
  if(needy>=0)cands.push({i:needy,kind:'drunk',time:'22:30'})
  cands.push({i:-1,kind:'unknown',name:'未知号码',time:'20:00'})
  let c=cands[Math.floor(c55Seed(55,3)*cands.length)]
  st.specialDay=g.t
  s.pending={i:c.i,kind:c.kind,name:c.name,day:g.t,time:c.time,
   set:c.i>=0?callPick(dialKind(c.i),c.i):0,stage:0,dir:'in',fx:[0,0,0,0,0],special55:true}
  cityNote(callKindLabel[c.kind]+' · '+(c.i>=0?nameAt(g,c.i+1):'未知号码')+' 打来电话',c.i)
  return s.pending
 }catch{return r}};
// ---------- 铃声震动模拟 ----------
let c55RingTimer=null,c55Audio=null
function c55RingStart(){
 c55RingStop()
 try{navigator.vibrate?.([220,120,220,120,420])}catch{}
 const beep=()=>{
  try{
   c55Audio??=new (window.AudioContext||window.webkitAudioContext)()
   if(c55Audio.state==='suspended')c55Audio.resume()
   let o=c55Audio.createOscillator(),gn=c55Audio.createGain()
   o.type='sine';o.frequency.value=880
   gn.gain.setValueAtTime(.0001,c55Audio.currentTime)
   gn.gain.exponentialRampToValueAtTime(.06,c55Audio.currentTime+.04)
   gn.gain.exponentialRampToValueAtTime(.0001,c55Audio.currentTime+.7)
   o.connect(gn).connect(c55Audio.destination);o.start();o.stop(c55Audio.currentTime+.75)
  }catch{}
  try{navigator.vibrate?.([180,100,180])}catch{}}
 beep();c55RingTimer=setInterval(beep,2400)}
function c55RingStop(){
 if(c55RingTimer)clearInterval(c55RingTimer);c55RingTimer=null
 try{navigator.vibrate?.(0)}catch{}}
// ---------- 来电：先横幅，后全屏滑动接听 ----------
incomingCall=function(){
 let s=callState();if(!s?.pending)return
 let p=s.pending;s.shownDay=g.t
 phoneDismissBanners()
 let old=document.getElementById('c55Banner');old?.remove()
 let box=document.createElement('div');box.id='c55Banner';box.className='c55Banner'
 box.innerHTML='<button class="c55BannerMain" onclick="c55ExpandCall()">'+c55Avatar(p)+
  '<span class="c55BannerText"><b>'+esc(c55Name(p))+'</b><small>'+esc(callKindLabel[p.kind]||'来电')+
  ' · 第 '+p.day+' 天 '+p.time+' · 点开全屏</small></span><span class="c55RingDots"><i></i><i></i><i></i></span></button>'+
  '<button class="c55BannerBtn decline" onclick="hangCall()" aria-label="拒接">✕</button>'+
  '<button class="c55BannerBtn accept" onclick="answerCall()" aria-label="接听">'+callPhoneSvg+'</button>'
 document.body.append(box)
 c55RingStart()}
function c55ExpandCall(){
 let s=callState();if(!s?.pending)return
 document.getElementById('c55Banner')?.remove()
 let p=s.pending
 pop('来电','<section class="iphoneCall incoming c55Incoming">'+
  c55Head(p,'第 '+p.day+' 天 · '+p.time+' · '+(callKindLabel[p.kind]||'来电'))+
  '<p class="callState">正在呼叫你……<span class="c55RingDots"><i></i><i></i><i></i></span></p><div class="callSpacer"></div>'+
  '<div class="callMinor"><button onclick="hangCall()">拒接</button><button onclick="laterCall()">稍后回拨</button></div>'+
  '<div class="slideAnswer" id="slideAnswer"><button class="slideKnob" id="slideKnob" aria-label="滑动或点击接听" onclick="if(!this.dataset.answered)answerCall()">'+callPhoneSvg+'</button><span>滑动来接听</span></div></section>',
  score37.cue('night','远音'),true)
 initSlideAnswer()}
// ---------- 通话中：选项 + 自由输入 + 视频/群通话 ----------
function c55PoolKind(p){
 if(p.members)return'dial'
 if(p.kind==='unknown')return'dial'
 if(['drunk','late','breakup'].includes(p.kind))return p.i>=0?dialKind(p.i):'dial'
 return p.kind}
function c55Opening(p){
 if(p.members)return '频道一接通，'+p.members.map(m=>m.name).join('、')+' 立刻炸开，抢着往你耳边递话。'
 if(p.kind==='unknown')return '（陌生来电）江边那次之后，还认得出这把嗓子吗？'
 if(p.kind==='drunk')return '（醉酒来电）别挂……酒劲上来了，有些话憋不住。'
 if(p.kind==='late')return '（深夜来电）还没断电？就想听你应一声。'
 if(p.kind==='breakup')return '（分手后来电）不是纠缠，旧账总得留个尾音。'
 return callPools[c55PoolKind(p)][p.set].o}
function c55TranscriptHtml(p){
 return (p.transcript||[]).map(l=>'<p class="c55Line '+(l.me?'me':'')+'"><b>'+
  esc(l.me?(g.me||'我'):l.name)+'：</b>'+esc(l.text)+'</p>').join('')}
function c55VideoHtml(p){
 if(p.mode!=='video'&&p.mode!=='groupVideo')return''
 let main=p.members?p.members[0]:p
 return '<div class="c55Video"><div class="c55VideoMain">'+
  (main.i!=null&&main.i>=0?portraitAt(main.i):c55Avatar(main))+
  '<span class="c55VideoName">'+esc(p.members?main.name:c55Name(p))+'</span></div>'+
  '<div class="c55VideoSelf">'+protagonistAvatar()+'<span>我</span></div>'+
  (p.members&&p.members.length>1?'<div class="c55VideoGrid">'+p.members.slice(1).map(m=>
   '<span class="c55VideoCell">'+(m.i!=null?portraitAt(m.i):wxPersonAvatar(m.name))+
   '<small>'+esc(m.name)+'</small></span>').join('')+'</div>':'')+'</div>'}
callTalk=function(p){
 if(!p)return
 let name=c55Name(p),kind=c55PoolKind(p),set=callPools[kind][p.set]
 if(p.stage>=3)return c55Finish(p,set)
 p.transcript??=[]
 if(!p.transcript.length)p.transcript.push({name,text:c55Opening(p)})
 let round=p.stage<2?set.r[p.stage]:[]
 let interrupt=p.interrupt&&!p.interruptDone?
  '<div class="c55Interrupt"><span>'+esc(p.interrupt.name)+' 正在呼入……</span>'+
  '<button onclick="c55InterruptChoice(\'ignore\')">忽略</button>'+
  '<button onclick="c55InterruptChoice(\'switch\')">切换</button>'+
  '<button onclick="c55InterruptChoice(\'merge\')">合并群通话</button></div>':''
 pop('通话 · '+esc(name),'<section class="iphoneCall talking c55Talking">'+
  c55Head(p,(callKindLabel[p.kind]||'通话')+' · 通话中 '+callTimer(p))+
  c55VideoHtml(p)+interrupt+
  '<div class="callBubble c55Bubble">'+c55TranscriptHtml(p)+'</div>'+
  '<div class="callOpts">'+round.map((o,k)=>cityButton(o[0],'callChoose('+k+')')).join('')+
  (p.stage>=2?cityButton('说完最后一句，挂断','c55FinishCall()'):'')+'</div>'+
  '<div class="c55FreeRow"><input id="c55FreeInput" maxlength="200" placeholder="自由输入回复…" aria-label="通话自由输入" '+
  'onkeydown="if(event.key===\'Enter\')c55FreeSend()"><button onclick="c55FreeSend()">说</button></div>'+
  '<div class="hangWrap"><button class="hangBtn" aria-label="挂断电话" onclick="hangCall(true)">'+callPhoneSvg+'</button><small>挂断</small></div></section>',
  score37.cue('night','远音'),true)
 let b=document.querySelector('.c55Bubble');if(b)b.scrollTop=b.scrollHeight}
callChoose=function(k){
 let s=callState(),p=s?.active;if(!p)return
 let set=callPools[c55PoolKind(p)][p.set],opt=set.r[p.stage]?.[k];if(!opt)return
 opt[2].forEach((v,j)=>p.fx[j]+=v)
 p.transcript??=[]
 p.transcript.push({me:true,text:opt[0].replace(/^[「『]|[」』]$/g,'')})
 p.transcript.push({name:c55Name(p),text:opt[1]})
 if(p.members){let m=p.members[1]||p.members[0]
  p.transcript.push({name:m.name,text:'站队了，你们接着掰扯，我听着。'})}
 p.stage++
 c55MaybeInterrupt(p)
 callTalk(p)}
function c55FreeSend(){
 let s=callState(),p=s?.active,el=document.getElementById('c55FreeInput')
 let text=(el?.value||'').trim();if(!p||!text)return
 p.transcript??=[];p.transcript.push({me:true,text})
 let intent=chatIntent(text),reply
 if(p.kind==='unknown')reply=intent==='refuse'?'行，不打扰。号留着，哪天改主意再拨。':'肯搭理就行，没别的意思，再听两句。'
 else if(p.members)reply=intent==='invite'?'收到！时间地点丢群里，准时到场。':'听见了，就这么定，谁反悔谁请客。'
 else if(p.i>=0){let lines=chatReplyLines(p.i,intent,text);reply=lines[0]}
 else reply='在听，接着说。'
 p.transcript.push({name:c55Name(p),text:reply})
 if(p.members&&p.members[1])p.transcript.push({name:p.members[1].name,
  text:intent==='fun'?'行了行了，你俩这戏码我憋笑憋伤了。':'附议，楼上这局我押了。'})
 if(p.i>=0&&p.fx){let map={care:[1,0,0,1,0],apology:[1,0,-2,2,0],refuse:[-1,0,2,-1,1],
  invite:[1,1,0,0,0],flirt:[1,2,0,0,1],question:[0,0,1,0,0],sad:[1,0,0,1,0]}
  ;(map[intent]||[0,0,0,0,0]).forEach((v,j)=>p.fx[j]+=v)}
 if(p.stage<3)p.stage++
 c55MaybeInterrupt(p)
 callTalk(p)}
function c55MaybeInterrupt(p){
 if(p.interrupt||p.interruptDone||p.members||p.stage!==1)return
 if(c55Seed(66,p.i||0)>.45)return
 let others=g.arc.roles.map((r,i)=>i).filter(i=>i!==p.i&&g.arc.roles[i].male)
 if(!others.length)return
 let i=others[Math.floor(c55Seed(67)*others.length)]
 p.interrupt={i,name:nameAt(g,i+1)}}
function c55InterruptChoice(choice){
 let s=callState(),p=s?.active;if(!p?.interrupt)return
 let other=p.interrupt;p.interruptDone=true;p.interrupt=null
 if(choice==='ignore'){p.transcript.push({name:c55Name(p),text:'刚那通没接？……挺好，算你偏心。'})
  c55Vm({i:other.i,kind:'dial'},'刚才占线，忙完回话，不催。',9);callTalk(p);return}
 if(choice==='merge'){
  p.members=[{i:p.i,name:c55Name(p)},{i:other.i,name:other.name}]
  p.title='群通话';p.kind=p.mode==='video'?'groupVideo':'group'
  p.transcript.push({name:other.name,text:'怎么并线了？行吧，你们聊，我旁听。'})
  callTalk(p);return}
 // switch：先礼貌结束当前，再接第三方
 let set=callPools[c55PoolKind(p)][p.set]
 c55Settle(p,set,'切换通话')
 let np={i:other.i,kind:dialKind(other.i),day:g.t,time:roseClock().time,
  set:callPick(dialKind(other.i),other.i),stage:0,dir:'in',fx:[0,0,0,0,0],startedAt:Date.now()}
 s.active=np;callTalk(np)}
function c55Settle(p,set,dirLabel){
 let s=callState()
 if(s.pending===p)s.pending=null
 if(s.active===p)s.active=null
 callRecord(p.i??-1,p.kind,dirLabel||(p.dir==='out'?'拨出':'已接'),p.day,p.time)
 let notes=[]
 if(p.i!=null&&p.i>=0){
  notes=callFx(p.i,p.fx||[0,0,0,0,0])
  tagMemory(p.i,'call','第 '+p.day+' 天'+(callKindLabel[p.kind]||'通话')+'，你们聊了很久',
   ['ex','need','drunk','breakup'].includes(p.kind)?2:1)
  if(set)recordChat(p.i,set.o,'（通话）',set.e)}
 if(p.members)p.members.forEach(m=>{if(m.i!=null)tagMemory(m.i,'call','你们打了一通群通话',1)})
 cityNote((callKindLabel[p.kind]||'通话')+' · '+c55Name(p)+(set?'\n'+set.e:'')+
  (notes.length?'\n'+notes.join('　'):''),p.i??-1)
 return notes}
function c55Finish(p,set){
 c55RingStop()
 let notes=c55Settle(p,set)
 lobby()
 pop('通话结束','<p>'+esc(set?set.e:'通话结束。')+'</p>'+
  (notes.length?'<p>'+esc(notes.join('　'))+'</p>':'')+
  (p.i>=0?cityButton('查看私信','thread('+p.i+')'):'')+
  cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
function c55FinishCall(){
 let s=callState(),p=s?.active;if(!p)return
 c55Finish(p,callPools[c55PoolKind(p)][p.set])}
finishCall=c55Finish;
// ---------- 接听 / 拒接 / 稍后 ----------
answerCall=function(){
 let s=callState();if(!s?.pending)return
 if(!callEffort())return
 c55RingStop();document.getElementById('c55Banner')?.remove()
 s.active=s.pending;s.active.startedAt=Date.now();callTalk(s.active)}
hangCall=function(mid){
 let s=callState(),p=s?.active||s?.pending;if(!p)return
 c55RingStop();document.getElementById('c55Banner')?.remove()
 let wasActive=s.active===p
 s.active=null;if(s.pending===p)s.pending=null
 let notes=[]
 if(p.i!=null&&p.i>=0){
  notes=callFx(p.i,[-1,0,2,0,2])
  tagMemory(p.i,'callHang',mid?'通话说到一半，你挂了他的电话':'他打来电话，你直接挂断了',2)}
 s.missed.unshift({i:p.i??-1,kind:p.kind,day:p.day,time:p.time,name:p.name})
 s.missed=s.missed.slice(0,20)
 callRecord(p.i??-1,p.kind,wasActive?'已挂断':'已拒接',p.day,p.time)
 // 拒接后按关系重拨或留言短信
 let follow=''
 if(!wasActive&&p.i!=null&&p.i>=0){
  let l=town().links[p.i],r=g.arc.roles[p.i],st=c55State()
  let strong=l[0]>=60||r.need>=60||g.arc.partner===p.i
  if(strong&&st.redialDay[p.i]!==g.t){
   st.redialDay[p.i]=g.t
   follow='没死心，隔一阵又把线拨了回来。'
   setTimeout(()=>{let ss=callState()
    if(ss&&!ss.pending&&!ss.active&&g?.arc){
     ss.pending={i:p.i,kind:p.kind,day:g.t,time:roseClock().time,
      set:callPick(c55PoolKind(p),p.i),stage:0,dir:'in',fx:[0,0,0,0,0],redial55:true}
     ss.shownDay=0;incomingCall()}},9000)}
  else{
   c55Vm(p,c55VmText(p),14)
   c55Sms(nameAt(g,p.i+1),'留言短信','「没接上，留了语音，有空听。——'+nameAt(g,p.i+1)+'」')
   follow='丢了条语音留言，又补来一封短信。'}}
 else if(!wasActive){c55Vm(p,c55VmText(p),11);follow='对方留了语音。'}
 cityNote('挂断电话 · '+c55Name(p)+(notes.length?'\n'+notes.join('　'):''),p.i??-1)
 phoneSave();lobby()
 pop('已挂断','<p>忙音接起，听筒那头多半还握着机子发愣。</p>'+
  (follow?'<p>'+esc(follow)+'</p>':'')+
  (notes.length?'<p>'+esc(notes.join('　'))+'</p>':'')+
  (p.i>=0?cityButton('回拨给他','dialCall('+p.i+')'):'')+
  cityButton('查看语音留言',"callCenter('vm')")+
  cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
laterCall=function(){
 let s=callState(),p=s?.pending;if(!p)return
 c55RingStop();document.getElementById('c55Banner')?.remove()
 s.pending=null
 s.missed.unshift({i:p.i??-1,kind:p.kind,day:p.day,time:p.time,name:p.name})
 s.missed=s.missed.slice(0,20);callRecord(p.i??-1,p.kind,'未接',p.day,p.time)
 c55Vm(p,c55VmText(p),13)
 cityNote('稍后回拨 · '+c55Name(p)+' 的来电进了未接列表，留了语音留言',p.i??-1)
 phoneSave();mobile()};
// ---------- 主动拨打：忙线/关机/无人接听/视频 ----------
function c55CallingScreen(p,label){
 pop('通话 · '+esc(c55Name(p)),'<section class="iphoneCall incoming c55Incoming">'+
  c55Head(p,(callKindLabel[p.kind]||'通话'))+
  '<p class="callState">'+esc(label)+'<span class="c55RingDots"><i></i><i></i><i></i></span></p><div class="callSpacer"></div>'+
  '<div class="hangWrap"><button class="hangBtn" aria-label="取消拨打" onclick="c55CancelDial()">'+callPhoneSvg+'</button><small>取消</small></div></section>',
  score37.cue('night','远音'),true)}
let c55DialTimer=null
function c55CancelDial(){
 if(c55DialTimer)clearTimeout(c55DialTimer);c55DialTimer=null;c55RingStop()
 lobby();pop('已取消','<p>你掐断了拨号。</p>'+cityButton('返回手机','mobile()'),
  score37.cue('night','远音'),true)}
function c55DialOutcome(p,outcome,pres){
 let s=callState()
 if(outcome==='answered'){s.active=p;p.startedAt=Date.now();callTalk(p);return}
 const labels={busy:'对方正在通话中',off:'对方已关机',noanswer:'无人接听'}
 callRecord(p.i,p.kind,labels[outcome])
 cityNote('拨打 · '+c55Name(p)+' '+labels[outcome]+(pres?'（'+pres.label+' · '+(pres.place||'')+'）':''),p.i)
 // 对方稍后短信说明
 if(outcome==='busy')c55Sms(c55Name(p),'短信','「刚在通话，忙完回你。——'+c55Name(p)+'」')
 if(outcome==='off')c55Sms('雾川通信','来电提醒','对方已关机，恢复信号后将收到你的未接提醒。')
 lobby()
 pop(labels[outcome],'<section class="iphoneCall incoming c55Incoming">'+c55Head(p,labels[outcome])+
  '<p class="callState">'+esc(outcome==='busy'?'线路正忙，响了两声便掐断。':
   outcome==='off'?'冷冰冰的提示音：您拨打的用户已关机。':
   '响到超时自动挂断，对面大概盯了半天没敢接。')+'</p><div class="callSpacer"></div>'+
  '<div class="c55FreeRow"><input id="c55VmInput" maxlength="120" placeholder="留一句语音留言…" aria-label="语音留言">'+
  '<button onclick="c55LeaveVm('+p.i+',\''+p.kind+'\')">留言</button></div>'+
  '<div class="callMinor"><button onclick="dialCall('+p.i+',null,\'redial\')">重拨</button>'+
  '<button onclick="mobile()">返回手机</button></div></section>',
  score37.cue('night','远音'),true)}
function c55LeaveVm(i,kind){
 let el=document.getElementById('c55VmInput'),text=(el?.value||'').trim()
 if(!text)return
 c55Sms(nameAt(g,i+1),'语音留言','「'+text+'」——留言已存，对方上线即听。')
 phoneSave();lobby()
 pop('留言已送达','<p>留言存好了，他听见就知道你来过。</p>'+
  cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
dialCall=function(i,missedIdx,mode){
 let s=callState();if(!s)return
 if(mode!=='redial'&&missedIdx==null&&!s.missed.some(m=>m.i===i)&&!canRing(i)){if(town().pending)return encounter();callBlockedPop(i);return}
 let kind=mode==='video'?'video':dialKind(i)
 let pres=c55Presence(i)
 let outcome=c55Outcome(pres,isCold(i),emoOf(i).fatigue,c55Seed(71,i,slotNow(),(s.history?.length||0)*13+(s.missed?.length||0))) // 种子带通话记录数，重拨结果会变
 if(!callEffort())return
 let z=town();(z.calls??={})[i]=today()
 if(missedIdx!=null&&s.missed[missedIdx]?.i===i)s.missed.splice(missedIdx,1)
 let p={i,kind,mode:mode||'voice',day:g.t,time:roseClock().time,
  set:callPick(dialKind(i),i),stage:0,dir:'out',fx:[0,0,0,0,0]}
 c55CallingScreen(p,'正在呼叫')
 c55RingStart()
 let wait=chatPace()==='fast'?700:chatPace()==='immersive'?4200:2200
 c55DialTimer=setTimeout(()=>{c55DialTimer=null;c55RingStop();c55DialOutcome(p,outcome,pres)},wait)}
function videoCall(i){dialCall(i,null,'video')}
// ---------- 群通话邀请 ----------
function c55GroupCall(key,mode){
 let members=chatGroupMembers(key).slice(0,6)
 if(!members.length)return
 if(!callEffort())return
 let title=chatGroupTitle(key)
 let p={i:members[0].i??-1,kind:mode==='video'?'groupVideo':'group',mode:mode||'voice',
  title,members,day:g.t,time:roseClock().time,set:0,stage:0,dir:'out',fx:[0,0,0,0,0]}
 c55CallingScreen(p,'正在邀请 '+members.map(m=>m.name).join('、'))
 c55RingStart()
 let wait=chatPace()==='fast'?700:2400
 c55DialTimer=setTimeout(()=>{c55DialTimer=null;c55RingStop()
  // 忙碌成员不加入，其余加入
  p.members=members.filter(m=>m.i==null||c55Outcome(c55Presence(m.i),false,emoOf(m.i).fatigue,c55Seed(72,m.i))==='answered')
  if(!p.members.length)p.members=members.slice(0,2)
  callState().active=p;p.startedAt=Date.now();callTalk(p)},wait)}
// 聊天更多面板：私聊视频、群语音/群视频入口
const c55OrigMorePanel=chatMorePanel;
chatMorePanel=function(key){
 c55OrigMorePanel(key)
 let grid=document.querySelector('#chatMorePanel .chatMoreGrid');if(!grid)return
 if(chatIsGroup(key))grid.insertAdjacentHTML('beforeend',
  '<button onclick="c55GroupCall(\''+key+'\',\'voice\')">群语音</button>'+
  '<button onclick="c55GroupCall(\''+key+'\',\'video\')">群视频</button>')
 else if(key.startsWith('p'))grid.insertAdjacentHTML('beforeend',
  '<button onclick="videoCall('+key.slice(1)+')">视频通话</button>')};
// 未接列表/记录里未知号码显示剪影与名字（callCenter 已按 i 取名，补丁修正）
const c55OrigCallCenter=callCenter;
callCenter=function(tab='recent',filter='all'){
 c55OrigCallCenter(tab,filter)
 // 语音留言页：真实留言文字回放
 if(tab==='vm'){
  let st=c55State(),vms=(st?.vm||[]).filter(v=>timeVisible(v.day,v.time))
  let page=document.querySelector('.iosCallPage');if(!page)return
  let tabs=page.querySelector('.iosCallTabs')
  page.querySelectorAll('.iosCallRow,.wxEmpty').forEach(el=>el.remove())
  let html=vms.length?vms.map(v=>
   '<button class="iosCallRow" onclick="c55PlayVm('+v.id+')">'+
   (v.i>=0?'<span class="iosAvatar">'+portraitAt(v.i)+'</span>':iosSilhouette())+
   '<span class="iosSmsMain"><b>'+esc(v.name)+'</b><span class="iosSmsPreview">“'+esc(v.text)+'” · 0:'+
   String(v.dur).padStart(2,'0')+(v.read?'':' · 未听')+'</span></span><small>第'+v.day+'天 '+v.time+'</small><span class="iosInfo">▶</span></button>').join('')
   :'<p class="wxEmpty">没有语音留言。未接、拒接或对方关机时的留言会留在这里。</p>'
  if(tabs)tabs.insertAdjacentHTML('beforebegin',html)}}
function c55PlayVm(id){
 let st=c55State(),v=st?.vm.find(x=>x.id===id);if(!v)return
 v.read=true;phoneSave()
 pop('语音留言','<div class="iosPage iosCallDetail">'+
  (v.i>=0?'<span class="iosAvatar huge">'+portraitAt(v.i)+'</span>':iosSilhouette('huge'))+
  '<h2>'+esc(v.name)+'</h2><p class="wxHint">第 '+v.day+' 天 '+v.time+' · '+(callKindLabel[v.kind]||'留言')+
  ' · 时长 0:'+String(v.dur).padStart(2,'0')+'</p>'+
  '<div class="iosNoteCard"><b>留言文字</b><p>“'+esc(v.text)+'”</p></div>'+
  (v.i>=0?cityButton('回拨','dialCall('+v.i+')'):'')+
  cityButton('返回语音留言',"callCenter('vm')")+'</div>',score37.cue('night','远音'),true)}
