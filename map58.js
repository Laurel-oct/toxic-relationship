// V58 地图大改 + 旅行：城市全景钉点、地点场景活动标识、火车站短途 / 机场长途出国
const MAP58_PLACES=[
 {x:11,y:44,min:18,desc:'旧借阅卡与铅笔残局，闭馆前连呼吸都带刺。'},
 {x:47,y:30,min:15,desc:'错身而过的轿厢与穿堂风，打工人最熟的修罗场。'},
 {x:63,y:58,min:22,desc:'薄荷味混着潮气，邻里眼皮底下的试探。'},
 {x:18,y:63,min:12,desc:'写错姓名的甜点，和看破不说破的吧台。'},
 {x:70,y:40,min:20,desc:'片尾曲拖长时，暗处比银幕更有戏。'},
 {x:80,y:52,min:16,desc:'问卷末行留白，专门等敢接招的人。'},
 {x:14,y:24,min:35,desc:'封存一年的邮戳，替你押下未来的赌注。'},
 {x:44,y:72,min:14,desc:'桥洞回声与横风，把心事吹得更锋利。'},
 {x:84,y:62,min:18,desc:'只剩一副耳机的暗格，贴耳听才算共犯。'},
 {x:90,y:72,min:28,desc:'短途出逃站台，铁轨声盖得住所有借口。',name:'雾川火车站',zone:'城东南站前',art:6},
 {x:86,y:20,min:45,desc:'长途起飞口，把雾川的算计甩进云层下。',name:'雾川国际机场',zone:'城东空港',art:1}
]
const TRAVEL58={
 9:[ // 火车站 · 周边短途
  {name:'临水古镇',fee:680,ap:1,e:12,m:14,c:8,skill:1,line:'青石板泛着冷光，桥头一碗热汤面下肚，节奏总算归了自己。'},
  {name:'海边小城',fee:980,ap:2,e:16,m:18,c:10,skill:5,line:'咸风卷乱发尾，赤脚踩过退潮滩涂，远处灯塔像在替谁掐表。'},
  {name:'山间温泉',fee:1280,ap:2,e:22,m:16,c:16,skill:6,line:'热泉漫过锁骨，白雾里只剩呼吸，泡到指尖发皱才算卸甲。'},
  {name:'邻市美术馆',fee:520,ap:1,e:8,m:12,c:6,skill:2,line:'展厅冷气够足，在大幅油画前站定半晌，出门时天色已亮。'}],
 10:[ // 机场 · 长途 / 出国
  {name:'南岛度假',fee:6800,ap:3,e:24,m:26,c:18,skill:1,line:'椰影与盐风把熟人全隔开，静音之后，连午睡都理直气壮。'},
  {name:'雪国小镇',fee:8200,ap:3,e:20,m:24,c:14,skill:5,line:'霜花落上睫毛，木屋暖灯隔出结界，热可可烫得只剩心跳。'},
  {name:'异国老城',fee:9600,ap:3,e:18,m:28,c:12,skill:2,line:'钟楼与听不懂的广播里连迷两次路，转角却撞见整墙盛放。'},
  {name:'长途 · 江南水乡',fee:3600,ap:2,e:18,m:20,c:12,skill:4,line:'乌篷划开桥洞金碎，靠在船舷边，把雾川的算计抛在身后。'}]
}
let map58Sel=0
function map58Name(d){return d<9?districts[d][1]:MAP58_PLACES[d].name}
function map58Zone(d){return d<9?zoneNames[d]:MAP58_PLACES[d].zone}
function map59Night(){return slotNow()>=4}
function map59Art(key){return typeof MAP_ART59!=='undefined'?MAP_ART59[key]:''}
function map58Art(d){if(d<9)return artAt(d);let k=(d===9?'station':'airport')+(map59Night()?'Night':'Day');return map59Art(k)||artAt(MAP58_PLACES[d].art)}
function map59Base(){return map59Art(map59Night()?'mapNight':'mapDay')||artAt(7)}
function map58Fee(d){return d<9?+districts[d][4]:0}
function travel58State(){return g.arc.travel58??={count:0,last:null}}
function travel58Points(dest){return spanDays()<=14?Math.min(dest.ap,2):dest.ap}
function travel58Cost(dest,withWho){return Math.round(dest.fee*(withWho?1.6:1))}
function travel61Gain(t){return t.fee<1000?5:t.fee<3000?6:t.fee<7000?7:8}
function travel61GainText(t){let n=travel61Gain(t);return skills[t.skill]+' +'+n+' · '+techniques[t.skill]+'技能 +'+n}
const _cityMap58=cityMap,_visit58=visit
cityMap=function(i=-1,m=0){
 if(resting())return hospital()
 let d=map58Sel,p=MAP58_PLACES[d],who=d<9?present(d):''
 let pins=MAP58_PLACES.map((q,k)=>'<button class="map58Pin'+(k===d?' on':'')+'" style="left:'+q.x+'%;top:'+q.y+'%" onclick="map58Pick('+[k,i,m]+')" aria-label="'+esc(map58Name(k))+'"><span class="map58Dot">⌖</span><span class="map58PinName">'+esc(map58Name(k))+'</span></button>').join('')
 let detail='<aside class="map58Card"><img src="'+map58Art(d)+'" alt=""><h3>'+esc(map58Name(d))+'</h3><small>'+esc(map58Zone(d))+'　·　车程约 '+p.min+' 分钟'+(d<9?'　·　'+(hours(d)||money(map58Fee(d))+' 起'):'　·　旅行出发地')+'</small><p>'+esc(p.desc)+'</p>'+(d<9?'<small>'+(who?'现在在那儿：'+esc(who):'现在没人在那儿')+'</small>':'<small>'+(d===9?'周边城市短途：古镇、海边、温泉、邻市展览':'长途与出国：南岛、雪国、异国老城、水乡')+'</small>')+cityButton(d<9?'前往'+map58Name(d):'进站选旅行','visit('+[d,i,m]+')')+'</aside>'
 let html=mapEntry(i,m)+'<p class="map58Top">'+roseClock().time+'　·　'+g.ap+' 点　·　¥'+balance()+(i<0?'':'　·　与 '+esc(nameAt(g,i+1))+(m?' 私会':g.arc.roles[i].male?' 约会':' 朋友出行'))+'</p><div class="map58Wrap"><div class="map58City" style="background-image:linear-gradient(#17132014,#140e1c33),url('+map59Base()+')"><svg class="map58River" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 92 L'+p.x+' '+p.y+'" stroke="#f3d9e2" stroke-width=".7" stroke-dasharray="2 1.4" opacity=".9"/></svg><span class="map58Home" style="left:50%;top:92%">⌂ 我的家</span>'+pins+'</div>'+detail+'</div><small class="map58Foot">点地点看详情，再前往。独行、同行、旅行耗点与标价都写在按钮与卡片上。</small>'+secretButton()
 pop('雾川市 · 城市地图',html,i>=0?score37.person(i,m):score37.cue(g.ap<=1?'night':'city'),true)
}
function map58Pick(d,i,m){map58Sel=d;cityMap(i,m)}
visit=function(d,i=-1,m=0){
 if(d>=9)return travel58Hub(d)
 if(i>=0)return _visit58(d,i,m)
 let b=districts[d][1],why=blocked(d,-1)
 let tagPos=[[16,26],[52,20],[76,44],[30,64],[64,72]]
 let tags=[0,1,2].map(k=>{
  let a=projectData(d,k),r=reason(d,k)
  let note=(k===2?'打工 +¥500':'¥'+a.fee)+' · '+skills[a.i]+' +'+a.n+' · '+(k===2?'体力 −12 · 心情 −5':'体力 −7 · 心情 +2')+' · '+(r||'1 点')
  return '<button class="map58Tag" style="left:'+tagPos[k][0]+'%;top:'+tagPos[k][1]+'%" '+(r?'disabled':'')+' onclick="project('+d+','+k+')"><b>'+esc(a.name)+'</b><small>'+esc(note)+'</small></button>'
 }).join('')
 let crowdTags=crowd(d).map((j,k)=>'<button class="map58Tag alt" style="left:'+tagPos[3+k%2][0]+'%;top:'+(tagPos[3+k%2][1]+k*4)+'%" '+(why?'disabled':'')+' onclick="chance('+d+','+j+')"><b>偶遇 · '+esc(nameAt(g,j+1))+'</b><small>¥'+map58Fee(d)+' · 好感 +3~6 · '+(why||'1 点')+'</small></button>').join('')
 let html=find25(d)+(d===0?paperLink31():'')+'<div class="map58Scene" style="background-image:linear-gradient(#17132022,#140e1c66 88%),url('+artAt(d)+')"><span class="map58SceneName">'+esc(b)+'　·　'+esc(zoneNames[d])+'</span>'+tags+crowdTags+'</div><p>'+esc(b)+'　·　基础体验 '+money(map58Fee(d))+'　·　活动标识常显，数值与耗点写在标识下方。</p><div class="map58Bar">'+cityButton('约人同行 · 1 点','invite('+d+')',g.done||g.ap<1)+cityButton('返回地图','cityMap()')+'</div>'
 pop(b,html,score37.cue(d===0?'spring':d===1?'city':g.ap<=1?'night':'city',d===1?'午后':''))
}
function travel58Hub(kind){
 let cards=TRAVEL58[kind].map((t,k)=>[t,k]).sort((a,b)=>a[0].fee-b[0].fee).map(([t,k])=>{
  let ap=travel58Points(t)
  return '<section class="map58Dest"><h3>'+esc(t.name)+'</h3><small>自己去 '+money(t.fee)+' · 邀请同行 '+money(travel58Cost(t,true))+'（含对方票价住宿）· '+ap+' 点</small><p>体力 +'+t.e+' · 心情 +'+t.m+' · 清洁 +'+t.c+' · '+travel61GainText(t)+'</p>'+cityButton('选这个目的地','travel58Pick('+kind+','+k+')')+'</section>'
 }).join('')
 pop(map58Name(kind),'<div class="map58Scene map58HubScene" style="background-image:linear-gradient(#17132022,#140e1c66 88%),url('+map58Art(kind)+')"><span class="map58SceneName">'+esc(map58Name(kind))+'　·　'+(map59Night()?'夜班次':'白天班次')+'</span></div><p>'+(kind===9?'短途出逃线，当天往返也来得及抽身。':'长途起飞口，把雾川的牵绊压进云底。')+'　·　'+g.ap+' 点　·　¥'+balance()+'</p><small>旅行中手机消息照常，回来再回也不迟。</small>'+cards+cityButton('返回地图','cityMap()'),score37.cue('city'))
}
function travel58Rate(type,id){
 if(type==='main'){
  let l=town().links[id],r=g.arc.roles[id]
  if(r.ex&&g.arc.ex?.cut)return .05
  if(g.arc.partner===id)return .95
  return l[0]>=70?.85:l[0]>=50?.7:l[0]>=35?.5:.3
 }
 let f=(g.arc.crew[id]?.f??40)
 return f>=60?.85:f>=40?.65:.45
}
function travel58Pick(kind,k){
 let t=TRAVEL58[kind][k],ap=travel58Points(t)
 let mains=g.arc.roles.map((r,i)=>'<div class="note"><b>'+esc(nameAt(g,i+1))+'</b>　<small>'+(g.arc.partner===i?'正在交往':r.ex?'前任':'主要人物')+' · 好感 '+town().links[i][0]+(r.male?' · 暧昧 '+town().links[i][1]:'')+' · 接受率约 '+Math.round(travel58Rate('main',i)*100)+'%</small><div>'+cityButton('邀请他一起去','travel58Invite('+kind+','+k+',\'main\','+i+')')+'</div></div>').join('')
 let friends=(g.arc.crew||[]).map((c,j)=>'<div class="note"><b>'+esc(c.name)+'</b>　<small>朋友 · 好感 '+(c.f??40)+' · 接受率约 '+Math.round(travel58Rate('friend',j)*100)+'%</small><div>'+cityButton('邀请她/他一起去','travel58Invite('+kind+','+k+',\'friend\','+j+')')+'</div></div>').join('')
 let coworkers=['CO01','CO02','CO03','CO04','CO05','CO06'].map((code,j)=>'<div class="note"><b>'+FIXED_NPC[code].name+'</b>　<small>同事 · '+FIXED_NPC[code].role+' · 接受率约 65%</small><div>'+cityButton('邀请同事一起去','travel58Invite('+kind+','+k+',\'coworker\','+j+')')+'</div></div>').join('')
 let mentor='<div class="note"><b>陈知微</b>　<small>导师 · 学术之旅 · 接受率约 60%</small><div>'+cityButton('邀请导师一起去','travel58Invite('+kind+','+k+',\'mentor\',0)')+'</div></div>'
 pop(t.name+' · 怎么去','<p>'+esc(t.line)+'</p><small>'+ap+' 点 · 体力 +'+t.e+' · 心情 +'+t.m+' · 清洁 +'+t.c+' · '+travel61GainText(t)+'。同行另增好感'+'与专属事件、朋友圈合照；独自去是清醒独立的一程。</small>'+cityButton('自己去 · '+money(t.fee)+' · '+ap+' 点','travel58Go('+kind+','+k+',\'solo\',-1)',g.done||g.ap<ap||balance()<t.fee)+'<h3>邀请别人一起去 · '+money(travel58Cost(t,true))+' · '+ap+' 点</h3>'+mains+friends+coworkers+mentor+cityButton('返回选目的地','travel58Hub('+kind+')'))
}
function travel58Invite(kind,k,type,id){
 let t=TRAVEL58[kind][k],name=type==='main'?nameAt(g,id+1):type==='friend'?g.arc.crew[id].name:type==='coworker'?FIXED_NPC[['CO01','CO02','CO03','CO04','CO05','CO06'][id]].name:'陈知微'
 if(Math.random()<(type==='coworker'?.65:type==='mentor'?.6:travel58Rate(type,id)))return travel58Go(kind,k,type,id)
 let reply=type==='main'?(g.arc.roles[id].ex?'「……现在这关系，同去不合适。」回得极慢。':'「脱不开身。」顿了半拍，「你先走，回来交待。」'):'「这周排爆了！」'+name+'甩来一串哭脸，「多存图，回来请客抵债。」'
 try{chatPush(type==='main'?chatKeyPrivate(id):'fx:FR0'+(id+1),{from:type==='main'?id:name,name,text:reply,readByMe:false})}catch(e){}
 pop('他没答应','<p>你邀请'+esc(name)+'一起去'+esc(t.name)+'。</p><p>'+esc(reply)+'</p><small>拒绝已发到微信。数值不变，不扣点不扣钱。</small>'+cityButton('自己去 · '+money(t.fee),'travel58Go('+kind+','+k+',\'solo\',-1)')+cityButton('换个人邀请','travel58Pick('+kind+','+k+')')+cityButton('返回地图','cityMap()'))
}
function travel58Go(kind,k,type,id){
 let t=TRAVEL58[kind][k],ap=travel58Points(t),withWho=type!=='solo',cost=travel58Cost(t,withWho)
 if(g.done||resting()||town().pending||g.ap<ap||balance()<cost)return pop('去不了','<p>'+(g.ap<ap?'活动点不足，这趟要 '+ap+' 点。':'余额不足，这趟要 '+money(cost)+'。')+'</p>'+cityButton('返回','travel58Pick('+kind+','+k+')'))
 g.ap-=ap;post(-cost,t.name+(withWho?' · 同行旅行':' · 独自旅行'))
 let vitals=adjust25(t.e,t.m,t.c),grown=grow(t.skill,travel61Gain(t),travel61Gain(t)),extra=''
 let whoName=type==='main'?nameAt(g,id+1):type==='friend'?g.arc.crew[id].name:type==='coworker'?FIXED_NPC[['CO01','CO02','CO03','CO04','CO05','CO06'][id]].name:type==='mentor'?'陈知微':''
 if(type==='main'){
  let male=g.arc.roles[id].male
  extra='\n'+shiftLink(id,kind===10?7:5,male?(kind===10?5:3):0,0)
  tagMemory(id,'travel','你们一起去了'+t.name+'，合照里他站在你身边',2)
  let partner=g.arc.partner
  if(partner>=0&&partner!==id&&male){extra+='\n'+shiftLink(partner,0,0,4);try{chatPush(chatKeyPrivate(partner),{from:partner,name:nameAt(g,partner+1),text:'听说你和'+whoName+'晃去'+t.name+'了？玩得挺尽兴？',readByMe:false})}catch(e){}}
 }else if(type==='friend'){
  g.arc.crew[id].f=Math.min(100,(g.arc.crew[id].f??40)+6)
  extra='\n'+whoName+' 好感 +6'
 }else if(type==='coworker'||type==='mentor'){
  extra='\n'+(type==='mentor'?'导师学术之旅，论文思路打开了':'同事团建，工作默契 +1')
 }else{
  extra='\n'+grow(7,1,0)+'（独自旅行，清醒独立）'
 }
 let scene=withWho?'和'+whoName+'一起，'+t.line+'合照刚挂出去，点赞里就混进几个耐人寻味的id。':'一个人，'+t.line+'没人催更，也没人候回音，难得落个清净。'
 try{bgMomPost({i:-1,slot:slotNow(),place:t.name,kind:'daily',text:(withWho?'和'+whoName+'落脚'+t.name+'，':'一个人到了'+t.name+'，')+'电量和胃口都回血了。',img:artAt(kind===9?7:3)})}catch(e){}
 let st=travel58State();st.count++;st.last={day:g.t,kind,dest:t.name,with:whoName||'独自'}
 let msg=t.name+' · −'+ap+' 点 · −'+money(cost)+'\n'+scene+'\n'+vitals+' · '+grown+extra
 cityNote(msg,type==='main'?id:-1);questDone(2);if(withWho)questDone(4)
 lobby();travel61Story(kind,k,type,id,whoName,msg)
}

function travel61Story(kind,k,type,id,whoName,msg){
 let t=TRAVEL58[kind][k],rel='solo',title='一个人的远方',body='没人催促，整片景致只认你一个主人。'
 if(type==='main'){let l=town().links[id]
  if(g.arc.partner===id){rel='partner';title='现任的甜蜜';body=whoName+'扣着你的手走完末段，镜头里卸得一丝防备不剩。'}
  else if(l[2]>=35){rel='jealous';title='嫉妒的修罗场';body=whoName+'一路追问现任底细，好景致硬生生绷成对峙。'}
  else{rel='ambiguous';title='暧昧试探';body=whoName+'在观景台贴得极近，呼吸几乎撞上颧骨。'}}
 else if(type==='friend'){rel='friend';title='朋友的放松';body=whoName+'拽着你扫街吃遍摊子，笑声一路没断过。'}
 else if(type==='coworker'){rel='coworker';title='同事团建';body='和'+whoName+'撇开KPI聊闲篇，默契悄悄涨了一截。'}
 else if(type==='mentor'){rel='mentor';title='导师学术之旅';body='陈知微在展柜前驻足许久，顺手把你的论文脉络理顺了。'}
 let opts={partner:['合照设成锁屏','当众十指紧扣','故意拿旁人逗他'],ambiguous:['再压近半步','装作看远景','把话挑明一半'],
  jealous:['把界线划死','哄两句稳住','转身先走'],friend:['反客为主请大餐','互拍黑历史','当场约下站'],
  coworker:['盘盘职业路线','只谈风月不谈活','留张团建合影'],mentor:['请教论点漏洞','聊聊人生选边','认真抄笔记'],
  solo:['写张明信片押给未来','把照片甩上动态','坐到日落再算账']}[rel]
 pop(t.name+' · '+title,'<p>'+esc(msg)+'</p><p>'+esc(body)+'</p><small>朋友圈合照已发，手机消息照常。选一个收尾：</small>'+
  opts.map((o,j)=>cityButton(o,'travel61Choice(\''+rel+'\','+id+','+j+')')).join(''),score37.cue('city'))}
function travel61Choice(rel,id,j){
 let notes=[]
 if(rel==='partner'||rel==='ambiguous'||rel==='jealous'){
  notes.push(shiftLink(id,j===2&&rel==='jealous'?-2:3,j===0?2:1,rel==='jealous'&&j===1?-3:0))
  tagMemory(id,'travel','旅行收尾你选了第 '+(j+1)+' 种方式，他记了很久',2)}
 else if(rel==='friend'&&g.arc.crew[id]){g.arc.crew[id].f=Math.min(100,(g.arc.crew[id].f??40)+3);notes.push('朋友好感 +3')}
 else notes.push(rel==='mentor'?'学识沉淀 +1':rel==='coworker'?'工作默契 +1':'心情 +3')
 if(rel==='solo')try{adjust25(0,3,0)}catch(e){}
 statToast(notes);lobby();pop('旅行结束','<p>'+esc(notes.join('　'))+'</p>'+cityButton('打开手机','mobile()')+cityButton('返回地图','cityMap()'))}
