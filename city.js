// 雾川 · 地点、短篇、选项、回信与发现线索
const districts=[
'青梧|大学图书馆|0|2|0|书里掉出一张过期的借阅卡。背面有人用铅笔接了一半五子棋。对面的人拿笔敲敲桌沿，指了指空格。|在角落落一颗白子，把笔推回去|写上「下次再战」，夹回原页|你漏看了左下角。明天再给你一次机会？|借阅台的同学在读书群里提到你们',
'中央|写字楼连廊|1|7|0|赶末班电梯的人挤过来，同行的人伸手护住你手里的纸杯。门合上了，你们谁也没进去。|按住下行键。「刚才其实能赶上的吧？」|「下一班也不坐了，走楼梯？」|我数了，两层楼你回头看了我三次。|刚下楼的同事认出了你们',
'云栖|公寓花房|4|4|0|社区花房在送没人领走的薄荷。只剩一盆，你们一人捏着花盆的一边，都没松手。|「先放你家。长新叶了记得拍给我。」|找园丁借把剪刀，分一枝带走|薄荷那张照片我拍了六遍，最后还是拍进去了自己的影子。|邻居把领养合照发进了社区群',
'旧城|街角咖啡馆|2|1|36|店员送来一块写错名字的蛋糕，问你们介不介意。奶油上歪歪斜斜写着「周年快乐」。|「要不从今天开始算？」|拿小勺刮掉前两个字，把「快乐」留给对面|蛋糕挺好吃的。就是一直没敢问你，那两个字你当真了吗？|常来的店员在朋友聚餐时说漏了嘴',
'星港|旧片放映厅|5|5|58|银幕熄了，片尾曲还在放。散场的人从你们膝前挤过去，隔壁座位的人轻声问你，最后那封信到底寄出去没有。|「没寄。换成我，会当面念。」|「再坐一会儿吧。说不定有彩蛋。」|刚查了，没有彩蛋。其实我那时候就知道了。|同场看电影的朋友在出口碰见你们',
'南艺|小剧场|6|5|68|舞台监督在收试演意见。对方把手里的问卷递过来，最后一道「愿不愿意再来」后面，多了一行手写的小字。「跟我？」|在问号旁边写「周五可以」|把问卷折好收起来。「这张不交了。」|你有没有发现，我那张票根上也写了字？|剧团公开的谢幕照拍到了并排的两个座位',
'西郊|山间邮局|7|8|12|邮局可以替人把信保存一年。你挑好明信片，身边的人却迟迟不填地址。「一年以后还住那儿吗？」|「写我的名字，地址先借你的。」|「给明年的自己写吧。今天的事别忘了。」|我在明信片上写了今天的天气。剩下那一面全是你。|一起返城的朋友提到了邮局门口的事',
'临江|江边步道|3|6|0|桥下的歌手忘了第二段歌词。你刚哼出头两个字，身边就有人接了下去。两个人唱的是不同的版本。|「你唱慢点，我跟着你。」|「打个赌？谁记错了谁请夜宵。」|歌名找到了。两个版本都没错，这顿算谁的？|江边直播的镜头扫到了并肩的你们',
'夜阑|午夜唱片店|8|5|30|试听机只剩一副耳机。递过来的左耳没有声音，你刚想说坏了，右耳也摘了下来。「那我唱给你听？」|把耳机线绕回去。「好啊，我听着。」|「别在店里，出去再唱。」|刚才那首，副歌确实唱低了。下回别笑。|唱片店的共同好友看见你们一起进门'
].map(s=>s.split('|'))
districts.forEach((r,d)=>r[4]=[60,120,90,160,180,280,80,50,150][d])
const skills='外貌 魅力 智慧 心机 情商 才艺 体能 意志 幸运'.split(' ')
const artAt=i=>(typeof MAP_ART56!=='undefined'&&MAP_ART56[i])||['place0.webp','place1.webp','place2.webp','place3.webp','wide1.webp','1.jpg','2.jpg','wide2.webp','wide3.webp'][+districts[i][2]]
function aptitude(){return 45+Math.floor(Math.random()*51)}
function talent(j){
 return [[/国际超模/,[0,1,6]],[/国家级运动员/,[6,7,1]],[/知名导演/,[5,2,4]],[/舞蹈演员|模特|演员/,[0,1]],[/律师|金融|分析|审计/,[2,3]],[/运动|滑雪|潜水|车手|教练|体育/,[6,7]],[/歌|乐|艺术|摄影|设计|画|舞|编剧|导演|吉他|鼓手|琴/,[5,1]],[/咖啡|花艺|烘焙|甜点/,[4,5]],[/公关|经纪|主理|经理|助理|销售|翻译/,[4,3]],[/旅行|向导|探险/,[8,6]]].find(([re])=>re.test(j))?.[1]||[2,7]
}
let sheet,kept=-1
function rollSheet(reset=false){
 if(reset)kept=-1
 sheet=[...skills,"学识"].map((_,i)=>i===kept?sheet[i]:aptitude());drawSheet()
}
function bonus(j,i){return [5,3,2][talent(j).indexOf(i)]||0}
function drawSheet(){
 if(!$('job')||!sheet)return
 if(!$('attrGrid')){
 $('job').insertAdjacentHTML('afterend','<small id="jobGain"></small>')
 $('job').closest('.fieldwrap').insertAdjacentHTML('afterend','<div class="apt" id="attrGrid"></div>')
 }
 let j=val('job')
 $('jobGain').textContent=talent(j).map(i=>skills[i]+' +'+bonus(j,i)).join('　')
 $('attrGrid').innerHTML='<div class="row"><b>初始属性</b><button type="button" onclick="rollSheet()">重掷基础值</button></div><small>基础值 45–95 · 点骰子重掷单项，点数值锁定或解锁一项。换身份只更新加成。</small><div class="nine born32">'+[...skills,'学识'].map((s,i)=>{
  const fixed=kept===i,add=bonus(j,i),label='随机生成主控 · '+s,help=fixed?'已锁定，点击左侧数值解锁':label
  return '<div class="stat34"><button class="pin34" type="button" aria-pressed="'+fixed+'" aria-label="'+(fixed?'解锁':'锁定')+s+' '+(sheet[i]+add)+'" onclick="kept=kept==='+i+'?-1:'+i+';drawSheet()">'+s+' <b>'+(sheet[i]+add)+'</b><small>'+(fixed?'已锁定':add?sheet[i]+' + '+add:'基础值')+'</small></button><button class="die" type="button" aria-label="'+label+'" title="'+help+'" '+(fixed?'disabled ':'')+'onclick="rollStat34('+i+')">'+dieIcon+'</button></div>'
 }).join('')+'</div>'
}
function rollStat34(i){
 if(i===kept)return
 const n=45+Math.floor(Math.random()*50)
 sheet[i]=n>=sheet[i]?n+1:n
 drawSheet()
 $('attrGrid').querySelectorAll('.stat34 .die')[i]?.focus({preventScroll:true})
}
function town(p=g){
 if(!p.city){
 let eligible=(a,j)=>p.w!==0&&+a<22&&!/医生|律师|教授/.test(j)&&Math.random()<.82
 p.city={base:skills.map(aptitude),gain:skills.map(()=>0),links:[p.h,...p.people.map(x=>x[0])].map(f=>[f,0,0]),book:[],cash:0,students:[eligible(p.age,p.job),eligible(p.hage,p.role)],known:[],trained:[]}
 }
 return p.city
}
function commitCity(){lobby()}
function cityNote(msg,i=-1){
 let z=town();z.book.push({day:g.t,msg,i});z.book=z.book.slice(-120)
}
function cityLog(i=-2){
 return town().book.filter(a=>i===-2||a.i===i).slice(-24).reverse().map(a=>'<div class="note"><small>DAY '+esc(a.day)+(a.i>=0?' · '+esc(nameAt(g,a.i+1)):'')+'</small><p>'+esc(a.msg)+'</p></div>').join('')||'<p>还没有消息。</p>'
}
function cityButton(label,fn,off=false){if(g?.arc)label+=suffix32(fn);return '<button class="way" '+(off?'disabled':'')+' onclick="'+fn+'">'+esc(label)+'</button>'}
function linkPanel(i){
 let [f,a,j]=town().links[i];return meter('好感',f)+meter('暧昧',a)+meter('醋意',j)
}
function hours(d){
 let h=g.done?5:5-g.ap
 return d===8?h<2?'午后开放':'':d===6&&h>2?'已收班':d===1&&g.t%7<1?'周日休息':d===0&&h===5?'闭馆':''
}
function cityMap(i=-1,m=0){
 if(resting())return hospital()
 pop('雾川市',mapEntry(i,m)+'<p>'+roseClock().time+'　·　'+g.ap+' 点　·　¥'+balance()+(i<0?'':'　·　与 '+esc(nameAt(g,i+1))+(m?' 私会':g.arc.roles[i].male?' 约会':' 朋友出行'))+'</p><div class="atlas">'+districts.map(([a,b,,,fee],d)=>'<button onclick="visit('+[d,i,m]+')" style="background-color:#2b1822;background-image:linear-gradient(#17132014,#140e1cd9 82%),url('+artAt(d)+')"><small>'+zoneNames[d]+'　'+(hours(d)||'¥'+fee)+'</small><strong>'+(i>=0&&!m&&visited(d,i)&&!town().dates?.[d+'-'+i]?.keepsake?'续篇 · ':'')+b+'</strong><small>'+esc(present(d))+'</small></button>').join('')+'</div><small>独行或同行均为 1 点。标价为基础体验及同行费用。</small>'+secretButton(),i>=0?score37.person(i,m):score37.cue(g.ap<=1?'night':'city'),true)
}
function blocked(d,i){
 return (resting()?'住院中':'')||hours(d)||(g.done?'今日已结束':g.ap<1?'活动点不足':balance()<+districts[d][4]?'余额不足':town().book.some(x=>x.day===g.t&&x.d===d)?'今天已经来过这里':'')
}
function visited(d,i){return town().seen?.includes(d+'-'+i)}
function visit(d,i=-1,m=0){
 if(i>=0&&!g.arc.roles[i].male)return friendship32(d,i)
 let [,b,,s,fee,line,a,c]=districts[d],why=blocked(d,i),page=meeting(d,i,m)
 let head=find25(d)+'<img class="land" src="'+artAt(d)+'"><p>'+b+'　·　¥'+fee+'　·　'+(i<0?'独行 1 点':esc(nameAt(g,i+1))+' · '+(m?'私会':'约会')+' 1 点')+'</p>'
 if(i<0)return pop(b,head+(d===0?paperLink31():'')+projectMenu(d)+crowd(d).map(j=>cityButton('偶遇 · '+nameAt(g,j+1),'chance('+d+','+j+')',!!why)).join('')+cityButton('约人同行','invite('+d+')',g.done||g.ap<1)+cityButton('返回地图','cityMap()'),score37.cue(d===0?'spring':d===1?'city':g.ap<=1?'night':'city',d===1?'午后':''))
 pop(b,head+(why?'<p>'+why+'</p>':'<p>'+esc(weatherBeat(d)+'\n'+(page?.line||line))+'</p>'+(page?.opts||[a,c]).map((q,k)=>cityButton(q,'settle('+[d,i,m,k]+')')).join(''))+cityButton('返回地图','cityMap('+[i,m]+')'),score37.person(i,m))
}
const returns=['那张借阅卡上已经没有地方落子了。','这一回你们默契地站到了电梯队尾。','窗台上摆了一排新扦插的薄荷。','今天蛋糕上只有一颗草莓。','灯一亮，你们都没急着起身。','上次的问卷被做成了演出海报。','邮筒重新刷过漆，投信口还贴着胶带。','桥下换了个唱歌的人。','那副耳机换了新的，两边都有声音。']
function settle(d,i,m,k){
 if(town().pending)return encounter()
 if(blocked(d,i))return
 let z=town(),[,b,,s,fee,,a,c,reply,via]=districts[d],page=meeting(d,i,m)
 if(i<0)return project(d,0)
 if(!g.arc.roles[i].male)return
 if(!effort(10,4))return
 g.ap--;post(-fee,b+(m?'私会':'约会'))
 let msg=b+' · −1 点 · −¥'+fee+'\n'+weatherBeat(d)+garmentStory()
 let key=d+'-'+i,rec
 if(m){z.privateCount??={};z.privateCount[key]=(z.privateCount[key]||0)+1}
 else {rec=((z.dates??={})[key]??={first:k,count:0});rec.count++}
 let gain=gain32(m,k)
 msg+='\n'+(page?.line||districts[d][5])+'\n'+(m?'私会':'约会')+' · '+(page?.opts||[a,c])[k]
 if(page){
 msg+='\n'+page.out[k]
 if(page.collect){
 rec.day=g.t;rec.keepsake=page.line+'\n'+page.opts[k]+'\n'+page.out[k]
 msg+='\n已收入双人纪念册 · '+page.title
 }
 }
 msg+='\n'+shiftLink(i,gain,m?(k?3:6):0,0)
 if(page?.encore)z.encoreCount=(z.encoreCount||0)+1
 if(!m&&!visited(d,i)){
  if(page?.encore)rec.alternate=true
  ;(z.seen??=[]).push(key)
 }
 if(z.mail)(z.queue??=[]).push(z.mail)
 z.mail={i,day:g.t,line:page?page.reply[k]:reply,options:page?page.answers:replyOptions[d]}
 if(m)msg+=share25(i)
 discover32(i,m,b,via,d,msg)
 cityNote(msg,i);z.book.at(-1).d=d;questDone(2);questDone(4)
 commitCity()
 if(z.pending)return
 pop(b,'<p>'+esc(msg)+'</p>'+cityButton(i<0?'继续逛逛':'查看回信',i<0?'cityMap()':'mobile()'),score37.person(i,m))
}
const replyOptions=[
['「不许悔棋，明天带橡皮算犯规。」','「哪一格？拍给我看。」'],
['「你怎么知道？你也回头了？」','「电梯到了叫我。」'],
['「那就发第六张。」','「等它长大再拍给我吧。」'],
['「快乐是真的。」','「你希望我当真吗？」'],
['「那你在等什么？」','「片尾曲倒是很好听。」'],
['「拍给我看。」','「留着，下次我自己看。」'],
['「那就一年后一起拆。」','「地址记得写清楚。」'],
['「我请。你选地方。」','「一人一半，谁也不欠谁。」'],
['「我想听完整版。」','「下次我给你和声。」']]
function shiftLink(i,f,a,j){
 if(g.arc&&!g.arc.roles[i].male)a=0
 if(typeof paceScale==='function'){let cur=town().links[i];f=paceScale(f,cur[0]);a=paceScale(a,cur[1])} // 回目档位节奏：长档正向增益放慢，负向不变
 if(f>0&&typeof emoOf==='function'&&emoOf(i).fatigue>=60)f=Math.ceil(f/2) // 疲惫高时好感增益打折
 let trait=g.arc?.trait
 if(trait==='magnet'){if(j>0)j+=1;if(a>0)a+=1}
 else if(trait==='blunt'){if(j>0)j=Math.max(0,j-1);if(f>=3)f-=1}
 else if(trait==='careerist'&&f>=4)f-=1
 let l=town().links[i],before=l.slice()
 l[0]=limit100(l[0]+Math.max(-8,f));l[1]=limit100(l[1]+a);l[2]=limit100(l[2]+Math.min(5,j))
 if(i)g.people[i-1][0]=l[0];else g.h=l[0]
 return nameAt(g,i+1)+'　'+difference(before,l).map((v,k)=>v?['好感','暧昧','醋意'][k]+(v>0?' +':' ')+v:'').filter(Boolean).join('　')
}
function encounter(){
 if(town().pending.scene32)return trouble32()
 if(town().pending.obsession)return pop('失衡 · 反复确认','<p>'+esc(town().pending.via)+'</p>'+['「明天我会来。这次约个具体时间。」','「你是不是又在试探我？」','「我在意你，但我也需要一点空间。」'].map((s,k)=>cityButton(s,'obsession25('+k+')')).join(''))
 if(town().pending.incoming)return legacyCall32()
 let {i,j,m,onsite,via,clash}=town().pending
 if(clash)return pop('修罗场 · 同一张桌子','<p>'+esc(via)+'</p>'+['把空椅子拉到身边。「都坐吧，今天说清楚。」','「我先陪你出去。」把桌上的东西交给另一个人。','「别让人家替我回答。那天是我主动约的。」'].map((s,k)=>cityButton(s,'finishClash('+k+')')).join(''))
 pop(town().pending.caught?'撞见 · 无处可躲':'被发现了','<small>'+esc(town().book.at(-1).msg)+'</small><p>'+esc(via)+'</p><p>“你们什么时候约好的？”</p>'+[onsite?'「等我一下。」丢下同行的人，追上去解释':'暂停眼前的约定，先去回电话','「晚点再说，我答应了陪人到最后。」','「是我约的。你想知道什么？」'].map((s,k)=>cityButton(s,'resolveCity('+k+')')).join(''))
}
function resolveCity(k){
 let z=town();if(!z.pending)return
 if(z.pending.incoming||z.pending.scene32)return encounter()
 adjust25(-2,-7)
 let {i,j,m,via}=z.pending
 z.pair=[i,j];let msg=via+'\n'+shiftLink(j,m?[-1,-6,-2][k]:0,0,m?[1,4,2][k]:[1,2,1][k])+'\n'+shiftLink(i,[-8,2,-1][k],[-4,1,0][k],[5,0,1][k])
 if(!k&&z.mail)(z.queue??=[]).push(z.mail)
 if(!k)z.mail={i,day:g.t,line:'我把剩下的时间空出来了。你没回来。',options:['「我欠你一次道歉。」','「当时我确实先走了。」']}
 cityNote(msg);delete z.pending;commitCity();pop('余波','<p>'+esc(msg)+'</p>'+cityButton('打开手机','mobile()'))
}
function messages(){let z=town();return [z.mail,...(z.queue||[])].filter(Boolean).filter(a=>!a.time||typeof timeVisible!=='function'||timeVisible(a.day||g.t,a.time))}
function answerCity(k,idx=0,chat=false){let z=town();if(z.pending)return
 let inbox=messages(),a=inbox[idx];if(!a||g.done&&!daily().ward||!effort(2,0,true))return
 let after=k?'对方正在输入，过了一会儿又停了。':'🙂',fx
 if(a.kind==='jealous'){after=k?'他没再回。过了很久，动态里多了一张桥头的照片。':'「查完了。」他停了停，「下次我直接问，不绕路了。」';fx=shiftLink(a.i,k?0:1,0,k?2:-3);tagMemory(a.i,k?'dodge':'soothe',k?'他查岗时，你敷衍了过去':'他查岗时，你好好安抚了他',k?2:1)}
 else if(a.kind==='need'){after=k?'电话那头安静下来，呼吸慢慢匀了。':'他笑了一声，声音哑哑的。「好，那我睡了。你别先挂。」';let r=g.arc.roles[a.i];r.need=Math.max(0,Math.min(100,r.need+(k?2:-3)));r.trust=Math.max(0,Math.min(100,r.trust+(k?0:2)));fx=shiftLink(a.i,k?0:1,0,0)+'　依赖 '+(k?'+2':'−3')+(k?'':'　信任 +2')}
 else if(a.kind==='cold'){after=k?'「嗯。」这回连句号都省了。':'隔了很久，他回：「……没怎么。就是累。」';let r=g.arc.roles[a.i];r.trust=Math.max(0,Math.min(100,r.trust+(k?0:2)));fx=shiftLink(a.i,k?-1:0,0,0)+(k?'':'　信任 +2');if(k)tagMemory(a.i,'cold','他冷淡的时候，你没有追问',2)}
 else if(a.kind==='confess'){[after,fx]=resolveConfess(a.i,k)}
 else if(a.kind==='warn'){let r=g.arc.roles[a.i];r.trust=Math.max(0,Math.min(100,r.trust+(k?-2:3)));after=k?'他回了一个「好」，然后再没有消息。窗外的雨下了一整夜。':'「好，我等你。」他发来定位，是你们常去的那家店。「你不来，我就坐到打烊。」';fx='信任 '+(k?'−2':'+3');tagMemory(a.i,k?'cold':'promise',k?'他说要谈谈，你让他先冷静':'他说要谈谈，你答应去找他',2)}
 else if(a.kind==='breakup'){after=k?'「没可能了。」他回得很慢。「但你问这一句，我会记很久。」':'「嗯。」他说，「你也保重。」聊天框安静下来，像雪落进水里。';fx=shiftLink(a.i,0,-4,0)}
 else if(a.kind==='cooloff'){let b=bondState();if(k){breakup32(a.i);if(b)b.cool[a.i]=g.t+7;after='「好。」他说，「三天我等到了，答案也等到了。」他把你的备注改回了全名。';fx=shiftLink(a.i,-4,-4,2)}else{let r=g.arc.roles[a.i];r.trust=Math.min(100,r.trust+4);after='「真的？」他几乎是秒回。「那我去买你爱喝的那个。等我。」';fx='信任 +4'}}
 else if(a.kind==='wxJealous'){after=k?'他没再回。过了很久，朋友圈多了一张桥头的照片。':'「查完了。」他停了停，「下次我直接问，不绕路了。」';fx=shiftLink(a.i,k?0:1,0,k?2:-3);tagMemory(a.i,k?'dodge':'soothe',k?'他在微信里查岗，你敷衍了过去':'他在微信里查岗，你好好安抚了他',k?2:1)}
 else if(a.kind==='wxCrush'){after=k?'他回了个笑脸：「那我当你答应了。」':'那边安静了几秒：「好，我等你。」';fx=shiftLink(a.i,k?1:2,k?0:1,0);tagMemory(a.i,'wxCrush','他在微信里主动找你，你接住了话头',1)}
 else if(a.kind==='wxCare'){after=k?'「嗯。」他回得很轻，「早点睡。」':'他发来一句晚安，时间正好和你的一样。';fx=shiftLink(a.i,k?1:2,0,k?0:-1);tagMemory(a.i,'wxCare','他在微信里惦记你，你回了他',1)}
 else if(a.kind==='bondnote'){after=k?'他回了一个句号。很久以后，又撤回了。':'「不用对不起。」他说，「是我自己要等的。」';fx=shiftLink(a.i,k?0:1,0,0)}
 else if(a.kind==='memory'){let r=g.arc.roles[a.i];r.trust=Math.max(0,Math.min(100,r.trust+[4,-3,1][k]));after=['那边静了很久。「……这句道歉，我等了很久。」他把伞往你这边偏了偏。','「记错？」他笑了一声，把聊天记录翻出来，一条一条念给你听。','「是啊，我记仇。」他盯着你，「所以你最好别再给我添新的。」'][k];fx=shiftLink(a.i,[2,-2,0][k],0,[ -2,3,1][k])+'　信任 '+['+4','−3','+1'][k]}
 else if(a.kind==='opening'){after=k?'他回了个句号，隔了很久又补了一句：「行，我记住了。」':'那边安静了几秒，然后是压不住的笑意：「好。那说定了。」';fx=shiftLink(a.i,k?1:2,k?0:1,k?1:0)}
 else if(a.kind==='afterNode'){after=a.after?.[k]||after;fx=shiftLink(a.i,k?1:2,0,0)}
 else if(a.kind==='secretFrag'||a.kind==='secretTruth'){[after,fx]=resolveSecret(a,k)}
 else if(a.kind&&a.kind.startsWith('ex')){[after,fx]=resolveEx(a,k)}
 else if(a.kind==='chain'){let chosen;[after,fx,chosen]=resolveChain(a,k);if(chosen)a.options[k]=chosen} // 记录写入实际结算的选项文案
 else if(a.kind==='memorySweet'){let r=g.arc.roles[a.i];r.need=Math.min(100,r.need+2);after=['「那说好了，谁都不许忘。」他把那天的照片设成了壁纸。','「想了很多遍，怎么了。」他耳尖有点红，嘴上却不认。','他也不说话了。两个人隔着屏幕，听同一场雨。'][k];fx=shiftLink(a.i,[3,2,1][k],2,0)+'　依赖 +2'}
 else fx=shiftLink(a.i,k?1:2,0,0)
 recordChat(a.i,a.line,a.options[k],after)
 cityNote(a.line+'\n你　'+a.options[k]+'\n'+fx,a.i)
 inbox.splice(idx,1);z.mail=inbox.shift();z.queue=inbox;questDone(1);commitCity();chat?thread(a.i):mobile()
}
function validTown(p){
 let z=p.city;if(z==null)return true
 let nine=a=>seq(a,100)&&a.length===9
 if(z.dates!=null&&(typeof z.dates!=='object'||Array.isArray(z.dates)||!Object.entries(z.dates).every(([key,r])=>/^[0-8]-[0-6]$/.test(key)&&+key[2]<=p.npc.length&&validNum(r?.first,1)&&validNum(r.count,100000)&&(!r.keepsake||typeof r.keepsake==='string'&&validNum(r.day,p.t)))))return false
 let mail=a=>a&&validNum(a.i,p.npc.length)&&validNum(a.day,p.t)&&typeof a.line==='string'&&strings(a.options)&&a.options.length>=2&&a.options.length<=3
 return validLife(p)&&nine(z.base)&&nine(z.gain)&&Number.isSafeInteger(z.cash)&&Array.isArray(z.links)&&z.links.length===p.npc.length+1&&z.links.every(l=>seq(l,100)&&l.length===3)&&Array.isArray(z.book)&&z.book.every(a=>typeof a?.msg==='string'&&Number.isInteger(a.i))&&['trained','known','students'].every(k=>Array.isArray(z[k]))&&(!z.seen||strings(z.seen))&&(!z.pair||seq(z.pair,p.npc.length)&&z.pair.length===2&&z.pair[0]!==z.pair[1])&&(!z.clash||validNum(z.clash.i,p.npc.length)&&validNum(z.clash.j,p.npc.length))&&(!z.mail||mail(z.mail))&&(!z.queue||Array.isArray(z.queue)&&z.queue.every(mail))&&(!z.pending||validNum(z.pending.i,p.npc.length)&&validNum(z.pending.j,p.npc.length))
}
function finishClash(k){
 adjust25(-2,-6)
 let z=town(),{i,j}=z.pending
 let msg=['服务员来添水，三只杯子挨在一起。谁也没先动筷子。','走到门外，你才发现另一个人已经把外套从椅背上拿走了。','对面的人放下菜单。「好。那我就问你一个人。」'][k]+'\n'+shiftLink(j,[-1,2,-3][k],0,[-2,-4,1][k])+'\n'+shiftLink(i,[0,-5,2][k],0,[0,3,-1][k])
 cityNote(msg);delete z.pending;delete z.pair;commitCity();pop('散席之后','<p>'+esc(msg)+'</p>')
}

// 每个地点按同行人分别记录。旧档只知道是否来过，保留中性开场。
const afterDates=[
'铅笔残局|上次你落子的角落被圈了起来。|那句「下次再战」底下多了一行小字，写着今天的日期。|对方把借阅卡翻过来，背面画了两盘一模一样的残局。「昨晚试了好几次，你能赢。要不要我教？」|拿笔点点旁边的空位。「坐过来教。」|把赢棋那一步让出来。「再陪我下一盘。」|椅子挪近了。直到闭馆，你们也只下了一步。|对面那颗黑子拐了个弯，故意错过了连成一线的机会。|我把那一步拍下来了。放大一看，你在纸上写的是我的名字。|其实第三盘我就看出你在让了。|「那一页别还给我了。」|「明天再下，谁也别让。」',
'负一层|上次你没按下去的电梯键，这回先亮了。|楼梯间新刷了漆，你们只好回去等电梯。|电梯里只剩你们两人，镜子里的人却一直盯着楼层数字。「上回你回头，是在看我，还是在看电梯到了没？」|对着镜子和那双眼睛对视。「现在呢？」|按下负一层。「我还没想好怎么说。」|镜子里那个人先笑了，伸手替你挡住了快合上的门。|地下车库的灯一盏盏亮起来。你们绕了一圈，又回到原地。|今天在镜子里，是我先移开眼睛的。|停车场好大。下次想听你把那句话讲完。|「下次我先说。」|「下次别盯着楼层看了。」',
'薄荷留根|你认出照片里那只歪歪扭扭的花盆。|你带来的那截薄荷已经长出了白根。|园丁递来两块木牌，让你们给新苗写名字。身边的人写了一个字，忽然把牌子扣住。「先说好，不准笑。」|把两块木牌一起翻开|闭上眼睛。「念给我听。」|两块牌子上，写的都是第一次来花房那天的日期。|听见自己的小名，你睁开眼睛。那人正拿袖口擦掉写错的一笔。|我刚搜了，薄荷能活好多年。两块牌子我都留着。|刚才浇水的时候，差点又喊了一次你的小名。|「明年一起换个大盆。」|「浇水的事交给你了。」',
'从哪天算起|那块写错字的蛋糕被画进了新菜单。|橱窗里那块蛋糕只写着「快乐」，和你上次留下的一样。|店员递来一支巧克力笔。「今天你们自己写吧。」对面的人伸出手，又停在半空。|握住那只手，一起写今天的日期|画两个小人，把中间那一笔留给对方|最后一个数字写歪了。对面的人举着手机拍了很久，迟迟不让你切。|两个小人中间多了一把倾斜的伞。伞下大半的位置都留给了你。|日历上已经标好了。明年这天，别约别人。|伞画小了。真下雨的话，你得靠近一点。|「那就约好了。」|「你怎么想得这么远？」',
'未寄出的信|你说过要当面念的那封信，今天真的出现在座位上。|这次片尾字幕还没结束，对方就从口袋里取出一封信。|信纸上只写了一句「那天散场以后，我沿着你的车走了两站」。灯光亮起，身边的人伸手来拿。|把信折好放进口袋。「今天一起走。」|「怎么没叫住我？」|你们走过两站，又多走了一站。没有人提回去的事。|「怕你觉得我烦。」声音被下一场的预告片盖住了半句。|到家了。原来那段路有人陪着走，这么短。|那天我其实叫了。车窗关着，你没听见。|「下回打电话给我。」|「我记得那两站路。」',
'谢幕以后|周五的票上，日期被红笔描了两遍。|你口袋里那张旧问卷，折痕都快断了。|演员邀请观众上台，念出一件不敢当面说的事。隔壁的人举起了手，另一只手却紧紧攥着票根。|悄声说「我在这儿听着」|把自己的票递过去。「替我也念一句。」|「其实我不喜欢看戏。」台下一片笑声。只有你知道后半句是什么。|聚光灯落下来。那人低头把你写的「别紧张」认认真真念了一遍。|我喜欢的是散场后一起等车的那十分钟。|那张票我留下了。你写的三个字还挺管用。|「下次直接约我吧。」|「今天演得很好。」',
'换一个地址|你借来的地址写在寄件簿第一行。|那封写给明年的信还好好躺在抽屉里。|邮局要搬了，柜员问要不要改成到期自取。对方接过笔，迟迟没勾选。「一年后，你还会来吗？」|「会。就约在这棵树下。」|「留两个电话吧，谁先接到就去找另一个。」|你们在树下拍了张合照，背后是即将拆掉的旧招牌。|两个号码并排挤在一个格子里，最后一位写到了格子外。|照片洗了两张。你的那张我想亲手给你。|刚才拨了一次，确认没写错。响一声就挂的是我。|「明年见面前，也能找我。」|「记得提醒我。」',
'桥下第二段|歌手还记得你们合唱时乱掉的那几拍。|上次没分出输赢的那首歌又响了起来。|歌手把话筒递过来。「今天唱哪个版本？」身旁的人侧过头，等你先起调。|唱对方上次唱的那一版|改掉最后一句，把身边人的名字唱进去|第一句又撞了调。原来你们各自回去学了对方的版本。|桥洞里全是那个名字的回声。身边的人捂住脸，耳朵却红了。|我练了整整一个礼拜。白练了，还是没跟你唱到一起。|刚才有人录了视频。我问了三个人，终于要到了。|「发段语音给我听听。」|「这段只许自己留着。」',
'空白的 B 面|试听机旁放着一张手写的歌词纸。|店外那段没唱完的副歌，今天从音箱里传了出来。|老板给你们看一盒旧磁带，A 面录了歌，B 面还剩十秒。「要留点什么？」录音键按下去了。|贴近麦克风说「收到请回答」|轻轻敲出只有你们知道的节拍|第九秒，耳边传来一句很轻的「一直都在」。|第二遍回放时，你才听见另一串节拍，正好填进你的停顿里。|十秒钟那段，我翻来覆去听了半个小时。|刚把节拍设成了铃声。打给我试试？|「今晚别关静音。」|「先把磁带收好。」'
].map(x=>x.split('|'))
function datePage(d,i){
 let key=d+'-'+i,rec=town().dates?.[key],r=afterDates[d]
 if(!visited(d,i))return null
 if(!rec?.keepsake)return {title:r[0],line:(rec?r[1+rec.first]:returns[d])+r[3],opts:r.slice(4,6),out:r.slice(6,8),reply:r.slice(8,10),answers:r.slice(10),collect:true}
 return encore32(d,i,0)
}
function keepsakes(){
 let entries=Object.entries(town().dates||{}).filter(([,r])=>r.keepsake)
 let photos=Array.isArray(life().photoAlbum)?life().photoAlbum:[]
 let photoAlbum='<details'+(photos.length?' open':'')+'><summary>旧照片 · '+photos.length+' 张</summary><p>'+(photos.length?'在书房冲洗出的旧照片会收在这里，和双人纪念册分开记录。':'还没有旧照片。回家去书房「冲洗旧照片」，洗出的照片会收在这里。')+'</p>'+photos.slice().reverse().map(r=>'<div class="note"><small>DAY '+esc(r.day)+(r.who>=0&&town().links[r.who]?' · '+esc(nameAt(g,r.who+1)):'')+'</small><p>'+esc(r.text)+'</p></div>').join('')+'</details>'
 return photoAlbum+privateAlbum()+'<details><summary>双人纪念册 · '+entries.length+' / '+9*town().links.length+'</summary><p>和同一个人再去一次相同地点，留下专属回忆。</p>'+entries.map(([key,r])=>{
 let [d,i]=key.split('-').map(Number)
 return '<div class="note"><img loading="lazy" class="land" src="'+artAt(d)+'"><small>DAY '+r.day+' · '+esc(nameAt(g,i+1))+' · '+districts[d][1]+'</small><h3>'+(r.alternate?'后来那天':afterDates[d][0])+'</h3><p>'+esc(r.keepsake)+'</p></div>'
 }).join('')+'</details>'
}
