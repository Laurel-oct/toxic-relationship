// 沉浸式手机批次 1：手机外壳、锁屏、桌面、App 容器、通知中心与横幅。
// 现有功能继续走原函数结算；手机打开时，pop() 改渲染到手机 App 容器内。
let phoneOpen=false,phoneView='desktop',phoneStack=[],phoneCurrent=null,phoneCurrentAppId=null
let phoneNotifList=[],phoneBannerList=[],phoneBannerTimers=[],phoneInLobby=false
const phoneOrigPop=pop,phoneOrigCloseModal=closeModal,phoneOrigMobile=mobile,phoneOrigHome=home,phoneOrigLobby=lobby,phoneOrigScreen=screen,phoneOrigEncounter=encounter
const phoneIcons={
 messages:'<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
 phone:'<path d="M7 3h3l2 5-2.5 1.5a12 12 0 0 0 5 5L16 12l5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 5 5a2 2 0 0 1 2-2z"/>',
 moments:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 4v3M12 17v3M4 12h3M17 12h3"/>',
 group:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c0-3 2.7-5 6-5s6 2 6 5M15.5 15.5c2.8.2 5 2 5 4.5"/>',
 contacts:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 city:'<path d="M4 21V8h6v13M10 21V4h7v17M17 21v-9h3v9M2 21h20M7 11h.01M7 15h.01M13.5 8h.01M13.5 12h.01M13.5 16h.01"/>',
 album:'<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m5 19 5-5 3 3 3-4 3 6"/>',
 memo:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v5h4M9 12h7M9 16h5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M16 12h5v4h-5a2 2 0 0 1 0-4zM6 6V5a2 2 0 0 1 2-2h9"/>',
 map:'<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
 jobs:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3v2M3 13h18"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
 radio:'<circle cx="12" cy="12" r="2"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9M4.8 4.8a10.2 10.2 0 0 0 0 14.4M19.2 4.8a10.2 10.2 0 0 1 0 14.4"/>',
 network:'<circle cx="6" cy="6" r="3"/><circle cx="18" cy="8" r="3"/><circle cx="12" cy="18" r="3"/><path d="m8.5 7.5 6.5.3M7.5 8.7l3 6.3M16.5 10.5l-3 5"/>',
 agenda:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
 bag:'<path d="M5 8h14l1 13H4z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
 hospital:'<path d="M12 3v18M3 12h18"/><rect x="4" y="4" width="16" height="16" rx="4"/>',
 shop:'<path d="M4 7h16l-1.5 12h-13z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
 training:'<path d="M12 3l1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
 night:'<path d="M20 15.5A8.5 8.5 0 1 1 8.5 4a7 7 0 0 0 11.5 11.5z"/>'
}
const phoneAppDefs=[
 ['messages','消息','#35c759,#128c4a'],['phone','电话','#34c759,#0a7d3b'],['moments','朋友圈','#f59e0b,#d9466f'],['group','群聊','#38bdf8,#2563eb'],
 ['contacts','通讯录','#8b5cf6,#5b21b6'],['city','城市动态','#64748b,#1e293b'],['album','相册','#f8fafc,#cbd5e1'],['memo','备忘录','#fde68a,#f59e0b'],
 ['calendar','日历','#ffffff,#fecdd3'],['mail','邮箱','#60a5fa,#1d4ed8'],['wallet','钱包','#111827,#722337'],['map','地图','#86efac,#15803d'],
 ['jobs','招聘','#fb923c,#c2410c'],['settings','设置','#9ca3af,#4b5563'],['radio','午夜电台','#312e81,#7c3aed'],['network','感情关系','#f472b6,#9d174d'],
 ['agenda','今日行程','#2dd4bf,#0f766e'],['bag','背包','#a16207,#713f12'],['hospital','医院','#f8fafc,#fda4af'],['shop','雾川百货','#e11d48,#722337'],
 ['training','成长商店','#c084fc,#6d28d9'],['night','晚安问候','#1e3a8a,#0f172a']
]
function phoneState(){
 if(!g?.arc)return null
 let p=g.arc.phone&&typeof g.arc.phone==='object'?g.arc.phone:{}
 p.lastLockDay=Number.isFinite(p.lastLockDay)?p.lastLockDay:0
 p.bannerInit=!!p.bannerInit
 p.bannerKeys=Array.isArray(p.bannerKeys)?p.bannerKeys.slice(-200):[]
 p.prefs=p.prefs&&typeof p.prefs==='object'?p.prefs:{}
 if(!['cover','rain','dark'].includes(p.prefs.wallpaper))p.prefs.wallpaper='cover'
 if(typeof p.prefs.notify!=='boolean')p.prefs.notify=true
 if(typeof p.prefs.dnd!=='boolean')p.prefs.dnd=false
 if(!['immersive','standard','fast'].includes(p.prefs.pace))p.prefs.pace='standard'
 g.arc.phone=p
 return p
}
function phoneSave(){try{save(0,g)}catch{}}
function phoneHash(s){let h=0;for(let i=0;i<String(s).length;i++)h=(h*31+String(s).charCodeAt(i))>>>0;return h.toString(36)}
function phoneWeekday(){return '星期'+'一二三四五六日'[(today()-1)%7]}
function phoneTemp(){let sky=roseClock().sky,base={晴:24,多云:21,小雨:17,大风:18}[sky]??20;return base+((today()*3)%5)-2}
function phoneBattery(){return Math.max(18,96-slotNow()*9-(today()%4))}
function phoneWallpaperStyle(){
 let p=phoneState(),w=p?.prefs.wallpaper||'cover'
 if(w==='dark')return 'background:radial-gradient(circle at 50% 18%,#722337 0,#24131d 48%,#09070d 100%)'
 if(w==='rain')return 'background-image:linear-gradient(#14121c33,#14121c99),url(tall'+(g.rose?.wall??3)+'.webp)'
 return 'background-image:linear-gradient(#09061126,#0b081166),url(cover.svg?v=cover6)'
}
function phoneStatusBar(){
 let c=roseClock(),b=phoneBattery()
 return '<div class="phoneStatus"><span>'+c.time+'</span><span class="phoneIsland"></span><span class="phoneStatusIcons"><span class="phoneSignal"><i></i><i></i><i></i><i></i></span>'+
 '<svg class="phoneWifi" viewBox="0 0 24 18" aria-hidden="true"><path d="M3 7a13 13 0 0 1 18 0M6.5 11a8 8 0 0 1 11 0"/><circle cx="12" cy="15" r="1" fill="#fff" stroke="none"/></svg>'+
 '<span class="phoneBattery">'+b+'%<span class="phoneBatteryBox"><span class="phoneBatteryFill" style="width:'+b+'%"></span></span></span></span></div>'
}
function phoneBadge(id){
 try{
  if(id==='messages')return messages().length
  if(id==='phone')return callUnread()
  if(id==='moments')return momUnread()
  if(id==='group')return grpUnread()
  if(id==='city')return dynUnread()
  if(id==='mail')return daily().notice?1:0
 }catch{}
 return 0
}
function phoneIcon(id,label,color){
 let n=phoneBadge(id),dark=['album','calendar','hospital','memo'].includes(id)
 return '<button class="phoneAppIcon" onclick="phoneOpenApp(\''+id+'\')" aria-label="打开'+label+(n?'，'+n+' 条未读':'')+'"><span class="phoneIconBox" style="background:linear-gradient(145deg,'+color+');color:'+(dark?'#722337':'#fff')+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+phoneIcons[id]+'</svg>'+(n?'<span class="phoneBadge">'+(n>99?'99+':n)+'</span>':'')+'</span><span>'+label+'</span></button>'
}
function phoneCollectNotifications(){
 if(!g?.arc)return []
 let out=[],add=x=>out.push(x)
 try{messages().forEach((m,k)=>add({key:'msg:'+m.i+':'+m.day+':'+phoneHash(m.line),app:'messages',appName:'消息',i:m.i,title:nameAt(g,m.i+1),summary:m.line,day:m.day,time:'待回复',route:'thread',arg:m.i}))}catch{}
 try{let s=callState();genCalls()
  if(s?.pending)add({key:'call:pending:'+s.pending.day+':'+s.pending.i+':'+s.pending.kind,app:'phone',appName:'电话',i:s.pending.i,title:nameAt(g,s.pending.i+1),summary:callKindLabel[s.pending.kind]+' · 正在呼叫你',day:s.pending.day,time:s.pending.time,route:'incoming'})
  ;(s?.missed||[]).slice(0,6).forEach((m,k)=>add({key:'call:missed:'+m.day+':'+m.i+':'+m.kind+':'+k,app:'phone',appName:'电话',i:m.i,title:nameAt(g,m.i+1),summary:'未接来电 · '+callKindLabel[m.kind],day:m.day,time:m.time,route:'calls'}))
 }catch{}
 try{genMoments();(g.arc.moments?.list||[]).filter(x=>x.i>=0&&!x.read).slice(-8).forEach(x=>add({key:'mom:'+x.id,app:'moments',appName:'朋友圈',i:x.i,title:nameAt(g,x.i+1),summary:x.text,day:x.day,time:x.time,route:'moments'}))}catch{}
 try{genGroup();(g.arc.group?.list||[]).filter(x=>x.i>=0&&!x.read).slice(-8).forEach(x=>add({key:'grp:'+x.id,app:'group',appName:'群聊',i:x.i,title:'雾川群聊',summary:nameAt(g,x.i+1)+'：'+x.text,day:x.day,time:x.time,route:'group'}))}catch{}
 try{genDynamics();let d=dynState();(d?.list||[]).filter(x=>x.day>d.seenDay).slice(-8).forEach(x=>add({key:'dyn:'+x.day+':'+x.i+':'+x.time+':'+phoneHash(x.text),app:'city',appName:'城市动态',i:x.i,title:nameAt(g,x.i+1),summary:x.place+' · '+x.text,day:x.day,time:x.time,route:'city'}))}catch{}
 try{if(daily().notice)add({key:'mail:'+today()+':'+phoneHash(daily().notice),app:'mail',appName:'邮箱',i:-1,title:'系统通知',summary:daily().notice,day:today(),time:roseClock().time,route:'mail'})}catch{}
 return out.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))).slice(0,24)
}
function phoneNotifHtml(n,idx,banner=false){
 let avatar=n.i>=0?portraitAt(n.i):'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+phoneIcons[n.app]+'</svg>'
 return '<button class="phoneNotif" onclick="phoneOpenNotif('+(banner?'1':'0')+','+idx+')" aria-label="'+esc(n.appName)+'通知：'+esc(n.title)+'"><span class="phoneNotifAvatar">'+avatar+'</span><span class="phoneNotifMain"><b>'+esc(n.title)+'</b><small>'+esc(n.appName)+' · '+esc(n.summary)+'</small></span><span class="phoneNotifTime">'+(n.day===g.t?esc(n.time):'第'+n.day+'天')+'</span></button>'
}
function phoneMarkNotificationsSeen(list=phoneCollectNotifications()){
 let p=phoneState();if(!p)return
 p.bannerInit=true
 p.bannerKeys=[...new Set([...p.bannerKeys,...list.map(x=>x.key)])].slice(-200)
 phoneSave()
}
function phoneShowBanners(list){
 phoneDismissBanners()
 if(!list.length)return
 let groups=new Map()
 list.forEach(n=>{if(!groups.has(n.app))groups.set(n.app,{...n,count:0});groups.get(n.app).count++})
 phoneBannerList=[...groups.values()].slice(0,3).map(n=>n.count>1?{...n,summary:n.count+' 条新通知 · '+n.summary}:n)
 let box=document.createElement('div');box.className='phoneBanners';box.id='phoneBanners'
 box.innerHTML=phoneBannerList.map((n,i)=>phoneNotifHtml(n,i,true)).join('')
 document.body.append(box)
 box.querySelectorAll('.phoneNotif').forEach(el=>{
  let y=null
  el.addEventListener('pointerdown',e=>y=e.clientY)
  el.addEventListener('pointerup',e=>{if(y!=null&&e.clientY-y<-28){el.remove();if(!box.children.length)phoneDismissBanners()}y=null})
 })
 phoneBannerTimers.push(setTimeout(phoneDismissBanners,5200))
}
function phoneDismissBanners(){
 phoneBannerTimers.forEach(clearTimeout);phoneBannerTimers=[]
 document.getElementById('phoneBanners')?.remove()
}
function phoneNotifyCheck(){
 if(!g?.arc||town().pending)return
 let p=phoneState(),list=phoneCollectNotifications(),keys=list.map(x=>x.key)
 if(!p.bannerInit){p.bannerInit=true;p.bannerKeys=keys.slice(-200);phoneSave();return}
 let fresh=list.filter(x=>!p.bannerKeys.includes(x.key))
 p.bannerKeys=[...new Set([...p.bannerKeys,...keys])].slice(-200);phoneSave()
 if(!fresh.length||!p.prefs.notify||p.prefs.dnd)return
 if(document.getElementById('modal')?.open&&document.querySelector('.iphoneCall'))return
 if(phoneOpen&&phoneView==='lock')return
 fresh=fresh.filter(x=>!(phoneOpen&&phoneView==='app'&&phoneCurrentAppId===x.app))
 phoneShowBanners(fresh)
}
function phoneOpenNotif(banner,idx){
 let n=(banner?phoneBannerList:phoneNotifList)[idx];if(!n)return
 phoneDismissBanners()
 if(!phoneOpen)phoneOpenShell(true)
 phoneCurrentAppId=n.app
 phoneStack=[];phoneCurrent=null
 const routes={thread:()=>thread(n.arg),incoming:incomingCall,calls:callCenter,moments:moments,group:groupChat,city:cityDynamics,mail:phoneMail}
 ;(routes[n.route]||phoneHome)()
}
function phoneEnsureDom(){
 let el=document.getElementById('phoneOverlay')
 if(el)return el
 el=document.createElement('section');el.id='phoneOverlay';el.className='phoneOverlay';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','沉浸式手机')
 document.body.append(el);return el
}
function phoneRender(){
 if(!phoneOpen)return
 let el=phoneEnsureDom(),c=roseClock(),body=''
 if(phoneView==='lock'){
  phoneNotifList=phoneCollectNotifications()
  body='<div class="phoneLock" id="phoneLock"><div class="phoneLockDate">第 '+today()+' 天 · '+phoneWeekday()+'</div><div class="phoneLockTime">'+c.time+'</div><div class="phoneLockWeather">雾川市 '+phoneTemp()+'° · '+c.sky+'</div>'+
  '<div class="phoneLockNotifs">'+(phoneNotifList.length?phoneNotifList.slice(0,8).map((n,i)=>phoneNotifHtml(n,i)).join(''):'<div class="phoneLockEmpty">没有新通知。雨声很轻，日子照常。</div>')+'</div>'+
  '<button class="phoneUnlock" onclick="phoneUnlock()">上滑解锁</button></div>'
 }else if(phoneView==='desktop'){
  let dock=['messages','phone','moments','contacts'].map(id=>phoneAppDefs.find(x=>x[0]===id))
  body='<div class="phoneDesktop"><section class="phoneWidget"><div><small>第 '+today()+' 天 · '+phoneWeekday()+'</small><strong>'+c.time+'</strong><small>'+esc(g.event||'雾川日常')+'</small></div><div class="phoneWidgetWeather"><span>'+phoneTemp()+'°</span>'+c.sky+'<br>活动点 '+g.ap+' / 5</div></section>'+
  '<div class="phoneApps">'+phoneAppDefs.map(x=>phoneIcon(...x)).join('')+'</div><nav class="phoneDock" aria-label="常用应用">'+dock.map(x=>phoneIcon(...x)).join('')+'</nav></div>'
 }else{
  body='<div class="phoneAppView"><div class="phoneAppTop"><button class="phoneNavBtn" onclick="phoneBack()" aria-label="返回">‹</button><h2>'+esc(phoneCurrent?.title||'手机')+'</h2><button class="phoneNavBtn" onclick="phoneMore()" aria-label="更多"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button></div>'+
  '<div class="phoneAppContent" id="phoneAppContent">'+(phoneCurrent?.html||'')+'</div></div>'
 }
 el.innerHTML='<div class="phoneDevice"><div class="phoneScreen"><div class="phoneWallpaper" style="'+phoneWallpaperStyle()+'"></div>'+phoneStatusBar()+
 (phoneView!=='app'?'<button class="phonePower" onclick="phonePower()" aria-label="'+(phoneView==='lock'?'退出手机':'锁屏')+'"><svg viewBox="0 0 24 24"><path d="M12 3v8M6.3 6.3a8 8 0 1 0 11.4 0"/></svg></button>':'')+
 '<div class="phoneView">'+body+'</div><button class="phoneHomeBar" onclick="phoneHome()" aria-label="回到桌面"><span></span></button></div></div>'
 if(phoneView==='lock'){
  let lock=document.getElementById('phoneLock'),y=null
  lock.addEventListener('pointerdown',e=>{if(!e.target.closest('.phoneNotif,.phoneUnlock'))y=e.clientY})
  lock.addEventListener('pointerup',e=>{if(y!=null&&e.clientY-y<-46)phoneUnlock();y=null})
 }
 if(phoneView==='app'&&phoneCurrent?.scroll){
  let content=document.getElementById('phoneAppContent');if(content)content.scrollTop=phoneCurrent.scroll
 }
}
function phoneOpenShell(skipLock=false){
 if(town().pending)return encounter()
 currentRose=1
 let p=phoneState(),wasOpen=phoneOpen
 phoneOpen=true;document.body.classList.add('phone-open')
 if(!wasOpen){phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null;phoneView=(!skipLock&&p.lastLockDay!==g.t)?'lock':'desktop'}
 else if(phoneView!=='app')phoneView='desktop'
 phoneRender()
 phoneMarkNotificationsSeen()
}
function phoneClose(){
 phoneOpen=false;phoneView='desktop';phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null
 document.body.classList.remove('phone-open')
 document.getElementById('phoneOverlay')?.remove()
 phoneDismissBanners()
}
function phoneUnlock(){
 let p=phoneState();p.lastLockDay=g.t;phoneSave()
 phoneView='desktop';phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null;phoneRender();phoneMarkNotificationsSeen()
}
function phoneLock(){
 phoneView='lock';phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null;phoneRender();phoneMarkNotificationsSeen()
}
function phonePower(){phoneView==='lock'?phoneClose():phoneLock()}
function phoneHome(){
 if(phoneView==='lock')return phoneUnlock()
 phoneView='desktop';phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null;phoneRender()
}
function phoneBack(){
 if(phoneView!=='app')return phoneClose()
 if(phoneStack.length){phoneCurrent=phoneStack.pop();phoneCurrentAppId=phoneCurrent.appId;phoneRender()}
 else phoneHome()
}
function phoneMore(){
 document.querySelector('.phoneMoreMenu')?.remove()
 let menu=document.createElement('div');menu.className='phoneMoreMenu'
 menu.innerHTML='<button onclick="phoneNotifications()">通知中心</button><button onclick="phoneOpenApp(\'settings\')">手机设置</button><button onclick="phoneLock()">锁屏</button><button onclick="phoneClose()">退出手机</button>'
 document.querySelector('.phoneScreen')?.append(menu)
 setTimeout(()=>document.addEventListener('pointerdown',function close(e){if(!menu.contains(e.target)){menu.remove();document.removeEventListener('pointerdown',close)}}),0)
}
function phoneRenderApp(title,html,appId=phoneCurrentAppId){
 html=String(html).replaceAll('onclick="modal.close()"','onclick="phoneClose()"')
 if(phoneView==='app'&&phoneCurrent&&phoneCurrent.title!==title){
  let content=document.getElementById('phoneAppContent')
  phoneStack.push({...phoneCurrent,scroll:content?.scrollTop||0})
 }
 phoneView='app';phoneCurrentAppId=appId||phoneCurrentAppId
 phoneCurrent={title,html,scroll:0,appId:phoneCurrentAppId}
 phoneRender()
}
function phoneNotifications(){
 phoneNotifList=phoneCollectNotifications()
 phoneCurrentAppId='notifications'
 phoneRenderApp('通知中心','<div class="phoneNotifList">'+(phoneNotifList.length?phoneNotifList.map((n,i)=>phoneNotifHtml(n,i)).join(''):'<div class="phoneEmpty">没有新通知。<br>他们安静的时候，雨声会替他们说话。</div>')+'</div>','notifications')
 phoneMarkNotificationsSeen(phoneNotifList)
}
function phoneMessages(){
 let shortcuts=''
 if(!g.done&&life().forecast!==g.t)shortcuts+=cityButton(roseClock().sky+' · '+g.him+' 发来消息','forecastText()')
 shortcuts+=cityButton(radioLabel35(),'radio35()')+cityButton('失物招领 · 展场群聊','archive32()')
 pop('消息',shortcuts+'<h3>会话</h3>'+phoneList(),score37.cue('night','远音'),true)
}
function phoneContacts(){
 pop('通讯录',phoneList()+'<h3>关系与问候</h3>'+cityButton('感情关系','network32()')+cityButton('晚安问候','nightList()')+cityButton('所有往来记录','pop(\'往来记录\',cityLog(),null,true)'),score37.cue('night','远音'),true)
}
function phoneMemo(){
 let entries=g.log.slice().reverse().slice(0,30)
 pop('备忘录','<h3>回忆手记</h3>'+keepsakes()+'<h3>日子记录</h3>'+(entries.length?entries.map(l=>'<details><summary>第 '+l.t+' 天 · '+esc(l.event)+'</summary><p>'+esc([l.story,...(l.notes||[]),l.echo].filter(Boolean).join('\n'))+'</p></details>').join(''):'<div class="phoneEmpty">还没有记录。</div>'),score37.cue('night','远音'),true)
}
function phoneCalendar(){
 let c=roseClock(),partner=g.arc.partner,partnerText=partner>=0?'与 '+esc(nameAt(g,partner+1))+' 交往中'+(g.arc.roles[partner]?.since?' · 自第 '+g.arc.roles[partner].since+' 天起':''):'暂无纪念日安排'
 let slots=slotsAt.map((t,h)=>'<div class="phoneSettingRow"><div><b>'+t+'</b><small>'+(h<slotNow()?'已经过去':h===slotNow()?'当前时段':'稍后')+'</small></div><span>'+(h===slotNow()?'●':'○')+'</span></div>').join('')
 pop('日历','<section class="phoneCalendarHero"><small>第 '+today()+' 天 · '+phoneWeekday()+'</small><strong>'+c.time+'</strong><p>雾川市 '+phoneTemp()+'° · '+c.sky+'<br>'+esc(g.event||'雾川日常')+'</p></section>'+
 '<h3>今日安排</h3><div class="phoneSettingGroup">'+slots+'</div><h3>纪念日</h3><div class="phoneEmpty">'+partnerText+'<br><small>生日与纪念日将在后续批次接入提醒。</small></div>'+
 cityButton('今日行程','agenda()')+(typeof lifeCalendar==='function'&&isFinal32()?cityButton('生活日历','lifeCalendar()'):''),score37.cue('night','远音'),true)
}
function phoneMail(){
 let cards=[]
 if(daily().notice)cards.push('<button class="phoneMailCard" onclick="hiring()"><small>系统通知 · 第 '+today()+' 天</small><b>'+esc(daily().notice)+'</b><p>点开查看招聘与职业状态。</p></button>')
 if(daily().apply)cards.push('<button class="phoneMailCard" onclick="hiring()"><small>招聘 · 面试提醒</small><b>第 '+daily().apply.day+' 天起可参加面试</b><p>'+esc(vacancies[daily().apply.id][0])+' · '+esc(vacancies[daily().apply.id][1])+'</p></button>')
 cards.push('<button class="phoneMailCard" onclick="career()"><small>'+esc(assignment())+'</small><b>'+esc(g.job)+' · '+esc(jobTitle())+'</b><p>'+esc(incomeLine30())+'</p></button>')
 let salary=(life().ledger||[]).find(x=>x.amount>0)
 if(salary)cards.push('<button class="phoneMailCard" onclick="walletCity()"><small>钱包 · 第 '+salary.day+' 天</small><b>'+esc(salary.label)+' +¥'+Math.abs(salary.amount).toLocaleString()+'</b><p>点开查看账单。</p></button>')
 pop('邮箱',cards.join('')||'<div class="phoneEmpty">收件箱是空的。</div>',score37.cue('night','远音'),true)
}
function phoneJobs(){
 pop('招聘',cityButton('雾川招聘','hiring()')+cityButton('兼职公告','jobsBoard()')+cityButton('学业与职业','career()'),score37.cue('night','远音'),true)
}
function phoneSettings(){
 let p=phoneState().prefs
 let seg=(key,opts)=>'<div class="phoneSegment">'+opts.map(([v,label])=>'<button aria-pressed="'+(p[key]===v)+'" onclick="phoneSetPref(\''+key+'\',\''+v+'\')">'+label+'</button>').join('')+'</div>'
 let sw=key=>'<button class="phoneSwitch" aria-pressed="'+!!p[key]+'" onclick="phoneSetPref(\''+key+'\','+(!p[key])+')" aria-label="切换"><span></span></button>'
 phoneRenderApp('设置','<h3>外观</h3><div class="phoneSettingGroup"><div class="phoneSettingRow"><div><b>壁纸</b><small>封面原图、雨夜壁纸或暗红渐变</small></div>'+seg('wallpaper',[['cover','封面'],['rain','雨夜'],['dark','暗红']])+'</div></div>'+
 '<h3>通知</h3><div class="phoneSettingGroup"><div class="phoneSettingRow"><div><b>通知横幅</b><small>新消息、来电与动态提醒</small></div>'+sw('notify')+'</div><div class="phoneSettingRow"><div><b>免打扰</b><small>不弹横幅，仍进入通知中心</small></div>'+sw('dnd')+'</div></div>'+
 '<h3>聊天节奏</h3><div class="phoneSettingGroup"><div class="phoneSettingRow"><div><b>回复等待</b><small>为后续私聊/群聊现实化预留</small></div>'+seg('pace',[['immersive','沉浸'],['standard','标准'],['fast','速通']])+'</div></div>'+
 cityButton('游戏设置','settings()')+cityButton('通知中心','phoneNotifications()')+cityButton('锁屏','phoneLock()')+cityButton('退出手机','phoneClose()'),'settings')
}
function phoneSetPref(key,value){
 let p=phoneState();p.prefs[key]=value;phoneSave();phoneSettings()
}
function phoneOpenApp(id){
 if(!phoneOpen)phoneOpenShell(true)
 phoneCurrentAppId=id
 document.querySelector('.phoneMoreMenu')?.remove()
 const routes={
  messages:phoneMessages,phone:callCenter,moments:moments,group:groupChat,contacts:phoneContacts,city:cityDynamics,
  album:()=>pop('相册',keepsakes(),score37.cue('night','远音'),true),memo:phoneMemo,calendar:phoneCalendar,mail:phoneMail,
  wallet:walletCity,map:()=>cityMap(),jobs:phoneJobs,settings:phoneSettings,radio:radio35,network:network32,
  agenda:agenda,bag:bag,hospital:hospital,shop:()=>shop(),training:()=>training(true),night:nightList
 }
 ;(routes[id]||phoneHome)()
}
mobile=function(){
 if(town().pending)return encounter()
 currentRose=1
 if(phoneOpen){phoneHome();return}
 phoneOpenShell()
}
pop=function(t,h,music,bare){
 if(!phoneOpen)return phoneOrigPop(t,h,music,bare)
 if(String(h).includes('iphoneCall'))return phoneOrigPop(t,h,music,bare)
 if(g?.t&&g.city?.daily&&g.end==null){
  let pending=town().pending
  if(pending?.incoming&&!t.startsWith('私会 · ')||pending?.obsession&&t!=='失衡 · 反复确认'||pending?.clash&&t!=='修罗场 · 同一张桌子'||daily().ill&&!pending&&t!=='急诊 · 雾川市立医院'){
   phoneClose();return phoneOrigPop(t,h,music,bare)
  }
 }
 phoneRenderApp(t,h)
 try{score37.modal(music)}catch{}
}
closeModal=function(){
 if(phoneOpen&&!document.getElementById('modal')?.open){phoneBack();return}
 return phoneOrigCloseModal()
}
home=function(){phoneClose();return phoneOrigHome()}
lobby=function(){
 phoneInLobby=true
 try{return phoneOrigLobby()}finally{phoneInLobby=false;setTimeout(phoneNotifyCheck,0)}
}
screen=function(h,img,dark){
 if(phoneOpen&&!phoneInLobby)phoneClose()
 return phoneOrigScreen(h,img,dark)
}
encounter=function(){
 if(phoneOpen)phoneClose()
 return phoneOrigEncounter()
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&phoneOpen&&!document.getElementById('modal')?.open){e.preventDefault();phoneClose()}
})
