// V153 P2 修复层：未读限量聚合/一键已读/朋友圈近3天/经济好感节奏/清洁恢复/一键日常/修罗场降频/工作日历
(function(){
try{const st=document.createElement('style');st.textContent=
'.cal153{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0;font-size:12px}'+
'.cal153 span{padding:2px 7px;border:1px solid #8E4A6355;border-radius:999px;opacity:.75}'+
'.cal153 span.on{background:#8E4A63;color:#FFF6F9;opacity:1}'+
'.cal153 span.rest{opacity:.45}'+
'.readAll153{display:block;width:100%;text-align:left;padding:8px 12px;background:transparent;border:0;color:#E8A0BF;cursor:pointer}';
document.head.appendChild(st)}catch(e){}
// ---------- 朋友圈：只留近3天（自己的保留），每日限量 ----------
function pruneMom153(){
 try{let m=momState();if(!m)return
  m.list=m.list.filter(x=>(x.i<0&&!x.authorCode)||x.day>=g.t-2)
  let today=m.list.filter(x=>x.day===g.t&&(x.i>=0||x.authorCode))
  if(today.length>10){let drop=new Set(today.slice(10).map(x=>x.id));m.list=m.list.filter(x=>!drop.has(x.id))}
 }catch(e){}}
window.pruneMom153=pruneMom153
if(typeof genMoments==='function'){const o=genMoments;genMoments=function(){let r=o();pruneMom153();return r}}
if(typeof momUnread==='function'){const o=momUnread;momUnread=function(){pruneMom153();return Math.min(o(),20)}}
// ---------- 未读：旧消息自动归档已读，徽标聚合封顶 ----------
function archiveOld153(){
 try{Object.values(chatState().convs).forEach(c=>(c.msgs||[]).forEach(m=>{
  if(!m.readByMe&&m.day<g.t-1)m.readByMe=true}))}catch(e){}}
if(typeof chatUnreadTotal==='function'){const o=chatUnreadTotal;chatUnreadTotal=function(){archiveOld153();return o()}}
if(typeof wxBadge==='function'){wxBadge=function(n){return n?'<em class="wxUnread">'+(n>20?'20+':n)+'</em>':''}}
// ---------- 一键已读（微信/朋友圈/短信） ----------
window.readAll153=function(){
 let n=0
 try{Object.values(chatState().convs).forEach(c=>(c.msgs||[]).forEach(m=>{if(!m.readByMe){m.readByMe=true;n++}}))}catch(e){}
 try{pruneMom153();momState().list.forEach(x=>{if(!x.read){x.read=true;n++}})}catch(e){}
 try{(smsState()?.list||[]).forEach(x=>{if(!x.read){x.read=true;n++}})}catch(e){}
 try{save(0,g)}catch(e){}
 if(typeof wechatHome==='function')wechatHome('chat')
 return n}
if(typeof chatListHtml==='function'){const o=chatListHtml;chatListHtml=function(){
 let h=o(),n=0;try{n=chatUnreadTotal()}catch(e){}
 return (n?'<button class="readAll153" onclick="readAll153()">全部已读 · '+n+' 条未读一键清掉</button>':'')+h}}
// 通知聚合：同会话只留最新一条，最多12条
if(typeof phoneCollectNotifications==='function'){const o=phoneCollectNotifications;
 phoneCollectNotifications=function(){let out=o(),seen=new Set()
  return out.filter(x=>{let k=(x.route||'')+':'+(x.arg??'')+':'+(x.title||'')
   if(seen.has(k))return false;seen.add(k);return true}).slice(0,12)}}
// ---------- 好感节奏：单人单日正向封顶，高好感递减 ----------
if(typeof shiftLink==='function'){const o=shiftLink;shiftLink=function(i,f,a,j){
 try{if(f>0&&g?.arc){
  let cur=town().links[i][0]
  if(cur>=95)f=Math.min(f,1);else if(cur>=80)f=Math.ceil(f/2)
  let cap=(typeof spanDays==='function'&&spanDays()<=14)?8:6
  let s=g.arc.favorDay153
  if(!s||s.day!==g.t)s=g.arc.favorDay153={day:g.t,map:{}}
  let used=s.map[i]||0
  f=Math.max(0,Math.min(f,cap-used));s.map[i]=used+f
 }}catch(e){}
 return o(i,f,a,j)}}
// ---------- 清洁恢复 + 一键日常 + 工作日历 ----------
window.shower153=function(){
 try{let v=daily();if(v.clean>=95||v.shower153===g.t)return false
  v.shower153=g.t;adjust25(5,5,35);cityNote('洗澡收拾 · 体力 +5 · 心情 +5 · 清洁 +35');return true}catch(e){return false}}
window.daily153=function(){
 let done=[]
 try{let n=readAll153();if(n)done.push('清掉 '+n+' 条未读')}catch(e){}
 try{if(shower153())done.push('洗澡收拾，清洁恢复')}catch(e){}
 try{if(!resting()&&!town().pending&&g.ap&&typeof dueShift==='function'&&(dueShift()||dueClass29())){
  if(attendance(true,life().student))done.push('已打卡出勤')}}catch(e){}
 try{save(0,g)}catch(e){}
 lobby()
 pop('一键日常','<p>'+(done.length?done.join('；')+'。':'今天没有待处理的日常，安心过剧情。')+'</p>'+cityButton('回大厅','modal.close()'))}
function cal153(){
 try{let wd=(today()-1)%7,labels=['一','二','三','四','五','六','日']
  let cells=labels.map((s,k)=>'<span class="'+(k===wd?'on':k>=5?'rest':'')+'">周'+s+(k>=5?' 休':'')+'</span>').join('')
  let status=!isWeekday()?'今天休息日，不用打卡，兼职照常':life().attend?'今天已出勤':daily().out?'待业中':'今天工作日，记得打卡'
  return '<div class="cal153" aria-label="工作日历">'+cells+'<span>'+status+'</span></div>'}catch(e){return ''}}
window.cal153=cal153
if(typeof dayTools==='function'){const o=dayTools;dayTools=function(){
 let h=o()
 try{if(!resting())h+='<div class="quick25"><button onclick="daily153()">一键日常</button>'+
  (daily().clean<70&&daily().shower153!==g.t?'<button onclick="shower153();lobby()">洗澡 · 清洁 +35</button>':'')+'</div>'+cal153()}catch(e){}
 return h}}
if(typeof vitals==='function'){const o=vitals;vitals=function(){
 let h=o();try{if(daily().clean<60)h+='<small class="notice25">清洁偏低：大厅「洗澡」或回家卫生间可恢复清洁。</small>'}catch(e){}
 return h}}
// ---------- 休息日不打卡（硬守卫） ----------
if(typeof attendance==='function'){const o=attendance;attendance=function(auto,s,resume){
 if(typeof isWeekday==='function'&&!isWeekday())return false
 return o(auto,s,resume)}}
// ---------- 修罗场降频：3天冷却 ----------
if(typeof finishClash==='function'){const o=finishClash;finishClash=function(k){
 try{if(g?.arc)g.arc.clashDay153=g.t}catch(e){}return o(k)}}
if(typeof lobby==='function'){const o=lobby;lobby=function(){
 try{let p=town().pending
  if(p?.clash&&g.arc?.clashDay153&&g.t-g.arc.clashDay153<3){
   delete town().pending;cityNote('修罗场刚散场没几天，这次没人再来堵你。')}}catch(e){}
 return o()}}
})();
