// V65 第四阶段第二批：求婚与婚后。女本位：答不答应、场景戒指、离婚都由主控拍板。子女不做。
if(!ends.some(e=>e[0]==='婚后日常')){
 ends.push(
  ['婚后日常','@n转了半圈戒指，顺手把被角压平。婚书没把日子变成童话，争执与倦怠照样会准时报到——区别只在于，这一次契约的解释权和掀桌的底气都在你自己手里。'],
  ['离婚后的人生','签完字那天风很大。你把戒指丢进抽屉最深处，转身去买了杯热咖啡。抽身离场不是败绩，只是你把自己的筹码从婚书里全数收回。'])
 routes.push([14,'A','与现任结婚，点亮婚后结局。'],[15,'A','结婚后选择离婚，点亮离婚后的人生。'])
}
function s65State(){
 if(!g?.arc)return null
 let s=g.arc.stage65
 if(!s||typeof s!=='object')
  s=g.arc.stage65={married:{on:false,partner:-1,since:0,place:'',ring:'',call:'',joint:false,announced:false,coolUntil:0,askedDay:0,annivDay:0,jointDay:0,divorceAt:0}}
 s.married??={on:false,partner:-1,since:0,place:'',ring:'',call:'',joint:false,announced:false,coolUntil:0,askedDay:0,annivDay:0,jointDay:0,divorceAt:0}
 return s
}
function s65Eligible(){
 let i=g.arc.partner
 if(i<0||s65State().married.on)return -1
 let l=town().links[i],r=g.arc.roles[i],c=s64State().cohabit
 let base=c.on&&c.partner===i||l[0]>=85
 if(base&&l[0]>=80&&emoOf(i).commit>=70&&r.trust>=65&&emoOf(i).fatigue<60)return i
 return -1
}
function s65CondText(){
 let i=g.arc.partner
 if(i<0)return '解锁条件：先有现任；同居中或好感 ≥ 85，且好感 ≥ 80、承诺 ≥ 70、信任 ≥ 65、他不太疲惫。'
 let l=town().links[i],c=s64State().cohabit
 return '解锁条件：同居中或好感 ≥ 85，且好感 ≥ 80、承诺 ≥ 70、信任 ≥ 65、疲惫 < 60。当前：'+
  (c.on&&c.partner===i?'同居中':'未同居')+' · 好感 '+l[0]+' · 承诺 '+emoOf(i).commit+' · 信任 '+g.arc.roles[i].trust+' · 疲惫 '+emoOf(i).fatigue
}
function s65EntryHtml(){
 let m=s65State().married
 if(m.on)return cityButton('婚后日常 · '+esc(nameAt(g,m.partner+1))+(m.call?'（'+esc(m.call)+'）':''),'s65Home()')
 if(s65Eligible()>=0)return cityButton('求婚 · 把名分定下来','s65Propose()')
 return '<button class="way s65grey" disabled>求婚 · 未解锁</button><small class="s65cond">'+esc(s65CondText())+'</small>'
}
function s65LightEnd(id,him){
 try{
  let ids=read('ends')||[]
  if(!ids.includes(id)){save('ends',ids.concat(id));let src=read('endSrc')||{};src[id]='婚后';save('endSrc',src)}
  if(!read('memory'+id))save('memory'+id,{me:g.me,him,l:g.log?.at(-1)||null,text:ends[id][1].replace('@n',him)})
 }catch{}
}
function s65Sync(){
 let s=s65State();if(!s)return
 let m=s.married
 if(m.on&&g.arc.partner!==m.partner){
  cityNote('婚姻结束：关系已经变了，手续按你的决定办完。你的日子还是你的。')
  m.on=false;m.joint=false;m.divorceAt=0;m.partner=-1
  return
 }
 if(!m.on)return
 let days=g.t-m.since
 if(days>0&&days%30===0&&m.annivDay!==g.t){
  m.annivDay=g.t
  post(1314,'结婚纪念日红包 · '+nameAt(g,m.partner+1))
  cityNote('结婚满 '+days+' 天，'+nameAt(g,m.partner+1)+'转来纪念日红包 ¥1,314。')
 }
 if(m.joint&&g.t-m.jointDay>=7&&m.jointDay>0){
  m.jointDay=g.t
  post(2000,'共同账户 · 对方存入')
  cityNote('共同账户到账 ¥2,000（对方存入）。')
 }
 if(m.divorceAt&&g.t>=m.divorceAt&&m.annivDay!==-g.t){
  m.annivDay=-g.t
  cityNote('离婚冷静期已满，可以在「婚后日常」里确认或撤销。决定权在你。')
 }
}
function s65MaybePropose(){
 if($('modal')?.open)return false
 let s=s65State();if(!s||s.married.on)return false
 if(g.end!=null&&!g.arc.after34)return false
 let i=s65Eligible();if(i<0)return false
 if(g.t<s.married.coolUntil||s.married.askedDay===g.t)return false
 if(s64State().cohabit.askedDay===g.t&&!s64State().cohabit.on)return false
 if((g.t+i*7)%4!==0)return false
 s.married.askedDay=g.t
 let name=nameAt(g,i+1)
 pop('求婚 · '+esc(name),
  '<p>'+esc(name)+'单膝跪下的时候，手有点抖。戒指盒里是他挑了很久的那一枚（¥8,999，他付，你不用出钱）。</p>'+
  '<p>「不是想把你绑住。是想在所有人面前，名正言顺地站在你这边。嫁不嫁，你说了算；不嫁，我们照旧。」</p>'+
  '<small>拒绝不会分手，只会冷却一阵。答应后场景由你选。</small>'+
  cityButton('好，我嫁','s65Scene('+i+',1)')+
  cityButton('再想想','s65Decline('+i+',0)')+
  cityButton('我不想结婚','s65Decline('+i+',1)'))
 return true
}
function s65Decline(i,hard){
 let s=s65State()
 s.married.coolUntil=g.t+paceWin(hard?14:7)
 let notes=[shiftLink(i,hard?-4:-2,0,hard?4:2)]
 tagMemory(i,'propose-no','你婉拒了求婚，他把戒指盒合上，说等你',2)
 try{save(0,g)}catch{}
 pop('先不结婚','<p>'+esc(nameAt(g,i+1))+'站起来，把戒指收好：「行。日子照过，我不催你。」</p><p>'+notes.filter(Boolean).join(' · ')+'</p><small>'+paceWin(hard?14:7)+' 天内不会再提，关系不受影响地继续。</small>'+
  cityButton('回大厅','lobby()'))
}
function s65Propose(){
 let i=g.arc.partner
 if(s65State().married.on)return s65Home()
 if(s65Eligible()<0)
  return pop('求婚','<p>现在还不到时候。</p><small>'+esc(s65CondText())+'</small>'+cityButton('返回','network32()'))
 if(g.t<s65State().married.coolUntil)
  return pop('求婚','<p>刚婉拒过不久，过几天再说。</p>'+cityButton('返回','network32()'))
 pop('向他求婚','<p>你把话说得很直：「名分这件事，我来定。嫁给我——不，娶我。场景和戒指都我挑，你只管点头。」</p>'+
  '<p>'+esc(nameAt(g,i+1))+'愣了两秒，耳朵先红了：「……好。都听你的。」</p>'+
  cityButton('选求婚场景','s65Scene('+i+',0)')+cityButton('再想想','network32()'))
}
const S65_SCENES=[
 ['江边步道',0,'江风把他的外套吹到你肩上，灯一盏盏亮起来。'],
 ['天台',600,'布置好的天台，串灯和酒红玫瑰，半个雾川在脚下。'],
 ['家里',300,'就在你们的客厅，冰箱贴上还写着同居规则。'],
 ['旅行地 · 南岛',6800,'海岛落日，机票酒店都算在里面，回来直接官宣。']
]
const S65_RINGS=[['素圈对戒',2999],['酒红宝石戒指',8999],['定制钻戒',19999]]
function s65Scene(i,theirs){
 pop('求婚场景 · 你选','<p>在哪里把这件事定下来，你说了算。费用写在按钮上。</p>'+
  S65_SCENES.map(([n,fee],k)=>cityButton(n+' · ¥'+fee.toLocaleString(),'s65Ring('+i+','+theirs+','+k+')',balance()<fee)).join('')+
  cityButton('返回','network32()'))
}
function s65Ring(i,theirs,k){
 let [scene,fee]=S65_SCENES[k]
 if(theirs)
  return pop('戒指','<p>他备好的戒指 ¥8,999，他付。场景费 ¥'+fee.toLocaleString()+' 由你出，确认后从钱包扣除。</p>'+
   cityButton('就这么定 · 扣 ¥'+fee.toLocaleString(),'s65Marry('+i+',1,'+k+',-1)',balance()<fee)+
   cityButton('换个场景','s65Scene('+i+',1)'))
 pop('戒指 · 你挑','<p>场景「'+scene+'」¥'+fee.toLocaleString()+'，戒指另算，都从你的钱包扣，写清楚再付。</p>'+
  S65_RINGS.map(([n,price],r)=>cityButton(n+' · ¥'+price.toLocaleString()+'（含场景共 ¥'+(price+fee).toLocaleString()+'）',
   's65Marry('+i+',0,'+k+','+r+')',balance()<price+fee)).join('')+
  cityButton('换个场景','s65Scene('+i+',0)'))
}
function s65Marry(i,theirs,k,r){
 let [scene,fee,line]=S65_SCENES[k]
 let ring=theirs?'酒红宝石戒指':S65_RINGS[r][0]
 let cost=fee+(theirs?0:S65_RINGS[r][1])
 if(balance()<cost)return
 if(cost)post(-cost,'求婚 · '+scene+' · '+ring)
 let s=s65State(),m=s.married
 m.on=true;m.partner=i;m.since=g.t;m.place=scene;m.ring=ring;m.call='';m.joint=false;m.announced=false;m.divorceAt=0;m.annivDay=0;m.jointDay=0
 let c=s64State().cohabit
 if(!c.on){c.on=true;c.partner=i;c.since=g.t;c.rentDay=g.t}
 let name=nameAt(g,i+1)
 let notes=[shiftLink(i,6,2,-2),s64Gain('social',5,'结婚官宣'),adjust25(0,12)]
 g.arc.roles[i].trust=Math.min(100,g.arc.roles[i].trust+5)
 tagMemory(i,'marry','第 '+g.t+' 天，你们在'+scene+'定下婚事，戒指是'+ring,3)
 // 嫉妒对象反应
 g.arc.roles.forEach((role,j)=>{
  if(role.male&&j!==i&&town().links[j][2]>=35)shiftLink(j,-3,0,5)})
 // 朋友圈官宣 + 家人群/朋友群反应
 try{
  let mm=momState()
  mm.list.push({id:++mm.seq,day:g.t,time:'20:00',i:-1,kind:'player-custom',
   tpl:'定局了。'+scene+'，'+ring+'。往后余生，我选的。',text:'定局了。'+scene+'，'+ring+'。往后余生，我选的。',
   img:'',imgs:[],place:scene,music:'',vis:'public',visList:[],likes:[],comments:[],liked:false,commented:true,read:true})
 }catch{}
 try{chatPush('g53:family',{from:'妈妈',name:'妈妈',text:'定下来了就好。日子是你们自己过的，家里只管惦记，缺什么说一声。'})}catch{}
 try{chatPush('friend',{from:'唐棠',name:'唐棠',text:'！！！官宣了！我就说吧！婚礼我要坐主桌，份子钱已经准备好了！'})}catch{}
 cityNote('与'+name+'结婚了 · '+scene)
 s65LightEnd(14,name)
 try{save(0,g)}catch{}
 lobby()
 pop('结婚了','<p>'+esc(line)+'</p><p>'+esc(name)+'把戒指推到你指根，低声说：「以后叫我什么，你定。」</p>'+
  '<p>'+notes.filter(Boolean).join(' · ')+'</p><small>结局图鉴已点亮「婚后日常」。家人群和朋友群都炸了，去微信看看。</small>'+
  cityButton('选婚后称呼','s65Call()')+cityButton('婚后日常','s65Home()')+cityButton('回大厅','lobby()'))
}
function s65Call(){
 let m=s65State().married
 if(!m.on)return
 pop('婚后称呼 · 你定','<p>当前：'+esc(m.call||'还没定（叫名字）')+'</p>'+
  ['老公','先生','还是叫名字'].map(v=>cityButton(v,'s65SetCall(\''+(v==='还是叫名字'?'':v)+'\')')).join('')+
  cityButton('返回婚后日常','s65Home()'))
}
function s65SetCall(v){
 let m=s65State().married;m.call=v
 let notes=[shiftLink(m.partner,2,1,0)]
 pop('称呼定下','<p>'+(v?'你试着叫了一声「'+esc(v)+'」，他应得比平时快。':'还是叫名字，顺口最重要。')+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('返回婚后日常','s65Home()'))
}
function s65Home(){
 let m=s65State().married
 if(!m.on)return pop('婚后','<p>还没有结婚。</p><small>'+esc(s65CondText())+'</small>'+cityButton('返回','network32()'))
 let name=nameAt(g,m.partner+1),days=g.t-m.since+1
 let divorce=m.divorceAt
  ?(g.t>=m.divorceAt
    ?cityButton('确认离婚 · 冷静期已满','s65DivorceGo()')+cityButton('撤销离婚 · 继续过','s65DivorceCancel()')
    :'<small>离婚冷静期中，还剩 '+(m.divorceAt-g.t)+' 天，到期前随时可撤销。</small>'+cityButton('撤销离婚 · 继续过','s65DivorceCancel()'))
  :cityButton('提出离婚','s65Divorce()')
 pop('婚后日常 · '+esc(name),
  '<p>已婚第 '+days+' 天 · '+esc(m.place)+'定情 · '+esc(m.ring)+(m.call?' · 你叫他「'+esc(m.call)+'」':'')+'</p>'+
  '<small>纪念日每 30 天有红包；共同账户开启后对方每 7 天存入 ¥2,000。日常 1 点，数值写在按钮上。后日谈里照常延续。</small>'+
  cityButton('婚后分工 · 1 点 · 清洁 +12 · 心情 +6 · 好感 +2','s65Daily(0)',g.done||!g.ap)+
  cityButton('纪念日小聚 · 1 点 · ¥520 · 心情 +14 · 好感 +4','s65Daily(1)',g.done||!g.ap||balance()<520)+
  cityButton('探望家人 · 1 点 · 心情 +8 · 社交声望 +2','s65Daily(2)',g.done||!g.ap)+
  cityButton(m.joint?'关闭共同账户':'开启共同账户 · 对方每 7 天存入 ¥2,000','s65Joint()')+
  cityButton('改婚后称呼','s65Call()')+divorce+cityButton('回到家中','myPlace()'))
}
function s65Daily(k){
 let m=s65State().married;if(!m.on||g.done||!g.ap)return
 if(k===1&&balance()<520)return
 g.ap--
 let name=nameAt(g,m.partner+1),msg='',notes=[]
 if(k===0){notes=[adjust25(-4,6,12),shiftLink(m.partner,2,0,-1)];msg='他洗碗你理阳台，排班表贴上冰箱，谁偷懒谁请奶茶，不留情面。'}
 else if(k===1){post(-520,'纪念日小聚');notes=[adjust25(-2,14),shiftLink(m.partner,4,2,0)];msg='不必等档期，今天照样算纪念；他推来你爱吃的菜：「婚后也得约。」'}
 else{notes=[adjust25(-3,8),s64Gain('social',2,'探望家人')];msg='回家吃饭，妈往你碗里夹菜再睨他一眼：「护着点。」他应得干脆：「应该。」'}
 tagMemory(m.partner,'married-daily','婚后日常：'+['分工','纪念日小聚','探望家人'][k],1)
 cityNote('婚后日常 · '+name)
 lobby()
 pop('婚后日常','<p>'+esc(msg)+'</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+cityButton('继续婚后日常','s65Home()')+cityButton('回大厅','lobby()'))
}
function s65Joint(){
 let m=s65State().married
 m.joint=!m.joint
 if(m.joint)m.jointDay=g.t
 pop('共同账户','<p>'+(m.joint?'开启了。对方每 7 天存入 ¥2,000，账目都在钱包流水里，透明。':'关闭了。钱还是各管各的，清净。')+'</p>'+
  cityButton('返回婚后日常','s65Home()'))
}
function s65Divorce(){
 let m=s65State().married,name=nameAt(g,m.partner+1)
 pop('提出离婚','<p>先进入 '+paceWin(7)+' 天冷静期，期间随时可撤销。到期确认后：共同账户余额对半分（对方那半转走，你的留下），戒指归你，关系变回前任。决定权在你，'+esc(name)+'只能接受。</p>'+
  cityButton('进入冷静期','s65DivorceStart()')+cityButton('再想想','s65Home()'))
}
function s65DivorceStart(){
 let m=s65State().married
 m.divorceAt=g.t+paceWin(7)
 let notes=[shiftLink(m.partner,-6,0,4),adjust25(0,-8)]
 tagMemory(m.partner,'divorce-cool','你提出了离婚，进入冷静期',2)
 cityNote('提出离婚 · 冷静期 '+paceWin(7)+' 天')
 try{save(0,g)}catch{}
 pop('冷静期','<p>'+esc(nameAt(g,m.partner+1))+'沉默了很久：「……好。你想清楚，我等你答案。」</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('返回婚后日常','s65Home()'))
}
function s65DivorceCancel(){
 let m=s65State().married
 m.divorceAt=0
 let notes=[shiftLink(m.partner,4,1,-2)]
 pop('继续过','<p>你把离婚的话收了回去。他明显松了口气，去厨房给你热了杯牛奶。</p><p>'+notes.filter(Boolean).join(' · ')+'</p>'+
  cityButton('返回婚后日常','s65Home()'))
}
function s65DivorceGo(){
 let m=s65State().married,i=m.partner,name=nameAt(g,i+1)
 if(!m.on||g.t<m.divorceAt)return
 let split=m.joint?3000:0
 if(split)post(-split,'离婚财产分割 · 共同账户对方一半')
 m.on=false;m.joint=false;m.divorceAt=0;m.coolUntil=g.t+paceWin(14)
 let c=s64State().cohabit
 if(c.on&&c.partner===i){c.on=false;c.partner=-1;c.cold=0}
 if(g.arc.partner===i){g.arc.partner=-1;g.arc.roles[i].ex=true}
 let notes=[shiftLink(i,-8,0,3),s64Gain('social',-3,'离婚'),adjust25(0,-6)]
 tagMemory(i,'divorce','你们离婚了，戒指留在你抽屉里',3)
 m.partner=-1
 cityNote('离婚 · '+name)
 s65LightEnd(15,name)
 try{save(0,g)}catch{}
 lobby()
 pop('离婚了','<p>签字很快。'+esc(name)+'站在门口，最后说：「以后……照顾好自己。」</p>'+
  '<p>'+notes.filter(Boolean).join(' · ')+(split?' · 共同账户分割 ¥'+split.toLocaleString():'')+'</p>'+
  '<small>结局图鉴已点亮「离婚后的人生」。前任以后还能不能复合，看你们自己。</small>'+
  cityButton('回大厅','lobby()'))
}
// ---- 挂载：感情关系/我的家求婚入口、档案婚后状态、大厅同步与对方求婚 ----
const s65OrigPop=pop
pop=function(t,h,music,bare){
 try{
  if(typeof h==='string'&&g?.arc){
   if((t==='感情关系'||t==='我的家')&&!h.includes('s65Home')&&!h.includes('s65Propose')&&!h.includes('求婚 · 未解锁'))
    h+=s65EntryHtml()
   if(t==='主控档案'&&!h.includes('s65card')){
    let m=s65State().married
    let card='<div class="s64card s65card"><b>婚姻</b><span class="s64word">'+
     (m.on?'已婚 · '+esc(nameAt(g,m.partner+1)):'未婚')+'</span><small>'+
     (m.on?'第 '+(g.t-m.since+1)+' 天 · '+esc(m.place)+' · '+esc(m.ring):esc(s65CondText()))+'</small></div>'
    h=h.replace('<h3>我的情绪</h3>',card+'<h3>我的情绪</h3>')
   }
  }
 }catch{}
 return s65OrigPop(t,h,music,bare)
}
const s65OrigLobby=lobby
lobby=function(){
 let r=s65OrigLobby()
 try{
  s65Sync()
  if(!town().pending&&!daily().ill)s65MaybePropose()
 }catch{}
 return r
}
