// V152 P1 修复层：任务判定/回信/经济/未知号/地点原因/弹窗栈/文本兜底/头像背景
(function(){
try{
const st=document.createElement('style');st.textContent=
'.callOpts{display:flex;flex-wrap:wrap;gap:8px;max-width:100%;box-sizing:border-box}'+
'.callOpts .way{flex:1 1 100%;min-width:0;white-space:normal;word-break:break-word;text-align:left}'+
'.c55FreeRow{display:flex;gap:8px;max-width:100%;box-sizing:border-box}'+
'.c55FreeRow input{flex:1 1 auto;min-width:0;box-sizing:border-box}'+
'.c55FreeRow button{flex:0 0 auto}'+
'.c55Interrupt{display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-width:100%;box-sizing:border-box}'+
'.iosSmsInput{display:flex;gap:6px;max-width:100%;box-sizing:border-box}'+
'.iosSmsInput input{flex:1 1 auto;min-width:0;box-sizing:border-box}'+
'.iosBubble.mine{margin-left:auto}';document.head.appendChild(st)
}catch(e){}
// ---------- 文本兜底 ----------
function clean152(s){
 if(s==null)return''
 return String(s).replace(/\bundefined\b/g,'').replace(/\bnull\b/g,'')
  .replace(/\{(name|place|item|time|who|n|me|sky|dest|rule|decor|topic)\}/g,'')
  .replace(/\s{2,}/g,' ').trim()}
window.clean152=clean152
if(typeof nameAt==='function'){const o=nameAt;nameAt=function(p,i){let n;try{n=o(p,i)}catch(e){}return clean152(n)||(i===0?'我':'对方')}}
if(typeof chatPush==='function'){const o=chatPush;chatPush=function(key,msg){
 if(msg&&typeof msg.text==='string')msg.text=clean152(msg.text)||msg.text
 if(msg&&msg.name)msg.name=clean152(msg.name)||'对方'
 try{ // 同一人同日连续重复同一句（告白/系统重复推送）只留一条
  let c=chatConv(key),last=(c?.msgs||[]).filter(m=>m.type!=='system').at(-1)
  if(last&&msg.from!=='me'&&msg.type!=='system'&&last.from===msg.from&&last.day===(msg.day??g.t)
   &&clean152(last.text)===clean152(msg.text)&&clean152(msg.text))return last
 }catch(e){}
 return o(key,msg)}}
// ---------- 头像性别绑定 ----------
const MALE152=new Set(['陆谨','许闻','孟迟','爸爸','哥哥','舅舅','表弟'])
if(typeof wxPersonAvatar==='function'){wxPersonAvatar=function(name,cls=''){
 name=clean152(name)||'雾'
 try{
  let fx=typeof fixedNpcByName==='function'?fixedNpcByName(name):null
  if(fx)return '<span class="wxAvatar person '+cls+'" role="img" aria-label="'+esc(name)+'的头像">'+fixedNpcImg(fx)+'</span>'
  let i=town().links.findIndex((_,j)=>nameAt(g,j+1)===name)
  if(i>=0)return '<span class="wxAvatar person '+cls+'" role="img" aria-label="'+esc(name)+'的头像">'+portraitAt(i)+'</span>'
 }catch(e){}
 let h=0;for(const ch of name)h=(h*31+ch.codePointAt(0))>>>0
 let img=MALE152.has(name)?malePic(h%21,'width:100%;height:100%;display:block;border-radius:inherit')
  :pic(h%22,'width:100%;height:100%;display:block;border-radius:inherit')
 return '<span class="wxAvatar person '+cls+'" role="img" aria-label="'+esc(name)+'的头像">'+img+'</span>'}}
// ---------- 任务：回一条消息（私聊/群聊/短信都算，旧档追溯） ----------
function questScan152(){
 try{
  if(g?.t!==1||typeof questState!=='function')return
  let q=questState();if(!q||(q.bits>>1&1))return
  let sent=false
  try{sent=Object.values(chatState().convs).some(c=>(c.msgs||[]).some(m=>m.from==='me'&&m.day===1))}catch(e){}
  if(!sent)try{sent=(smsState()?.list||[]).some(x=>(x.replies||[]).length)}catch(e){}
  if(sent&&typeof questDone==='function')questDone(1)
 }catch(e){}}
window.questScan152=questScan152
if(typeof chatSend==='function'){const o=chatSend;chatSend=function(key,text,opts){
 let r=o(key,text,opts);if(r)try{questDone(1)}catch(e){}return r}}
if(typeof quest69All==='function'){const o=quest69All;quest69All=function(){questScan152();return o()}}
// ---------- 查看回信直达信件页 ----------
window.letter152=function(i){
 let all=typeof messages==='function'?messages():[]
 let items=all.map((m,j)=>({m,j})).filter(x=>x.m.i===i)
 let name=nameAt(g,i+1)
 let body=items.length?items.map(({m,j})=>'<div class="letter"><small>第 '+esc(m.day)+' 天 · '+esc(name)+' 的回信</small><p>'+esc(clean152(m.line))+'</p>'+
   m.options.map((s,k)=>cityButton(clean152(s),'answerCity('+k+','+j+',true)',g.done&&!daily().ward)).join('')+'</div>').join('')
  :'<p>暂时没有待看的回信。往来记录在私聊里。</p>'
 pop(esc(name)+' · 回信',body+cityButton('去私聊','chatRender(\'p'+i+'\')')+cityButton('返回手机','mobile()'),
  typeof score37!=='undefined'?score37.cue('night','远音'):null,true)}
// ---------- 经济：流水标签兜底 ----------
if(typeof post==='function'){const o=post;post=function(amount,label){
 amount=Math.round(Number(amount)||0);label=clean152(label)||'其他收支'
 return o(amount,label)}}
// ---------- 未知号码：合并会话 + 拉黑回收 ----------
function smsBlocked152(){try{return !!smsState()?.blockedUnknown}catch(e){return false}}
window.smsBlock152=function(id){
 let s=smsState(),x=s?.list.find(m=>m.id===id);if(!x)return
 s.blockedUnknown=!s.blockedUnknown
 if(s.blockedUnknown)s.list.forEach(m=>{if(m.from==='未知号码')m.read=true})
 try{save(0,g)}catch(e){}
 smsDetail(id)}
if(typeof genSms==='function'){const o=genSms;genSms=function(){
 let r=o();try{if(smsBlocked152()){let s=smsState();s.list=s.list.filter(x=>x.from!=='未知号码'||x.read)}}catch(e){}return r}}
if(typeof genCalls==='function'){const o=genCalls;genCalls=function(){
 let r=o();try{let s=callState();if(s?.pending?.kind==='unknown'&&smsBlocked152()){s.pending=null;return null}}catch(e){}return r}}
if(typeof c55MaybeInterrupt==='function'){const o=c55MaybeInterrupt;c55MaybeInterrupt=function(p){
 if(p?.kind==='unknown')return;return o(p)}} // 未知号不合并群通话
smsHome=function(){
 let s=smsState();genSms()
 let items=s.list.filter(x=>timeVisible(x.day,x.time)&&(!smsFilter50||!x.read))
 let byFrom=new Map()
 items.forEach(x=>{let e=byFrom.get(x.from)||{last:x,unread:0,count:0};e.last=x;e.count++;if(!x.read)e.unread++;byFrom.set(x.from,e)})
 let rows=[...byFrom.values()].sort((a,b)=>b.last.day-a.last.day||b.last.id-a.last.id).map(({last:x,unread,count})=>
  '<button class="iosSmsRow" data-sms="'+esc(x.from+' '+x.title+' '+x.body)+'" onclick="smsDetail('+x.id+')">'+
  (unread?'<i class="iosUnreadDot"></i>':'')+iosAvatarForName(x.from)+
  '<span class="iosSmsMain"><span class="iosSmsTop"><b>'+esc(x.from)+(count>1?' · '+count+' 条':'')+'</b><small>'+wxTimeLabel(x.day,x.time)+' ›</small></span>'+
  '<span class="iosSmsPreview">'+esc(x.title)+' · '+esc(x.body)+(unread>1?'（'+unread+' 条未读）':'')+'</span></span></button>').join('')
 pop('信息','<div class="iosPage"><div class="iosHead"><button class="iosHeadBtn" onclick="smsFilter50=!smsFilter50;smsHome()">'+(smsFilter50?'全部':'筛选')+'</button><button class="iosHeadBtn" onclick="smsCompose()">编辑</button></div><h2 class="iosBigTitle">信息</h2>'+
 (rows||'<p class="wxEmpty">没有短信。银行、快递与正式通知会发到这里。</p>')+
 '<div class="iosSmsBottom"><input placeholder="搜索" aria-label="搜索短信" oninput="document.querySelectorAll(\'.iosSmsRow\').forEach(el=>el.style.display=el.dataset.sms.includes(this.value)?\'\':\'none\')"><button class="iosCompose" onclick="smsCompose()" aria-label="新建信息">✎</button></div></div>',
 typeof score37!=='undefined'?score37.cue('night','远音'):null,true)}
smsDetail=function(id){
 let s=smsState(),x=s?.list.find(m=>m.id===id);if(!x)return smsHome()
 let thread=s.list.filter(m=>m.from===x.from&&timeVisible(m.day,m.time))
 thread.forEach(m=>m.read=true)
 let unknown=x.from==='未知号码',blocked=smsBlocked152()
 let bubbles=thread.map(m=>'<p class="iosSmsMeta">第 '+m.day+' 天 '+esc(m.time)+'</p><div class="iosBubble">'+esc(m.title)+'<br>'+esc(m.body)+'</div>'+
  (m.replies||[]).map(r=>'<div class="iosBubble mine">'+esc(r)+'</div>').join('')+
  (m.autoReply?'<div class="iosBubble">'+esc(m.autoReply)+'</div>':'')).join('')
 pop(esc(x.from),'<div class="iosPage iosSmsDetail"><div class="iosSmsWho">'+iosAvatarForName(x.from,'big')+'<span class="iosNumPill">'+esc(x.from)+' ›</span></div>'+
  bubbles+
  (unknown?cityButton(blocked?'解除拉黑未知号码':'拉黑未知号码（短信与来电都不再来）','smsBlock152('+x.id+')'):'')+
  (blocked&&unknown?'<p class="wxHint">已拉黑：这个号码的短信和来电都会被拦截。</p>'
   :'<div class="iosSmsInput"><button aria-label="更多">＋</button><input id="smsReplyInput" placeholder="信息" onkeydown="if(event.key===\'Enter\')smsReply('+x.id+')"><button class="iosSend" onclick="smsReply('+x.id+')" aria-label="发送">↑</button></div>')+
  cityButton('返回信息','smsHome()')+'</div>',
  typeof score37!=='undefined'?score37.cue('night','远音'):null,true)}
smsReply=function(id){
 let s=smsState(),x=s?.list.find(m=>m.id===id),el=document.getElementById('smsReplyInput')
 let v=clean152(el?.value||'');if(!x||!v)return
 if(x.from==='未知号码'&&smsBlocked152())return smsDetail(id)
 x.replies??=[];x.replies.push(v)
 x.autoReply=x.from==='未知号码'
  ?(/别|不要|拉黑|滚|别发|别联系/.test(v)?'行，不打扰了。号我留着，你改主意再找我。':'肯回就行。没别的意思，江边那次之后一直想问你过得怎么样。')
  :'（系统号码自动回复）已收到。业务办理请通过官方渠道，勿泄露验证码。'
 try{questDone(1)}catch(e){}
 try{save(0,g)}catch(e){}
 smsDetail(id)}
// ---------- 地点禁用给原因 ----------
if(typeof hours==='function'){hours=function(d){
 let h=g.done?5:5-g.ap
 return d===8&&h<2?'午夜唱片店午后开放 · 17:30 后再来（先用掉 2 点）'
  :d===6&&h>2?'小剧场已收班 · 明天 13:30 前来'
  :d===1&&g.t%7<1?'写字楼连廊周日休息 · 明天再来'
  :d===0&&h===5?'大学图书馆已闭馆 · 明天再来':''}}
function visitedWhy152(d){
 let e=town().book.find(x=>x.day===g.t&&x.d===d);if(!e)return''
 let place=districts[d]?.[1]||'这里'
 return /打工|兼职|轮值|代班|值守|分拣|核销|排班/.test(e.msg||'')
  ?'今天已在'+place+'打过工 · 同地点每天一次，明天再来'
  :'今天已到访'+place+' · 同地点每天一次，明天再来'}
if(typeof blocked==='function'){const o=blocked;blocked=function(d,i){
 let r=o(d,i);return r==='今天已经来过这里'?visitedWhy152(d):r}}
if(typeof reason==='function'){const o=reason;reason=function(d,k){
 let r=o(d,k);return r==='今日已到访'?visitedWhy152(d):r}}
// ---------- 弹窗栈残层 ----------
try{
 const m=document.getElementById('modal')
 if(m)m.addEventListener('close',()=>{try{navReset()}catch(e){}})
}catch(e){}
if(typeof lobby==='function'){const o=lobby;lobby=function(){try{navReset()}catch(e){}return o.apply(this,arguments)}}
if(typeof home==='function'){const o=home;home=function(){try{navReset();const m=document.getElementById('modal');if(m?.open)m.close()}catch(e){}return o.apply(this,arguments)}}
// ---------- 快捷回复兜底：去重/清占位/补足对题 ----------
if(typeof chatQuickReplies==='function'){const o=chatQuickReplies;chatQuickReplies=function(key){
 let out=[];try{out=o(key)||[]}catch(e){}
 out=[...new Set(out.map(x=>clean152(x)).filter(x=>x.length>=3||/[\u{1F300}-\u{1FAFF}]/u.test(x)))]
 if(out.length<6){
  try{
   let c=chatConv(key),last=(c?.msgs||[]).filter(m=>m.from!=='me'&&m.type!=='system').at(-1)
   let name=clean152(last?.name)||'你'
   let topic=clean152(last?.text).replace(/[，。！？!?；;…]+$/,'').slice(-14)||'这件事'
   let extra=['你说的「'+topic+'」，我听进去了。继续说，别停。',
    name+'，这事我们当面聊，屏幕里说不清。',
    '关于「'+topic+'」，我的态度很明确：我站你这边。',
    '别绕弯子。'+topic+'，你到底想让我怎么做？',
    '记下了。'+topic+'这事，见面我们算清楚。',
    '嗯，我在听。'+topic+'后面呢？']
   for(let x of extra){if(out.length>=6)break;if(!out.includes(x))out.push(x)}
  }catch(e){}}
 return out.slice(0,6)}}
// ---------- 朋友圈配图与地点/天气一致 ----------
if(typeof bgMomPost==='function'){const o=bgMomPost;bgMomPost=function(p){
 try{
  let d=districts.findIndex(r=>p.place&&String(p.place).includes(r[1]))
  if(d>=0)p={...p,img:artAt(d)}
  else if(p.img&&typeof ART_RAIN!=='undefined'&&p.img===ART_RAIN&&!/雨/.test(roseClock().sky))
   p={...p,img:artAt(7)}
 }catch(e){}
 return o(p)}}
})();
