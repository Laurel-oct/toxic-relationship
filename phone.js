// 沉浸式手机批次 1：手机外壳、锁屏、桌面、App 容器、通知中心与横幅。
// 现有功能继续走原函数结算；手机打开时，pop() 改渲染到手机 App 容器内。
let phoneOpen=false,phoneView='desktop',phoneStack=[],phoneCurrent=null,phoneCurrentAppId=null,phoneSuppressPush=false
let phoneNotifList=[],phoneBannerList=[],phoneBannerTimers=[],phoneInLobby=false,phoneMapPreloaded=false
const phoneOrigPop=pop,phoneOrigCloseModal=closeModal,phoneOrigMobile=mobile,phoneOrigHome=home,phoneOrigLobby=lobby,phoneOrigScreen=screen,phoneOrigEncounter=encounter
const phoneIcons={
 wechat:'<path class="f" d="M9.2 4.2c-3.9 0-7 2.7-7 6 0 1.9 1 3.5 2.6 4.6L4 17.6l2.9-1.5c.7.2 1.5.3 2.3.3.5 0 1 0 1.5-.1-.2-.6-.3-1.2-.3-1.8 0-3.4 3.2-6.1 7.1-6.1.3 0 .7 0 1 .1C17.7 5.9 13.8 4.2 9.2 4.2z"/><circle cx="6.8" cy="9.4" r="1" style="fill:#722337;stroke:none"/><circle cx="11.6" cy="9.4" r="1" style="fill:#722337;stroke:none"/><path d="M17.6 10.2c-3.1 0-5.6 2.1-5.6 4.7 0 1.5.8 2.8 2.1 3.6l-.6 2.2 2.3-1.2c.6.2 1.2.3 1.8.3 3.1 0 5.6-2.1 5.6-4.7s-2.5-4.9-5.6-4.9z" style="fill:#F3D9E2;stroke:none"/><circle cx="15.7" cy="14.2" r=".85" style="fill:#722337;stroke:none"/><circle cx="19.5" cy="14.2" r=".85" style="fill:#722337;stroke:none"/>',
 sms:'<rect x="3.4" y="5" width="17.2" height="14" rx="3" class="f"/><path d="m4.6 7.2 7.4 5.4 7.4-5.4" style="stroke:#C94F5E" stroke-width="2"/><path d="M7 16.4h6" style="stroke:#C98A9B" stroke-width="1.8"/>',
 messages:'<path class="f" d="M4 5.2A2.2 2.2 0 0 1 6.2 3h11.6A2.2 2.2 0 0 1 20 5.2v8.6a2.2 2.2 0 0 1-2.2 2.2h-6.7L6 20.4V16H6.2A2.2 2.2 0 0 1 4 13.8z"/><circle cx="8.4" cy="9.5" r="1.35" style="fill:#E8A0BF;stroke:none"/><circle cx="12" cy="9.5" r="1.35" style="fill:#E8A0BF;stroke:none"/><circle cx="15.6" cy="9.5" r="1.35" style="fill:#E8A0BF;stroke:none"/>',
 phone:'<path class="f" d="M7.2 3h2.9l1.9 4.9-2.4 1.7a12.6 12.6 0 0 0 5 5l1.7-2.4 4.9 1.9v2.9a2.1 2.1 0 0 1-2.2 2.1A17.4 17.4 0 0 1 5.1 5.2 2.1 2.1 0 0 1 7.2 3z"/><path class="softLine" d="M15.5 3.8a6.8 6.8 0 0 1 4.7 4.7M15.5 6.7a3.9 3.9 0 0 1 1.8 1.8"/>',
 moments:'<ellipse cx="12" cy="6.8" rx="3" ry="4.4" style="fill:#E8A0BF;stroke:none" opacity=".94"/><ellipse cx="12" cy="6.8" rx="3" ry="4.4" transform="rotate(72 12 12)" style="fill:#E8A0BF;stroke:none" opacity=".94"/><ellipse cx="12" cy="6.8" rx="3" ry="4.4" transform="rotate(144 12 12)" style="fill:#F3D9E2;stroke:none" opacity=".94"/><ellipse cx="12" cy="6.8" rx="3" ry="4.4" transform="rotate(216 12 12)" style="fill:#C98A9B;stroke:none" opacity=".94"/><ellipse cx="12" cy="6.8" rx="3" ry="4.4" transform="rotate(288 12 12)" style="fill:#8E4A63;stroke:none" opacity=".94"/><circle cx="12" cy="12" r="2.7" style="fill:#FFF6F9;stroke:none"/><circle cx="12" cy="12" r="1.25" style="fill:#C94F5E;stroke:none"/>',
 group:'<circle cx="16.8" cy="9" r="3.1" class="soft"/><path class="soft" d="M13.8 20.2c.3-3 2-4.8 4.5-4.8 1.9 0 3.4 1.1 4 3.2l.4 1.6z"/><circle cx="9.2" cy="8.2" r="3.7" class="f"/><path class="f" d="M2.8 20.4c.5-4 3-6.1 6.4-6.1s5.9 2.1 6.4 6.1z"/>',
 contacts:'<rect x="5.2" y="3" width="14" height="18" rx="2.6" class="f"/><path d="M5.2 6.2H3.4M5.2 12H3.4M5.2 17.8H3.4" style="stroke:#F3D9E2" stroke-width="2.4"/><circle cx="12.2" cy="9.4" r="2.7" style="fill:#8E4A63;stroke:none"/><path d="M7.4 18.2c.7-2.7 2.4-4 4.8-4s4.1 1.3 4.8 4z" style="fill:#8E4A63;stroke:none"/>',
 city:'<path class="soft" d="M3.5 21V9.5h5.6V21zM15.8 21V11h4.7v10z"/><path class="f" d="M9.1 21V4h6.7v17z"/><path d="M2.5 21h19" stroke-width="2.2"/><circle cx="12.4" cy="8" r="1" style="fill:#E8A0BF;stroke:none"/><circle cx="12.4" cy="12" r="1" style="fill:#E8A0BF;stroke:none"/><circle cx="12.4" cy="16" r="1" style="fill:#E8A0BF;stroke:none"/><circle cx="6.3" cy="13" r=".85" style="fill:#E8A0BF;stroke:none"/><circle cx="18.1" cy="15" r=".85" style="fill:#E8A0BF;stroke:none"/>',
 album:'<circle cx="12" cy="5.8" r="3.1" style="fill:#E8A0BF;stroke:none"/><circle cx="17.4" cy="8.9" r="3.1" style="fill:#E8A0BF;stroke:none"/><circle cx="17.4" cy="15.1" r="3.1" style="fill:#F3D9E2;stroke:none"/><circle cx="12" cy="18.2" r="3.1" style="fill:#C98A9B;stroke:none"/><circle cx="6.6" cy="15.1" r="3.1" style="fill:#8E4A63;stroke:none"/><circle cx="6.6" cy="8.9" r="3.1" style="fill:#F6C9D9;stroke:none"/><circle cx="12" cy="12" r="2.8" style="fill:#FFF6F9;stroke:none"/><circle cx="12" cy="12" r="1.2" style="fill:#e8b64c;stroke:none"/>',
 memo:'<path class="f" d="M6.2 3h8.1l3.9 3.9V19a2 2 0 0 1-2 2h-10A2 2 0 0 1 4.2 19V5a2 2 0 0 1 2-2z"/><path d="M4.2 7.4h14" style="stroke:#C94F5E" stroke-width="3"/><path d="M14.3 3v4.4h3.9" style="stroke:#F3D9E2"/><path d="M8 12h8M8 15.6h5.6" style="stroke:#8E4A63" stroke-width="1.8"/>',
 calendar:'<rect x="3.6" y="5" width="16.8" height="15.6" rx="2.6" class="f"/><path d="M3.6 9.8h16.8" style="stroke:#C94F5E" stroke-width="3.4"/><path d="M8 3v4M16 3v4" style="stroke:#F3D9E2" stroke-width="2.4"/><circle cx="8" cy="13.4" r="1.05" style="fill:#C98A9B;stroke:none"/><circle cx="12" cy="13.4" r="1.05" style="fill:#C98A9B;stroke:none"/><circle cx="16" cy="13.4" r="1.05" style="fill:#C98A9B;stroke:none"/><circle cx="8" cy="17.2" r="1.05" style="fill:#C98A9B;stroke:none"/><circle cx="12" cy="17.2" r="1.55" style="fill:#C94F5E;stroke:none"/><circle cx="16" cy="17.2" r="1.05" style="fill:#C98A9B;stroke:none"/>',
 mail:'<rect x="3" y="5.4" width="18" height="13.4" rx="2.6" class="f"/><path d="m4.2 7.4 7.8 5.7 7.8-5.7" style="stroke:#E8A0BF" stroke-width="1.9"/><path d="M12 17.6c-2.3-1.5-3.2-2.6-3.2-3.8 0-.9.7-1.6 1.6-1.6.7 0 1.3.4 1.6 1 .3-.6.9-1 1.6-1 .9 0 1.6.7 1.6 1.6 0 1.2-.9 2.3-3.2 3.8z" style="fill:#E8A0BF;stroke:none"/>',
 wallet:'<path d="M5.4 7.2V5.6A1.8 1.8 0 0 1 7.2 3.8h10.6" style="stroke:#E1C1A0" stroke-width="2"/><rect x="3.4" y="6.6" width="17.2" height="12.8" rx="3" style="fill:#1C1518;stroke:#E1C1A0" stroke-width="1.7"/><path d="M14.6 11.4h6v3.4h-6a1.7 1.7 0 0 1 0-3.4z" style="fill:#2A1218;stroke:#E1C1A0" stroke-width="1.4"/><circle cx="17.3" cy="13.1" r="1.15" style="fill:#E1C1A0;stroke:none"/><circle cx="8" cy="13" r="2.2" style="fill:none;stroke:#E1C1A0" stroke-width="1.4"/><path d="M8 11.6v2.8M7.2 12.4h1.6" style="stroke:#E1C1A0" stroke-width="1.2"/>',
 map:'<path d="M8.6 4.2 3.8 6v13.8l4.8-1.8z" style="fill:#FFF6F9;stroke:none"/><path d="M8.6 4.2 15.4 6v13.8l-6.8-1.8z" style="fill:#F3D9E2;stroke:none"/><path d="M15.4 6l4.8-1.8V18l-4.8 1.8z" style="fill:#FFF6F9;stroke:none"/><path d="M6.2 16.6c2.4-1 2-3.4 4.3-4.3 1.8-.7 3.4.4 4.9-.9" style="fill:none;stroke:#C94F5E" stroke-width="1.7" stroke-dasharray="2.4 2"/><path d="M16.7 13.6s3-2.7 3-5.2a3 3 0 1 0-6 0c0 2.5 3 5.2 3 5.2z" style="fill:#C94F5E;stroke:none"/><circle cx="16.7" cy="8.4" r="1.15" style="fill:#fff;stroke:none"/>',
 jobs:'<path d="M9 8V6.4A2.6 2.6 0 0 1 11.6 3.8h.8A2.6 2.6 0 0 1 15 6.4V8" stroke-width="2.2"/><rect x="3.2" y="8" width="17.6" height="11.6" rx="2.8" class="f"/><path d="M3.2 12.6h17.6" style="stroke:#E8A0BF" stroke-width="2"/><rect x="10" y="11.2" width="4" height="3" rx="1" style="fill:#E8A0BF;stroke:none"/>',
 settings:'<path d="M12 3v3.2M12 17.8V21M3 12h3.2M17.8 12H21M5.6 5.6l2.3 2.3M16.1 16.1l2.3 2.3M18.4 5.6l-2.3 2.3M7.9 16.1l-2.3 2.3" stroke-width="3.3"/><circle cx="12" cy="12" r="4.6" style="fill:#FFF6F9;stroke:#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="1.9" style="fill:#8E4A63;stroke:none"/>',
 radio:'<path class="softLine" d="M6.8 6.8a7.4 7.4 0 0 0 0 10.4M17.2 6.8a7.4 7.4 0 0 1 0 10.4M4.2 4.2a11 11 0 0 0 0 15.6M19.8 4.2a11 11 0 0 1 0 15.6"/><path d="M12 16.8c-2.9-1.9-4-3.3-4-4.9 0-1.2.9-2.1 2.1-2.1.8 0 1.5.5 1.9 1.2.4-.7 1.1-1.2 1.9-1.2 1.2 0 2.1.9 2.1 2.1 0 1.6-1.1 3-4 4.9z" style="fill:#F6C9D9;stroke:none"/>',
 network:'<path class="f" d="M12 20.2C6.4 16.6 3.6 13.3 3.6 9.7 3.6 6.9 5.7 5 8.2 5c1.6 0 3 .8 3.8 2.1C12.8 5.8 14.2 5 15.8 5c2.5 0 4.6 1.9 4.6 4.7 0 3.6-2.8 6.9-8.4 10.5z"/><path d="M18.8 3.4l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z" style="fill:#FDEEF4;stroke:none"/>',
 agenda:'<rect x="5.2" y="4.4" width="13.6" height="16.6" rx="2.6" class="f"/><rect x="9" y="2.8" width="6" height="3.6" rx="1.6" style="fill:#F6C9D9;stroke:none"/><path d="m8.2 11 1.4 1.4 2.4-2.6M8.2 16.4l1.4 1.4 2.4-2.6" style="stroke:#C94F5E" stroke-width="1.9"/><path d="M14 11.2h2.4M14 16.6h2.4" style="stroke:#C98A9B" stroke-width="1.9"/>',
 bag:'<path d="M9.2 6.6V5a2.8 2.8 0 0 1 5.6 0v1.6" stroke-width="2.2"/><path class="f" d="M6.8 6.2h10.4a2.6 2.6 0 0 1 2.6 2.6v9.6a2.6 2.6 0 0 1-2.6 2.6H6.8a2.6 2.6 0 0 1-2.6-2.6V8.8a2.6 2.6 0 0 1 2.6-2.6z"/><path d="M4.2 11.4h15.6" style="stroke:#E1C1A0" stroke-width="2"/><rect x="9" y="14" width="6" height="4.6" rx="1.6" style="fill:#FFF8F0;stroke:none"/><circle cx="12" cy="16.3" r=".9" style="fill:#8A5A44;stroke:none"/>',
 hospital:'<circle cx="12" cy="12" r="8.6" class="f"/><path d="M10.2 6.8h3.6v3.4h3.4v3.6h-3.4v3.4h-3.6v-3.4H6.8v-3.6h3.4z" style="fill:#C94F5E;stroke:none"/>',
 music:'<path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.8" class="f"/><circle cx="16.5" cy="15" r="2.8" class="f"/>',
 shop:'<path d="M8.6 9.4V7a3.4 3.4 0 0 1 6.8 0v2.4" style="stroke:#fff" stroke-width="2.2"/><path class="f" d="M4.6 8.6h14.8l-1.2 10.2a2.4 2.4 0 0 1-2.4 2.1H8.2a2.4 2.4 0 0 1-2.4-2.1z"/><path d="M12 15.2c-1.9-1.2-2.6-2.1-2.6-3.2 0-.8.6-1.4 1.4-1.4.5 0 1 .3 1.2.8.2-.5.7-.8 1.2-.8.8 0 1.4.6 1.4 1.4 0 1.1-.7 2-2.6 3.2z" style="fill:#E8A0BF;stroke:none"/><ellipse cx="9.4" cy="5.2" rx="2.5" ry="1.6" transform="rotate(-24 9.4 5.2)" style="fill:#F6C9D9;stroke:none"/><ellipse cx="14.6" cy="5.2" rx="2.5" ry="1.6" transform="rotate(24 14.6 5.2)" style="fill:#F6C9D9;stroke:none"/><circle cx="12" cy="5.6" r="1.25" style="fill:#E8A0BF;stroke:none"/>',
 training:'<path class="f" d="m12 3.2 2.5 5.4 5.9.7-4.4 4 1.2 5.8L12 16.2l-5.2 2.9 1.2-5.8-4.4-4 5.9-.7z"/><path d="M19.4 15.8l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7zM4.6 3.6l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z" style="fill:#FFF8F0;stroke:none"/>',
 night:'<path class="f" d="M20.2 15.4A8.6 8.6 0 1 1 8.6 3.8a7.1 7.1 0 0 0 11.6 11.6z"/><path d="M17.8 3.6l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6zM20.6 9.2l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4z" style="fill:#E1C1A0;stroke:none"/>'
}
const phoneAppDefs=[
 ['wechat','微信','#8E4A63,#4E1E28'],['phone','电话','#8E4A63,#4E1E28'],['sms','短信','#6E2434,#2A1218'],['city','城市动态','#4E1E28,#2A1218'],
 ['album','相册','#8E4A63,#4E1E28'],['memo','备忘录','#6E2434,#4E1E28'],['calendar','日历','#8E4A63,#6E2434'],['mail','邮箱','#4E1E28,#1C1518'],
 ['wallet','钱包','#2A1218,#1C1518'],['map','地图','#6E2434,#2A1218'],['jobs','招聘','#8E4A63,#4E1E28'],['settings','设置','#4E1E28,#1C1518'],
 ['radio','午夜电台','#2A1218,#1C1518'],['network','感情关系','#8E4A63,#6E2434'],['agenda','今日行程','#6E2434,#4E1E28'],['bag','背包','#4E1E28,#2A1218'],
 ['music','音乐','#6E2434,#4E1E28'],['hospital','医院','#8E4A63,#4E1E28'],['shop','雾川百货','#8E4A63,#2A1218'],['training','成长商店','#6E2434,#2A1218']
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
 return 'background-image:linear-gradient(#09061126,#0b081166),var(--cover-art)'
}
function phoneStatusBar(){
 let c=roseClock(),b=phoneBattery()
 return '<div class="phoneStatus"><span class="phoneStatusTime">'+c.time+'</span><span class="phoneIsland"></span><span class="phoneStatusIcons"><span class="phoneNet">5G</span><span class="phoneSignal"><i></i><i></i><i></i><i></i></span>'+
 '<svg class="phoneWifi" viewBox="0 0 24 18" aria-hidden="true"><path d="M3 7a13 13 0 0 1 18 0M6.5 11a8 8 0 0 1 11 0"/><circle cx="12" cy="15" r="1" fill="#fff" stroke="none"/></svg>'+
 '<span class="phoneBattery">'+b+'%<span class="phoneBatteryBox"><span class="phoneBatteryFill" style="width:'+b+'%"></span></span></span><button class="phonePowerBtn" onclick="phoneClose()" aria-label="退出手机" title="退出手机"><svg viewBox="0 0 24 24"><path d="M12 3v8"/><path d="M6.3 6.5a8 8 0 1 0 11.4 0"/></svg></button></span></div>'
}
function phoneBadge(id){
 try{
  if(id==='wechat'||id==='messages'||id==='moments'||id==='group')return wxUnread()
  if(id==='sms')return smsUnread()
  if(id==='phone')return callUnread()
  if(id==='city')return dynUnread()
  if(id==='mail')return daily().notice?1:0
 }catch{}
 return 0
}
function phoneIcon(id,label,color){
 let n=phoneBadge(id)
 return '<button class="phoneAppIcon" data-app="'+id+'" onclick="phoneOpenApp(\''+id+'\')" aria-label="打开'+label+(n?'，'+n+' 条未读':'')+'"><span class="phoneIconWrap"><span class="phoneIconBox" style="background:linear-gradient(150deg,'+color+');color:#FFF6F9"><span class="phoneIconGloss"></span><svg viewBox="0 0 24 24" aria-hidden="true">'+phoneIcons[id]+'</svg></span>'+(n?'<span class="phoneBadge">'+(n>99?'99+':n)+'</span>':'')+'</span><span class="phoneAppLabel">'+label+'</span></button>'
}
function phoneCollectNotifications(){
 if(!g?.arc)return []
 let out=[],add=x=>out.push(x)
 try{genWechatPrivate();messages().forEach((m,k)=>add({key:'msg:'+m.i+':'+m.day+':'+phoneHash(m.line),app:'wechat',appName:'微信',i:m.i,title:nameAt(g,m.i+1),summary:m.line,day:m.day,time:'待回复',route:'thread',arg:m.i}))}catch{}
 try{let s=callState();genCalls()
  if(s?.pending&&timeVisible(s.pending.day,s.pending.time))add({key:'call:pending:'+s.pending.day+':'+s.pending.i+':'+s.pending.kind,app:'phone',appName:'电话',i:s.pending.i,title:s.pending.i>=0?nameAt(g,s.pending.i+1):(s.pending.name||'未知号码'),summary:(callKindLabel[s.pending.kind]||'来电')+' · 正在呼叫你',day:s.pending.day,time:roseClock().time,route:'incoming'})
  ;(s?.missed||[]).filter(m=>timeVisible(m.day,m.time)).slice(0,6).forEach((m,k)=>add({key:'call:missed:'+m.day+':'+m.i+':'+m.kind+':'+k,app:'phone',appName:'电话',i:m.i,title:m.i>=0?nameAt(g,m.i+1):(m.name||'未知号码'),summary:'未接来电 · '+(callKindLabel[m.kind]||'来电'),day:m.day,time:m.time,route:'calls'}))
 }catch{}
 try{genMoments();(g.arc.moments?.list||[]).filter(x=>(x.i>=0||x.authorCode)&&!x.read&&timeVisible(x.day,x.time)).slice(-8).forEach(x=>add({key:'mom:'+x.id,app:'wechat',appName:'微信 · 朋友圈',i:x.i,fxCode:x.authorCode||null,title:x.authorCode?FIXED_NPC[x.authorCode].name:nameAt(g,x.i+1),summary:x.text,day:x.day,time:x.time,route:'moments'}))}catch{}
 try{genGroup();(g.arc.group?.list||[]).filter(x=>x.i>=0&&!x.read&&timeVisible(x.day,x.time)).slice(-8).forEach(x=>add({key:'grp:'+x.id,app:'wechat',appName:'微信 · 群聊',i:x.i,title:'雾川群聊',summary:nameAt(g,x.i+1)+'：'+x.text,day:x.day,time:x.time,route:'group'}))}catch{}
 try{['friend','work'].forEach(kind=>{genLifeGroup(kind);let meta=lifeGroupMeta(kind);(wxState().lifeGroups[kind]?.list||[]).filter(x=>x.name&&!x.read&&timeVisible(x.day,x.time)).slice(-4).forEach(x=>add({key:'life:'+kind+':'+x.day+':'+x.id,app:'wechat',appName:'微信 · '+meta.title,i:-1,title:meta.title,summary:x.name+'：'+x.text,day:x.day,time:x.time,route:'lifeGroup',arg:kind}))})}catch{}
 try{genDynamics();let d=dynState();(d?.list||[]).filter(x=>timeVisible(x.day,x.time)&&(x.day>d.seenDay||(x.day===d.seenDay&&slotsAt.indexOf(x.time)>(d.seenSlot??5)))).slice(-8).forEach(x=>add({key:'dyn:'+x.day+':'+x.i+':'+x.time+':'+phoneHash(x.text),app:'city',appName:'城市动态',i:x.i,title:nameAt(g,x.i+1),summary:x.place+' · '+x.text,day:x.day,time:x.time,route:'city'}))}catch{}
 try{genSms();(wxState().sms.list||[]).filter(x=>!x.read&&timeVisible(x.day,x.time)).slice(-6).forEach(x=>add({key:'sms:'+x.id,app:'sms',appName:'短信',i:-1,title:x.from,summary:x.title+' · '+x.body,day:x.day,time:x.time,route:'sms',arg:x.id}))}catch{}
 try{if(daily().notice)add({key:'mail:'+today()+':'+phoneHash(daily().notice),app:'mail',appName:'邮箱',i:-1,title:'系统通知',summary:daily().notice,day:today(),time:roseClock().time,route:'mail'})}catch{}
 return out.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))).slice(0,24)
}
function phoneNotifHtml(n,idx,banner=false){
 let avatar=n.groupKey&&typeof chatGroupAvatar==='function'?chatGroupAvatar(n.groupKey):n.i>=0?portraitAt(n.i):'<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+phoneIcons[n.app]+'</svg>'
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
 // 通知直达微信会话时先垫一层会话列表，返回先回列表再回桌面
 if(['thread','group','lifeGroup'].includes(n.route))wechatHome('chat')
 else if(n.route==='moments')wechatHome('discover')
 else if(n.route==='sms')smsHome()
 const routes={thread:()=>thread(n.arg),incoming:incomingCall,calls:callCenter,moments:moments,group:groupChat,city:cityDynamics,mail:phoneMail,sms:()=>smsDetail(n.arg),lifeGroup:()=>lifeGroupChat(n.arg)}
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
  body='<div class="phoneLock" id="phoneLock"><div class="phoneLockGlyph" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></div><div class="phoneLockDate">第 '+today()+' 天 · '+phoneWeekday()+'</div><div class="phoneLockTime">'+c.time+'</div><div class="phoneLockWeather"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4.2 4.2 0 1 1 .7-8.3A5.4 5.4 0 0 1 18.2 11 3.6 3.6 0 0 1 17.4 18z"/><path d="M8.5 20.2l-.7 1.6M12.4 20.2l-.7 1.6M16.3 20.2l-.7 1.6"/></svg>雾川市 '+phoneTemp()+'° · '+esc(c.sky)+'</div>'+
  '<div class="phoneLockNotifs">'+(phoneNotifList.length?phoneNotifList.slice(0,8).map((n,i)=>phoneNotifHtml(n,i)).join(''):'<div class="phoneLockEmpty">没有新通知。雨声很轻，日子照常。</div>')+'</div>'+
  '<button class="phoneUnlock" onclick="phoneUnlock()">上滑解锁</button></div>'
 }else if(phoneView==='desktop'){
  let dock=['wechat','phone','sms','city'].map(id=>phoneAppDefs.find(x=>x[0]===id))
  let apDots=Array.from({length:5},(_,i)=>'<i class="'+(i<g.ap?'on':'')+'"></i>').join('')
  body='<div class="phoneDesktop"><section class="phoneWidget"><button class="phoneWidgetLock" onclick="phoneLock()" aria-label="锁屏" title="锁屏"><svg viewBox="0 0 24 24"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg></button><div class="phoneWidgetMain"><small class="phoneWidgetDate">第 '+today()+' 天 · '+phoneWeekday()+'</small><strong>'+c.time+'</strong><small class="phoneWidgetEvent">'+esc(g.event||'雾川日常')+'</small></div><div class="phoneWidgetSide"><div class="phoneWidgetWeather"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18a4.2 4.2 0 1 1 .7-8.3A5.4 5.4 0 0 1 18.2 11 3.6 3.6 0 0 1 17.4 18z"/><path d="M8.5 20.2l-.7 1.6M12.4 20.2l-.7 1.6M16.3 20.2l-.7 1.6"/></svg><span>'+phoneTemp()+'°</span><small>'+esc(c.sky)+'</small></div><div class="phoneAp" aria-label="活动点 '+g.ap+' / 5"><span>活动点</span><span class="phoneApDots">'+apDots+'</span></div></div></section>'+
  '<div class="phoneApps">'+phoneAppDefs.map(x=>phoneIcon(...x)).join('')+'</div><div class="phonePageDots" aria-hidden="true"><i class="on"></i></div><nav class="phoneDock" aria-label="常用应用">'+dock.map(x=>phoneIcon(...x)).join('')+'</nav></div>'
 }else{
  let wxTabTop=['微信','通讯录','发现','我'].includes(phoneCurrent?.title)&&(phoneCurrent?.html||'').includes('wxTabbar')&&!(phoneCurrent?.html||'').includes('chatPage')
  let wxTopFn=phoneCurrent?.title==='微信'?'<button class="phoneNavBtn wxTopFn" onclick="wechatHome(\'contacts\')" aria-label="发起聊天">＋</button>'
   :phoneCurrent?.title==='通讯录'?'<button class="phoneNavBtn wxTopFn" onclick="wechatHome(\'chat\')" aria-label="新的朋友"><svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.8-3.4 3.4-5 6.5-5 1.8 0 3.4.6 4.6 1.7M18 14v7M14.5 17.5h7"/></svg></button>':'<span></span>'
  body='<div class="phoneAppView"><div class="phoneAppTop'+(wxTabTop?' wxTabTop':'')+'">'+(wxTabTop?'<span></span>':'<button class="phoneNavBtn" onclick="phoneBack()" aria-label="返回">‹</button>')+'<h2>'+esc(phoneCurrent?.title||'手机')+'</h2>'+(wxTabTop?wxTopFn:'<button class="phoneNavBtn" onclick="phoneMore()" aria-label="更多"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg></button>')+'</div>'+
  '<div class="phoneAppContent" id="phoneAppContent">'+(phoneCurrent?.html||'')+'</div></div>'
 }
 el.innerHTML='<div class="phoneDevice"><div class="phoneScreen"><div class="phoneWallpaper" data-wallpaper="'+(phoneState()?.prefs.wallpaper||'cover')+'" style="'+phoneWallpaperStyle()+'"></div>'+phoneStatusBar()+
 '<div class="phoneView">'+body+'</div><button class="phoneHomeBar" id="phoneHomeBar" onclick="phoneHome()" aria-label="'+(phoneView==='desktop'?'退出手机':phoneView==='lock'?'解锁':'回到桌面')+'"><span></span></button></div></div>'
 if(phoneView==='lock'){
  let lock=document.getElementById('phoneLock'),y=null
  lock.addEventListener('pointerdown',e=>{if(!e.target.closest('.phoneNotif,.phoneUnlock'))y=e.clientY})
  lock.addEventListener('pointerup',e=>{if(y!=null&&e.clientY-y<-46)phoneUnlock();y=null})
 }
 let homeBar=document.getElementById('phoneHomeBar'),hy=null
 if(homeBar){
  homeBar.addEventListener('pointerdown',e=>hy=e.clientY)
  homeBar.addEventListener('pointerup',e=>{if(hy!=null&&e.clientY-hy<-34)phoneHome();hy=null})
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
 if(!phoneMapPreloaded){phoneMapPreloaded=true;['place1.webp','2.jpg'].forEach(src=>{let im=new Image();im.src=src})}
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
 if(phoneView==='desktop')return phoneClose()
 phoneView='desktop';phoneStack=[];phoneCurrent=null;phoneCurrentAppId=null;phoneRender()
}
function phoneBack(){
 if(phoneView!=='app')return phoneClose()
 if(phoneStack.length){
  let prev=phoneStack.pop()
  // 微信页签页返回时重新渲染，未读角标不拿旧页面快照
  if(prev.wxTab&&typeof wechatHome==='function'){phoneSuppressPush=true;phoneCurrent=prev;phoneCurrentAppId='wechat';wechatHome(prev.wxTab);return}
  phoneCurrent=prev;phoneCurrentAppId=phoneCurrent.appId;phoneRender()}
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
 if(phoneView==='app'&&phoneCurrent&&phoneCurrent.title!==title&&!phoneSuppressPush){
  let content=document.getElementById('phoneAppContent')
  phoneStack.push({...phoneCurrent,scroll:content?.scrollTop||0})
 }
 phoneSuppressPush=false
 phoneView='app';phoneCurrentAppId=appId||phoneCurrentAppId
 phoneCurrent={title,html,scroll:0,appId:phoneCurrentAppId,wxTab:(html.match(/data-wx-tab="(\w+)"/)||[])[1]||null}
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
 phoneRenderApp('设置','<h3>个人资料</h3><div class="phoneSettingGroup">'+'<div class="phoneSettingRow"><div><b>微信名</b><small>可中文/表情，不改真实姓名</small></div><input id="wxMyNameInput" autocomplete="off" maxlength="24" value="'+esc(myWxName())+'"></div>'+'<div class="phoneSettingRow"><div><b>微信号</b><small>字母数字下划线 6–20 位</small></div><input id="wxMyIdInput" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20" value="'+esc(myWxId())+'"></div>'+'<small id="wxProfileMsg" role="alert"></small>'+cityButton('保存微信资料','wxSaveMyProfile()')+'</div><h3>外观</h3><div class="phoneSettingGroup"><div class="phoneSettingRow"><div><b>壁纸</b><small>封面原图、雨夜壁纸或暗红渐变</small></div>'+seg('wallpaper',[['cover','封面'],['rain','雨夜'],['dark','暗红']])+'</div></div>'+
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
  wechat:()=>wechatHome('chat'),sms:smsHome,
  messages:()=>wechatHome('chat'),phone:callCenter,moments:moments,group:groupChat,contacts:()=>wechatHome('contacts'),city:cityDynamics,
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
