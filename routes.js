// V32 叙事与结算。所有按钮和执行器共享同一份净变化，跨人效果按序号结算。
const axes32=['好感','暧昧','醋意'],emotions32=['执着','不安','伤害','真心','妒意'],people32=['好友','录音师','编辑']
function changes32(scene,o){
 const a=g.arc,z=town(),v=daily(),all=new Map()
 const put=(obj,key,name,n,cap=100)=>{
 let row=all.get(name)
 if(!row){row={obj,key,name,from:obj[key],to:obj[key]};all.set(name,row)}
 row.to=Math.max(0,Math.min(cap,row.to+n))
 }
 for(let token of o.fx.trim().split(/\s+/)){
 let m=token.match(/^([次竞客伴]?)([^+\-\d]+)([+\-]\d+)$/)
 if(!m)throw Error(token)
 let [,prefix,label,x]=m,n=Number(x),i=({次:scene.other,竞:scene.rival,客:a.ticket,伴:a.partner})[prefix]??scene.i
 if(emotions32.includes(label)||label==='暴露')put(g.v,label==='暴露'?3:emotions32.indexOf(label),label==='真心'||label==='暴露'?'真实暴露':label,n)
 else if(people32.includes(label)){
  const p=a.crew[people32.indexOf(label)];put(p,'f',p.name+'好感',n)
 }else if(label==='心情'||label==='体力')put(v,label==='心情'?'mood':'energy',label,n)
 else if(label==='行动点')put(g,'ap',label,n,5)
 else{
  const r=a.roles[i]
  if(!r||(!r.male&&label==='暧昧'))continue
  let name=who32(i)+' · '+label
  if(axes32.includes(label))put(z.links[i],axes32.indexOf(label),name,label==='醋意'?n:(typeof paceScale==='function'?paceScale(n,z.links[i][axes32.indexOf(label)]):n))
  else if(label==='信任'||label==='依赖')put(r,label==='信任'?'trust':'need',name,typeof paceScale==='function'?paceScale(n,label==='信任'?r.trust:r.need):n)
  else throw Error(token)
 }
 }
 return Array.from(all.values()).filter(d=>d.from!==d.to)
}
function apply32(s,o){
 let rows=changes32(s,o)
 for(let {obj,key,to} of rows)obj[key]=to
 syncLinks32()
 lowCheck()
 return rows.map(({name,to,from})=>[name,to-from])
}
function syncLinks32(){
 let z=town()
 g.h=z.links[0][0];z.links.slice(1).forEach((l,i)=>g.people[i][0]=l[0])
}
function amounts32(items){
 return '<span class="preview32">'+(items.map(([label,x])=>'<span class="'+(x>0?'up':'down')+'">'+esc(label)+' '+(x>0?'+':'−')+Math.abs(x)+'</span>').join('')||'<span>数值不变</span>')+'</span>'
}
function preview32(s,o){
 let html=amounts32(changes32(s,o).map(d=>[d.name,d.to-d.from]))
 const note={break:'分手',leave:'独自离开',date:'确认交往',back:'复合',ticket:'交出内场票',friend:'好友持票',otherTicket:'交出内场票',proof:'保留原件',lie:'留下矛盾证词',withdraw:'撤展',full:'公开原声',wind:'仅留环境声',private:'不公开对白'}[o.action]
 return html+(note?'<small class="event32">'+note+'</small>':'')
}
function choice32(s,k,action,off=false,letter=true){
 let o=s.opts[k]
 return '<button class="choice pick32" '+(off?'disabled':'')+' onclick="'+action+'"><span>'+(letter?'<b>'+'ABCD'[k]+'</b>':'')+esc(o.say)+'</span>'+preview32(s,o)+'</button>'
}
function feed32(k,line){
 let a=g.arc
 a.feed.push({id:k,day:today(),line});a.feed=a.feed.slice(-48)
}
function world32(){
 let a=g.arc,d=run32(),ev=a.events,x=a.crew
 let line=({
 1:[0,'借我一段你舍不得删的声音。公映前一天，我会再问一次你愿不愿意放。'],
 2:[1,ev.opening?.k===1?'试听页撤下了。原始文件还有两份，等你决定。':'那段开窗声的前后，底噪接不上。我今晚去核母带。'],
 3:[2,ev.receipt?.k===1?'录音师说你在查授权，我这儿有张删改前的排期。':'有人把试听名单递到夜班台。我在核日期，先别转。'],
 4:[0,'我留了最后一张内场证，今天要报名字。再拖就只能空着了。'],
 5:[0,a.ticket===-2?'内场证在我钱包里。先说好，我可不替人转交。':a.ticket>=0?'内场登记已经封上了，票主那一栏是'+who32(a.ticket)+'。':'我把来宾那栏留空了。空位也算你的选择。'],
 6:[1,'左轨是展场收音，右轨是有人补录的。今晚我会把它们分开。'],
 7:[2,'刚收到一张只有半边的照片。发稿前我想单独跟你核一下。'],
 8:[2,ev.press?.k===0?'按你给的票根改了稿，原图另外发你。':'投稿暂缓。值夜班的人要交代来源，我只能再压一晚。'],
 9:[1,'找到展务测试那天的工作照了。你得看一眼右下角。']
 })[d]
 if(d===a.span-2)line=[a.author,'样带是我投的。今天你听到的那一版，连一秒都没删。']
 if(d===a.span-1)line=[0,'工作人员已到齐。'+(a.ticket>=0?'内场持票人刚刚签到。':'我会把内场门开到最后。')]
 if(d===a.span)line=[1,'散场后给你留了最后一轨。要是决定不录，我亲手把它抹掉。']
 if(line)feed32(...line)
 else if(d===10)feed32(0,x[0].f>=70?'我争到一份独立策展的合同。庆功酒的第一杯给你留着。':'展方想把我列为志愿者。我去重谈合同，今天没法替你看场。')
 else if(d===13)feed32(1,x[1].f>=42?'磁带盒里有你的复本。封条我没拆。':'母带送去做版权登记了。要听原件得等登记办完。')
 else if(d===16)feed32(2,x[2].f>=42?'你不用再接夜班台的电话。那张照片的出处我会亲自解释。':'今晚换人当班。我把照片锁进抽屉了，明早再跟他们谈。')
 else if(d===19)feed32(0,'展厅外在试霓虹灯。那两个字一亮，我才有了真的能开幕的感觉。')
 else if(d===22)feed32(1,'有人问散场之后能不能把你那副耳机买下来。我说得问你。')
 else if(d===25)feed32(2,'明晚之前，所有稿子都压在我这里。再给那个人一天时间，自己来认。')
 if(d===a.span-1&&a.ticket>=0)recordChat(a.ticket,'公映夜','', '我带着那张票来了。')
}
function continue34(){
 if(g.end==null||!g.done||!g.arc)return
 if(town().pending)return encounter()
 if(resting())return hospital()
 const last=g.log.at(-1)
 collect(g)
 last.ending34=g.end
 last.coda34=g.coda||ends[g.end][1]
 last.notes.push('达成结局 · '+ends[g.end][0])
 g.arc.after34={turn:g.t,id:g.end,again:false,lit:[g.end],recent:[],lastNode:0,notice:''};if(typeof afterInit==='function')afterInit(g.end)
 delete g.end;delete g.finalName;delete g.coda
 next()
}
function toggleFinal34(){
 const a=g.arc
 if(!a.after34||g.done||g.end!=null)return
 if(town().pending)return encounter()
 if(resting())return hospital()
 a.after34.again=!a.after34.again
 g.extra='';build32();render()
}
function next(){
 if(town().pending)return encounter()
 if(g.t&&resting())return hospital()
 if(g.t&&!g.done||g.end!=null)return
 const p=g;p.t++;p.done=false;p.moves={};p.spent=[];p.ap=5;p.extra='';delete p.startValues;delete p.arc.activity
 p.cat=0;p.c=(p.t-1)%7;p.mode=p.m[0];p.trigger='';p.quote='';p.event??='';p.story??='' // 新局首日 build32 前 onDay 会读 story/event，先给默认值
 onDay();if(!p.arc.after34){followCrew32();world32()}build32();lobby()
}
function refresh32(){
 if(!g.done&&g.arc.scene&&(g.arc.after34||['opening','final','cost','crisis','guest','press','answer','author','show','duet'].includes(g.arc.scene.key)))build32()
}
function breakup32(i){
 let a=g.arc,r=a.roles[i];if(typeof afterQueueCheck==='function')afterQueueCheck('break',i)
 r.ex=true;r.wounds++;r.split=g.t;r.since=0;r.flags.split=run32()
 if(a.partner===i)a.partner=-1
 if(i===0)delete g.bond
}
function pair32(i){
 let a=g.arc,r=a.roles[i]
 if(a.partner>=0&&a.partner!==i)breakup32(a.partner)
 if(r.ex)r.reunions=(r.reunions||0)+1
 r.ex=false;r.since=g.t;a.partner=i;a.focus=i;if(typeof afterQueueCheck==='function')afterQueueCheck('pair',i)
 if(i===0)g.bond=g.t
}
function stamp32(s,k,o,delta){
 let a=g.arc,r=a.roles[s.i]
 r.last=g.t;r.moves++;r.lastEffect=/伤害\+|信任-/.test(o.fx)?'hurt':'warm'
 if(r.lastEffect==='hurt'&&o.action!=='break')r.wounds++
 a.history.push({i:s.i,title:s.title,day:today(),say:o.say,out:o.out,delta})
 if(typeof tagMemory==='function')tagMemory(s.i,r.lastEffect==='hurt'?'hurt':'scene','「'+s.title+'」那次，'+(r.lastEffect==='hurt'?'你们把话说得很重':'你们一起经历了那件事'),r.lastEffect==='hurt'?2:1)
 a.history=a.history.slice(-100)
 if(o.action==='break')breakup32(s.i)
 if(o.action==='date'||o.action==='back')pair32(s.i)
 if(o.action==='proof')a.proof=true
 if(s.key==='guest')a.ticket=({ticket:s.i,friend:-2,otherTicket:s.other})[o.action]??-1
 if(s.key==='author')a.screen=o.action
}
// 攻略和实际结算共用判定。告白门槛看选择之前，情绪等看选择之后。
function endingId36(i,k,ready,v,need){
 const r=g.arc.roles[i]
 if(k===1)return 7
 if(k===2)return v[2]>=32?2:9
 if(k===3)return v[3]>=30&&town().links[i][0]>35?5:4
 if(!ready)return 6
 if(r.ex||r.reunions)return 12
 if(isRival32(i))return 11
 if(i!==0)return 10
 if(r.trust<32&&need>=45)return 13
 if(v[0]<30&&v[1]>52)return 1
 if(v[2]>=24&&v[0]>=40)return 3
 return v[3]>=24?0:8
}
function close32(s,k,ready){
 const a=g.arc,{i}=s,r=a.roles[i],was=a.partner
 const id=endingId36(i,k,ready,g.v,r.need)
 if(was>=0&&(k===1||k===0&&was!==i))breakup32(was)
 if(k===0&&ready){
  if(!mate32(i))pair32(i)
  if(id===1)breakup32(i)
 }
 g.end=id;g.finalName=who32(i)
 let detail=a.after34?'上次的结局是「'+ends[a.after34.id][0]+'」。这一次，你在第 '+today()+' 天给出了新的答案。':outcome32('show',['散场前兑现的约定，被写在了票根上。','日历上多了一个明年的日期。','台上那排名字留在了最后一张照片里。','那张被戳破的节目单还夹在包里。'])
 g.coda=detail+'\n\n'+ends[id][1].replaceAll('@n',g.finalName)+(r.wounds&&[0,3,8,10,11,12,13].includes(id)?'\n\n你们都没再提那 '+r.wounds+' 次争执。手机换过，聊天记录却一次也没丢。':'')
 collect(g,id,a.after34?'后日谈':'首通')
}
function custom32(){
 let s=g.arc.scene,k=+$('intent32').value,txt=val('free')
 $('manualPreview').innerHTML=txt?'<small>按 '+('ABCD'[k])+' 的行动结算 · '+esc(s.opts[k].say)+'</small>'+preview32(s,s.opts[k]):''
}
function choose(k,skip=false){
 if(resting())return hospital()
 if(town().pending)return encounter()
 if(g.done||g.end!=null)return
 let a=g.arc,s=a.scene,key=k
 if(key===4){if(!val('free'))return;k=+$('intent32').value}
 if(!skip&&shiftPrompt(key))return
 let before=values(g),prior=g.v.slice(),o={...s.opts[k]},ready=canLove32(s.i)
 if(key===4)o.say=val('free')+'（'+o.say+'）'
 finalizeShift()
 let delta=apply32(s,o)
 stamp32(s,k,o,delta)
 a.events[s.key]={i:s.i,other:s.other,k,title:s.title}
 const l={t:g.t,event:s.title,key32:s.key,k,key,txt:o.say,out:o.out,delta:difference(prior,g.v),story:g.extra||g.story,echo:g.echo,notes:[...g.spent.map(clue),...town().book.filter(b=>b.day===g.t).map(b=>b.msg)],effect:difference(before,values(g)),actual:delta,actions:g.spent.slice(),moves:g.moves,singleAP:true}
 g.log.push(l);g.done=true;questDone(5)
 if(s.key==='final')close32(s,k,ready)
 render()
}
function current32(i){
 let a=g.arc,r=a.roles[i],l=town().links[i]
 return !r.male?(l[0]>=55?'盟友':'同圈竞争'):mate32(i)?(r.reunions?'已复合':'交往中'):r.ex?'前任':l[0]>=50&&r.trust>=25?'可以告白':l[1]>=15?'暧昧中':l[0]>=35?'在意你':'相识'
}
function roster32(){
 let a=g.arc
 const row=(pic,n,sub,value,cmd)=>'<button onclick="'+cmd+'">'+pic+'<span><b>'+esc(n)+'</b><small>'+esc(sub)+'</small><progress value="'+value+'" max="100"></progress></span><strong>'+value+'<small> / 100</small></strong></button>'
 return '<h3>大家对我的好感</h3><div class="index32">'+a.roles.map((r,i)=>row(portraitAt(i),who32(i),r.kind+' · '+current32(i),town().links[i][0],'peopleView('+(i+1)+')')).join('')+a.crew.map((p,i)=>row('<em>'+esc(p.name[0])+'</em>',p.name,p.role+(!p.favor&&run32()<a.span-2?' · 有事找你':''),p.f,'crew32('+i+')')).join('')+(life().paper?row('<em>陈</em>',advisor31(),'论文导师 · 师生好感',mentorFavor32(),'mentor31()'):'')+'</div><details><summary>职场同事的好感</summary><div class="index32">'+life().team.map(([f,t],j)=>row('<em>'+coworkers25[j][0][0]+'</em>',coworkers25[j][0],coworkers25[j][1]+' · 忠诚 '+t,f,'coworker32('+j+')')).join('')+'</div></details>'
}
function coworker32(j){
 let [name,job]=coworkers25[j],[f,t]=life().team[j]
 pop(name,'<p>'+job+'</p>'+meter('对你的好感',f)+meter('忠诚',t)+cityButton('返回主控档案','peopleView()'))
}
function crew32(i){
 let a=g.arc,r=a.crew[i]
 pop(esc(r.name),'外场 · '+esc(r.role)+'<p>'+esc(r.goal)+'</p>'+meter('对你的好感',r.f)+crewRequest32(i)+a.feed.filter(x=>x.id===i).reverse().map(x=>'<p>第 '+x.day+' 天　'+esc(x.line)+'</p>').join('')+cityButton('返回主控档案','peopleView()'))
}
function archive32(){
 let a=g.arc
 pop('展场群聊 · 失物招领','<small>'+(a.after34?'公映结束 · 展场留档':'距公映还有 '+Math.max(0,a.span-run32()-1)+' 回合')+'</small>'+a.crew.map((r,i)=>cityButton(r.name+' · '+(r.favor?'已回复':run32()>=a.span-2?'查看档案':'有事找你'),'crew32('+i+')')).join('')+a.feed.slice().reverse().map(x=>'<div class="letter"><small>第 '+x.day+' 天 · '+esc(a.crew[x.id].name)+'</small><p>'+esc(x.line)+'</p></div>').join('')+cityButton('手机','mobile()'),score37.cue('night','远音'))
}
function peopleView(i=0){
 let a=g.arc
 const top='<div class="peopleTabs"><button aria-pressed="'+!i+'" onclick="peopleView()">我</button>'+a.roles.map((r,j)=>'<button aria-pressed="'+(i===j+1)+'" onclick="peopleView('+(j+1)+')"><small>'+esc(r.kind)+'</small>'+esc(who32(j))+'</button>').join('')+'</div>'
 if(!i){const [attrSummary,careerSummary]=playerSummary26();return pop('主控档案',top+'<div class="self32">'+pic(g.faceID,'width:64px')+'<div><h3>'+esc(g.me)+'</h3><small>'+esc(g.job)+' · '+esc(g.age)+' 岁 · '+esc(g.att)+'</small></div><button onclick="popFaces()">更换形象</button></div>'+(typeof openingHtml==='function'?openingHtml():'')+attrSummary+roster32()+careerSummary+'<h3>我的情绪</h3>'+labels.slice(0,4).map((n,k)=>meter(n,g.v[k])).join('')+meter('最高醋意',maxJealous32())+'<p>'+esc([g.face,g.look,g.inner,g.past,...g.why].filter(Boolean).join(' · '))+'</p>',null,true)}
 let j=i-1,r=a.roles[j],l=town().links[j],person=g.npc[j-1],male=r.male
 let identity=j?[person[1],person[2],person[3]]:[g.role,g.nature,g.meet]
 let info='<h3>'+esc(who32(j))+'</h3><p>'+esc([r.age+' 岁',...identity,r.style,male?types[r.type]:''].filter(Boolean).join(' · '))+'</p><small>开局　'+esc(r.tie)+(isRival32(j)?'<br>牵涉 '+esc(who32(r.origin))+' · '+esc(person[4]):'')+'</small>'
 let stats=meter('对你的好感',l[0])+meter('信任',r.trust)+(male?meter('暧昧',l[1])+meter('醋意',l[2])+meter('依赖',r.need):'')+(typeof emoOf==='function'?meter('情感疲惫',emoOf(j).fatigue)+meter('承诺',emoOf(j).commit)+'<small>平时只显示状态词（'+emoMood(j)+'），具体数值在档案里看。</small>':'')
 const portrait=isRival32(j)?portraitAt(j)+'<div>'+info+'</div><button onclick="rivalPicker('+(j-1)+',true)">换形象</button>':leadPortrait33(j,false,true)+'<div>'+info+'</div>'
 pop('人物档案',top+'<div class="self32">'+portrait+'</div>'+stats+'<p>'+esc(current32(j))+(r.wounds?' · 旧伤 '+r.wounds+' 次':'')+(bondMood(j)?' · '+bondMood(j):'')+' · '+degrees29[life().edu[i]]+' · 喜欢'+esc(dishes25[taste(j)])+'</p>'+cityButton(male?'关系选择 · '+current32(j):'查看竞争与合作','relation32('+j+')')+riverProfile(j)+memories32(j),score37.person(j),true)
}
function memories32(i){
 return g.arc.history.filter(x=>x.i===i).reverse().slice(0,12).map(x=>'<details><summary>第 '+x.day+' 天 · '+esc(x.title)+'</summary><p>'+esc(x.say+'\n'+x.out)+'</p>'+amounts32(x.delta)+'</details>').join('')+(typeof memListHtml==='function'?memListHtml(i):'')
}
function network32(){
 let a=g.arc
 pop('感情关系','<p>'+(a.partner>=0?'正在交往 · '+esc(who32(a.partner)):'目前单身')+'　/　主线关注 · '+esc(who32(a.focus))+'</p><small>切换主线不会自动交往或分手。固定事件保留当事人，其余场景与终场跟随选择。</small>'+a.roles.map((r,i)=>'<div class="route32">'+portraitAt(i)+'<div><b>'+esc(who32(i))+'</b>　'+esc(current32(i))+'<small>'+esc(r.kind)+' · 好感 '+town().links[i][0]+'　信任 '+r.trust+(typeof emoMood==='function'?' · '+emoMood(i):'')+'</small></div><button onclick="relation32('+i+')">'+(r.male?'感情线':'往来')+'</button></div>').join('')+cityButton('查看所有人对我的好感','peopleView()')+(typeof emoHintHtml==='function'?emoHintHtml():'')+(typeof webHtml==='function'?webHtml():''),null,true)
}
function target32(i){
 if(!g.arc.roles[i]?.male||g.end!=null||town().pending)return
 g.arc.focus=i
 if(!g.done&&(g.arc.after34||run32()>2)&&(!g.extra||isFinal32())){if(isFinal32())g.extra='';build32()}
 lobby();relation32(i)
}
function relation32(i){
 const a=g.arc,r=a.roles[i],m=mate32(i),blocked=resting()||g.done||g.end!=null
 const story=r.male?cityButton(a.focus===i?'正在关注这条线':'切换主线 · '+who32(i),'target32('+i+')',a.focus===i||g.end!=null)+
 cityButton(m?'谈分手与挽留':r.ex?'提出复合':'向他告白','relationship32('+i+')',blocked||!m&&a.partner>=0||r.decision===g.t)+
 '<small>'+(m?'分手后仍可联系，次回合起能提出复合。':a.partner>=0?'可以继续邀约。正式交往前，需要先与现任谈分手。':r.ex?'复合需好感 ≥ 45、信任 ≥ 30。':'告白需好感 ≥ 50、信任 ≥ 25。')+(r.decision===g.t?' 今天已谈过关系。':'')+'</small>':''
 const id=isRival32(i)?'rival'+i:'personal'+i
 pop(esc(who32(i))+' · '+current32(i),cityButton('全部关系','network32()')+'<div class="route32">'+portraitAt(i)+'<div><b>'+esc(r.kind)+'</b><small>开局设定 · '+esc(r.tie)+'</small></div></div>'+meter('好感',town().links[i][0])+meter('信任',r.trust)+(typeof emoMood==='function'?'<p>'+emoMood(i)+'　<small>想看具体数值，去完整档案里看。</small></p>':'')+story+(!past32(id)&&a.scene?.key!==id?cityButton('专属情节 · '+personal32(i).title+' · 1 点','branch32('+i+')',blocked||!g.ap):'')+cityButton(r.male?'约会 · 选择地点':'朋友出行 · 选择地点','cityMap('+i+')',blocked||!g.ap)+(r.male?cityButton('私会 · 选择地点','cityMap('+i+',1)',blocked||!g.ap):'')+cityButton('私信','thread('+i+')')+cityButton('完整档案','peopleView('+(i+1)+')')+memories32(i),score37.person(i),true)
}

function relationship32(i,k){
 let a=g.arc,r=a.roles[i],m=mate32(i),l=town().links[i]
 if(!r.male||g.end!=null||g.done||resting()||town().pending||r.decision===g.t||!m&&a.partner>=0)return
 const can=canLove32(i),ctx=part32(i),v=replies32[attach.indexOf(r.style)]
 let s
 if(m){
 let plead=['他先把你大衣的扣子扣好，一颗、两颗。扣到第三颗他哽了一下。「我改。你至少让我知道，要改到哪天你才不走。」','他说好，转身去洗你用过的杯子。水一直在流。「如果我现在说不行，会不会有点晚？」','他把你的东西一件件归好，最后把装好的袋子又倒出来。「走吧。……等一下，你别听我的。」'][attach.indexOf(r.style)]
 s=scene32(ctx,'talk','把话说完','你对@n说，最近一直在想要不要分开。'+(r.reunions?'他认出你这次用了跟上次一样的开头。':'')+'\n\n'+plead,
 '「分手吧。」拿走自己的东西，确认分开|他替你拉开门。你走出楼道，楼上的灯一盏一盏亮起来，始终没人关。|好感-6 信任-5 伤害+5 依赖+3|break',
 '「先别走。今晚我也很怕。」留下来|'+v[0]+'|好感+6 依赖+8 不安+3',
 '「我想知道，你还会不会留我。」暂不分开|'+v[2]+'|信任-7 依赖+6 伤害+4',
 '把那件一直绕开的问题说清楚，继续交往|'+v[3]+'|信任+7 真心+4 好感+3')
 }else{
 let title=r.ex?'复合':'告白'
 s=scene32(ctx,'talk',title,(r.ex?'@n没有坐回从前的老位置。他拉开对面的椅子。「先说好，这次要谈上回为什么分开。我没忘。」':'@n看见你把手机调成静音，也跟着照做。「你今天这么正式，我有点紧张。」')+'\n\n'+(can?'他没有再找借口离开。':'他把椅子往后挪了挪。「我还有点怕，你只是暂时想找个人陪。」'),
 (r.ex?'「我们复合吧。上次的事我愿意重新谈。」':'「我喜欢你。你愿意跟我交往吗？」')+(can?'|'+(r.ex?'他把椅子挪回你身边。「好。这次你别一个人决定什么时候结束。」|好感+8 信任+6 依赖+7|back':'他低头，把静音取消了。「好。从现在开始，你的电话我得接。」|好感+8 信任+6 依赖+7|date'):'（暂时被拒）|他没躲开视线。「我现在还不能说好。但我听见了。」|真心+4 不安+2'),
 '先说出自己最在意的事，暂不定关系|'+v[3]+'|信任+8 好感+4',
 '「你有没有想过，我们在一起会怎么样？」|他沉默了一会儿。「想过。连哪天会吵架都想过。」|好感+5 暧昧+5',
 '今天只陪他坐一会儿|他把手机放远，伸手去续第二壶茶。|信任+3 不安-2')
 }
 if(k==null)return pop(esc(who32(i))+' · '+s.title,'<p>'+esc(s.body)+'</p><small>每人每天谈一次，不占行动点。可以直接返回。</small>'+s.opts.map((o,j)=>choice32(s,j,'relationship32('+i+','+j+')')).join('')+cityButton('先不谈','relation32('+i+')'),score37.person(i))
 if(m&&k===0)return plead32(i)
 r.decision=g.t;resolveSide32(s,k,i)
}
function personal32(i){
 let a=g.arc,c=part32(i)
 if(isRival32(i))return rivalry32(i)
 let slot=Math.min(2,a.roles.slice(0,i).filter(r=>!r.kind.startsWith('嫉妒')).length)
 let rows=[
 ['他的未接来电','@n点开最近通话。你的名字往下滑了两屏，每一通都只有一秒。「我知道拨出去马上挂断，你那边不会响。我就是想有个地方，能每天都看到你名字。」','当面拨回去，等他接听|他明明就在眼前，却在电话里笑了。「这次算一整分钟吧。」|好感+10 依赖+8','「下回别挂。」|「那你要接。」他把设置里的铃声调到最大。|信任+7 暧昧+5','告诉他有一通你其实看到了|「哪天？」他一下坐直了。「那天你为什么没回？」|醋意+3 真心+4'],
 ['别人的备注','@n递给你一张名片。背面写着「临时联系人」。你看向他，他说：「这是你每次介绍我的时候用的词。我今天来申请转正。」','在名片上划掉「临时」|「还剩三个字。」他把笔又塞回你手里。「慢慢来。」|好感+11 信任+5','问他想要什么称呼|「说名字就够了。别再说我只是来帮忙的。」|真心+4 信任+7','把名片放在手机壳后面|他看见背面透出的那行字，伸手替你翻了个面。|暧昧+7 依赖+6'],
 ['错过的返程','@n把一张刚改签的车票放在你面前。「多留了一晚。」你问为什么。他像是很怕没说清楚。「因为我自己想留。你不用欠我的。」','把明早的第一杯咖啡约给他|「那得早点。」他迅速翻开日历。「再晚我就又想改签。」|好感+10 暧昧+6','「你留下来，我很高兴。」|他低头核对了两遍日期，终于放心把票收好。|信任+8 依赖+5','请他别为你再改一次行程|「知道。」他把返程提醒设成了两个人都能听见的铃声。|信任+6 真心+4']
 ]
 return scene32(c,'personal'+i,...rows[slot])
}
function branch32(i,k){
 if(!g.ap||g.done||resting()||town().pending||g.end!=null)return
 let s=personal32(i)
 if(past32(s.key)||g.arc.scene?.key===s.key)return
 s.opts.forEach(o=>o.fx+=' 行动点-1 体力-4')
 if(k==null)return pop(esc(s.title),'<p>'+esc(s.body)+'</p>'+s.opts.map((o,j)=>choice32(s,j,'branch32('+i+','+j+')')).join(''),score37.person(i))
 g.arc.events[s.key]={i:s.i,k,title:s.title};questDone(4);resolveSide32(s,k,i)
}
function resolveSide32(s,k,back){
 let o=s.opts[k],delta=apply32(s,o)
 stamp32(s,k,o,delta)
 let msg=o.say+'\n'+o.out
 cityNote(msg,back);refresh32();lobby()
 if(!town().pending&&!resting())pop(esc(who32(back))+' · '+current32(back),'<p>'+esc(msg)+'</p>'+amounts32(delta)+cityButton('返回关系','relation32('+back+')')+cityButton('继续剧情','render()'),score37.person(back))
}
function flow32(){
 const a=g.arc,s=a.scene,actor=s?.i??a.focus
 const names=Array.from(new Set([actor,...men32().filter(i=>s?.body.includes(who32(i))),...(s?.key?.startsWith('rival')?[s.rival]:[])]))
 return '<div class="actors32">'+names.map(i=>'<button onclick="relation32('+i+')">'+portraitAt(i)+'<span>'+esc(who32(i))+'<small>'+current32(i)+' · 好感 '+town().links[i][0]+'</small></span></button>').join('')+'</div>'
}
function render(){
 if(town().pending)return encounter()
 if(resting()){lobby();return hospital()}
 sceneMusic(2)
 const p=g,a=p.arc,l=p.log.at(-1),s=a.scene,ended=p.end!=null
 try{save(0,p)}catch{alert('浏览器空间不足，请导出存档。')}
 let main=''
 if(p.done){
 let questLine='';if(questCelebrate){questCelebrate=false;let q=questState();if(q)q.seen=true;questLine='<p class="questDoneLine">第一天任务完成 · 今天这座城市，算是被你走出了一条路。剩下的时间，留给想见的人。</p>'}
 main='<section class="result32"><small>你的回应</small><h3>'+esc(l.txt)+'</h3>'+amounts32(l.actual||[])+'<p>'+esc(l.out)+'</p>'+questLine+'</section>'
 if(ended)main+='<div class="line"><small>已点亮 · '+esc(p.finalName||p.him)+'</small><h2>'+esc(ends[p.end][0])+'</h2><p>'+esc(p.coda||ends[p.end][1])+'</p><p><button class="primary" onclick="continue34()">进入后日谈 · 继续生活</button> <button class="outline" onclick="afterSummary()">结束本局 · 看总结</button></p><small>后日谈保留关系、资产和已收集的结局，日子照常过；关系变化还能点亮其他结局。也可以先结束本局看总结，存档还在，随时能回来继续。</small><p><button class="outline" onclick="album()">结局图鉴</button> <button class="outline" onclick="home()">返回标题</button></p></div>'
 else main+='<button class="primary" onclick="next()">下一天</button> <button class="outline" onclick="network32()">查看关系</button>'
 }else{
 let route=s.key==='final'?'<div class="final32"><b>这次见谁</b>'+men32().map(i=>'<button aria-pressed="'+(i===s.i)+'" onclick="target32('+i+');render()">'+esc(who32(i))+' · '+town().links[i][0]+'</button>').join('')+'</div>':''
 main=route+'<div class="choices32"><div class="row"><b>你的选择</b><small>选择后结束今天</small></div><div class="grid">'+s.opts.map((o,j)=>choice32(s,j,'choose('+j+')')).join('')+'</div></div><details><summary>自填对白</summary><label>选择与对白一致的行动<select id="intent32" onchange="custom32()">'+s.opts.map((o,k)=>'<option value="'+k+'">'+'ABCD'[k]+'　'+esc(o.say)+'</option>').join('')+'</select></label><input id="free" maxlength="250" oninput="custom32()" placeholder="写下你想说的话"><div id="manualPreview"></div><button class="outline" onclick="choose(4)">按所选行动回应</button></details><div class="tools">'+acts.map((q,i)=>activityButton(i)).join('')+'<button onclick="longform()">长篇联写</button></div>'+p.spent.map(i=>activityCard(p,i)).join('')
 }
 screen('<div class="play play32"><div class="row"><div class="tools"><button onclick="lobby()">返回大厅</button><button onclick="network32()">感情关系</button><button onclick="peopleView()">主控档案</button><button onclick="mobile()">手机</button><button onclick="historyView()">手记</button><button onclick="slots()">存档</button>'+bookButtons36()+calendarButton()+'</div><small>行动点 '+p.ap+' / 5</small></div><div class="scene"><small class="chapter32">'+esc(p.world)+'　/　'+chapterLabel34()+'</small><h2>'+esc(p.event)+'</h2>'+flow32()+'<div class="story">'+esc(p.extra||p.story)+'</div>'+main+'<details><summary>情绪与信任</summary>'+stats()+vitals()+'</details></div></div>',1,.18)
 storyArt();if(p.done)document.querySelector('.result32')?.scrollIntoView({block:'center'})
}
function validArc32(p){
 let a=p.arc
 if(!a)return true
 if(a.after34!=null&&(!validNum(a.after34.id,ends.length-1)||!validNum(a.after34.turn,p.t-1)||!a.after34.turn||typeof a.after34.again!=='boolean'))return false
 let ok=i=>validNum(i,p.npc.length)
 return p.npc.length<=6&&Array.isArray(a.roles)&&a.roles.length===p.npc.length+1&&validRadio35(p)&&a.roles.every((r,i)=>r&&validNum(r.age,50)&&r.age>=18&&typeof r.kind==='string'&&typeof r.tie==='string'&&attach.slice(0,3).includes(r.style)&&validNum(r.type,9)&&ok(r.origin)&&typeof r.male==='boolean'&&r.male===(i===0||rival(p,i-1)?.sex==='男')&&[r.trust,r.need].every(x=>validNum(x,100)))&&ok(a.focus)&&a.roles[a.focus].male&&(a.partner===-1||ok(a.partner)&&a.roles[a.partner].male)&&[14,28,32,42,71,120,9999].includes(a.span)&&validNum(a.start,p.t+1)&&a.start>0&&Array.isArray(a.crew)&&a.crew.length===3&&a.crew.every(x=>strings([x.name,x.role,x.goal])&&validNum(x.f,100))&&Array.isArray(a.history)&&Array.isArray(a.feed)&&Array.isArray(a.evidence)&&a.events&&typeof a.events==='object'&&(a.scene==null?p.done:ok(a.scene.i)&&a.roles[a.scene.i].male&&ok(a.scene.rival)&&(a.scene.other===-1||ok(a.scene.other))&&Array.isArray(a.scene.opts)&&a.scene.opts.length===4&&a.scene.opts.every(o=>strings([o.fx,o.say,o.out,o.action])))
}


const favors32=[
 ['合同最后一页','@f把手机递给你。主办方答应付策展费，条件是把她的署名换成「特别协助」。她说房租已经拖了一周，光标停在同意两个字上。','陪她把做过的十八版策划书打成附件，要回署名|她挪到你旁边。「第七版是你陪我通宵改的，我一直没舍得删。」|好友+9 真心+3','先谈一半预付款，把她的名字放进开场白|她按下免提，清清嗓子。「好，那我自己来跟他们说。」|好友+6 心情+4'],
 ['十七个名字','@u要把录音助理全列进片尾。展方只留了六秒钟。他推来两张排版稿，一张挤得看不清字，一张只剩他自己。','用你那一段空镜放名单，给每人留足时间|他划掉自己名字前的「首席」，把第一个空位给了实习生。|录音师+10 好友+3','把工牌贴在耳机旁边，让观众自己翻|他去库房找了一整盒挂绳。你的那根被他打了个方便解开的结。|录音师+7 心情+3'],
 ['夜班的更正','@e把一篇报道退回草稿。编辑部想把你和@n写成确定交往的一对，理由是标题里放两个名字，读者就愿意点。她等你决定。','把采访改成问答，关系那一栏由我自己说|她撤下标题，打开了录音笔。「来，你先问，我也有要交代的事。」|编辑+9 真心+5','隐去两个人名，就写这场展览|她半夜重排了一个版面。「我也想看看，只写声音有没有人愿意听。」|编辑+7 好友+4']
]
function crewRequest32(i,k){
 const a=g.arc,r=a.crew[i]
 if(r.favor)return '<div class="letter"><b>'+esc(r.favor.say)+'</b><p>'+esc(r.favor.out)+'</p></div>'
 if(run32()>=a.span-2||g.end!=null)return ''
 const s=scene32(part32(a.focus),'crew'+i,...favors32[i])
 const blocked=g.done||resting()||!!town().pending
 if(k==null)return '<h3>'+s.title+'</h3><p>'+esc(s.body)+'</p><small>不占行动点 · 距公映只剩 1 回合时截止</small>'+s.opts.map((o,j)=>choice32(s,j,'crewRequest32('+i+','+j+')',blocked)).join('')
 if(blocked)return
 const o=s.opts[k],delta=apply32(s,o)
 r.favor={say:o.say,out:o.out,k,day:run32()}
 cityNote(r.name+' · '+o.say+'\n'+o.out)
 lobby()
 if(!town().pending&&!resting())pop(esc(r.name)+' · '+s.title,'<p>'+esc(o.out)+'</p>'+amounts32(delta)+cityButton('展场群聊','archive32()')+cityButton('回到主控档案','peopleView()'))
}
function followCrew32(){
 const replies=[
 ['主办方把我的名字放回去了。签合同那支笔，是你上次落在我家的。','首款到了！我把开场第一句话录给你听。你听，我没打磕巴。'],
 ['名单今天试放了。排在最前面的那个小姑娘，带着她妈妈一起来看。','有个孩子把十七张工牌从头翻到尾，问能不能来学录音。'],
 ['采访按问答发了。有人留言说，第一次见到被采访的人反过来问记者。','没写名字的文章上了夜班台的头条。有人说听完给家里打了电话。']
 ]
 g.arc.crew.forEach((r,i)=>{if(r.favor&&run32()===r.favor.day+1)feed32(i,replies[i][r.favor.k])})
}
