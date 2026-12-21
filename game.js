const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)],esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),read=k=>JSON.parse(gameStorage.getItem('tr'+k)||'null'),save=(k,v)=>gameStorage.setItem('tr'+k,JSON.stringify(v)),icon=i=>'<svg viewBox="0 0 24 24"><path d="'+['M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6','M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8m3-11q7 7 0 14','M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6','M3 6h18M3 12h18M3 18h18M8 4v4m8 2v4m-9 2v4','M6 4l13 8-13 8z','M4 7h6l2 2h9v11H3V7z M4 7V4h6l2 2h7','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M5 4h14v16H5zM8 4v16M11 9h5M11 13h4'][i]+'"/></svg>'
let g
/*SCORE*/
const songs=[
 ['雨落窗前',68,[50,46,53,48],[0,3,7,10],[15,19,22,19,14,15,10,7],0],
 ['未寄的信',86,[53,48,50,46],[0,4,7,11],[19,16,14,12,16,19,23,26],1],
 ['霓虹余温',82,[45,41,48,43],[0,3,7,10],[19,22,24,27,22,19,15,14],2],
 ['潮汐',66,[48,44,51,46],[0,3,7,10],[12,19,15,22,24,19,14,15],0],
 ['玻璃月亮',94,[46,53,43,51],[0,4,7,11],[24,23,19,16,14,19,16,12],3],
 ['凌晨两点',74,[47,43,50,45],[0,3,7,10],[14,15,19,22,26,22,19,10],1]
]
let ctx,bus,clock,bar=0,due=0,scene=0,track=0,bgm=read('bgm')!==false,fx=read('fx')!==false
function syncAudio(){
 const label=on=>on?'开':'关',m=$('music')
 m.innerHTML=icon(+bgm)+' 音乐 · '+label(bgm);m.setAttribute('aria-pressed',bgm)
 const el=$('audioPanel')
 if(!el)return
 if(!el.childElementCount)el.innerHTML='<div style="display:flex;flex-wrap:wrap;gap:8px;margin:18px 0">'+['sound','toggleRain','toggleFX'].map((fn,i)=>'<button class="outline" id="opt'+i+'" onclick="'+fn+'()"></button>').join('')+'</div><div class="row"><small id="playing" aria-live="polite"></small><button id="skipSong" onclick="skipSong()">下一首 ›</button></div>'
 ;[bgm,!$('rain').hidden,fx].forEach((v,i)=>{const b=$('opt'+i);b.textContent=['音乐','雨丝','按键音'][i]+' · '+label(v);b.setAttribute('aria-pressed',v)})
 $('playing').textContent=bgm?'♫ '+songs[track][0]:'音乐已关闭'
 $('skipSong').hidden=scene!==2||!bgm
}
function toggleRain(){const r=$('rain');r.hidden=!r.hidden;save('dry',r.hidden);syncAudio()}
function toggleFX(){fx=!fx;save('fx',fx);syncAudio()}
function sound(){bgm=!bgm;save('bgm',bgm);restartScore()}
function sceneMusic(n){if(scene===n)return;scene=n;track=n;restartScore()}
function skipSong(){track=track===songs.length-1?2:track+1;restartScore()}
function chime(dest,n,t,d,v,type='sine',attack=.018){
 const o=ctx.createOscillator(),amp=ctx.createGain(),a=amp.gain
 o.type=type;o.frequency.value=440*2**((n-69)/12)
 a.setValueAtTime(0,t);a.linearRampToValueAtTime(v,t+attack);a.exponentialRampToValueAtTime(.00001,t+d)
 o.connect(amp);amp.connect(dest);o.start(t);o.stop(t+d+.01)
}
function scheduleScore(){
 const now=ctx.currentTime
 if(now<due-.14)return
 if(scene===2&&bar>=24){skipSong();return}
 const [,bpm,roots,keys,melody,mode]=songs[track],beat=60/bpm,t=Math.max(now+.02,due),r=roots[bar%4]
 const minor=keys[1]===3?[true,false,false,false]:[false,false,true,false]
 const triad=[0,minor[bar%4]?3:4,7,12]
 chime(bus,r-12,t,beat*5,.065,'sine',.12)
 const pattern=[[0,2,1,2],[0,1,2,3,2,1],[0,2,3,1,2,3,1,2],[0,2,1,3,2]][mode]
 pattern.forEach((a,i)=>chime(bus,r+triad[a],t+4*beat*i/pattern.length,beat*3,.032,mode===2?'triangle':'sine'))
 const key=roots[0]
 ;[0,1.5,2.5].forEach((b,i)=>{
 if(i===2&&bar%2)return
 const motif=melody[(2*bar+i+Math.floor(bar/4))%8]; const n=(i===0?r+12+triad[(bar+mode)%3]:key+motif)+(bar%12>=8?-12:0)
 chime(bus,n,t+b*beat,beat*2.8,.049)
 chime(bus,n+12,t+b*beat,beat*.85,.009)
 chime(bus,n,t+(b+.75)*beat,beat*1.5,.009)
 })
 bar++;due=t+4*beat
}
function restartScore(){
 clearInterval(clock);syncAudio()
 if(!ctx)return
 const t=ctx.currentTime
 if(bus){const old=bus;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.08);setTimeout(()=>old.disconnect(),600);bus=null}
 if(!bgm)return
 bus=ctx.createGain();bus.connect(ctx.destination);bus.gain.setValueAtTime(.25,t);bus.gain.linearRampToValueAtTime(.8,t+.75)
 bar=0;due=t;scheduleScore();clock=setInterval(scheduleScore,80)
}
function unlockScore(){
 const C=window.AudioContext||window.webkitAudioContext
 if(!C)return
 if(!ctx){ctx=new C();restartScore()}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
}
document.addEventListener('pointerdown',unlockScore,{passive:true,capture:true})
document.addEventListener('click',e=>{
 unlockScore()
 if(!ctx||!fx||!e.target.closest('button,summary,.logo,input[type=checkbox],input[type=radio]'))return
 chime(ctx.destination,81,ctx.currentTime,.075,.052,'sine',.003)
 chime(ctx.destination,88,ctx.currentTime+.022,.095,.025,'sine',.003)
},true)

$('controls').innerHTML='<button id="music" style="width:auto;padding:0 10px;border-radius:22px;font-size:13px" title="音乐" onclick="sound()">'+icon(0)+'</button><button title="全屏" onclick="full()">'+icon(2)+'</button><button title="设置" onclick="settings()">'+icon(3)+'</button>'
async function full(){try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{pop('全屏','当前浏览器不支持全屏。')}}
function pop(t,h){if(g?.t&&g.city?.daily&&g.end==null){if(town().pending?.incoming&&!t.startsWith('私会 · '))return encounter();if(town().pending?.obsession&&t!=='失衡 · 反复确认'||town().pending?.clash&&t!=='修罗场 · 同一张桌子')return encounter();if(daily().ill&&!town().pending&&t!=='急诊 · 雾川市立医院')return hospital();h=vitals()+h}$('modal').innerHTML='<div class="row"><h2>'+t+'</h2><button class="close" onclick="modal.close()">×</button></div>'+h;$('modal').showModal();$('modal').scrollTop=0}
function settings(){pop('设置','<p>正文字号</p><input type="range" min="16" max="26" value="'+(read('size')||18)+'" oninput="save(\'size\',this.value);font()"><div id="audioPanel"></div><button onclick="home()">回到标题</button><button onclick="slots()">存档管理</button>');syncAudio()}
function font(){document.querySelectorAll('.story').forEach(x=>x.style.fontSize=(read('size')||18)+'px')}
$('rain').innerHTML=Array.from({length:55},()=>'<i style="left:'+Math.random()*110+'%;animation-delay:-'+Math.random()*4+'s;animation-duration:'+(1+Math.random()*2)+'s"></i>').join('');$('rain').hidden=read('dry')
function screen(h,img='art',dark=0){delete document.body.dataset.sky;$('modal').close();$('foot').style.display='none';$('back').classList.toggle('titleArt',h.includes('class="cover"'));$('back').style.backgroundImage='url('+img+'.jpg)';$('back').style.filter='brightness('+(1-dark)+')';$('app').innerHTML=h;scrollTo(0,0);font()}
function home(){sceneMusic(0);g=null;screen('<div class="cover"><h1>病态引力</h1><div class="en">Toxic Relationship</div><div><button class="release25" onclick="showRelease25()">V31 · '+(read('release')===31?'更新说明':'新版本已上线')+'</button></div><button class="primary" onclick="create()">'+icon(4)+'开始游戏</button><button class="outline" onclick="resume()">'+icon(5)+'继续游戏</button></div>');$('foot').style.display='flex';$('foot').innerHTML='<button onclick="album()">'+icon(7)+'结局图鉴</button><button onclick="slots()">存档管理</button><button onclick="guide()">'+icon(6)+'游戏指南</button><button onclick="shareGame()">分享游戏</button>';if(temporaryGame&&!window.warnedStorage){window.warnedStorage=true;pop('当前为临时模式','浏览器未提供可用存储，离开前请在存档管理中导出存档。')}}
function guide(){pop('游戏指南','<p>'+rules.split('## 开场引导')[1].split('【开始游戏】')[0].split('】')[1]+'</p><p>仅限成年角色。创建档案后，每回合有 5 点行动点。需要行动点的活动每次消耗 1 点，约会与私会都只在选定回应后扣点。主线抉择免费，未使用点数次回合重置。行动会改变当回合结算，伤害不可逆。第 71 天起可选择结局，也可点「继续生活」保留最后的选择，继续工作和探索。</p><p>每月 30 天，首笔工资或生活费第 31 天入账。'+internTerms30()+'毕业需要的学业经验为 '+requirements31()+'。工作日上课、工位出勤各消耗 1 点，分别增加 5 点学业经验、5 点职场经验。学生兼职可各完成一次。连续缺勤 5 个工作日起，每次缺勤有 50% 概率被辞退，手机「招聘」可预约面试。主线和手机互动不扣行动点，仍消耗体力。每次打工净赚 500 元，职场经验 +5，升职要求见学业与职业。<br>雾川生活 · 新档基础属性 45–62。首次晋升要求 60 经验、两项职业属性各达 70、两项相关技能合计 30。项目负责人起开放高端场所，晋升还考核资金、房车和心腹。管理层有月末奖金，每年 360 天结算年终奖。<br>体力低于 20 或心情低于 30 需要就医。急诊住院 1–3 天，保留主线。主动住院 1 点、¥3,500，体力和心情各 +40。手机互动与购物通常消耗 2 体力，浏览不扣。休息和进食显示净恢复量。过夜体力 +22、心情 +6、清洁 −6。<br>地图点「我的家」回家，商城可买卖房屋和车辆。购入后可在私会中选择对应地点。约会可收集纪念。<br>本地版采用短场景和关键词判定。长篇联写可复制原文规则与进度，交给你选择的外部写作工具，再粘贴正文。不会自动发送任何资料。</p><p>换设备时，在存档管理中导出 JSON 文件，传给新设备后打开同一网址，点击导入存档。点击左上 TR 返回标题。</p><button class="outline" onclick="slots()">存档管理</button>')}
const routes=[
 [7,'B · 先离开，不再等他','直接达成'],
 [2,'C · 把最后一个问题留在今晚','伤害累积 ≥ 88'],
 [9,'C','伤害累积 < 88'],
 [5,'D · 放下防备，听他的真话','真实暴露 ≥ 65，且他的心动 > 35'],
 [4,'D','真实暴露 < 65，或他的心动 ≤ 35'],
 [1,'A · 再试一次，留在他身边','执着值 < 30 且不安触发 > 55 时优先达成。其余情况下，若未触发「他先离开了」，执着值 < 30 也会达成。'],
 [6,'A','他的心动 < 12 且伤害累积 > 40，除非已优先触发「精疲力竭的放手」'],
 [3,'A','排除上面两个 A 结局后，伤害累积 > 60 且执着值 > 65'],
 [0,'A','排除前三个 A 结局后，真实暴露 ≥ 40'],
 [8,'A','排除前三个 A 结局后，真实暴露 < 40']
]
function collect(p){
 const i=p.end
 try{
 const ids=read('ends')||[]
 if(!ids.includes(i))save('ends',ids.concat(i))
 if(!read('memory'+i))save('memory'+i,{me:p.me,him:p.him,l:p.log.at(-1),text:ends[i][1]})
 }catch{alert('浏览器空间不足，结局或回忆未能完整保存。')}
}
function album(y=0){
 const ids=read('ends')||[]
 pop('结局图鉴　'+ids.length+' / '+ends.length,'<p>第 71 回合起，按选择后的数值判定。可在人物档案中查看他的心动。自由回应按系统识别的选项结算。</p><small>首次达成时自动保存在本浏览器。点击已点亮的结局即可回放，退出后继续当前游戏。</small>'+routes.map(([i,path,rule])=>{
 const lit=ids.includes(i)
 const full=routes.find(r=>r[1][0]===path[0])[1]
 const title=esc(ends[i][0])
 const body='<span style="display:block;color:#ffcad7;font-weight:600;font-size:18px">'+title+(lit?' 【已点亮】':'')+'</span><small>'+full+'</small><span style="display:block;margin-top:5px">'+rule+'</span>'
 return lit?'<button class="choice" style="margin:8px 0;padding:16px;border-color:#ffb3c080;background:#ffafc113" onclick="replay('+i+')">'+body+'<span style="display:block;color:#ffd0da;margin-top:10px">▷　重温'+(read('memory'+i)?.l?'首次达成片段':'结局正文')+'</span></button>':'<section class="box" style="padding:16px;margin:8px 0">'+body+'</section>'
 }).join(''))
 $('modal').scrollTop=y
}
function replay(i){
 if(!(read('ends')||[]).includes(i))return
 const m=read('memory'+i),l=m?.l,y=$('modal').scrollTop
 pop(esc(ends[i][0])+' · 回忆','<div style="position:sticky;top:0;background:#20161e;padding:8px"><button onclick="album('+y+')">返回图鉴</button> <button class="outline" onclick="modal.close()">退出回忆</button></div>'+
 (l?'<p>'+esc(m.me)+' × '+esc(m.him)+'　·　第 '+l.t+' 回合</p><h3>'+esc(l.event)+'</h3><p>'+esc([l.story,...(l.notes||[]),l.echo].filter(Boolean).join('\n'))+'</p><div class="note">你　'+esc(l.txt)+'<p>'+esc(l.out)+'</p></div>'+(l.inner?'<p>你　'+esc(l.inner)+'</p>':''):'<p>旧记录仅保留了结局正文。</p>')+
 '<div class="line"><h2>'+esc(ends[i][0])+'</h2><p>'+esc(m?.text??ends[i][1])+'</p></div>')
}
for(let slot=0;slot<=3;slot++){
 const old=read(slot)
 if(old?.end!=null&&old.log?.length)collect(old)
}
function resume(i=0){if(!read(i))return slots();g=read(i);let old=(g.city?.life?.edition||0)<31;preparePeople(g);if(!g.city?.life)life().opening=3280;let l=life();daily();if(old){cityNote('已载入 V31，原进度已保留。');l.showUpgrade=true}lobby()}
function slots(){pop('存档管理',transferUI+[0,1,2,3].map(i=>{let a=read(i);return '<div class="line">'+(i?'存档 '+i:'自动保存')+'　'+(a?esc(a.me)+' × '+esc(a.him)+' · 回合 '+a.t+'<button onclick="resume('+i+')">读取</button>':'空')+(g&&g.t&&i?'<button onclick="if(!read('+i+')||confirm(\'覆盖这个存档？\')){save('+i+',g);slots()}">保存</button>':'')+'</div>'}).join('')+(!g&&!read(0)?'<button class="primary" onclick="create()">新建故事</button>':''))}
const worlds=['校园','都市日常','娱乐圈','职场','自订'],attach=['焦虑型','回避型','混合型','随机'],types=['冷暴力','间歇性强化','煤气灯效应','情绪爆发','制造嫉妒','逃避','试探','被动攻击','情感勒索','过度解读与焦虑投影'],rels=['暗恋／单恋','点头之交','普通朋友','好朋友','同校／同事','暧昧期','Situationship','已确认关系','已分手','随机'],prefs=['冷暴力拉扯型','情绪爆发型','嫉妒制造型','逃避回避型','发疯索爱型','混合型','随机'],roles=[['大三学生','社团负责人','同系同学'],['自由摄影师','建筑师','共同好友'],['演员','歌手','合作艺人'],['项目助理','设计主管','同事'],['新成员','搭档','朋友']],labels=['执着值','不安触发','伤害累积','真实暴露','嫉妒浓度'],names=['沈叙','江时雨','林序言','季以珩','尹澈','陆闻舟']
const typeHints=['用沉默表达不满','忽冷忽热，让人放不下','否认说过的话，让你怀疑自己','积压的情绪突然爆发','故意亲近别人，惹你吃醋','一谈关系就躲开','假装要走，看你会不会挽留','用反话或拖延表达不满','让你因愧疚而让步','把小细节当成变心的信号']
const plotHints=['冷落彼此，等对方低头','争吵后又想靠近','借第三人试探感情','一方追问，一方躲闪','激烈索求爱的证明','多种模式交替出现','随机抽取一种偏向']
function field(k,n,v='',opts){return '<label>'+n+(opts?'<select id="'+k+'">'+opts.map((x,i)=>'<option value="'+esc(x)+'" '+(v===x?'selected':'')+'>'+esc(x)+(k==='pref'?' · '+plotHints[i]:'')+'</option>').join('')+'</select>':'<input id="'+k+'" maxlength="80" value="'+esc(v)+'" '+(k.includes('age')?'type="number" min="18" max="50"':'')+'>')+'</label>'}
function checks(k,a){return a.map((x,i)=>'<label><input type="checkbox" name="'+k+'" value="'+i+'"> '+x+(k==='types'?'<span style="color:#c9bacc;font-size:14px"> · '+typeHints[i]+'</span>':'')+'</label>').join('')}
function create(){kept=-1;sheet=skills.map(aptitude);sceneMusic(1);drafts=[];maleID=0;faceID=0;w=undefined;g=null;screen('<div class="panel"><small>TOXIC RELATIONSHIP　 /　角色创建</small><h2>选择女主形象</h2><div id="faceChoice">'+faces()+'</div><h2>选择男主形象</h2><div id="maleChoice">'+maleFaces()+'</div><div id="roller"></div><div class="row"><h2>选择你们的世界</h2><button class="outline" onclick="rollScene()">随机场景</button></div><label>从 25 种背景中挑选<select id="worldChoice" onchange="pickSetting(this.value)"><option value="">选择背景</option>'+[...worlds.slice(0,4),...specials.map(a=>a[0])].map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('')+'</select></label><div class="worlds">'+worlds.map((w,i)=>'<button onclick="world('+i+')" style="background-image:url('+(i===4?'art':i)+'.jpg)">'+w+'</button>').join('')+'</div><div id="form"></div></div>','art',.54);setupRoll()}
let w
function baseWorld(i){w=i;document.querySelectorAll('.worlds button').forEach((b,j)=>b.classList.toggle('sel',j===i));let r=roles[i];$('form').innerHTML=(i===4?field('custom','场域与地点'):'')+'<h3 class="line">你的角色</h3><div class="grid">'+field('me','姓名')+field('age','年龄',i===0?20:23)+field('job','身份与环境',r[0])+educationField29(0)+field('look','外貌与体格')+field('face','表面性格','冷静独立')+field('inner','真实状态','害怕被忽略')+field('att','依恋模式','',attach)+field('past','童年阴影','随机',['被忽视','被过度控制','曾被抛弃','不稳定的爱','随机'])+'</div><details><summary>喜欢他的原因 · 多选或自填</summary>'+checks('why',why)+field('other','其他')+'</details><div class="row"><h3>意中人</h3><button class="outline" onclick="randomMan()">随机生成</button></div><div class="grid">'+field('him','姓名')+field('hage','年龄',25)+field('role','身份与环境',i===0?'研二 · 社团负责人':r[1])+educationField29(1)+field('nature','表面性格','礼貌疏离')+field('ha','依恋模式','回避型',attach)+field('call','你对他的称呼 · 默认姓名')+field('nick','他对你的称呼 · 默认姓名')+'</div><details open><summary>行为方向 · 列表中首个选中项为主，留空随机</summary><div class="grid">'+checks('types',types)+'</div></details><h3>嫉妒对象</h3>'+[0,1,2].map(j=>'<details '+(!j?'open':'')+'><summary>'+['A','B','C'][j]+'</summary><div id="rival'+j+'"></div><div class="grid">'+['姓名','身份','气质','与你的关系','与他的关系','真实感情'].map((n,k)=>field('n'+j+k,n,[j?'':'许知夏',r[2],'直率','旧识','朋友','随机'][k],k===5?['随机','喜欢你','喜欢他','你喜欢他','他暗恋她','没有']:null)).join('')+educationField29(j+2)+'<small style="grid-column:1/-1">「你喜欢他」指你喜欢这位嫉妒对象，「他暗恋她」指意中人暗恋这位嫉妒对象。同性间的喜欢只写到偏心和在意，留给你自己分辨。</small>'+'</div></details>').join('')+'<h3>关系背景</h3><div class="grid">'+field('meet','你们如何相遇','',['日积月累相处','外地偶遇，一夜深谈','合作认识','第一天就注意到他','随机'])+field('meet2','自填相遇经历 · 优先')+field('rel','现阶段','暧昧期',rels)+field('pref','剧情偏向','混合型',prefs)+'</div><p id="err"></p><button class="primary" onclick="init()">生成初始档案</button>'}
const val=k=>$(k).value.trim(),checked=k=>Array.from(document.querySelectorAll('[name='+k+']:checked'),x=>+x.value)
function init(){if(!validateSchool())return;let p={faceID,maleID,rivals:drafts.slice(0,countNPC),w,t:0,log:[],npc:[],world:w===4?val('custom'):worlds[w]};for(let k of 'me age job look face inner att past him hage role nature ha call nick rel pref meet'.split(' ')){let el=$(k);p[k]=val(k)==='随机'?pick(Array.from(el.options,x=>x.value).slice(0,-1)):val(k)}
for(let j=0;j<countNPC;j++){let a=Array.from({length:6},(_,k)=>val('n'+j+k));if(a[5]==='随机')a[5]=pick(['喜欢你','喜欢他','你喜欢他','他暗恋她','没有']);if(a[0])p.npc.push(a)}
if(!p.me||!p.him||!p.world||!p.npc.length||!$('age').checkValidity()||!$('hage').checkValidity()||+p.age<18||+p.hage<18)return $('err').textContent='请填写场域、双方姓名、18–50 岁的年龄和至少一位嫉妒对象。'
p.call||=p.him;p.nick||=p.me;p.meet=val('meet2')||p.meet;p.why=checked('why').map(i=>why[i]).concat(val('other')).filter(Boolean);p.m=checked('types');if(!p.m.length)p.m=[pick([0,3,4,5,8][prefs.indexOf(p.pref)]!=null?[[0,3,4,5,8][prefs.indexOf(p.pref)]]:types.map((_,i)=>i))]
let r=rels.indexOf(p.rel);p.v=[[40,20,30][attach.indexOf(p.att)],r===8?46:r>=5?35:18,r===8?20:r===7?7:0,7,0];p.h=r===0?0:r*5;p.a=r===0?0:r>=5?42:20;p.next=pick([3,4,5]);p.first=w===4?p.world+' · 初见':pick(events[w]);p.secret=pick(['你把最后一把伞留给他的那天','你隔着人群一眼认出他的那天','你叫他的名字，没再加任何称谓的那天']);g=p;preparePeople(p);town().base=sheet.slice();p.schoolChoices=Array.from({length:p.npc.length+2},(_,i)=>val('edu'+i));life();delete p.schoolChoices;pop('初始化确认',bigFace(p)+profile()+educationPreview29()+stats()+'<p>第一次接触 · '+esc(p.first)+'</p><small>人物设定已生成。确认后将更新自动存档。</small><p><button onclick="modal.close()">返回修改</button><button class="primary" onclick="next()">确认开始</button></p>')}

function profile(){let p=g;return '<p>'+esc([p.world,p.rel,p.pref].join(' · '))+'</p><p>'+esc([p.me,p.age+'岁',p.job,p.att,p.face,p.inner,p.look,p.past].filter(Boolean).join(' / '))+'<br>'+esc([p.him,p.hage+'岁',p.role,p.ha,p.nature].join(' / '))+'</p><p>称呼　'+esc(p.call)+' ⇄ '+esc(p.nick)+'<br>相遇　'+esc(p.meet)+'<br>'+esc(p.why.join('。'))+'</p><p>嫉妒对象　'+esc(p.npc.map((a,j)=>[a[0],rival(p,j)?rivalCode(rival(p,j)):'性别待选',...a.slice(1,5)].join(' · ')).join('\n'))+'</p><h3>意中人档案 · 摘要</h3><p>'+['他需要反复确认自己被选择，短暂的沉默也会让他预想分离。','他想靠近，却害怕被看穿后失去主动权。每次交心后，他都急着退回安全距离。','他怕被丢下，也怕被需要。你越认真，他越想试试这份认真能撑多久。'][attach.indexOf(p.ha)]+'<br>主要模式　'+types[p.m[0]]+'<br>'+(p.m.length>1?'受压或被冷落时切换为 '+p.m.slice(1).map(i=>types[i]).join('、')+'<br>':'')+'你'+esc(p.inner||'在等一句确定的话')+'，他却习惯用「'+lines[p.m[0]][0]+'」保护自己。</p>'}
function stats(){return '<div class="stats">'+labels.concat('他的心动').map((n,i)=>'<div>'+n+'　<b>'+(g.v[i]??g.h)+'</b><div class="bar"><div style="width:'+(g.v[i]??g.h)+'%"></div></div></div>').join('')+'</div>'}
const lines=[['随便。','我没事。','嗯。'],['昨天说的？再看吧。','我今天不想见人。','那天只是睡不着。'],['你确定我说过？','你又想多了。','我以为你听得懂玩笑。'],['能不能别再问了？','今天连你也要这样吗？','我已经够累了！'],['有人比你早到。','你也认识给我打电话的人。','有个人说想陪我。'],['下次再说。','我还有点事。','我赶时间。'],['我要是没来呢？','换个人你也会等吗？','那我走了？'],['你可真会挑时间。','哪敢让你等。','你倒是挺自在。'],['反正只有我会当真。','你知道我推了多少事吗？','我为谁留下的，你不知道？'],['你刚才为什么停了一下？','你以前不用句号。','是不是我又说错话了？']]
const phases=['接近与试探','心动与第一次刺伤','拉扯确认','共同沉沦','临界','结局触发'],phase=t=>phases[[10,20,40,55,70,Infinity].findIndex(x=>t<=x)],cycle=['靠近','藏不住的欢喜','不安','刺伤','余震','反向试探','拉回'],openers=['他第一次问你的名字。你念得太快，他低下头，请你再说一遍。','平时点头就走的人，今天竟停下来替你扶住了门。','你本来有一件很好笑的事要说。看见他的那一秒，你忽然在意起自己的头发。','他伸手替你摘掉肩上的线头，忽然问：“我们一直都这么近吗？”','第一次在平常碰面的地方之外遇见他。你差点又用了那个生疏的称呼。','“你昨天说想见我。”他把声音压得很轻。“那今天呢？”','有人问起你们的关系。他说了个“我”字，剩下的留给你填。','他照常给你带了早餐。你打开袋子，发现他已经连续一周只买一人份了。','分手以后，你在心里排练过无数次重逢。真见了面，他只是把没还的钥匙递给了你。']
const details=['日光灯亮了两次才亮稳。窗边那张桌上还留着半道没擦干净的铅笔印。','雨水从玻璃上往下跑，街对面的红灯在他袖口一明一灭。','有人隔着门喊了声倒计时。镜前的灯泡烤得空气里有股散粉的味道。','空调出风口的纸条一直在抖。有人刷卡出去，隔板后面跟着安静下来。','从你站的位置，只能看见门缝里透出的一线光。']
const beats=['你往他那边挪了半步。他把手里的东西换到了另一只手，空出来的那只垂在你身侧。','你刚抬眼，他还没来得及收回笑。你低头假装找东西，嘴角却怎么都压不住。','刚才明明还好好的。你把那几句话倒回去想了一遍，想找到让他忽然改口的那个字。','话落下来，他先移开了眼睛。你指甲压在掌心，想好的那句玩笑忽然说不出了。','你盯着手机，等屏幕暗了再点亮。你知道没有新消息，只是想让手里有点事情做。','他终于朝你走过来时，你却故意慢了几秒才看他。你想知道他会不会等。','你们已经走向了两个方向。身后传来脚步声，他赶上你，气息还没匀：“就送到路口。”']
function next(){if(g.city?.pending)return encounter();if(g.t&&resting())return hospital();let p=g,t=++p.t,last=p.log.at(-1);preparePeople(p);delete p.startValues;p.moves={};p.done=false;p.spent=[];p.extra='';p.ap=5;p.c=(t-1)%7;p.mode=p.m.length>1&&(p.a>=60||last?.k===1||t%4===0)?pick(p.m.slice(1)):p.m[0];p.n=t===p.next?pick(p.npc):null;p.nid=p.npc.indexOf(p.n);if(p.n)p.next+=pick([3,4,5]);let pref=[[0,3],[0],[4],[2],[3],[1,2],[0,4],[3,4],[0,4],[3,4]][p.mode];let pool=[...pref,...pref,t<11?pick([0,1]):pick([0,1,2,3,4])];p.cat=p.n?5:t===25?2:pick(pool.filter(i=>i!==last?.cat))??(((last?.cat??0)+1)%5)
let list=t%3===0||p.w===4?events[4]:events[p.w];p.event=t===1?p.first:t===25?['小组报告临时退回','工作出了差错','彩排被叫停','项目临时返工','临时任务失利'][p.w]:t===29?'大雨让你们被困在同一个屋檐下':pick(list.filter(x=>!p.log.slice(-5).some(l=>l.event===x)));p.confirm=!p.bond&&p.rel!==rels[7]&&[24,32,39].includes(t)&&p.h>=5
if(t>1&&t!==25&&t!==29){
 let j=p.w===4||t%7===0||t%7===6?4:p.w
 let fresh=events[j].filter(x=>!p.log.slice(-12).some(l=>l.event===x))
 if(!fresh.length)fresh=events[4].filter(x=>!p.log.slice(-8).some(l=>l.event===x))
 p.event=pick(fresh)||p.event
}
let a=trig[p.cat].filter(x=>!p.log.slice(-4).some(l=>l.trigger===x));p.trigger=pick(a.length?a:trig[p.cat]);if(t<11&&p.n)p.trigger=trig[5][0]
let lead=t===1?openers[rels.indexOf(p.rel)]:p.bond===t-1?'早上他第一次喊你“女朋友”，尾音带着笑。等你问晚上几点见，他却又把手机翻过去了。':p.bond===t-2?'你们在一起了。可眼前这一幕，你连他下一句会说什么都记得。':p.confirm?'他停在门口，手还按在门把上。“我能不能，明天开始，跟别人说我们在一起了？”':p.n?p.trigger.replaceAll('嫉妒对象',p.n[0])+'。'+rivalFeeling(p,t):p.trigger+'。'
p.burst=p.a>=[60,75,68][attach.indexOf(p.ha)]||p.v[1]>=[60,75,68][attach.indexOf(p.att)]-Math.floor(p.v[0]/20)
let quote=pick(lines[p.mode].filter(x=>x!==last?.quote));p.quote=quote
let back=last?['他把你上次说过的话还给你，连停顿都学得很像。','上次你没有回头。这回他给自己留了足够转身的距离。','他还记着你上次的试探，开口前先看了一眼四周。','上次你说了真话。今天他几次想提起来，都没说完。'][last.k]:''
p.story=[wScene(p),lead,t===1?'你在心里叫了一声'+p.call+'。':back,p.confirm?'他等着。门外的感应灯灭了，他也没动。':beats[p.c],p.confirm?'':p.burst?'他叫了声“'+p.nick+'”，声音发紧。\n“'+quote+'”':t===1||p.c===1&&!p.bond?'他看着你：“一起走吗？”':'“'+quote+'”',t===29?'伞只有一把。他把伞柄往你这边推了推，自己的半边肩膀留在雨里。':'',t===25?'你本想安慰他，他却把你那句“没关系”听成了轻视。':''].filter(Boolean).join('\n')
p.echo=pick(['“你们约好的吗？我看他在门口站了好久。”','群里转来一张合照。你下意识先找他在看谁。','“他刚才还在笑，怎么你一来就不说话了？”','有人把你旁边的位置空了出来。没有人解释为什么。','“你们最近吵架了？”你还没回答，对方先撤回了。'])
p.opts=[p.confirm?'点头，告诉他你也想在一起':pick(['叫住他，问能不能再陪你一会儿','把耳机分给他一只','问他明天有没有空','发一句「到家告诉我」']),pick(['收起手机，先走一步','只回一个「嗯」','把打好的字全部删掉','装作没听见，绕开他']),p.n&&t>10?'故意约'+p.n[0]+'一起走':pick(['反问「你对谁都这样吗？」','故意说「其实我没在等你」','笑着说「那下次换我消失」']),pick(['承认自己一直在等他的回应','告诉他「我刚才很不安」','说出你最怕他误会的那句话','问他「你也怕我走吗？」'])]
if(t>=71)p.opts=['再试一次，留在他身边','先离开，不再等他','把最后一个问题留在今晚','放下防备，听他的真话'];cityStory(p);onDay();chapterBeat(p);lobby()}

const acts=['观察神情','翻看动态','独处片刻','主动邀约','试探心意','查看群聊'],cost=[1,0,1,1,1,0],response=['他没有立刻答应。你快要把话收回时，他轻轻点了头。','他似乎想跟上来。走了两步，又停在原地。','他的笑慢了半拍。“好啊。”你得到了想看的反应，却没觉得轻松。','他沉默了一会儿。“你为什么现在才告诉我？”这次他没有移开眼睛。']
function act(i){if(g.done||g.spent.includes(i)||g.ap<cost[i])return;if(!effort(cost[i]?6:2,0,!cost[i]))return;activity(g,i);g.ap-=cost[i];g.spent.push(i);render()}
function clue(i){let p=g;return [p.h>25?'他正从玻璃的倒影里看你。视线相撞，他先低头。':'他用拇指蹭了一下指节，没接你的目光。',p.n?p.n[0]+'刚刚给他的照片点了赞。':'他删掉了昨晚那条只配了一句歌词的动态。','你把消息提醒关了十分钟，呼吸终于慢下来。',p.a>55?'他拒绝了，却一直没走。':'他翻开日历，把你提的时间圈了出来。',p.mode===0?'消息显示已读。你又等了五分钟。':'“你想听什么答案？”他把问题还给了你。',p.echo][i]}
function choose(k,skip=false){if(resting())return hospital();if(town().pending)return encounter();let p=g;if(p.done)return;const key=k,before=values(p);let txt=k===4?val('free'):p.opts[k];if(!txt)return;if(!skip&&shiftPrompt(k))return;finalizeShift();adjust25(-2,k===1||k===2?-4:1);if(k===4)k=/离开|走了|不回|沉默|分手|再见|拉黑/.test(txt)?1:/怕|爱|真心|不安|喜欢|坦白/.test(txt)?3:/故意|别人|试探|冷笑|凭什么/.test(txt)?2:0
let t=p.t,S=i=>p.spent.includes(i),d=t<=20?2:t<=50?4:5,u=d-1,yes=k===0&&p.confirm&&txt===p.opts[0],hurt=k===1||k===2||p.burst||p.c===3||t===25
let diff=[[d,1,0,1,0],[-u,d,u,-u,0],[u,-1,d,-u,0],[1,-d,0,d,0]][k];diff[4]=p.n?d:-pick([1,2]);if(hurt)diff[2]=Math.max(1,diff[2]);if(S(2))diff[1]-=2;if(S(0)||S(1))diff[1]++;if(S(3)){diff[0]++;diff[3]++}if(S(4)){diff[2]++;diff[1]++}if(yes){p.bond=t;diff.splice(0,4,2,-2,0,3)}if(p.bond===t-1)diff[1]=2
let prior=p.startValues?.slice(0,5)||p.v.slice();p.v=prior.slice();if(p.startValues)p.h=p.startValues[5];if(p.moves?.[4])diff[2]=Math.max(diff[2],before[2]-prior[2]);p.v=p.v.map((v,i)=>{let x=diff[i];if(t>20&&t<=50&&!yes&&i!==2&&i!==4&&p.bond!==t-1&&p.log.slice(-3).every(l=>l.delta[i]*x>0))x=-Math.sign(x)*2;return Math.min(100,Math.max(0,v+Math.max(-d,Math.min(d,x))))})
p.h=Math.max(0,Math.min(100,p.h+Math.min(d,[d,-1,-u,u][k]+Number(S(3)))));p.a=Math.max(0,Math.min(100,p.a+(p.burst?-d:[1,d,d,-u][k])))
let delta=p.v.map((v,i)=>v-prior[i]),out=yes?'“好。”他重复了一遍，像要记住自己的声音。你们确认了关系，旧事却还留在聊天记录里。':response[k],inner=[1,7,11,21,40,56,70].includes(t)||p.c===3&&!p.log.some(x=>x.delta[2]>0)||delta[2]>0&&!p.log.some(x=>x.delta[2]>0)||yes||p.burst||k===3||p.n&&k===2
let l={t,event:p.event,k,txt,out,delta,cat:p.cat,trigger:p.trigger,quote:p.quote,story:p.extra||p.story,notes:p.spent.map(clue),echo:p.echo,inner:inner?['我明明想再近一点，怎么一开口就想给自己留条退路？','我等着你叫住我。可你真叫我，我又怕自己回头太快。','我讨厌自己这么在意，连你犹豫多久都记得。','我说了真话，又想求你把刚才那句话忘了。'][k]+'\n他　'+(p.h>45?'从'+p.secret+'起，我就怕你知道我有多在乎。':p.a>50?'我不敢问你还在不在。你要是真不在呢？':'我也想有一次，不用猜你是怎么想的。')+'\n关系　'+(delta[2]>0?'这次交锋又留下了一道伤。':delta[3]>0?'防备松动了一点，旧伤仍在。':'你们暂时停在原处。'):''}
deepEcho(p,l);npcUpdate(p,k);let cc=cityEnd(p,k);l.notes.push(...cc.note);l.out=(yes||key===4||t>=71?l.out:p.tail?.[k]||answers[k])+'\n'+cc.change;l.effect=difference(before,values(p));l.total=difference(p.startValues||before,values(p));l.actions=p.spent.slice();l.singleAP=true;l.moves=p.moves;l.key=key;p.log.push(l);p.done=true;if(t>=71){let [at,an,wo,ex]=p.v;p.end=k===1?7:k===3?ex>=65&&p.h>35?5:4:k===2?wo>=88?2:9:at<30&&an>55?1:p.h<12&&wo>40?6:at<30?1:wo>60&&at>65?3:ex>=40?0:8;collect(p)}render()}
function result(l){let ds=l.effect||l.delta;return '<div class="note"><b>已选择　'+'ABCDE'[l.key??l.k]+'</b>　'+esc(l.txt)+badges(ds)+(ds.some(Boolean)?'':'<small>人物数值无变化</small>')+'<p>'+esc(l.out)+'</p></div><details><summary>本回合净变化 · 含自由活动</summary>'+badges(l.total||l.delta)+'<small>主线结算包含场景影响、阶段上限和数值回落。</small></details>'+(l.inner?'<h3>双重内心独白</h3><p>你　'+esc(l.inner)+'</p>':'')}
function historyView(){pop('回忆手记',keepsakes()+'<details><summary>雾川 · 城市足迹</summary>'+cityLog()+'</details>'+g.log.slice().reverse().map(l=>'<details><summary>'+l.t+'　'+esc(l.event)+'</summary><p>'+esc([l.story,...l.notes,l.echo].join('\n'))+'</p>'+logChanges(l)+'<p>'+esc([l.out,l.inner].join('\n'))+'</p></details>').join('')||'尚未做出第一次选择。')}
function render(){if(town().pending)return encounter();if(resting()){lobby();return hospital()}sceneMusic(2);let p=g;preparePeople(p);try{save(0,p)}catch{alert('浏览器空间不足，请清理旧存档。')}let l=p.log.at(-1),end=p.end!=null;screen('<div class="play"><div class="row"><span class="chip">第 '+p.t+' 回合　/　'+phase(p.t)+'</span><div class="tools"><button onclick="lobby()">返回大厅</button>'+calendarButton()+'<button onclick="peopleView()">人物档案</button><button onclick="album()">结局图鉴</button><button onclick="historyView()">手记</button><button onclick="slots()">存档</button><button onclick="guide()">指南</button></div></div><div class="scene"><div class="row"><small>'+esc(p.world)+'　 /　'+(p.bond?'已确认关系':esc(p.rel))+'　 /　'+cycle[p.c]+'</small><div style="display:flex;gap:6px;flex-shrink:0"><button aria-label="意中人形象" style="padding:0;border-radius:50%;overflow:hidden" onclick="peopleView(1)">'+malePic(p.maleID??0,'width:58px;height:58px;')+'</button><button aria-label="我的形象" style="padding:0;border-radius:50%;overflow:hidden" onclick="peopleView()">'+pic(p.faceID??0,'width:58px;height:58px;')+'</button></div></div><h2>'+esc(p.event)+'</h2>'+stats()+(p.n?'<button class="row" onclick="peopleView('+(2+p.nid)+')">'+rivalPic(rival(p,p.nid),44)+esc(p.n[0])+' · 本回合出场</button>':'')+'<div class="story">'+esc(p.extra||p.story)+'</div><details><summary>外界回声与双重解读</summary><p>'+esc(p.echo)+'</p><p>你的解读　'+['我好像又把礼貌当成了喜欢。','他不想给我们一个名字。','是不是我出现得不是时候？','他是不是已经有了更想见的人？','他根本不在意我想说什么。','我是不是那个多出来的人？'][p.cat]+'</p><p>你没看见的细节　'+(p.a>45?'他握紧了手机，手心已经湿了。':p.h>20?'他把写给你的消息删改了三次。':'门合上前，他又往你的方向看了一眼。')+'</p></details>'+p.spent.map(i=>activityCard(p,i)).join('')+(p.done?result(l)+(end?'<div class="line"><small>【已点亮】</small><h2>'+ends[p.end][0]+'</h2><p>'+ends[p.end][1]+'</p><button class="outline" onclick="album()">结局图鉴</button> <button class="primary" onclick="home()">返回标题</button>'+([4,5,8,9].includes(p.end)?'<button onclick="delete g.end;next()">继续这段关系</button>':'')+'</div>':'<p><button class="primary" onclick="next()">下一回合</button></p>'):'<div class="row">'+vitals()+'<h3>自由活动　'+p.ap+' / 5</h3><button onclick="longform()">长篇联写</button></div><div class="tools">'+acts.map((a,i)=>'<button '+(p.ap<cost[i]||p.spent.includes(i)?'disabled':'')+' onclick="'+(i===3?'invite()':'act('+i+')')+'">'+a+(cost[i]?'　−'+cost[i]:'　免费')+'</button>').join('')+'</div><div class="line"><h3>你的选择　<small>不消耗行动点</small></h3><div class="grid">'+p.opts.map((a,i)=>'<button class="choice" onclick="choose('+i+')"><b>'+'ABCD'[i]+'</b>'+esc(a)+'</button>').join('')+'</div><div class="row"><input id="free" style="flex:1" maxlength="250" placeholder="E　写下你的行动或对白"><button class="outline" onclick="choose(4)">回应</button></div></div>')+'</div></div>',1,.18);storyArt();if(p.done||p.spent.length)document.querySelector('.scene').scrollIntoView({block:'end'})}
function longform(){let {log,...state}=g;pop('长篇联写','<p>本地短篇可直接游玩。要按原文展开 3000 字以上正文，请将下方资料复制到外部写作工具，再将生成的正文粘贴回来。资料包含角色设定、隐藏值和最近三次选择，请自行确认分享范围。</p><textarea readonly id="prompt"></textarea><button class="outline" onclick="copyPrompt(this)">复制本回合资料</button><textarea id="novel" maxlength="15000" placeholder="粘贴正文，保留游戏内数值与选项"></textarea><small id="count"></small><button class="primary" onclick="importText()">载入正文</button>');$('prompt').value=rules+'\n已完成初始化。当前存档如下。仅输出本回合3000字以上的剧情正文，保留当前事件、选项前情和选择权，不展示隐藏值，不代替玩家选择。\n'+JSON.stringify({...state,log:log.slice(-3)})}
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
 return p&&(!p.people||(Array.isArray(p.people)&&p.people.length===p.npc.length&&p.people.every(x=>seq(x,100)&&x.length===3)))&&(!p.startValues||(seq(p.startValues,100)&&p.startValues.length===7+3*p.npc.length))&&validNum(p.t,100000)&&p.t>0&&validNum(p.w,4)&&validNum(p.ap,5)&&validNum(p.cat,5)&&validNum(p.c,6)&&
 strings([p.me,p.him,p.event,p.story,p.world,p.echo])&&strings(p.why)&&strings(p.opts)&&p.opts.length===4&&
 seq(p.m,9)&&p.m.length&&seq(p.spent,5)&&seq(p.v,100)&&p.v.length===5&&validNum(p.h,100)&&validNum(p.a,100)&&
 Array.isArray(p.npc)&&p.npc.length&&p.npc.every(strings)&&(!p.n||strings(p.n))&&
 (p.end==null||validNum(p.end,9))&&typeof p.done==='boolean'&&Array.isArray(p.log)&&p.log.length===p.t-Number(!p.done)&&
 validTown(p)&&p.log.every((l,j)=>l&&l.t===j+1&&(validNum(l.k,3)||l.rest===true&&l.k===null&&l.t>=71)&&strings(l.notes)&&strings([l.txt,l.story,l.out])&&Array.isArray(l.delta)&&l.delta.length===5&&l.delta.every(x=>Number.isInteger(x)&&Math.abs(x)<=5))
}
function snapshot(){
 const ids=read('ends')||[]
 return {game:'TR-病态引力',version:1,time:new Date().toISOString(),slots:[g?.t?g:read(0),read(1),read(2),read(3)],ids,memories:ids.map(i=>read('memory'+i))}
}
async function digest(data){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)))
 return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
}
async function exportGame(){
 let msg=$('transferMsg')
 try{
 const data=JSON.parse(JSON.stringify(snapshot()))
 if(!data.slots.some(Boolean)&&!data.ids.length){msg.textContent='还没有可导出的进度。请先完成建档并开始游戏。';return}
 const file=new Blob([JSON.stringify({data,checksum:await digest(data)})],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(file);a.download='病态引力_'+(data.slots[0]?'第'+data.slots[0].t+'回合_':'')+data.time.slice(0,19).replace(/:/g,'-')+'Z.json'
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 msg.textContent='已请求下载，请在浏览器下载记录或「文件」中查看。'
 }catch{msg.textContent='未能导出，请使用支持文件下载的浏览器打开游戏。'}
}
async function decodeGame(file){
 if(!file||file.size>32*1024*1024)throw Error()
 const {data:d,checksum}=JSON.parse(await file.text())
 if(d?.game!=='TR-病态引力'||d.version!==1||!Number.isFinite(Date.parse(d.time))||!Array.isArray(d.slots)||d.slots.length!==4||
 !d.slots.every(p=>p===null||checkState(p))||!seq(d.ids,9)||new Set(d.ids).size!==d.ids.length||!Array.isArray(d.memories)||d.memories.length!==d.ids.length||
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
 pop('导入预览','<small>'+new Date(d.time).toLocaleString('zh-CN')+' 导出　·　已点亮 '+d.ids.length+' 个结局</small>'+d.slots.map((p,i)=>'<div class="line">'+(i?'存档 '+i:'自动保存')+'　'+(p?esc(p.me)+' × '+esc(p.him)+' · 第 '+p.t+' 回合'+(read(i)?' <b>将覆盖</b>':''):'保留本机记录')+'</div>').join('')+'<p>仅替换文件中有数据的存档位。结局合并，重复时保留本机首次回忆。确认后返回标题页，未完成的建档不会保留。</p><p id="importStatus" role="status"></p><div class="row"><button onclick="slots()">取消</button><button class="primary" id="applyFile">确认导入</button></div>')
 $('applyFile').onclick=()=>{try{restoreGame(d)}catch{$('importStatus').textContent='存储空间不足或浏览器禁止写入，导入失败。';return}home();slots();$('transferMsg').textContent='导入成功。点击下方「读取」即可继续。'}
 }catch{msg.textContent='无法读取。请选择从《病态引力》导出的完整 JSON 存档，当前进度没有改变。'}
}
function restoreGame(d){
 const changes=new Map()
 d.slots.forEach((p,i)=>{if(p)changes.set('tr'+i,JSON.stringify(p))})
 const ids=new Set(read('ends')||[])
 d.ids.forEach((i,j)=>{ids.add(i);if(d.memories[j]&&!read('memory'+i))changes.set('trmemory'+i,JSON.stringify(d.memories[j]))})
 changes.set('trends',JSON.stringify([...ids]))
 const undo=[]
 try{for(const [k,v] of changes){const prev=gameStorage.getItem(k);gameStorage.setItem(k,v);undo.push([k,prev])}}
 catch(e){for(const [k,v] of undo.reverse())v===null?gameStorage.removeItem(k):gameStorage.setItem(k,v);throw e}
}

function rivalFeeling(p,t){
 const name=p.n[0], f=p.n[5], sex=rival(p,p.nid)?.sex
 const same=(f==='喜欢你'||f==='你喜欢他')?sex!=='男':sex!=='女'
 if(f==='没有')return t>40?name+'说：“我不想再被你们拿来试探了。”':''
 if(!same&&t<=40)return ''
 const lines={
 喜欢你:same?[name+'替你留了身边的位置。你说今天跟别人坐，她把包放了回去，笑着说好。',name+'把手机递给你看：“这件事我第一个就想告诉你。”你还没看清，她又补了一句：“群里我也会发的。”']:[name+'说：“我想等的人是你。”'],
 喜欢他:same?[name+'还没听完那个笑话，就先转头去看他笑了没有。',name+'问他：“下次还一起走吗？”没等他回答，又说：“叫上大家也行。”']:[name+'说：“其实我喜欢他。”'],
 你喜欢他:same?['你一直以为自己不介意，直到听见'+name+'也用那个只有你们知道的称呼叫别人。','合照发到群里，你先放大了'+name+'的脸。她笑得很开心，你这才去找自己。']:['你终于肯承认，哪怕意中人看不见，你也想和'+name+'多走一段路。'],
 他暗恋她:same?['他给'+name+'留了个座。有人问起，他只说：“坐惯了。”','大家都在催他走。他看了一眼还在收东西的'+name+'，又把已经系好的鞋带解开了。']:['他低声说：“我喜欢'+name+'，还没敢告诉她。”']
 }
 return pick(lines[f]||[''])
}
