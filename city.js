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
const artAt=i=>['place0.webp','place1.webp','place2.webp','place3.webp','wide1.webp','1.jpg','2.jpg','wide2.webp','wide3.webp'][+districts[i][2]]
function aptitude(){return 45+Math.floor(Math.random()*18)}
function talent(j){
 return [[/国际超模/,[0,1,6]],[/国家级运动员/,[6,7,1]],[/知名导演/,[5,2,4]],[/舞蹈演员|模特|演员/,[0,1]],[/律师|金融|分析|审计/,[2,3]],[/运动|滑雪|潜水|车手|教练|体育/,[6,7]],[/歌|乐|艺术|摄影|设计|画|舞|编剧|导演|吉他|鼓手|琴/,[5,1]],[/咖啡|花艺|烘焙|甜点/,[4,5]],[/公关|经纪|主理|经理|助理|销售|翻译/,[4,3]],[/旅行|向导|探险/,[8,6]]].find(([re])=>re.test(j))?.[1]||[2,7]
}
let sheet,kept=-1
function rollSheet(reset=false){
 if(reset)kept=-1
 sheet=skills.map((_,i)=>i===kept?sheet[i]:aptitude());drawSheet()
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
 $('attrGrid').innerHTML='<div class="row"><b>初始属性</b><button type="button" onclick="rollSheet()">重掷基础值</button></div><small>基础值 45–62 · 点击锁定一项 · 换身份只更新加成</small><div class="nine">'+skills.map((s,i)=>'<button type="button" aria-pressed="'+(kept===i)+'" onclick="kept=kept==='+i+'?-1:'+i+';drawSheet()">'+(kept===i?'已锁 · ':'')+s+' <b>'+(sheet[i]+bonus(j,i))+'</b><small>'+sheet[i]+(bonus(j,i)?' + '+bonus(j,i):'')+'</small></button>').join('')+'</div>'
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
function cityButton(label,fn,off=false){return '<button class="way" '+(off?'disabled':'')+' onclick="'+fn+'">'+esc(label)+'</button>'}
function linkPanel(i){
 let [f,a,j]=town().links[i];return meter('好感',f)+meter('暧昧',a)+meter('醋意',j)
}
function invite(d=-1){
 if(resting())return hospital()
 currentRose=3
 pop('选择同行的人','<small>约会增加好感 · 私会同时增加暧昧。每次 1 点，地点费用另计。</small>'+town().links.map(([f,a,j],i)=>'<div class="note"><b>'+esc(nameAt(g,i+1))+'</b>　<small>好感 '+f+' · 暧昧 '+a+' · 醋意 '+j+'</small><div>'+[0,1].map(m=>cityButton(m?'私会':'约会',d<0?'cityMap('+i+','+m+')':'visit('+d+','+i+','+m+')',g.done||g.ap<1)).join('')+'</div></div>').join('')+activityButton(4))
}
function hours(d){
 let h=g.done?5:5-g.ap
 return d===8?h<2?'午后开放':'':d===6&&h>2?'已收班':d===1&&g.t%7<1?'周日休息':d===0&&h===5?'闭馆':''
}
function cityMap(i=-1,m=0){
 if(resting())return hospital()
 pop('雾川市',mapEntry(i,m)+'<p>'+roseClock().time+'　·　'+g.ap+' 点　·　¥'+balance()+(i<0?'':'　·　与 '+esc(nameAt(g,i+1))+(m?' 私会':' 约会'))+'</p><div class="atlas">'+districts.map(([a,b,,,fee],d)=>'<button onclick="visit('+[d,i,m]+')" style="background-image:linear-gradient(#17132040,#140e1cf2),url('+artAt(d)+')"><small>'+zoneNames[d]+'　'+(hours(d)||(+fee?'¥'+fee:'免费'))+'</small><strong>'+(i>=0&&!m&&visited(d,i)&&!town().dates?.[d+'-'+i]?.keepsake?'续篇 · ':'')+b+'</strong><small>'+esc(present(d))+'</small></button>').join('')+'</div><small>浏览免费 · 独行或同行均为 1 点。标价为基础体验及同行费用，打工免费入场。</small>'+secretButton())
}
function blocked(d,i){
 return (resting()?'住院中':'')||hours(d)||(g.done?'今日已结束':g.ap<1?'活动点不足':balance()<+districts[d][4]?'余额不足':town().book.some(x=>x.day===g.t&&x.d===d)?'今天已经来过这里':'')
}
function visited(d,i){return town().seen?.includes(d+'-'+i)}
function visit(d,i=-1,m=0){
 let [,b,,s,fee,line,a,c]=districts[d],why=blocked(d,i),page=meeting(d,i,m)
 let head=find25(d)+'<img class="land" src="'+artAt(d)+'"><p>'+b+'　·　¥'+fee+'　·　'+(i<0?'独行 1 点':esc(nameAt(g,i+1))+' · '+(m?'私会':'约会')+' 1 点')+'</p>'
 if(i<0)return pop(b,head+(d===0?paperLink31():'')+projectMenu(d)+crowd(d).map(j=>cityButton('偶遇 · '+nameAt(g,j+1),'chance('+d+','+j+')',!!why)).join('')+cityButton('约人同行','invite('+d+')',g.done||g.ap<1)+cityButton('返回地图','cityMap()'))
 pop(b,head+(why?'<p>'+why+'</p>':'<p>'+esc(weatherBeat(d)+'\n'+(page?.line||line))+'</p>'+(page?.opts||[a,c]).map((q,k)=>cityButton(q,'settle('+[d,i,m,k]+')')).join(''))+cityButton('返回地图','cityMap('+[i,m]+')'))
}
const returns=['那张借阅卡上已经没有地方落子了。','这一回你们默契地站到了电梯队尾。','窗台上摆了一排新扦插的薄荷。','今天蛋糕上只有一颗草莓。','灯一亮，你们都没急着起身。','上次的问卷被做成了演出海报。','邮筒重新刷过漆，投信口还贴着胶带。','桥下换了个唱歌的人。','那副耳机换了新的，两边都有声音。']
function settle(d,i,m,k){
 if(town().pending)return encounter()
 if(blocked(d,i))return
 let z=town(),[,b,,s,fee,,a,c,reply,via]=districts[d],page=meeting(d,i,m)
 if(i<0)return project(d,0)
 if(!effort(10,4))return
 g.ap--;post(-fee,b+(m?'私会':'约会'))
 let msg=b+' · −1 点 · −¥'+fee+'\n'+weatherBeat(d)+garmentStory()
 let key=d+'-'+i,rec
 if(m){z.privateCount??={};z.privateCount[key]=(z.privateCount[key]||0)+1}
 else {rec=((z.dates??={})[key]??={first:k,count:0});rec.count++}
 let gain=page?(page.collect?3:1):k===0?4:3
 msg+='\n'+(page?.line||districts[d][5])+'\n'+(m?'私会':'约会')+' · '+(page?.opts||[a,c])[k]
 if(page){
 msg+='\n'+page.out[k]
 if(page.collect){
 rec.day=g.t;rec.keepsake=page.line+'\n'+page.opts[k]+'\n'+page.out[k]
 msg+='\n已收入双人纪念册 · '+page.title
 }
 }
 msg+='\n'+shiftLink(i,gain,m?(k?2:4):0,0)
 if(!page&&!m)(z.seen??=[]).push(key)
 if(z.mail)(z.queue??=[]).push(z.mail)
 z.mail={i,day:g.t,line:page?page.reply[k]:reply,options:page?page.answers:replyOptions[d]}
 if(m){msg+=share25(i);cityNote(msg,i);z.book.at(-1).d=d;incoming25(i,b,msg);commitCity();return}
 let witnesses=z.links.map((r,j)=>j).filter(j=>j!==i&&(m?j===0&&z.links[j][0]>80:j>0&&g.rivals?.[j-1]?.sex==='男'&&z.links[j][0]>=35))
 let j=pick(witnesses)
 if(j!=null&&Math.random()<(m ? .38 : .24)){
 let onsite=Math.random()<.5
 z.pending={i,j,m,onsite,via:onsite?nameAt(g,j+1)+'在出口停下脚步，看了一眼你们。':via+'。消息转到了'+nameAt(g,j+1)+'那里。',d}
 }
 cityNote(msg,i);z.book.at(-1).d=d
 commitCity()
 if(z.pending)return
 pop(b,'<p>'+esc(msg)+'</p>'+cityButton(i<0?'继续逛逛':'查看回信',i<0?'cityMap()':'mobile()'))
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
 let l=town().links[i],before=l.slice()
 l[0]=limit100(l[0]+Math.max(-8,f));l[1]=limit100(l[1]+a);l[2]=limit100(l[2]+Math.min(5,j))
 if(i)g.people[i-1][0]=l[0]
 return nameAt(g,i+1)+'　'+difference(before,l).map((v,k)=>v?['好感','暧昧','醋意'][k]+(v>0?' +':' ')+v:'').filter(Boolean).join('　')
}
function encounter(){
 if(town().pending.obsession)return pop('失衡 · 反复确认','<p>'+esc(town().pending.via)+'</p>'+['「明天我会来。这次约个具体时间。」','「你是不是又在试探我？」','「我在意你，但我也需要一点空间。」'].map((s,k)=>cityButton(s,'obsession25('+k+')')).join(''))
 if(town().pending.incoming)return callView25(town().pending)
 let {i,j,m,onsite,via,clash}=town().pending
 if(clash)return pop('修罗场 · 同一张桌子','<p>'+esc(via)+'</p>'+['把空椅子拉到身边。「都坐吧，今天说清楚。」','「我先陪你出去。」把桌上的东西交给另一个人。','「别让人家替我回答。那天是我主动约的。」'].map((s,k)=>cityButton(s,'finishClash('+k+')')).join(''))
 pop(town().pending.caught?'撞见 · 无处可躲':'被发现了','<small>'+esc(town().book.at(-1).msg)+'</small><p>'+esc(via)+'</p><p>“你们什么时候约好的？”</p>'+[onsite?'「等我一下。」丢下同行的人，追上去解释':'暂停眼前的约定，先去回电话','「晚点再说，我答应了陪人到最后。」','「是我约的。你想知道什么？」'].map((s,k)=>cityButton(s,'resolveCity('+k+')')).join(''))
}
function resolveCity(k){
 let z=town();if(!z.pending)return
 if(z.pending.incoming)return encounter()
 adjust25(-2,-7)
 let {i,j,m,via}=z.pending
 z.pair=[i,j];let msg=via+'\n'+shiftLink(j,m?[-1,-6,-2][k]:0,0,m?[1,4,2][k]:[1,2,1][k])+'\n'+shiftLink(i,[-8,2,-1][k],[-4,1,0][k],[5,0,1][k])
 if(!k&&z.mail)(z.queue??=[]).push(z.mail)
 if(!k)z.mail={i,day:g.t,line:'我把剩下的时间空出来了。你没回来。',options:['「我欠你一次道歉。」','「当时我确实先走了。」']}
 cityNote(msg);delete z.pending;commitCity();pop('余波','<p>'+esc(msg)+'</p>'+cityButton('打开手机','mobile()'))
}
function messages(){let z=town();return [z.mail,...(z.queue||[])].filter(Boolean)}
function answerCity(k,idx=0,chat=false){let z=town();if(z.pending)return
 let inbox=messages(),a=inbox[idx];if(!a||g.done&&!daily().ward||!effort(2,0,true))return
 recordChat(a.i,a.line,a.options[k],k?'对方正在输入，过了一会儿又停了。':'对方发来一个很轻的笑脸。')
 cityNote(a.line+'\n你　'+a.options[k]+'\n'+shiftLink(a.i,k?1:2,0,0),a.i)
 inbox.splice(idx,1);z.mail=inbox.shift();z.queue=inbox;commitCity();chat?thread(a.i):mobile()
}
const retorts=[
'「嗯是听见了，还是不想说？」|把那句没等到回答的话咽回去|「你倒是会省字。」|「我最怕你这样，连生没生气都要我猜。」',
'「那你想见我的时候，能不能早一点告诉我？」|「行，那我自己安排。」|「下次换我说再看吧，你也别介意。」|「昨天我是真的高兴。你是不是后悔了？」',
'「先别急着否认，我们把那天的事再说一遍。」|「算了，我不跟你争这句话。」|「那你替我说说，我到底听见了什么？」|「我刚才差点就跟你道歉了。」',
'「你缓一缓，我等你。」|等他停下来，才说了句「改天吧」|「这句话你原本想冲谁喊？」|「你声音一大，我就忘了自己想说什么。」',
'「我就问你，还想不想跟我待一会儿？」|「那我不占你的时间了。」|「你特意跟我说，是想看我什么反应？」|「你明知道我会介意。」',
'「给我一个准日子，我就不催了。」|「行，回头再说。」这回没再追问|「下次是星期几？我日历上找不到。」|「有时我真分不清，你是在躲这件事还是躲我。」',
'「你要真走，我就陪你走一段。」|「那就按你说的办。」|「我说不等了，你会怎么办？」|「我一直想听你说一句，你也舍不得。」',
'「听着像在怪我。你说，我听着。」|顺着他的口气笑了笑，没再接话|「你这是夸我？那我可当真了。」|「你有话直说吧，我笑不出来了。」',
'「我记着呢。陪你一会儿，好不好？」|「今天先到这儿吧。」|「那我也把为你推掉的事数一遍？」|「你这么一说，我连想你都像在还债。」',
'「我还在想怎么说。你先别急。」|「我得想想。」让那阵沉默又长了一点|「你连这个都记得，还说不在意？」|「我也会把你的话翻来覆去看好多遍。」'
]
const answers=[
'他终于抬头。你原本只想等一句话，等到了，却又想多留一会儿。',
'话题断在这里。你数到五，没等来他叫你的名字。',
'“你早就想这么说了吧。”他的尾音很轻。你知道自己说中了，却一点也高兴不起来。',
'他张了张嘴。你第一次看清他想接话又不知道从哪儿说起的样子。']
function cityStory(p){
 let z=town(p),t=p.t
 if(z.clash){z.pending=z.clash;delete z.clash}

 if(t===1&&!p.confirm)p.opts=['「等一下，我也往那边走。」','「今天不太方便。」','「你经常这么约人吗？」','「我刚才还在犹豫要不要叫你。」']
 if(t>1&&t<71&&!p.confirm){
 let q=p.story.includes('“'+p.quote+'”')
 p.opts=q?retorts[p.mode].split('|'):['「好，慢一点走吧。」','「我想一个人待会儿。」','「你今天怎么这么有空？」','「你再晚开口一秒，我就要先问了。」']
 if(p.n&&t>10)p.opts[2]='当着他的面问'+p.n[0]+'：「等会儿有空吗？」'
 if(q&&p.log.slice(-3).some(l=>l.txt&&p.opts.includes(l.txt))&&!p.n){
 p.opts=['「'+p.call+'，你别急着把话说完。让我也说一句。」','没接他的下半句。「先这样吧。」','把他的原话轻轻重复一遍，等他听出其中的意思。','「我刚才差一点就装作不在乎了。」']
 }
 }
 if(t>1&&t<71&&!p.confirm&&t%7===0&&Math.random()<.65&&z.students.some((x,j)=>x&&!z.known.includes(j))&&p.w!==4){
 let j=z.students.findIndex((x,j)=>x&&!z.known.includes(j))
 z.known.push(j);p.event='青梧大学 · 还书日'
 p.story=(j?'借阅台前，他递出学生证。你第一次知道，除了平日的身份，他还在这里念书。':'周末你回学校还书，在借阅台遇见了他。他低头看见你手上那张学生证，像是头一次认识你。')+'\n'+p.story.split('\n').slice(1).join('\n')
 }
 if(t>1&&t<71&&!p.confirm){
 let last=p.log.at(-1)
 if(last&&t%4===0&&last.txt.length<44)p.story=p.story.replace(/^(他把你上次|上次你没有|他还记着|你说了真话).*$/m,'昨天的那一刻忽然又回来了。你记得当时的每个字。'+last.txt)
 if(p.c===2&&p.inner&&t%2===0)p.story+='\n你最不想让他看出来的那一点，偏偏又冒了头。'+p.inner+'。'
 }
 if(t===1&&p.why.length)p.story+='\n你想起自己为什么会注意到他。'+p.why[0]
}
function cityEnd(p,k){
 let z=town(p)
 z.links.slice(1).forEach((l,i)=>l[0]=p.people[i][0])
 let change=shiftLink(0,[2,-1,-1,1][k],0,0)
 let note=z.book.filter(a=>a.day===p.t).map(a=>a.msg)
 return {note,change}
}
function validTown(p){
 let z=p.city;if(z==null)return true
 let nine=a=>seq(a,100)&&a.length===9
 if(z.dates!=null&&(typeof z.dates!=='object'||Array.isArray(z.dates)||!Object.entries(z.dates).every(([key,r])=>/^[0-8]-[0-3]$/.test(key)&&+key[2]<=p.npc.length&&validNum(r?.first,1)&&validNum(r.count,100000)&&(!r.keepsake||typeof r.keepsake==='string'&&validNum(r.day,p.t)))))return false
 let mail=a=>a&&validNum(a.i,p.npc.length)&&validNum(a.day,p.t)&&typeof a.line==='string'&&strings(a.options)&&a.options.length===2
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
 let n=rec.count%3,who=nameAt(g,i+1)
 return {title:r[0],line:['你们翻到了那天的记录。'+rec.keepsake+'「你那天想说的，真是那句话吗？」',who+'早到了半小时。见你过来，赶紧把手机按灭。屏幕上是你们第一次来这里的日期。', '临走前，'+who+'突然问：「要是哪天我不再约你，你还会自己来这里吗？」'][n],opts:[['「有一句没敢说。你靠近点。」','「你先说，你记得多少？」'],['「今天在等我，还是在等那一天？」','坐下来，给两个人重新拍一张照片'],['「我会去找你。」','「会啊，我也喜欢这里。」']][n],out:[['距离一下子缩短了。你忽然忘了准备好的说辞。','连你说话时停顿的地方都没记错。'],['「等你。」回答得太快，倒像是练习过。','快门响了两次。第二张里只有你笑得很开心。'],['那人没说话，走到路口又陪你折回来。','「那就好。」身边的脚步慢了一拍。']][n],reply:[['刚才那句，还算数吗？','我记得的比你以为的多。'],['今天没白等。','两张都发我吧。'],['我等着你来找我。','下次来，记得告诉我一声。']][n],answers:['「下次见面再聊。」','「今天先到这里吧。」']}
}
function keepsakes(){
 let entries=Object.entries(town().dates||{}).filter(([,r])=>r.keepsake)
 return privateAlbum()+'<details><summary>双人纪念册 · '+entries.length+' / '+9*town().links.length+'</summary><p>和同一个人再去一次相同地点，留下专属回忆。</p>'+entries.map(([key,r])=>{
 let [d,i]=key.split('-').map(Number)
 return '<div class="note"><img loading="lazy" class="land" src="'+artAt(d)+'"><small>DAY '+r.day+' · '+esc(nameAt(g,i+1))+' · '+districts[d][1]+'</small><h3>'+afterDates[d][0]+'</h3><p>'+esc(r.keepsake)+'</p></div>'
 }).join('')+'</details>'
}
