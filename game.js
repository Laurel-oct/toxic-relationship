const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)],esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),read=k=>expandArt151(JSON.parse(gameStorage.getItem('tr'+k)||'null')),save=(k,v)=>save151(k,v),icon=i=>'<svg viewBox="0 0 24 24"><path d="'+['M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6','M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m3-11q7 7 0 14','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6','M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-9 2v4','M6 4l13 8-13 8z','M4 7h6l2 2h9v11H3V7z M4 7V4h6l2 2h7','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M5 4h14v16H5zM8 4v16M11 9h5M11 13h4'][i]+'"/></svg>'
let g
/* V151 存档瘦身：朋友圈/聊天里的地图图是 MAP_ART56 的 data URI，同一张图被重复存几百次，
   存档涨到 22MB 超 localStorage 配额。落盘时换成 art56:N 编号，读档时展开回原图；
   导出同样瘦身。未知长 data URI 不进存档（置空），避免再次撑爆。 */
function artIndex151(){try{return typeof MAP_ART56!=='undefined'&&Array.isArray(MAP_ART56)?MAP_ART56:[]}catch{return[]}}
function slimArt151(v){
 const art=artIndex151()
 return JSON.parse(JSON.stringify(v,(k,x)=>{
  if(typeof x!=='string')return x
  if(x.startsWith('art56:'))return x
  if(x.length>2000&&x.startsWith('data:image/')){const i=art.indexOf(x);return i>=0?'art56:'+i:''}
  return x}))
}
function expandArt151(v){
 const art=artIndex151();if(!art.length||!v||typeof v!=='object')return v
 return JSON.parse(JSON.stringify(v,(k,x)=>{
  if(typeof x==='string'&&x.startsWith('art56:')){const i=+x.slice(6);return art[i]||''}
  return x}))
}
function trimSave151(v){
 const c=slimArt151(v),a=c?.arc;if(!a)return c
 if(a.moments?.list)a.moments.list=a.moments.list.slice(-60)
 if(a.dynamics?.list)a.dynamics.list=a.dynamics.list.slice(-40)
 if(a.group?.list)a.group.list=a.group.list.slice(-40)
 if(a.phone?.bannerKeys)a.phone.bannerKeys=a.phone.bannerKeys.slice(-50)
 if(a.chat43?.convs)Object.values(a.chat43.convs).forEach(cv=>{if(cv?.msgs)cv.msgs=cv.msgs.slice(-80)})
 if(a.history)a.history=a.history.slice(-50)
 return c
}
let saveFailAt151=0
function save151(k,v){
 try{gameStorage.setItem('tr'+k,JSON.stringify(slimArt151(v)));return true}
 catch(e){
  try{gameStorage.setItem('tr'+k,JSON.stringify(trimSave151(v)));return true}
  catch(e2){
   const now=Date.now()
   if(now-saveFailAt151>60000){saveFailAt151=now;try{alert('保存失败：浏览器存储空间不足。这次进度没有存上，请到「存档管理」导出存档，或清理浏览器站点数据后重试。')}catch{}}
   throw e2
  }
 }
}
function manualSave151(i){
 if(read(i)&&!confirm('覆盖这个存档？'))return
 try{save(i,g);slots();const m=$('transferMsg');if(m)m.textContent='已保存到存档 '+i+'。'}
 catch{alert('保存失败：浏览器存储空间不足，存档 '+i+' 没有存上。请先导出存档备份。')}
}
function createGuard(){
 const old=read(0)
 if(!old)return create()
 const empty=[1,2,3].filter(i=>!read(i))
 pop('新开会覆盖自动存档','<p>自动存档里还有一局：<b>'+saveLabel(old)+'</b>。生成新档案后它会被覆盖，找不回来。</p><div id="transferMsg" role="status"></div>'+
  '<button class="outline" onclick="exportGame()">先导出自动存档备份</button>'+
  (empty.length?empty.map(i=>'<button class="outline" onclick="stashAuto151('+i+')">转存到手动存档 '+i+' 再新开</button>').join(''):'<p><small>手动存档 1/2/3 都满了，先导出备份，或到存档管理处理。</small></p>')+
  '<button class="primary" onclick="modal.close();create()">不用备份，直接新开</button>'+
  '<button onclick="modal.close()">取消</button>')
}
function stashAuto151(i){
 try{save(i,read(0))}catch{alert('转存失败：浏览器存储空间不足。请先导出存档备份。');return}
 pop('已转存','<p>自动存档已转存到手动存档 '+i+'，之后可在存档管理读取。</p><button class="primary" onclick="modal.close();create()">继续新开</button><button onclick="modal.close()">取消</button>')
}
/*SCORE — playback state is separate from story saves. */
const score37=(()=>{
 const titles={
  ash:'Nocturne in Ash（夜色独白）',city:'Passing Windows（沿街的窗）',
  night:'Neon River（霓虹入江）',spring:'April Bell（四月下课铃）',
  velvet:'Velvet Knot（绒结）',glass:'Glass Hours（玻璃时分）',tide:'Undertow（回潮）',
  wire:'Tripwire（一触即发）',silk:'Unsent（未寄的信）',dawn:'First Light（破晓）'
 }
 const stored=(key,def)=>{try{return read(key)??def}catch{return def}}
 const persist=(key,v)=>{try{save(key,v)}catch{}}
 const level=(k,v)=>Math.min(100,Math.max(0,Number(stored(k,v))||0))
 let enabled=stored('bgm',false)===true,volume=level('musicVolume',70)
 let fx=level('fxVolume',stored('fx',true)===false?0:60)
 let context,master,clickBus,active,request,timer,failed=false,scene=0,overlay
 const cache=new Map()
 const cue=(id,mix='')=>({id,mix})
 const ending=id=>[1,2,6,7].includes(id)?cue('silk','余音'):
  [5,10,11,12].includes(id)?cue('dawn'): [3,13].includes(id)?cue('ash','暗流'):cue('silk')
 function person(i,privateDate=false){
  const r=g?.arc?.roles[i],l=g?.city?.links[i]
  if(!r?.male||!l)return cue('city')
  const id=({'心动对象一':'velvet','心动对象二':'glass','心动对象三':'tide'})[r.kind]||['ash','silk','night'][(i+2)%3]
  const mix=r.ex?'残影':l[2]>=8?'失控':l[2]>=5||r.need>=65&&r.trust<45?'暗流':
    r.reunions&&g.arc.partner===i?'重逢':privateDate?'耳语':l[0]>=70||r.need>=55?'依恋':''
  return cue(id,mix)
 }
 function choose(){
  const q=g?.city?.pending
  if(q&&g?.t)return cue('wire',q.clash||q.scene32?.key==='clash'?'对峙':'')
  if(gameDialog.open&&overlay)return overlay
  if(scene===0)return cue('ash')
  if(scene===1||!g?.arc)return cue('silk')
  if(g.end!=null)return ending(g.end)
  const s=g.arc.scene
  if(s&&document.querySelector('#app .play32')){
   if(/^(crisis|cost|press|rival|clash|witness)/.test(s.key))return cue('wire')
   if(/^(origin|duet|answer|personal|final|show|after)/.test(s.key))return person(s.i)
   if(s.key==='opening'&&g.w===0)return cue('spring')
   if(s.key==='opening'&&g.w===3)return cue('city','午后')
  }
  return g.done||g.ap<=1?cue('night'):cue('city')
 }
 // Each variation uses the same recorded motif. Rate, cutoff, bass, echo and level.
 const mixes={
  '':[1,19500,0,0,1], '耳语':[.94,3800,2,.13,.86], '依恋':[.98,14500,1,.17,.96],
  '暗流':[.89,2550,5,.09,.88], '失控':[1.095,8000,4,.18,.86],
  '残影':[.78,1900,-2,.27,.87], '重逢':[.955,8800,1,.21,.93],
  '余音':[.87,4400,0,.14,.9], '对峙':[1.11,18000,3,.05,.95],
  '午后':[1.045,12000,0,.05,1], '远音':[.97,2200,-2,.06,.55]
 }
 function show(){
  const m=$('music')
  if(m){
   m.innerHTML=icon(+enabled)+' 音乐 · '+(enabled?'开':'关')
   m.setAttribute('aria-pressed',enabled)
  }
  const el=$('audioPanel')
  if(!el)return
  if(!el.childElementCount){
   el.innerHTML='<div class="scoreLine"><b>BGM</b><span id="playing" role="status" aria-live="polite"></span><button id="musicSwitch" onclick="sound()"></button></div>'+
   ['音乐音量','音效音量'].map((label,i)=>'<label class="scoreSlider">'+label+'<output id="pct'+i+'"></output><input aria-label="'+label+'" type="range" min="0" max="100" step="1" id="vol'+i+'"></label>').join('')
   ;[0,1].forEach(i=>{
    const slider=$('vol'+i)
    slider.oninput=()=>{
     const value=+slider.value
     if(i){fx=value;persist('fxVolume',fx);persist('fx',fx>0)}
     else{volume=value;persist('musicVolume',volume)}
     adjust();show()
    }
    if(i)slider.onchange=tap
   })
  }
  const sw=$('musicSwitch')
  sw.setAttribute('aria-pressed',enabled);sw.setAttribute('aria-label','背景音乐')
  sw.textContent=enabled?'开启':'关闭'
  const running=context?.state==='running'
  const title=!enabled?'已关闭':failed&&!active?'暂时无法播放':!running?'等待播放':
   active?titles[active.id]+(active.mix?' · '+active.mix:''):'正在加载…'
  $('playing').textContent='♪  当前曲目：'+title
  ;[volume,fx].forEach((v,i)=>{
   $('pct'+i).textContent=v+'%'
   $('vol'+i).value=v;$('vol'+i).style.setProperty('--at',v+'%')
  })
 }
 function adjust(){
  if(!master)return
  master.gain.setTargetAtTime(.63*(volume/100)**1.5,context.currentTime,.018)
  clickBus.gain.setTargetAtTime((fx/100)**1.5,context.currentTime,.009)
 }
 function tap(){
  if(!context||!fx)return
  const t=context.currentTime
  for(const [freq,delay,amp] of [[880,0,.052],[1318,.022,.025]]){
   const o=context.createOscillator(),v=context.createGain()
   o.frequency.value=freq
   v.gain.setValueAtTime(0,t+delay);v.gain.linearRampToValueAtTime(amp,t+delay+.003)
   v.gain.exponentialRampToValueAtTime(.00001,t+delay+.09)
   o.connect(v).connect(clickBus);o.start(t+delay);o.stop(t+delay+.1)
  }
 }
 function unlock(){
  try{
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)()
    master=context.createGain();clickBus=context.createGain()
    master.gain.value=clickBus.gain.value=0
    master.connect(context.destination);clickBus.connect(context.destination);adjust()
    context.onstatechange=()=>{show();if(context.state==='running')plan()}
   }
   if(context.state!=='running')context.resume().catch(show)
   if(enabled&&!active&&!request)plan()
  }catch{failed=true;show()}
 }
 function fade(old,seconds){
  if(!old)return
  const t=context.currentTime,p=old.out.gain,v=p.value
  p.cancelScheduledValues(t);p.setValueAtTime(v,t);p.linearRampToValueAtTime(0,t+seconds)
  old.src.stop(t+seconds+.02)
 }
 function play(buffer,c){
  const t=context.currentTime,old=active
  const [speed,hz,db,echo,gain]=mixes[c.mix]
  const src=context.createBufferSource(),low=context.createBiquadFilter(),bass=context.createBiquadFilter()
  const out=context.createGain(),delay=context.createDelay(),wet=context.createGain()
  src.buffer=buffer;src.loop=true;src.playbackRate.value=speed
  low.frequency.value=Math.min(hz,context.sampleRate*.47);low.Q.value=-3
  bass.type='lowshelf';bass.frequency.value=160;bass.gain.value=db
  src.connect(low).connect(bass).connect(out).connect(master)
  if(echo){
   delay.delayTime.value=c.mix==='残影'?.49:.295;wet.gain.value=echo
   bass.connect(delay).connect(wet).connect(out)
  }
  const offset=old?.id===c.id?(old.offset+(t-old.t)*old.speed)%buffer.duration:0
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(gain,t+(old?1.45:.52))
  src.onended=()=>{for(const node of [src,low,bass,delay,wet,out])node.disconnect()}
  src.start(t,offset);active={...c,src,out,offset,t,speed};fade(old,1.45)
 }
 async function refresh(){
  const c=choose(),key=c.id+'/'+c.mix
  if(request?.key===key&&enabled)return
  request?.abort();request=null
  if(!enabled||!context){
   fade(active,.16);active=null;show();return
  }
  if(active?.id===c.id&&active.mix===c.mix){show();return}
  const job=new AbortController();job.key=key;request=job;failed=false;show()
  try{
   let buffer=cache.get(c.id)
   if(!buffer){
    const res=await fetch('bgm/'+c.id+'.mp3',{signal:job.signal})
    if(!res.ok)throw Error('BGM '+res.status)
    buffer=await context.decodeAudioData(await res.arrayBuffer())
   }
   if(job!==request||!enabled)return
   const target=choose()
   if(target.id!==c.id||target.mix!==c.mix){plan();return}
   cache.delete(c.id);cache.set(c.id,buffer)
   if(cache.size>3)cache.delete(cache.keys().next().value)
   play(buffer,c)
  }catch(e){if(job===request){failed=true;console.warn('BGM',c.id,e)}}
  finally{if(job===request){request=null;show()}}
 }
 function plan(){clearTimeout(timer);timer=setTimeout(refresh,130)}
 for(const event of ['pointerdown','keydown'])document.addEventListener(event,unlock,true)
 document.addEventListener('click',e=>{
  unlock()
  if(e.target.closest('button,summary,.logo,input[type=checkbox],input[type=radio]'))tap()
 },true)
 new MutationObserver(()=>{if(!gameDialog.open){overlay=null;plan()}}).observe(gameDialog,{attributes:true,attributeFilter:['open']})
 window.addEventListener('online',plan)
 return {show,person,ending,cue,scene(n){scene=n;plan()},
  modal(c){if(c!=='settings')overlay=c;plan()},
  toggle(){enabled=!enabled;persist('bgm',enabled);if(enabled)unlock();clearTimeout(timer);refresh()}
 }
})()
function sceneMusic(n){score37.scene(n)}
function sound(){score37.toggle()}
function syncAudio(){score37.show()}
function syncRain82(){const off=read('dry')===true;['rainToggle','rainSwitch82'].forEach(id=>{const b=$(id);if(b){b.textContent='雨丝 · '+(off?'关':'开');b.setAttribute('aria-pressed',String(!off))}})}
function toggleRain(){save('dry',read('dry')!==true);syncRain82();updateRain140()}
function updateRain140(){const r=$('rain');if(!r)return;const mode=document.body.dataset.rain140,sky=document.body.dataset.sky||'';r.hidden=!(mode==='cover'?read('dry')!==true:mode==='game'&&/雨/.test(sky))}
new MutationObserver(()=>updateRain140()).observe(document.body,{attributes:true,attributeFilter:['data-sky']})

$('controls').innerHTML='<button id="music" style="width:auto;padding:0 10px;border-radius:22px;font-size:13px" title="音乐" onclick="sound()">'+icon(0)+'</button><button id="rainSwitch82" style="width:auto;padding:0 10px;border-radius:22px;font-size:13px" title="雨丝开关" aria-pressed="true" onclick="toggleRain()">雨丝 · 开</button><button title="全屏" onclick="full()">'+icon(2)+'</button><button title="设置" onclick="settings()">'+icon(3)+'</button>'
async function full(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{pop('全屏','当前浏览器不支持全屏。')}}
let navStack=[],navTitle=''
function navReset(){navStack=[];navTitle=''}
function pop(t,h,music,bare){if(g?.t&&g.city?.daily&&g.end==null){if(town().pending?.incoming&&!t.startsWith('私会 · '))return encounter();if(town().pending?.obsession&&t!=='失衡 · 反复确认'||town().pending?.clash&&t!=='修罗场 · 同一张桌子')return encounter();if(daily().ill&&!town().pending&&t!=='急诊 · 雾川市立医院'&&!/^(通话|来电|已挂断|无人接听|对方|已取消|留言已送达|电话)/.test(t))return hospital();h=(bare?'':vitals())+h}
 const m=$('modal')
 if(/^(同居|提出同居|住到一起|先不住一起|求婚|向他求婚|先不结婚|结婚了|婚后|称呼定下|官宣|规则定下|家里变了样|装修氛围|戒指|共同账户|冷静期|继续过|搬出|离婚)/.test(t))navStack=[]
 else if(!m.open)navStack=[]
 else if(navTitle&&navTitle!==t){m.querySelector('.statToast')?.remove();const at=navStack.findIndex(e=>e.title===t);if(at>=0)navStack.length=at;else navStack.push({title:navTitle,html:m.innerHTML,scroll:m.scrollTop})}
 m.innerHTML='<div class="row"><h2>'+t+'</h2><button class="close" aria-label="关闭" onclick="closeModal()">×</button></div>'+h;if(!m.open)m.showModal();m.scrollTop=0;navTitle=t;score37.modal(music)}
function closeModal(){
 const hadPending=typeof pendingChoice!=='undefined'&&pendingChoice!=null
 if(typeof clearPendingChoice==='function')clearPendingChoice()
 const forced=hadPending||g?.city?.pending||g?.city?.daily?.ill
 if(!forced&&navStack.length){const prev=navStack.pop(),m=$('modal');m.innerHTML=prev.html;navTitle=prev.title;if(!m.open)m.showModal();m.scrollTop=prev.scroll||0;score37.modal();return}
 navReset();$('modal').close()}
$('modal').addEventListener('cancel',e=>{e.preventDefault();closeModal()})
/* 数值变化小弹窗：点击前后快照 diff，覆盖一切同步结算的活动。 */
let toastTimer=null
function statSnapshot(){
 try{
  if(!g?.t||!g.city?.daily||typeof permanent!=='function')return null
  const v=daily(),l=life()
  return {ref:g,t:g.t,offset:v.offset,skills:skills.map((_,i)=>permanent(i)),points:l.points.slice(),
   vitals:[v.energy,v.mood,v.clean],knowledge:v.knowledge,cook:v.cook,
   career:[l.xp||0,l.studyXP||0,l.performance||0],cash:balance(),
   links:town().links.map(x=>x.slice())}
 }catch{return null}
}
function statDiff(a,b){
 if(!a||!b||a.ref!==b.ref||a.t!==b.t||a.offset!==b.offset)return []
 const out=[],add=(label,d,money=false)=>{if(d)out.push(label+' '+(d>0?'+':'−')+(money?'¥'+Math.abs(d).toLocaleString():Math.abs(d)))}
 a.skills.forEach((v,i)=>add(skills[i],b.skills[i]-v))
 a.points.forEach((v,i)=>add(techniques[i]+'技能',b.points[i]-v))
 add('学识',b.knowledge-a.knowledge);add('烹饪技能',b.cook-a.cook)
 a.vitals.forEach((v,i)=>add(['体力','心情','清洁'][i],b.vitals[i]-v))
 add('职场经验',b.career[0]-a.career[0]);add('学业经验',b.career[1]-a.career[1]);add('绩效',b.career[2]-a.career[2])
 a.links.forEach((v,i)=>{if(!b.links[i])return;const n=nameAt(g,i+1);add(n+'好感',b.links[i][0]-v[0]);add(n+'暧昧',b.links[i][1]-v[1]);add(n+'醋意',b.links[i][2]-v[2])})
 add('资金',b.cash-a.cash,true)
 return out
}
function statToast(items){
 if(!items.length)return
 document.querySelector('.statToast')?.remove();clearTimeout(toastTimer)
 const el=document.createElement('div');el.className='statToast';el.setAttribute('role','status')
 el.textContent=items.slice(0,10).join('　·　')
 const host=$('modal').open?$('modal'):document.body;host.append(el)
 requestAnimationFrame(()=>el.classList.add('show'))
 toastTimer=setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.remove(),250)},3000)
}
document.addEventListener('click',()=>{
 const before=statSnapshot();if(!before)return
 setTimeout(()=>statToast(statDiff(before,statSnapshot())),0)
},true)
function settings(){pop('游戏设置','<div id="audioPanel"></div><p>正文字号</p><input type="range" min="16" max="26" value="'+(read('size')||18)+'" oninput="save(\'size\',this.value);font()"><div><button id="rainToggle" onclick="toggleRain()">雨丝 · '+(read('dry')===true?'关':'开')+'</button><button onclick="home()">回到标题</button><button onclick="slots()">存档管理</button></div>','settings');syncAudio()}
function font(){document.querySelectorAll('.story').forEach(x=>x.style.fontSize=(read('size')||18)+'px')}
$('rain').innerHTML=Array.from({length:70},()=>'<i style="left:'+Math.random()*110+'%;animation-delay:-'+Math.random()*4+'s;animation-duration:'+(1+Math.random()*2)+'s"></i>').join('');if(read('rain105')!==true){save('rain105',true);save('dry',false)}document.body.dataset.rain140='none';updateRain140();syncRain82()
function screen(h,img='art',dark=0){delete document.body.dataset.sky;document.body.dataset.rain140=h.includes('class="cover"')?'cover':(typeof g!=='undefined'&&g&&g.t?'game':'none');navReset();$('modal').close();$('foot').style.display='none';$('back').classList.toggle('titleArt',h.includes('class="cover"'));$('back').classList.toggle('coverArt',img==='art');$('back').style.backgroundImage='url('+img+'.jpg)';$('back').style.filter='brightness('+(1-dark)+')';$('app').innerHTML=h;scrollTo(0,0);font();updateRain140()}
function saveLabel(a){if(!a)return'';let day='DAY'+String(a.t||1).padStart(2,'0');try{let who=a.finalName||a.him||nameAt(a,(a.arc?.focus||0)+1);return esc(a.me||'主控')+' × '+esc(who||'他')+' · '+day}catch(e){return esc(a.me||'主控')+' · '+day}}
function home(){sceneMusic(0);g=null;screen('<div class="cover"><h1>危险共生</h1><div class="en">Dangerous Symbiosis</div><div class="motto">我们互为解药，亦互为毒药。</div><div><button class="release25" onclick="showRelease25()">V154 · '+(read('release')===154?'更新说明':'新版本已上线')+'</button></div><button class="primary" onclick="createGuard()">'+icon(4)+'开始游戏</button><button class="outline" onclick="resume()">'+icon(5)+'继续游戏'+(read(0)?' · '+saveLabel(read(0)):'')+'</button></div>');$('foot').style.display='flex';$('foot').innerHTML='<button onclick="handbook36(1)">'+icon(6)+'游戏攻略</button><button onclick="album()">'+icon(7)+'结局图鉴</button><button onclick="slots()">存档管理</button><button onclick="guide()">游戏指南</button><button onclick="shareGame()">分享游戏</button>';if(temporaryGame&&!window.warnedStorage){window.warnedStorage=true;pop('当前为临时模式','浏览器未提供可用存储，离开前请在存档管理中导出存档。')}}
function guide(t='游戏指南'){
 pop(t,'<section class="brandIntro"><b>危险共生 · 雾川</b><br>我们是彼此的解药，也是最先见血的毒。</section>'+
 '<p>凌晨一点，你刚把他的备注改回全名，屏幕就亮了。</p><p>「睡了吗？」</p><p>你盯着那行字。昨晚你也问过他这三个字，直到天亮，他连已读都没给。</p><p>你敲出「有事吗」，又一格格删掉。你想听他亲口认输说想你，也想让他尝尝等不到回音的夜。</p>'+
 '<p>在雾川，爱意和执念总披着寻常问候的外衣。谁先低头，谁就把筹码交到对方手里？当嫉妒、依赖与背叛一齐压上来，你依然可以决定靠近谁、抽身离开，或把今晚只留给自己。</p>',null,true)
}
ends.push(
 ['别人的第二顺位','@n把那张写着「临时」的便签翻面，背面是再寻常不过的双人点单。等菜时他指尖轻敲桌面，还是忍不住问你能不能把最早那张票据也交出来——他认了名分，却始终咽不下你最初望向别人的那一眼。'],
 ['替补席空了','@n跨出两步又折返确认你的位置，走到路口时，他第一次没有回头防备身后。「以后我吃醋，就明着算账。」信号灯跳了两下，他压低嗓音补上后半句：「你也别再拿我当刀去试别人。」'],
 ['第二次初恋','@n把备注改回原样，旧记录整页未动，停在决裂那晚时呼吸明显慢了半拍。「不删了。」他把屏幕推到你面前，「下次谁再提散伙，先从这页往后看清楚。」'],
 ['留一盏灯作证','@n每晚都等那扇窗亮起才肯离开；有天你忘了开灯，凌晨三点推窗，楼下的身影仍在。「明天还来？」他仰脸看你，语气像讨债也像宣誓：「你不问，我也来。」']
)
const routes=[
 [6,'A · 明确选择','没交往且没达标。初告白要好感 ≥ 50、信任 ≥ 25；前任要好感 ≥ 45、信任 ≥ 30，且至少分开一回合。'],
 [12,'A','挑前任或复合过的人并够交往线，优先于其他牵手结局。'],
 [11,'A','挑可攻略的男性嫉妒对象、谈成且不走复合线。'],
 [10,'A','挑第二或第三位心动对象、谈成且不走复合线。'],
 [13,'A','挑第一位心动对象且谈成、无复合经历，结算后信任 < 32、依赖 ≥ 45。'],
 [1,'A','没进前面结局，执着 < 30 且不安 > 52。'],
 [3,'A','没进前面结局，伤害 ≥ 24 且执着 ≥ 40。'],
 [0,'A','没进前面结局，真实暴露 ≥ 24。'],
 [8,'A','没进前面结局，真实暴露 < 24。'],
 [7,'B · 独自离开','谁都不选。'],
 [2,'C · 停在今晚','伤害 ≥ 32。'],[9,'C','伤害 < 32。'],
 [5,'D · 交换真话','真实暴露 ≥ 30 且该角色好感 > 35。'],[4,'D','真实暴露 < 30，或该角色好感 ≤ 35。']
]
function collect(p,id,source){
 const i=id??p.end
 try{
 const ids=read('ends')||[]
 if(!ids.includes(i)){save('ends',ids.concat(i));const src=read('endSrc')||{};src[i]=source||'首通';save('endSrc',src)}
 if(!read('memory'+i))save('memory'+i,{me:p.me,him:p.finalName||p.him,l:p.log.at(-1),text:p.coda||ends[i][1]})
 }catch{alert('浏览器空间不足，结局或回忆未能完整保存。')}
}
function replay(i,filter=0){
 if(!(read('ends')||[]).includes(i))return
 const m=read('memory'+i),l=m?.l,y=$('modal').scrollTop
 pop(esc(ends[i][0])+' · 回忆','<div style="position:sticky;top:0;background:#20161e;padding:8px"><button onclick="album('+y+','+filter+')">返回图鉴</button> <button class="outline" onclick="modal.close()">退出回忆</button></div>'+
 (l?'<p>'+esc(m.me)+' × '+esc(m.him)+'　·　第 '+l.t+' 回合</p><h3>'+esc(l.event)+'</h3><p>'+esc([l.story,...(l.notes||[]),l.echo].filter(Boolean).join('\n'))+'</p><div class="note">你　'+esc(l.txt)+'<p>'+esc(l.out)+'</p></div>'+(l.inner?'<p>你　'+esc(l.inner)+'</p>':''):'<p>旧记录仅保留了结局正文。</p>')+
 '<div class="line"><h2>'+esc(ends[i][0])+'</h2><p>'+esc(m?.text??ends[i][1])+'</p></div>',score37.ending(i))
}
for(let slot=0;slot<=3;slot++){
 const old=read(slot)
 if(old?.end!=null&&old.log?.length)collect(old)
}
function resume(i=0){if(!read(i))return slots();g=read(i);let old=!g.arc;if(old&&!read('before32')){try{save('before32',g)}catch{}}preparePeople(g);if(typeof exFaceFix77==='function')try{exFaceFix77()}catch{}if(!g.city?.life)life().opening=3280;let l=life();daily();if(old){upgrade32(g);l.showUpgrade=true}lobby()}
function slots(){pop('存档管理',transferUI+(read('before32')?'<button class="outline" onclick="exportGame(true)">导出首次升级前的存档</button>':'')+[0,1,2,3].map(i=>{let a=read(i);return '<div class="line">'+(i?'存档 '+i:'自动保存')+'　'+(a?saveLabel(a)+'<button onclick="resume('+i+')">读取</button>':'空')+(g&&g.t&&i?'<button onclick="manualSave151('+i+')">保存</button>':'')+'</div>'}).join('')+(!g&&!read(0)?'<button class="primary" onclick="createGuard()">新建故事</button>':''))}
const worlds=['校园','都市日常','娱乐圈','职场','自订'],attach=['焦虑型','回避型','混合型','随机'],types=['冷暴力','间歇性强化','煤气灯效应','情绪爆发','制造嫉妒','逃避','试探','被动攻击','情感勒索','过度解读与焦虑投影'],rels=['暗恋／单恋','点头之交','普通朋友','好朋友','同校／同事','暧昧期','Situationship','已确认关系','已分手','随机'],prefs=['冷暴力拉扯型','情绪爆发型','嫉妒制造型','逃避回避型','发疯索爱型','混合型','随机'],roles=[['大三 | 新闻系','研三 | 新闻系','大四 | 新闻系'],['自由摄影师','建筑师','共同好友'],['演员','歌手','合作艺人'],['项目助理','设计主管','同事'],['新成员','搭档','朋友']],labels=['执着值','不安触发','伤害累积','真实暴露','嫉妒浓度'],names=['沈叙','江时雨','林序言','季以珩','尹澈','陆闻舟']
const typeHints=['用沉默表达不满','忽冷忽热，让人放不下','否认说过的话，让你怀疑自己','积压的情绪突然爆发','故意亲近别人，惹你吃醋','一谈关系就躲开','假装要走，看你会不会挽留','用反话或拖延表达不满','让你因愧疚而让步','把小细节当成变心的信号']
const plotHints=['冷落彼此，等对方低头','争吵后又想靠近','借第三人试探感情','一方追问，一方躲闪','激烈索求爱的证明','多种模式交替出现','随机抽取一种偏向']
function field(k,n,v='',opts){return '<label>'+n+(opts?'<select id="'+k+'">'+opts.map((x,i)=>'<option value="'+esc(x)+'" '+(v===x?'selected':'')+'>'+esc(x)+(k==='pref'?' · '+plotHints[i]:'')+'</option>').join('')+'</select>':'<input id="'+k+'" maxlength="80" value="'+esc(v)+'" '+(/^(?:age|hage|extraAge\d+)$/.test(k)?'type="number" min="18" max="50"':'')+'>')+'</label>'}
function checks(k,a){return a.map((x,i)=>'<label><input type="checkbox" name="'+k+'" value="'+i+'"> '+x+(k==='types'?'<span style="color:#c9bacc;font-size:14px"> · '+typeHints[i]+'</span>':'')+'</label>').join('')}
function create(){kept=-1;resetCast32();sheet=[...skills,"学识"].map(aptitude);sceneMusic(1);drafts=[];maleID=0;faceID=0;w=undefined;g=null;screen('<div class="panel"><div class="start36"><small>DANGEROUS SYMBIOSIS　 /　角色创建</small>'+bookButtons36()+'</div><div id="roller"></div><h2>选择你们的世界</h2><div id="bgPicker">'+bgPickerHTML()+'</div><label class="bgSelectLabel">从 25 种预设背景中挑选（点骰子随机场景）<select id="worldChoice" tabindex="-1" aria-hidden="true" onchange="pickSetting(this.value)"><option value="">选择背景</option>'+[...worlds.slice(0,4),...specials.map(a=>a[0])].map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('')+'</select></label><div id="form"></div></div>','art',.54);setupRoll();attachDie34($('worldChoice'));pickSetting(0)}
let w
function baseWorld(i){w=i;let r=roles[i];$('form').innerHTML=(i===4?field('custom','场域与地点'):'')+'<h3 class="line">你的角色</h3><div class="leadFields33">'+mePic80()+field('me','姓名')+field('age','年龄 · 18–50',i===0?20:23)+field('job','身份与环境',r[0])+educationField29(0)+field('look','外貌与体格')+field('face','表面性格','冷静独立')+field('inner','真实状态','害怕被忽略')+field('att','依恋模式','',attach)+field('past','童年阴影','随机',['被忽视','被过度控制','曾被抛弃','不稳定的爱','随机'])+'</div><details><summary>喜欢他的原因 · 多选或自填</summary>'+checks('why',why)+field('other','其他')+'</details>'+leadHead33(0)+field('him','姓名')+field('hage','年龄',25)+field('role','身份与环境',r[1])+field('nature','表面性格','礼貌疏离')+field('ha','依恋模式','回避型',attach)+field('call','你对他的称呼 · 默认姓名')+field('nick','他对你的称呼 · 默认姓名')+'</div><details open><summary>行为方向 · 列表中首个选中项为主，留空随机</summary><div class="grid">'+checks('types',types)+'</div></details></details><div id="extra32"></div><h3>嫉妒对象</h3>'+[0,1,2].map(j=>'<details class="leadCard33" '+(!j?'open':'')+'><summary><span>嫉妒对象 '+['A','B','C'][j]+'</span></summary><div class="leadFields33"><div class="rivalHead80" id="rival'+j+'"></div>'+field('n'+j+'0','姓名',j?'':'许知夏')+'<label>年龄 · 18–50<input type="number" min="18" max="50" id="rAge32'+j+'" value="'+(i===0?21:24+j)+'"></label>'+field('n'+j+'1','身份',r[2])+field('n'+j+'2','气质','直率')+'<div class="sexRow80" id="rivalSex'+j+'"></div><label>牵涉哪位心动对象<select id="target32'+j+'"></select></label><label>依恋模式<select id="rStyle32'+j+'">'+attach.slice(0,3).map((t,n)=>'<option '+((n===(j+2)%3)?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+field('n'+j+'3','与你的关系','旧识')+field('n'+j+'4','与所选心动对象的关系','朋友')+field('n'+j+'5','真实情感','随机',['随机'])+'<small style="grid-column:1/-1"><span id="relationHint'+j+'"></span></small></div></details>').join('')+'<h3>关系背景</h3><div class="grid">'+field('meet','你们如何相遇','',['日积月累相处','外地偶遇，一夜深谈','合作认识','第一天就注意到他','随机'])+field('meet2','自填相遇经历 · 优先')+field('rel','现阶段','暧昧期',rels)+field('pref','剧情偏向','混合型',prefs)+'</div><p id="err"></p><button class="primary" onclick="init()">生成初始档案</button>'}
const val=k=>$(k).value.trim(),checked=k=>Array.from(document.querySelectorAll('[name='+k+']:checked'),x=>+x.value)
function init(){if(!validateSchool()||!validCast32())return;let p={faceID,maleID,rivals:drafts.slice(0,countNPC),w,t:0,log:[],npc:[],world:w===4?val('custom'):worlds[w]};for(let k of 'me age job look face inner att past him hage role nature ha call nick rel pref meet'.split(' ')){let el=$(k);p[k]=val(k)==='随机'?pick(Array.from(el.options,x=>x.value).slice(0,-1)):val(k)}
for(let j=0;j<countNPC;j++){let a=Array.from({length:6},(_,k)=>val('n'+j+k));if(a[5]==='随机')a[5]=pick(motives32[drafts[j].sex]);if(a[0])p.npc.push(a)}
if(!p.me||!p.him||!p.world||!p.npc.length||!$('age').checkValidity()||!$('hage').checkValidity()||+p.age<18||+p.hage<18)return $('err').textContent='请填写场域、双方姓名、18–50 岁的年龄和至少一位嫉妒对象。'
p.call||=p.him;p.nick||=p.me;p.meet=val('meet2')||p.meet;p.why=checked('why').map(i=>why[i]).concat(val('other')).filter(Boolean);p.m=checked('types');if(!p.m.length)p.m=[pick([0,3,4,5,8][prefs.indexOf(p.pref)]!=null?[[0,3,4,5,8][prefs.indexOf(p.pref)]]:types.map((_,i)=>i))]
let r=rels.indexOf(p.rel);p.v=[[40,20,30][attach.indexOf(p.att)],r===8?46:r>=5?35:18,r===8?20:r===7?7:0,7,0];p.h=r===0?0:r*5;p.a=r===0?0:r>=5?42:20;p.next=pick([3,4,5]);p.first=w===4?p.world+' · 初见':pick(events[w]);p.secret=pick(['你把最后一把伞留给他的那天','你隔着人群一眼认出他的那天','你叫他的名字，没再加任何称谓的那天']);g=p;cast32(p);town().base=sheet.slice(0,9);daily().knowledge=sheet[9];life();delete p.schoolChoices;pop('初始化确认',castRecap32()+educationPreview29()+'<p>学识 '+daily().knowledge+' · 每天 5 点行动力 · 初始资金 '+money(balance())+'</p><small>人物设定已生成。确认后将更新自动存档。</small><p><button onclick="modal.close()">返回修改</button><button class="primary" onclick="next()">确认开始</button></p>')}

function profile(){let p=g;return '<p>'+esc([p.world,p.rel,p.pref].join(' · '))+'</p><p>'+esc([p.me,p.age+'岁',p.job,p.att,p.face,p.inner,p.look,p.past].filter(Boolean).join(' / '))+'<br>'+esc([p.him,p.hage+'岁',p.role,p.ha,p.nature].join(' / '))+'</p><p>称呼　'+esc(p.call)+' ⇄ '+esc(p.nick)+'<br>相遇　'+esc(p.meet)+'<br>'+esc(p.why.join('。'))+'</p><p>其他角色　'+esc(p.npc.map((a,j)=>[a[0],rival(p,j)?rivalCode(rival(p,j)):'性别待选',...a.slice(1,5)].join(' · ')).join('\n'))+'</p><h3>心动对象档案 · 摘要</h3><p>'+['他需要反复确认自己被选择，短暂的沉默也会让他预想分离。','他想靠近，却害怕被看穿后失去主动权。每次交心后，他都急着退回安全距离。','他怕被丢下，也怕被需要。你越认真，他越想试试这份认真能撑多久。'][attach.indexOf(p.ha)]+'<br>主要模式　'+types[p.m[0]]+'<br>'+(p.m.length>1?'受压或被冷落时切换为 '+p.m.slice(1).map(i=>types[i]).join('、')+'<br>':'')+'你'+esc(p.inner||'在等一句确定的话')+'，他却习惯用「'+lines[p.m[0]][0]+'」保护自己。</p>'}
function stats(){
 const i=g.arc?.focus||0,n=labels.slice(0,4).concat('最高醋意',esc(who32(i))+'的好感'),v=g.v.slice(0,4).concat(maxJealous32(),town().links[i][0])
 return '<div class="stats">'+n.map((label,k)=>'<div>'+label+'　<b>'+v[k]+'</b><div class="bar"><div style="width:'+v[k]+'%"></div></div></div>').join('')+'</div>'
}
const lines=[['随便。','我没事。','嗯。'],['昨天说的？再看吧。','我今天不想见人。','那天只是睡不着。'],['你确定我说过？','你又想多了。','我以为你听得懂玩笑。'],['能不能别再问了？','今天连你也要这样吗？','我已经够累了！'],['有人比你早到。','你也认识给我打电话的人。','有个人说想陪我。'],['下次再说。','我还有点事。','我赶时间。'],['我要是没来呢？','换个人你也会等吗？','那我走了？'],['你可真会挑时间。','哪敢让你等。','你倒是挺自在。'],['反正只有我会当真。','你知道我推了多少事吗？','我为谁留下的，你不知道？'],['你刚才为什么停了一下？','你以前不用句号。','是不是我又说错话了？']]
const acts=['观察神情','翻看动态','独处片刻','主动邀约','试探心意','查看群聊'],cost=[1,0,1,1,1,0],response=['他没有立刻答应。你快要把话收回时，他轻轻点了头。','他似乎想跟上来。走了两步，又停在原地。','他的笑慢了半拍。“好啊。”你得到了想看的反应，却没觉得轻松。','他沉默了一会儿。“你为什么现在才告诉我？”这次他没有移开眼睛。']
function historyView(){pop('回忆手记',keepsakes()+'<details><summary>雾川 · 城市足迹</summary>'+cityLog()+'</details>'+g.log.slice().reverse().map(l=>'<details><summary>'+l.t+'　'+esc(l.event)+'</summary><p>'+esc([l.story,...l.notes,l.echo].join('\n'))+'</p>'+logChanges(l)+'<p>'+esc([l.out,l.inner].join('\n'))+'</p></details>').join('')||'尚未做出第一次选择。',null,true)}
function longform(){let {log,...state}=g;pop('长篇联写','<p>本地短篇可直接游玩。要按原文展开 3000 字以上正文，请将下方资料复制到外部写作工具，再将生成的正文粘贴回来。资料包含角色设定、隐藏值和最近三次选择，请自行确认分享范围。</p><textarea readonly id="prompt"></textarea><button class="outline" onclick="copyPrompt(this)">复制本回合资料</button><textarea id="novel" maxlength="15000" placeholder="粘贴正文，保留游戏内数值与选项"></textarea><small id="count"></small><button class="primary" onclick="importText()">载入正文</button>');$('prompt').value='架空都市，所有人均为成年人。只写女性主控与可攻略男性之间的恋爱。男性嫉妒对象对其他男性没有过任何爱情，包括暗恋。女性嫉妒对象与主控只有竞争或友谊。以 arc.scene 的人物和关系现状、选择对应的前因为准，体现依恋、猜疑、试探和前次选择的余波。'+'\n已完成初始化。当前存档如下。仅输出本回合3000字以上的剧情正文，保留当前事件、选项前情和选择权，不展示隐藏值，不代替玩家选择。\n'+JSON.stringify({...state,log:log.slice(-3)})}
async function copyPrompt(b){$('prompt').select();try{await navigator.clipboard.writeText($('prompt').value);b.textContent='已复制'}catch{b.textContent=document.execCommand('copy')?'已复制':'请手动复制选区'}}
function importText(){let s=val('novel'),n=s.replace(/\s/g,'').length;if(n<3000)return $('count').textContent='当前 '+n+' 字，至少需要 3000 字。';g.extra=s;render()}
syncAudio();home()
function setting(p){
let sets=[['复习资料传到你手里，页边有他写的一行小字：“最后一题，等我一起。”','掌声从幕布那头涌过来。最后一排只剩两个挨着的空位。','共享文档里亮着两个光标。他在你那行字后面敲了个问号，又删了。','页面卡住了。他把笔记本转向你，选课列表里有一门你提过的课。','桌上那壶茶已经凉了。有人挪了把椅子，刚好把你们隔在同一边。','摊位快收了，他手里还攥着两张没用完的游园券。','大家忙着交换联系方式。他把自己的二维码递到你面前，停了两秒。','取消通知来得太晚，你和他都已经到了。屋檐漏雨，只剩中间一小块是干的。','书架另一头伸来一只手，把你对面的书包拿开。“这儿可以坐。”','楼下的门禁响了一声。你隔着窗子，看见他还站在路灯下面。'],['跑步机一台接一台地停下来。镜子里，他拧开一瓶水，递向你这边。','店员把两杯咖啡放在一起，问：“今天也一起结吗？”','电梯里塞满了纸箱。他认出了你箱子上那行歪歪扭扭的字。','朋友把音响开得太大，你得凑到他耳边才能说话。','打车软件把预计时间从六分钟改成了四十分钟。他没取消订单。','相机倒数到二的时候，他往你身边站了一点。照片很快传到了群里。','微波炉的灯灭了。你们同时伸手去拿最后一双筷子。','队伍绕了半条街。你低头看票，前面的人忽然叫了你的名字。','行程表上，你选的那一栏下面，多了一个熟悉的头像。'],['采访提纲临时多了一页。最后一道题问的是理想型。','导演让你们换座。两张椅子拉近后，收音师提醒你们别说悄悄话。','排名还没放出来。走廊里全是背台词的声音，他摘下了耳返。','热搜里的那张图裁掉了另外三个人。经纪人让你先别回消息。','化妆师出去拿发夹。镜子里，你们的视线第一次没了遮挡。','场灯暗下来。他在一片尖叫里说了句话，你只听清最后两个字。','通告单重新发了一遍。你们的名字被排在同一辆车上。','最后一封信还在他手里，工作人员已经开始收桌上的名牌。','摄影师说再靠近一点。闪光灯亮过以后，他没有立刻退开。'],['考核表被反扣在桌上。他出来时，领带松了一截。','离提交还剩二十分钟。他把电脑推过来，指着一处只有你们看得懂的标记。','整层楼的灯灭了一半。你听见隔壁工位有人拆开了第二包咖啡。','散席时只剩你们住在同一个方向。司机问先送哪一位。','车票是连座。你把包放到腿上，他把两张票一起收进了夹层。','会议室的门刚合上。刚才那几句话还悬在你们之间，谁都没先按电梯。','邮件抄送了整个部门。有人过来道喜，他先看向你。','会议邀请里有十个人，准时上线的只有你们两个。','新座位表贴在门口。你沿着他的名字往下找，隔了一条过道才找到自己。'],['小店里只剩一张桌子。老板把两份菜单一起递给了他。','前奏才响了两秒，他就跟着哼了起来。你恰好会唱下一句。','雨点砸在铁棚上，你们不得不把距离缩短到一步以内。','朋友出去取蛋糕，随手把门带上了。','你看了一眼时间，刚把手机放下，他的影子就落在你脚边。','那通电话快结束时，对面突然问：“他还在你旁边吗？”','群里的消息撤回得很快。你们几乎同时抬头。','你用冰凉的杯壁贴住眼睛，听见他问：“昨晚几点睡的？”','房卡上两个相邻的号码。他先刷开门，却没有进去。','隔着半扇门，你听见他长长地吐了一口气，然后才换回平常的语气。']]
let j=events[p.w].includes(p.event)?p.w:4;return sets[j][events[j].indexOf(p.event)]||details[p.w]}


const transferUI=`<div class="row" style="justify-content:center;margin:12px 0">
<button class="outline" onclick="exportGame()">导出存档</button>
<button class="primary" onclick="$('backupFile').click()">导入存档</button>
<input type="file" hidden id="backupFile" accept=".json,application/json" onchange="previewGame(this.files[0]);this.value=''"></div>
<small>换设备时，把导出的 JSON 文件传到新设备，再在这里导入。文件包含角色资料、剧情和结局回忆，请妥善保管。</small>
<div id="transferMsg" role="status"></div>`
const validNum=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
const seq=(a,max)=>Array.isArray(a)&&a.every(n=>validNum(n,max))
const strings=a=>Array.isArray(a)&&a.every(v=>typeof v==='string')
function checkState(p){
 return p&&(!p.people||(Array.isArray(p.people)&&p.people.length===p.npc.length&&p.people.every(x=>seq(x,100)&&x.length===3)))&&(!p.startValues||(seq(p.startValues,100)&&p.startValues.length>=7&&(p.startValues.length-7)%3===0&&p.startValues.length<=7+3*p.npc.length))&&validNum(p.t,100000)&&p.t>0&&validNum(p.w,4)&&validNum(p.ap,5)&&validNum(p.cat,5)&&validNum(p.c,6)&&
 strings([p.me,p.him,p.event,p.story,p.world,p.echo])&&strings(p.why)&&strings(p.opts)&&p.opts.length===4&&
 seq(p.m,9)&&p.m.length&&seq(p.spent,5)&&seq(p.v,100)&&p.v.length===5&&validNum(p.h,100)&&validNum(p.a,100)&&
 Array.isArray(p.npc)&&p.npc.length&&p.npc.every(strings)&&(!p.n||strings(p.n))&&
 (p.end==null||validNum(p.end,13))&&typeof p.done==='boolean'&&Array.isArray(p.log)&&p.log.length===p.t-Number(!p.done)&&
 validTown(p)&&validArc32(p)&&p.log.every((l,j)=>l&&l.t===j+1&&(validNum(l.k,3)||l.rest===true&&l.k===null&&(l.t>=71||p.arc&&l.t>=p.arc.start+p.arc.span-1||p.arc?.after34&&l.t>=p.arc.start))&&strings(l.notes)&&strings([l.txt,l.story,l.out])&&Array.isArray(l.delta)&&l.delta.length===5&&l.delta.every(x=>Number.isInteger(x)&&Math.abs(x)<=5))
}
function snapshot(){
 const ids=read('ends')||[]
 return slimArt151({game:'TR-病态引力',version:1,time:new Date().toISOString(),slots:[g?.t?g:read(0),read(1),read(2),read(3)],ids,memories:ids.map(i=>read('memory'+i))})
}
async function digest(data){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)))
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function exportGame(old=false){
 let msg=$('transferMsg')
 try{
 const data=JSON.parse(JSON.stringify(snapshot()))
 if(old&&read('before32'))data.slots[0]=read('before32')
 if(!data.slots.some(Boolean)&&!data.ids.length){msg.textContent='还没有可导出的进度。请先完成建档并开始游戏。';return}
 const file=new Blob([JSON.stringify({data,checksum:await digest(data)})],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download=(old?'危险共生_升级前_':'危险共生_')+(data.slots[0]?'第'+data.slots[0].t+'回合_':'')+data.time.slice(0,19).replace(/:/g,'-')+'Z.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 msg.textContent='已请求下载，请在浏览器下载记录或「文件」中查看。'
 }catch{msg.textContent='未能导出，请使用支持文件下载的浏览器打开游戏。'}
}
async function decodeGame(file){
 if(!file||file.size>32*1024*1024)throw Error()
 const {data:d,checksum}=JSON.parse(await file.text())
 if(d?.game!=='TR-病态引力'||d.version!==1||!Number.isFinite(Date.parse(d.time))||!Array.isArray(d.slots)||d.slots.length!==4||
 !d.slots.every(p=>p===null||checkState(p))||!seq(d.ids,13)||new Set(d.ids).size!==d.ids.length||!Array.isArray(d.memories)||d.memories.length!==d.ids.length||
 !d.memories.every(m=>m===null||(m?.l&&validNum(m.l.t,100000)&&strings(m.l.notes)&&strings([m.me,m.him,m.text,m.l.story])))||
 (!d.slots.some(Boolean)&&!d.ids.length)||checksum!==await digest(d))throw Error()
 return d
}
async function previewGame(file){
 if(!file)return
 const msg=$('transferMsg')
 try{
 const d=await decodeGame(file)
 if(!msg.isConnected||!$('modal').open)return
 pop('导入预览','<small>'+new Date(d.time).toLocaleString('zh-CN')+' 导出　·　已点亮 '+d.ids.length+' 个结局</small>'+d.slots.map((p,i)=>'<div class="line">'+(i?'存档 '+i:'自动保存')+'　'+(p?esc(p.me)+' × '+esc(p.finalName||nameAt(p,(p.arc?.focus||0)+1))+' · 第 '+p.t+' 回合'+(read(i)?' <b>将覆盖</b>':''):'保留本机记录')+'</div>').join('')+'<p>仅替换文件中有数据的存档位。结局合并，重复时保留本机首次回忆。确认后返回标题页，未完成的建档不会保留。</p><p id="importStatus" role="status"></p><div class="row"><button onclick="slots()">取消</button><button class="primary" id="applyFile">确认导入</button></div>')
 $('applyFile').onclick=()=>{try{restoreGame(d)}catch{$('importStatus').textContent='存储空间不足或浏览器禁止写入，导入失败。';return}home();slots();$('transferMsg').textContent='导入成功。点击下方「读取」即可继续。'}
 }catch{msg.textContent='无法读取。请选择从《危险共生》导出的完整 JSON 存档，当前进度没有改变。'}
}
function restoreGame(d){
 const changes=new Map()
 d.slots.forEach((p,i)=>{if(p)changes.set('tr'+i,JSON.stringify(slimArt151(p)))})
 const ids=new Set(read('ends')||[])
 d.ids.forEach((i,j)=>{ids.add(i);if(d.memories[j]&&!read('memory'+i))changes.set('trmemory'+i,JSON.stringify(slimArt151(d.memories[j])))})
 changes.set('trends',JSON.stringify([...ids]))
 const undo=[]
 try{for(const [k,v] of changes){const prev=gameStorage.getItem(k);gameStorage.setItem(k,v);undo.push([k,prev])}}
 catch(e){for(const [k,v] of undo.reverse())v===null?gameStorage.removeItem(k):gameStorage.setItem(k,v);throw e}
}
