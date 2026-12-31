// V60 P2 手机生态：相册/日历/备忘录/音乐/邮件/设置/通讯录/钱包账单/位置共享。接现有数据，旧档自动补，不扣点。
function eco60(){let s=g.arc.eco60&&typeof g.arc.eco60==='object'?g.arc.eco60:{}
 s.notes=Array.isArray(s.notes)?s.notes:[];s.mailRead=Array.isArray(s.mailRead)?s.mailRead:[]
 s.favSongs=Array.isArray(s.favSongs)?s.favSongs:[];s.deleted=Array.isArray(s.deleted)?s.deleted:[]
 s.shareLoc=!!s.shareLoc;s.ringtone=s.ringtone||'雨夜钢琴';s.chatBg=s.chatBg||'雨窗'
 s.notif=s.notif&&typeof s.notif==='object'?s.notif:{wechat:true,sms:true,call:true,mail:true,moments:true}
 s.requests=Array.isArray(s.requests)?s.requests:null;g.arc.eco60=s;return s}
function ecoSave(){try{save(0,g)}catch{}}
const ECO_SONGS=[['雨夜钢琴','雾川电台','安静'],['第十一秒','旧唱片','怀旧'],['江边晚风','独立乐队','清新'],['深夜爵士','唱片店精选','慵懒'],['红纱','Thorn Rose','热烈'],['雾川来信','唐棠推荐','温柔'],['夜班列车','陆谨录音','清冷'],['未寄出的信','郁乔歌单','文艺']]
function ecoPhotos(){let s=eco60(),out=[]
 out.push({id:'selfie-me',cat:'自拍',title:g.me+'的自拍',day:today(),html:protagonistAvatar('ecoBigAv')})
 town().links.forEach((l,i)=>out.push({id:'selfie-'+i,cat:'自拍',title:nameAt(g,i+1)+'的照片',day:today(),html:'<span class="ecoBigAv">'+portraitAt(i)+'</span>'}))
 Object.entries(town().dates||{}).filter(([,r])=>r.keepsake).forEach(([k,r])=>{let[d,i]=k.split('-').map(Number)
  out.push({id:'couple-'+k,cat:'合照',title:'与'+nameAt(g,i+1)+' · '+districts[d][1],day:r.day,img:artAt(d),who:i,couple:true})})
 ;(life().photoAlbum||[]).forEach((r,j)=>out.push({id:'old-'+j,cat:'旧照片',title:r.text||'旧照片',day:r.day,img:artAt(j%9)}))
 try{let cs=chatState();Object.entries(cs.convs||{}).forEach(([key,c])=>(c.msgs||[]).filter(m=>m.type==='image').forEach((m,j)=>
  out.push({id:'shot-'+key+'-'+j,cat:'聊天截图',title:(wxDisplayName(key)||key)+'发来的图片',day:m.day||today(),img:m.img||artAt(j%9)})))}catch{}
 try{(momState()?.list||[]).filter(p=>p.imgs?.length||p.img).slice(-12).forEach(p=>
  out.push({id:'mom-'+p.id,cat:'朋友圈',title:'朋友圈配图',day:p.day,img:(p.imgs&&p.imgs[0])||p.img}))}catch{}
 return out.filter(p=>!s.deleted.includes(p.id))}
let ecoAlbumCat='全部'
function ecoAlbum(cat){if(cat)ecoAlbumCat=cat;let all=ecoPhotos(),cats=['全部','自拍','合照','聊天截图','旧照片','朋友圈']
 let list=ecoAlbumCat==='全部'?all:all.filter(p=>p.cat===ecoAlbumCat)
 pop('相册','<div class="ecoTabs">'+cats.map(c=>'<button aria-pressed="'+(ecoAlbumCat===c)+'" onclick="ecoAlbum(\''+c+'\')">'+c+' '+all.filter(p=>c==='全部'||p.cat===c).length+'</button>').join('')+'</div>'+
 '<div class="ecoGrid">'+(list.map(p=>'<figure class="ecoPhoto">'+(p.img?'<img loading="lazy" src="'+p.img+'">':p.html)+'<figcaption><b>'+esc(p.title)+'</b><small>'+p.cat+' · 第 '+p.day+' 天</small>'+
 (p.couple?'<button onclick="ecoDeleteCouple(\''+p.id+'\','+p.who+')">删除合照</button>':'')+'</figcaption></figure>').join('')||'<div class="phoneEmpty">这一类还没有照片。</div>')+'</div>'+
 '<p><small>自拍来自人物形象，合照来自约会纪念，截图来自聊天图片，旧照片来自书房冲洗，朋友圈配图自动收录。</small></p>',null,true)}
function ecoDeleteCouple(id,who){let s=eco60();if(!s.deleted.includes(id))s.deleted.push(id)
 let notes=['合照已删除']
 if(who>=0){notes.push(shiftLink(who,-1,0,2));tagMemory(who,'album','你删掉了你们的合照，他后来发现了',2)}
 ecoSave();statToast(notes);ecoAlbum()}
function ecoBirthdays(){return town().links.map((l,i)=>({day:1+((i*7+5)%spanDays()),label:nameAt(g,i+1)+'生日',kind:'生日'}))}
function ecoCalEvents(){let ev=ecoBirthdays(),p=g.arc.partner
 if(p>=0&&g.arc.roles[p]?.since)ev.push({day:g.arc.roles[p].since,label:'与'+nameAt(g,p+1)+'交往纪念日',kind:'纪念日'})
 ;(g.log||[]).forEach(l=>ev.push({day:l.t,label:l.event,kind:'约会/记录'}))
 for(let d=1;d<=spanDays();d++)if((d-1)%7<5)ev.push({day:d,label:(life().student?'上课':'上班')+'提醒',kind:'工作'})
 return ev}
function ecoCalendar(){let span=spanDays(),ev=ecoCalEvents(),cells=''
 for(let d=1;d<=span;d++){let todays=ev.filter(e=>e.day===d&&e.kind!=='工作'),work=ev.some(e=>e.day===d&&e.kind==='工作')
  cells+='<div class="ecoDay'+(d===today()?' today':'')+'"><b>'+d+'</b>'+(work?'<i>班</i>':'')+todays.slice(0,2).map(e=>'<small>'+esc(e.label)+'</small>').join('')+'</div>'}
 pop('日历','<h3>第 '+today()+' 天 · '+phoneWeekday()+' · 共 '+span+' 天</h3><div class="ecoCal">'+cells+'</div>'+
 '<h3>近期提醒</h3>'+ev.filter(e=>e.day>=today()&&e.kind!=='工作').sort((a,b)=>a.day-b.day).slice(0,8).map(e=>'<div class="line">第 '+e.day+' 天 · '+e.kind+' · '+esc(e.label)+'</div>').join('')+
 cityButton('今日行程','agenda()'),null,true)}
function ecoMemo(q){let s=eco60(),query=(q??document.getElementById('ecoMemoQ')?.value??'').trim()
 let diary=(g.log||[]).slice().reverse().slice(0,20).map(l=>({title:'日记 · 第 '+l.t+' 天 '+l.event,body:[l.story,...(l.notes||[])].filter(Boolean).join(' ')}))
 let clues=[];try{Object.values(g.arc.secrets?.known||{}).forEach(v=>clues.push({title:'线索',body:String(v?.text||v)}))}catch{}
 let all=[...s.notes.map((n,j)=>({...n,j})),...diary,...clues].filter(n=>!query||(n.title+n.body).includes(query))
 pop('备忘录','<div class="ecoSearch"><input id="ecoMemoQ" placeholder="搜索日记、线索、记录" value="'+esc(query)+'"><button onclick="ecoMemo()">搜索</button></div>'+
 '<div class="ecoSearch"><input id="ecoNoteT" placeholder="新记录标题"><input id="ecoNoteB" placeholder="写点什么"><button onclick="ecoAddNote()">添加</button></div>'+
 (all.map(n=>'<div class="note"><b>'+esc(n.title)+'</b><p>'+esc(n.body)+'</p>'+(n.j!=null?'<button onclick="ecoDelNote('+n.j+')">删除</button>':'')+'</div>').join('')||'<div class="phoneEmpty">没有匹配的记录。</div>'),null,true)}
function ecoAddNote(){let t=document.getElementById('ecoNoteT')?.value.trim(),b=document.getElementById('ecoNoteB')?.value.trim()
 if(!t&&!b)return;eco60().notes.unshift({title:t||'记录',body:b||'',day:today()});ecoSave();ecoMemo('')}
function ecoDelNote(j){eco60().notes.splice(j,1);ecoSave();ecoMemo('')}
function ecoMusic(){let s=eco60()
 let prefs=town().links.map((l,i)=>'<div class="line">'+esc(nameAt(g,i+1))+' 偏好：'+ECO_SONGS[i%ECO_SONGS.length][2]+' · 《'+ECO_SONGS[i%ECO_SONGS.length][0]+'》</div>').join('')
 pop('音乐','<h3>雾川歌单</h3>'+ECO_SONGS.map((song,j)=>'<div class="note"><b>♪ '+song[0]+'</b><p>'+song[1]+' · '+song[2]+'</p>'+
 '<button onclick="ecoFavSong('+j+')">'+(s.favSongs.includes(j)?'已收藏':'收藏')+'</button> '+
 '<button onclick="ecoShareSong('+j+')">分享到朋友圈</button> '+
 '<button onclick="ecoShareWx('+j+')">分享给微信好友</button></div>').join('')+
 '<h3>人物偏好</h3>'+prefs,null,true)}
function ecoFavSong(j){let s=eco60();s.favSongs=s.favSongs.includes(j)?s.favSongs.filter(x=>x!==j):[...s.favSongs,j];ecoSave();ecoMusic()}
function ecoShareSong(j){let song=ECO_SONGS[j],m=momState()
 m.list.push({id:++m.seq,day:g.t,time:slotsAt[Math.min(slotNow(),4)],i:-1,kind:'player-custom',
  tpl:'分享歌曲《'+song[0]+'》',text:'分享歌曲《'+song[0]+'》',img:'',imgs:[],place:'',music:song[0]+' · '+song[1],
  vis:'public',visList:[],likes:[],comments:[],liked:false,commented:true,read:true})
 ecoSave();statToast(['已分享到朋友圈']);moments()}
function ecoShareWx(j){let song=ECO_SONGS[j]
 try{chatPush('p0',{from:'me',type:'text',text:'分享一首歌给你：《'+song[0]+'》· '+song[1],readByMe:true})}catch{}
 statToast(['已通过微信分享']);wechatHome('chat')}
function ecoMails(){let out=[]
 if(daily().notice)out.push({id:'notice-'+today(),cat:'系统',title:daily().notice,body:'点开招聘查看详情。',act:"hiring()"})
 if(daily().apply)out.push({id:'apply-'+daily().apply.day,cat:'招聘',title:'面试提醒',body:'第 '+daily().apply.day+' 天起可参加面试：'+vacancies[daily().apply.id][0],act:"hiring()"})
 out.push({id:'work-'+today(),cat:life().student?'录取/学业':'工作',title:assignment()+' · '+g.job,body:jobTitle()+'。'+incomeLine30(),act:"career()"})
 if(life().student)out.push({id:'admit',cat:'录取',title:'青梧大学录取通知',body:'欢迎来到青梧大学，导师陈知微在文澜楼 306 等你。',act:"career()"})
 ;(life().ledger||[]).filter(x=>x.amount>0).slice(0,3).forEach((x,j)=>out.push({id:'pay-'+x.day+'-'+j,cat:'工作',title:x.label+' +¥'+x.amount,body:'第 '+x.day+' 天到账，账单与钱包同源。',act:"walletCity()"}))
 return out}
let ecoMailCat='全部'
function ecoMail(cat){if(cat)ecoMailCat=cat;let s=eco60(),all=ecoMails(),cats=['全部','录取','工作','招聘']
 let norm=m=>m.cat.includes('录取')?'录取':m.cat.includes('招聘')?'招聘':'工作'
 let list=ecoMailCat==='全部'?all:all.filter(m=>norm(m)===ecoMailCat)
 pop('邮箱','<div class="ecoTabs">'+cats.map(c=>'<button aria-pressed="'+(ecoMailCat===c)+'" onclick="ecoMail(\''+c+'\')">'+c+' '+all.filter(m=>c==='全部'||norm(m)===c).length+'</button>').join('')+'</div>'+
 (list.map(m=>'<button class="phoneMailCard" onclick="ecoOpenMail(\''+m.id+'\',\''+m.act+'\')"><small>'+norm(m)+(s.mailRead.includes(m.id)?' · 已读':' · 未读')+'</small><b>'+esc(m.title)+'</b><p>'+esc(m.body)+'</p></button>').join('')||'<div class="phoneEmpty">这一类暂时没有邮件。</div>'),null,true)}
function ecoOpenMail(id,act){let s=eco60();if(!s.mailRead.includes(id))s.mailRead.push(id);ecoSave();eval(act)}
function ecoSettings(){let s=eco60(),p=phoneState().prefs
 let seg=(label,opts,cur,fn)=>'<div class="phoneSettingRow"><div><b>'+label+'</b></div><div class="phoneSegment">'+opts.map(o=>'<button aria-pressed="'+(cur===o)+'" onclick="'+fn+'(\''+o+'\')">'+o+'</button>').join('')+'</div></div>'
 let sw=(label,key)=>'<div class="phoneSettingRow"><div><b>'+label+'</b></div><button class="phoneSwitch" aria-pressed="'+!!s.notif[key]+'" onclick="ecoNotif(\''+key+'\')"><span></span></button></div>'
 phoneRenderApp('设置','<h3>个人资料</h3><div class="phoneSettingGroup">'+
 '<div class="phoneSettingRow"><div><b>微信名</b><small>可中文/表情</small></div><input id="wxMyNameInput" autocomplete="off" maxlength="24" value="'+esc(myWxName())+'"></div>'+
 '<div class="phoneSettingRow"><div><b>微信号</b><small>字母数字下划线 6–20 位</small></div><input id="wxMyIdInput" autocomplete="off" maxlength="20" value="'+esc(myWxId())+'"></div>'+
 '<small id="wxProfileMsg" role="alert"></small>'+cityButton('保存微信资料','wxSaveMyProfile()')+'</div>'+
 '<h3>外观与铃声</h3><div class="phoneSettingGroup">'+
 seg('壁纸',['封面','雨窗','暗红'],({cover:'封面',rain:'雨窗',dark:'暗红'})[p.wallpaper]||p.wallpaper,'ecoWallpaper154')+
 seg('铃声',['雨夜钢琴','旧唱片','江边晚风','静音'],s.ringtone,'ecoRingtone')+
 seg('聊天背景',['雨窗','暗红','粉白'],s.chatBg,'ecoChatBg')+'</div>'+
 '<h3>通知权限</h3><div class="phoneSettingGroup">'+sw('微信通知','wechat')+sw('短信通知','sms')+sw('来电通知','call')+sw('邮件通知','mail')+sw('朋友圈通知','moments')+
 '<div class="phoneSettingRow"><div><b>免打扰</b><small>不弹横幅，仍进通知中心</small></div><button class="phoneSwitch" aria-pressed="'+!!p.dnd+'" onclick="phoneSetPref(\'dnd\','+(!p.dnd)+')"><span></span></button></div></div>'+
 '<h3>位置共享</h3><div class="phoneSettingGroup"><div class="phoneSettingRow"><div><b>自愿共享我的位置</b><small>开启后好友能在地图看到你所在区域，关掉立即停止</small></div>'+
 '<button class="phoneSwitch" aria-pressed="'+s.shareLoc+'" onclick="ecoShareLoc()"><span></span></button></div></div>'+
 '<h3>聊天节奏</h3><div class="phoneSettingGroup">'+seg('回复等待',['沉浸','标准','速通'],({immersive:'沉浸',standard:'标准',fast:'速通'})[p.pace]||p.pace,'ecoPace154')+'</div>'+
 cityButton('游戏设置','settings()')+cityButton('通知中心','phoneNotifications()')+cityButton('锁屏','phoneLock()')+cityButton('退出手机','phoneClose()'),'settings')}
function ecoWallpaper154(v){phoneState().prefs.wallpaper=({封面:'cover',雨窗:'rain',暗红:'dark'})[v]||v;ecoSave();ecoSettings()}
function ecoRingtone(v){eco60().ringtone=v;ecoSave();ecoSettings()}
function ecoChatBg(v){eco60().chatBg=v;ecoSave();document.documentElement.dataset.chatBg=v;ecoSettings()}
function ecoPace154(v){phoneState().prefs.pace=({沉浸:'immersive',标准:'standard',速通:'fast'})[v]||v;ecoSave();ecoSettings()}
function ecoNotif(k){let s=eco60();s.notif[k]=!s.notif[k];ecoSave();ecoSettings()}
function ecoShareLoc(){let s=eco60();s.shareLoc=!s.shareLoc;ecoSave()
 statToast([s.shareLoc?'已开启位置共享':'已关闭位置共享']);ecoSettings()}
function ecoRequests(){let s=eco60()
 if(!s.requests)s.requests=town().links.map((l,i)=>({key:'p'+i,name:nameAt(g,i+1),state:'friend'}))
 return s.requests}
function ecoContactsExtra(){let req=ecoRequests(),blocked=[]
 try{Object.entries(chatState().convs||{}).filter(([,c])=>c.blocked).forEach(([k])=>blocked.push(k))}catch{}
 pop('好友申请与黑名单','<h3>好友申请</h3>'+req.map((r,j)=>'<div class="line">'+esc(r.name)+' · '+(r.state==='friend'?'已是好友':r.state==='pending'?'待通过':'已拒绝')+
 (r.state==='pending'?' <button onclick="ecoReqAct('+j+',true)">通过</button> <button onclick="ecoReqAct('+j+',false)">拒绝</button>':'')+'</div>').join('')+
 '<h3>黑名单</h3>'+(blocked.map(k=>'<div class="line">'+esc(wxDisplayName(k)||k)+' <button onclick="chatToggleBlock(\''+k+'\');ecoContactsExtra()">解除拉黑</button></div>').join('')||'<div class="phoneEmpty">黑名单是空的。在私聊右上角可拉黑。</div>')+
 cityButton('返回通讯录',"wechatHome('contacts')"),null,true)}
function ecoReqAct(j,ok){ecoRequests()[j].state=ok?'friend':'rejected';ecoSave();ecoContactsExtra()}
// 覆盖旧简版入口
phoneMemo=function(){ecoMemo('')};phoneCalendar=ecoCalendar;phoneMail=ecoMail;phoneSettings=ecoSettings
const ecoOrigOpenApp=phoneOpenApp
phoneOpenApp=function(id){if(id==='album')return ecoAlbum();if(id==='music')return ecoMusic()
 if(id==='contactsExtra')return ecoContactsExtra();return ecoOrigOpenApp(id)}
