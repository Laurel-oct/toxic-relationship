// 日历日与主线回合分开计时，住院不替玩家做剧情选择。
function daily(p=g){
 const z=town(p)
 return z.daily??={energy:100,mood:85,clean:90,knowledge:0,cook:0,offset:0,ward:0,ill:0,absent:0,out:false,box:[0,0,0,0,0,0],night:[],notice:''}
}
const roll25=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
function today(){return g.t+daily().offset}
function resting(){return daily().ward||daily().ill}
function lowCheck(){
 const v=daily()
 if(v.ward||v.ill||g.end!=null)return
 let gap=Math.max(20-v.energy,30-v.mood)
 if(gap>0){
 v.ill=gap>11||v.energy<20&&v.mood<30?3:gap>5?2:1
 v.excused=today()
 cityNote('身体不适 · '+(v.energy<20?'体力不足':'心情低落')+'，需住院 '+v.ill+' 天。')
 }
}
function adjust25(e=0,m=0,c=0){
 let v=daily(),before=[v.energy,v.mood,v.clean]
 v.energy=limit100(v.energy+e);v.mood=limit100(v.mood+m);v.clean=limit100(v.clean+c)
 lowCheck()
 return difference(before,[v.energy,v.mood,v.clean]).map((n,i)=>n?['体力','心情','清洁'][i]+(n>0?' +':' ')+n:'').filter(Boolean).join(' · ')
}
function effort(e=2,m=0,remote=false){
 if(town().pending){encounter();return false}
 if(daily().ill||daily().ward&&!remote){hospital();return false}
 if(g.end!=null)return false
 adjust25(-e,m)
 return true
}
function vitals(){
 let v=daily()
 return (v.energy<35||v.mood<45?'<small class="notice25" style="color:#ff8fa8">⚠ '+(v.energy<20?'体力已低于 20，再耗体力会住院':v.mood<30?'心情已低于 30，再低落会住院':'体力/心情偏低，低于 20/30 会住院')+'，先休息或吃点东西。</small>':'')+'<div class="pulse25">'+['energy','mood','clean'].map((k,i)=>'<div class="'+(v[k]<[35,45,25][i]?'low25':'')+'"><span>'+['体力','心情','清洁'][i]+' <b>'+v[k]+'</b></span><progress aria-label="'+['体力','心情','清洁'][i]+'" max="100" value="'+v[k]+'"></progress></div>').join('')+'</div>'
}
function dayTools(){
 let v=daily()
 return vitals()+'<div class="quick25">'+(resting()?'<button class="warn25" onclick="hospital()">'+(v.ill?'晕倒 · 立即就医':'住院剩余 '+v.ward+' 天')+'</button>':shiftButtons29(true)+(life().paper&&!life().graduated&&canReport31(life().paper)?'<button class="check25" onclick="campus31()">导师等你汇报</button>':'')+'<button onclick="home90()">我的家</button><button onclick="hospital()">医院</button>')+'<button onclick="bag()">背包 · '+(v.box.reduce((a,b)=>a+b,0)+life().items.reduce((a,b)=>a+b,0))+'</button>'+(v.out?'<button onclick="hiring()">招聘 · '+(v.apply?'已预约':'待业')+'</button>':'')+'</div>'+(v.notice?'<small class="notice25">'+esc(v.notice)+'</small>':'')
}
function shiftName(){
 return daily().out?'待业':life().attend?'已出勤':daily().hired===today()?'已入职':daily().excused===today()?'病假':isWeekday()?'待出勤':'休息日'
}
function isWeekday(){return (today()-1)%7<5}
function weekdayOpen29(){
 return !g.done&&g.end==null&&isWeekday()&&!resting()&&daily().excused!==today()&&daily().closed!==today()
}
function dueClass29(){
 const l=life()
 return !l.graduated&&weekdayOpen29()&&(l.student||l.dual||l.primaryStudent)&&l.classDay!==today()&&!(l.student&&l.attend)
}
function dueShift(){
 return life().student?dueClass29():weekdayOpen29()&&!life().attend&&!daily().out
}
function shiftButtons29(compact=false){
 return [false,true].map(s=>{
 if(s?!dueClass29():life().student||!dueShift())return ''
 const teach86=!s&&typeof teacher86Of==='function'&&teacher86Of(g.job)
 const label=(s?'上课 · 学业':teach86?'授课出勤 · 课题':'工位出勤 · 职场')+' +'+shiftGain29+(compact?'':s?' · 体力 −6 · 心情 −1':' · 体力 −8 · 心情 −3 · 绩效 +'+Math.min(1,100-life().performance)+' · '+promoStats().map(t=>techniques[t]+' +2').join(' · '))+(g.ap?' · 1 点':' · 行动点不足')
 const fn='attendance(false,'+s+')'
 return compact?'<button class="check25" '+(g.ap?'':'disabled')+' onclick="'+fn+'">'+label+'</button>':cityButton(label+(!s||life().student?' · 随机奖 ¥1,200–2,800':''),fn,!g.ap)
 }).join('')
}
function attendance(auto=false,s=life().student,resume=false){
 if(town().pending||g.ap<1||(s?!dueClass29():life().student||!dueShift()))return false
 let l=life(),v=daily()
 if(!effort(s?6:8,s?-1:-3))return false
 g.ap--
 if(s){
  l.classDay=today();l.studyXP+=shiftGain29
  if(l.student)l.attend=true
 }else{
  l.attend=true;v.absent=0;v.notice='';l.performance=limit100(l.performance+1)
  l.xp+=shiftGain29
 }
 let [i,j]=promoStats()
 if(!s){l.points[i]+=2;l.points[j]+=2}
 const teach86=!s&&typeof teacher86Of==='function'&&teacher86Of(g.job)
 let line=s?['补齐上轮课堂笔记','研讨课拆解实案','复核实验数据','交出小组报告','刷完随堂测验']:teach86?['大课收尾，课后被学生堵着追问半晌','课题组例会，重对齐数据口径','改完一摞作业，末页压了长批语','走廊撞见陈知微，顺带过两句课题进度','备课到深更，课件再改一版']:['锁死本周交付日','晨会报进度与卡点','返修被打回的方案','带新人过交接细则','交出本周成果']
 let msg=(s?'青梧大学':assignment())+' · '+line[(today()-1)%7]+'\n'+(s?'学业经验 +'+shiftGain29+' · 体力 −6 · 心情 −1':'职场经验 +'+shiftGain29+' · 体力 −8 · 心情 −3\n'+techniques[i]+'技能 +2 · '+techniques[j]+'技能 +2')+' · 行动点 −1'
 if(teach86&&typeof s64Gain==='function'){const rep=s64Gain('career',1,'授课与课题');if(rep)msg+='\n'+rep}
 if(!s||l.student)msg+=awardShift34(l,s)
 const finished=s&&graduate31(g,l)
 if(finished)msg+='\n'+v.notice
 if(s&&!finished&&l.studyXP>=100)msg+='\n学业经验已达标。'+hint31(l)
 cityNote(msg);questDone(0)
 if(!auto){lobby();pop(finished?'毕业通知':s?'已上课':'已出勤','<p>'+esc(msg)+'</p>'+(s?paperLink31():'')+(resume&&pendingChoice!=null?cityButton('继续刚才的选择','continuePendingChoice()'):'')+cityButton('查看进度',resume&&pendingChoice!=null?'clearPendingChoice();career()':'career()'))}
 return true
}
let pendingChoice=null,pendingCustom=null
function clearPendingChoice(){pendingChoice=null;pendingCustom=null}
function attendanceThenChoose(){
 if(pendingChoice==null)return
 attendance(false,false,true)
}
function continuePendingChoice(){
 const k=pendingChoice,custom=pendingCustom
 if(k==null)return
 clearPendingChoice()
 if(k===4){
  render()
  const free=$('free'),intent=$('intent32')
  if(!free||!intent||!custom)return
  free.value=custom.text;intent.value=custom.intent
 }
 choose(k)
}
function cancelShiftPrompt(){clearPendingChoice();modal.close()}
function finalizeShift(){
 let v=daily(),l=life()
 if(v.closed===today())return
 if(dueShift()&&!l.student){
 v.absent++;l.performance=limit100(l.performance-10)
 if(v.absent>=5&&Math.random()<.5){
 v.out=true;v.notice='人事通知 · 连续缺勤 '+v.absent+' 个工作日，劳动关系解除。请在手机「招聘」预约面试。'
 l.rank=0;l.fullTime=false
 }else v.notice='连续缺勤 '+v.absent+' 个工作日。'+(v.absent>=5?'人事发出最后警告。':'满 5 天起每天有 50% 概率被辞退。')
 cityNote(v.notice)
 }
 v.closed=today()
}
function shiftPrompt(k){
 if(!dueShift()||life().student)return false
 pendingChoice=k;pendingCustom=k===4?{text:val('free'),intent:$('intent32').value}:null
 pop('今天还没有打卡','<p>你刚才的主线选择已经留好了。先打卡的话，看完出勤收益再点「继续刚才的选择」，不用重选。结束今天会记为第 '+(daily().absent+1)+' 次连续缺勤。周末和住院病假不计入。连续 5 个工作日起，每次缺勤有 50% 概率被辞退。</p>'+cityButton(g.ap?'先打卡 · 随机奖 ¥1,200–2,800 · 1 点 · 体力 −8 · 心情 −3 · 经验 +'+shiftGain29+' · 绩效 +'+Math.min(1,100-life().performance)+' · '+promoStats().map(t=>techniques[t]+' +2').join(' · '):'行动点不足，无法打卡','attendanceThenChoose()',!g.ap)+cityButton('确认缺勤并继续 · 绩效 −'+Math.min(10,life().performance)+' · 缺勤 +1','clearPendingChoice();choose('+k+',true)')+cityButton('返回','cancelShiftPrompt()'))
 return true
}
function payday(){
 let l=life(),d=today(),month=Math.floor((d-1)/30)
 settleWeek34(l,d)
 if(!daily().out)bonusPay(l)
 if(month<=l.paid)return
 l.paid=month
 for(const [title,amount] of income30()){
  post(amount,title);cityNote(title+'到账 +'+money(amount))
 }
 const rent=rent25()
 if(rent){post(-rent,'月租');cityNote('支付房租 −'+money(rent))}
}
function onDay(){
 genDynamics();if(typeof genMoments==='function')genMoments();if(typeof genGroup==='function')genGroup();if(typeof genCalls==='function')genCalls();if(typeof genOpening==='function')genOpening();genBehavior();genBond();genMemory();genWeb();genEmo();genChains();if(typeof genEx==='function')genEx();if(typeof genSecrets==='function')genSecrets();if(typeof genAfter==='function')genAfter()
 let l=life(),v=daily()
 if(l.last>=g.t)return
 if(v.notice.startsWith('已出院')||v.hired===today()-1)v.notice=''
 if(l.last&&v.discharge!==today()-1)adjust25(22,6,-6)
 l.last=g.t;l.attend=false;payday();if(typeof depositInterest34==='function')depositInterest34()
 if(v.apply&&v.apply.day<=today())v.notice='面试时间已到，请打开手机「招聘」参加面试。'
}
function careerStatus(){
 const v=daily(),l=life()
 return '<p>'+shiftName()+'　'+((l.student||l.dual)?'学业经验 '+l.studyXP+(l.classDay===today()?' · 已上课　':'　'):'')+'职场经验 '+l.xp+'　兼职 '+l.work+' 次</p>'+(l.student?'':('<small>连续缺勤 '+v.absent+' 个工作日。满 5 天起，每天缺勤有 50% 概率被开除。周末与病假除外。</small>'))+
 shiftButtons29()
}
const vacancies=[
 ['雾川数据','数据分析师','两份结论打架的报表摆在眼前，你先动哪一步？',['先核样本口径与统计区间','挑份好看的结论交差'],0,'你圈出月底跨期行，考官翻过第二张表，背面正印着同一天。'],
 ['南艺工作室','摄影师','客人说修得挺美却不像自己，怎么接？',['接着精修五官','让她挑张顺眼的抓拍，重布光'],1,'她别开碎发说那刻最松弛，你把试片递了过去。'],
 ['星港百货','运营专员','联名款断货，门外还排着队。',['先报库存，征得同意再登记到货提醒','等放进店再解释'],0,'店长扫完告示把笔递来：「首日现场归你扛。」'],
 ['旧城烘焙','烘焙师','开铺前首炉面团没发起来。',['照原价上架','隔离该批，查醒发温控并重排炉次'],1,'重排批次后，头位客人推门刚好撞上出炉小包。']
]
function hiring(){
 let v=daily(),a=v.apply
 pop('雾川招聘',schoolPanel31()+(v.out||life().student?(!life().graduated?'<p>'+internTerms30()+'</p>':'<p>面试通过后以按学历定级全职入职，按月发薪。未购房者须按月付租。</p>')+(a?'<h3>'+vacancies[a.id][0]+' · '+vacancies[a.id][1]+'</h3><p>第 '+a.day+' 天起可面试，病假期间保留名额。以新人职级入职，保留技能和本阶段兼职积累的 '+life().jobCredit+' 点职场经验。</p>'+cityButton((life().graduated?'按学历定级全职':'实习')+'面试 · 1 点 · 体力 −6','interview()',g.done||resting()||today()<a.day||!g.ap)+cityButton('取消预约','bookJob(-1)'):'<p>预约不扣行动点，体力 −2。次日起可参加面试。</p>'+vacancies.map(([firm,job],j)=>cityButton(firm+' · '+job+(!life().graduated?' · 实习 '+money(internPay30):' · 按学历定级全职 ¥6,000')+' / 月　预约','bookJob('+j+')',g.done&&!daily().ward)).join('')):'<p>目前'+(life().student?'正在就读':'已有工作')+'。被辞退后可在此预约面试。</p>'+vacancies.map(a=>'<p>'+a[0]+' · '+a[1]+'</p>').join('')))
}
function bookJob(j){
 let v=daily()
 if(!v.out&&!life().student||g.done&&!v.ward||j>=0&&(v.apply||!vacancies[j])||!effort(2,0,true))return
 if(j<0)delete v.apply
 else v.apply={id:j,day:today()+1}
 v.notice=j<0?'已取消面试。':'已预约第 '+v.apply.day+' 天的面试。'
 cityNote(v.notice);lobby();hiring()
}
function interview(k){
 let v=daily(),l=life(),a=v.apply
 if(!v.out&&!l.student||!a||today()<a.day||!g.ap||g.done||resting()||town().pending)return
 let [firm,job,q,opts,ok,story]=vacancies[a.id]
 if(k==null)return pop(firm+' · 面试','<p>'+q+'</p>'+opts.map((s,i)=>cityButton(s,'interview('+i+')')).join(''))
 if(!effort(6,k===ok?6:-5))return
 g.ap--;delete v.apply
 if(k===ok){
 v.out=false;v.absent=0;v.hired=v.excused=today();g.job=job;l.student=false;l.fullTime=l.graduated;l.dual=l.primaryStudent=!l.graduated;l.entry=l.rank=l.fullTime?degreeRank84[l.edu?.[0]??0]:0;l.xp=Math.max(l.jobCredit,l.fullTime?degreeJobXP84[l.edu?.[0]??0]:0);l.jobCredit=0;l.performance=100;l.team=coworkers25.map(()=>[15,10,0])
 const moving=l.fullTime&&!l.flat&&!l.rent
 migrate27(g,l)
 if(studentIntern30())l.xp+=internXP30
 v.notice=firm+' · 录用为'+job+(studentIntern30()?'实习生':'（按学历定级全职）')+'，下个工作日开始打卡。'+(studentIntern30()?'职场经验 +'+internXP30+'（累计 '+l.xp+'）。'+incomeLine30()+'。':moving?'已退宿，入住云栖一居室，每月租金 ¥1,000。':'')
 }else v.notice='面试未通过。手机招聘中可以重新预约。'
 cityNote(v.notice);lobby();pop('面试结果','<p>'+(k===ok?story:'面试官收起了笔记。「我们更看重你如何处理事情的后果。」')+'</p><p>'+v.notice+'</p>'+cityButton(k===ok?'查看职业':'重新预约',k===ok?'career()':'hiring()'))
}
const beauty25=[['清透护理',1000,1],['光感焕肤',2500,3],['轮廓精修',5000,5],['高级光影管理',18800,5,8],['臻享形象设计',39800,5,15],['私人焕颜计划',86800,5,30]]
function hospital(){
 if(town().pending)return encounter()
 let v=daily(),help=v.ill
 if(help)return pop('急诊 · 雾川市立医院','<p>耳边的声音越来越远。再睁眼时，你已经躺在急诊观察室。'+(v.energy<20?'体力低于 20。':'心情低于 30。')+'</p><p>'+['','轻度不适','明显虚弱','严重透支'][help]+' · 需留院 '+help+' 天。病假不计缺勤，急诊不扣行动点与资金。</p>'+cityButton('办理住院 · '+help+' 天','admit()'))
 if(v.ward)return pop('住院部 · 剩余 '+v.ward+' 天','<p>第 '+today()+' 天。床头摆着一杯温水，窗外的梧桐树影落在被角。主线暂时停在原处，休养不占日历天数、也不占主线回目。住院期间可用手机、购物和使用背包，暂停出勤、学习、打工和约会。</p>'+cityButton('手机','mobile()')+cityButton('商城','shop()')+cityButton('背包','bag()')+cityButton(v.ward===1?'休养一天并出院':'休养一天','wardDay()'))
 pop('雾川市立医院','<p>可用资金 '+money(balance())+' · 活动点 '+g.ap+'</p><h3>日间住院</h3><small>主动住院当次完成，体力和心情净增 40，不占用下一天。</small>'+cityButton('办理日间住院 · ¥3,500 · 1 点','clinic(0)',g.done||!g.ap||balance()<3500)+'<h3>医美中心</h3><small>每日任选一项 · 1 点 · 体力 −4</small>'+beauty25.map(([s,f,n,b],j)=>cityButton(s+' · '+money(f)+' · 外貌 +'+n+' · 审美 +'+(b||n)+(b?' · 心情 +10':''),'clinic('+(j+1)+')',g.done||!g.ap||balance()<f||v.beauty===today())).join('')+cityButton('返回地图','cityMap()'))
}
function clinic(j){
 let v=daily(),[name,fee,n]=j?beauty25[j-1]:['日间住院',3500,40]
 if(!g.ap||g.done||resting()||balance()<fee||j&&v.beauty===today()||town().pending)return
 g.ap--;post(-fee,name)
 let msg
 if(j){v.beauty=today();msg=grow(0,n,beauty25[j-1][3]||n)+' · '+adjust25(-4,j>3?10:0)}
 else msg=adjust25(40,40)||'体力和心情已满'
 cityNote(name+' · '+msg);lobby();pop(name,'<p>−1 点 · −'+money(fee)+'\n'+msg+'</p>'+cityButton('返回医院','hospital()'))
}
function admit(){
 let v=daily()
 if(!v.ill||town().pending)return
 v.ward=v.ill;v.ill=0;v.excused=today()
 cityNote('入院休养 '+v.ward+' 天');lobby();hospital()
}
function wardDay(){
 let v=daily()
 if(!v.ward||town().pending)return
 v.excused=today();life().attend=false /* V151 住院休养不推日历、不占主线回目 */
 adjust25(40,40,12)
 v.ward--
 if(!v.ward){
 v.discharge=today();v.notice='已出院 · 今天记为病假，主线回目、日历和出院前的剩余行动点都保留。'
 cityNote(v.notice)
 }
 lobby()
 if(v.ward)hospital()
 else pop('出院','<p>'+v.notice+'</p>'+cityButton('返回大厅','modal.close()'))
}
const rooms25=[
 ['卧室','床头灯还亮着，锁屏跳出一行未读，像在等谁先翻面。',[['休息睡觉','体力 +30 · 心情 +20'],['晚安问候','打开联系人 · 0 点 · 体力 −2 · 好感与暧昧按节奏结算']]],
 ['卫生间','热水扑上瓷砖，镜面凝起一层雾，把轮廓揉得发软。',[['洗澡','体力 +10 · 心情 +10 · 清洁 +30'],['洗漱','体力 +7 · 心情 +10 · 清洁 +15']]],
 ['书房','书脊缝里卡着旧相纸边角，案头压着几封没发走的信。',[['阅读','学识 +4（上限 100）· 表达技能 +2'],['整理书桌','清洁 +5 · 心情 +5 · 意志 +1'],['冲洗旧照片','心情 +5 · 才艺 +1–2 · 可能触发回忆 · 可能好感 +3–6']]],
 ['客厅','遥控器滑进靠垫褶皱，窗外整座城正一点点换色。',[['看电视','体力 +3 · 心情 +7 · 沟通技能 +1 · 情商 +1–2'],['眺望窗外','心情 +5 · 观察技能 +1–2']]],
 ['厨房','冰箱门上吸着张手写菜谱，字迹被水汽晕开半笔。',[['试做新菜','心情 +5 · 烹饪技能 +1–3'],['制作便当','选菜 · ¥300 · 烹饪技能 +4']]]
]
function houseNote(i,j){
 const txt=rooms25[i][2][j][1]
 return txt+(i===0&&j===1?'':' · 1 点'+(i===2||i===3&&j||i===4?' · 体力 −4':''))
}
function roomsMenu(){
 return '<div class="rooms25">'+rooms25.map(([s,,opts],i)=>'<button onclick="room25('+i+')"><b>'+s+'</b><span class="roomNotes">'+opts.map((a,j)=>a[0]+'：'+houseNote(i,j)).join('<br>')+'</span></button>').join('')+'<button onclick="bag()"><b>背包</b><span class="roomNotes">查看便当 · 自己吃：体力 +5 · 心情 +5 · 随机技能 +1<br>赠送：好感 +3（命中喜好 +4）· 男性暧昧 +4 · 体力 −2</span></button></div>'
}
function room25(i){
 if(resting())return hospital()
 let [name,desc,opts]=rooms25[i]
 pop(name,'<p>'+desc+'</p>'+(i===2&&life().paper&&!life().graduated?(cityButton('毕业论文 · 选题与写作','campus31(true)')+'<small class="homeNote">写作 · 1 点 · 体力 −4 · 心情 +1 · 导师好感 +5 · 论文进度按智慧/意志/学识与研究/表达技能计算</small>'):'')+opts.map(([s],j)=>cityButton(s,'houseAct('+[i,j]+')',g.done||!g.ap&&!(i===0&&j===1))+'<small class="homeNote">'+houseNote(i,j)+'</small>').join('')+cityButton('回到家中','myPlace()'))
}
function houseAct(i,j){
 if(g.done||resting()||town().pending)return
 let id=i*10+j,v=daily(),l=life(),name=rooms25[i][2][j][0],msg='',who=-1
 if(id===1)return nightList()
 if(!g.ap)return
 if(id===41)return menu25()
 g.ap--
 if(id===0)msg='你把手机扣在枕边，关掉所有提示，这一觉无梦。\n'+adjust25(30,20)
 if(id===10)msg='热流漫过肩胛，把白天的算计与倦意一起冲散。\n'+adjust25(10,10,30)
 if(id===11)msg='毛巾按干水珠，你把碎发别到耳后，眼神重新利落。\n'+adjust25(7,10,15)
 if(id===20){
 let a=Math.max(0,Math.min(4,100-v.knowledge)),b=2;v.knowledge+=a;l.points[1]+=b
 msg='重读最咬合的那段，合书后用自己的话拆了一遍。\n学识 +'+a+' · 表达技能 +'+b+' · '+adjust25(-4);questDone(3)
 }
 if(id===21)msg='你把过期车票折好塞进抽屉底，桌面终于腾出空。\n'+grow(7,1)+' · '+adjust25(-4,5,5)
 if(id===22){
 msg='红灯暗室里，显影液慢慢咬出旧日的色块。\n'+grow(5,roll25(1,2))+' · '+adjust25(-4,5)
 if(Math.random()<.45){
 who=roll25(0,town().links.length-1)
 msg+='\n'+nameAt(g,who+1)+pick(['在合照边角替你挡着刺眼日头；图发过去，对方回了一张同日偷拍的你。','的围巾占了半幅画面，你才想起骤降温那天，有人把半截披到你肩上。','正盯着镜头外的你；发去照片后，对方顿了许久才回：「当时藏得够差。」'])+'\n'+shiftLink(who,roll25(3,6),0,0)
 }
 const album=l.photoAlbum??=[]
 album.push({day:today(),who,text:msg})
 l.photoAlbum=album.slice(-27)
 msg+='\n已收入回忆手记 · 旧照片第 '+l.photoAlbum.length+' 张。'
 }
 if(id===30)msg='访谈收尾时，主持人终于抛出了你盘算已久的问句。\n'+grow(4,roll25(1,2),1)+' · '+adjust25(3,7)
 if(id===31){let a=roll25(1,2);l.points[8]+=a;msg='对面花店换了橱窗，店猫却天天守在同一束花旁。\n观察技能 +'+a+' · '+adjust25(-4,5)}
 if(id===40){let a=roll25(1,3);v.cook+=a;msg='起锅前擦进一点柠檬皮屑，整道菜的香气骤然提亮。\n烹饪技能 +'+a+' · '+adjust25(-4,5)}
 msg+=homeMoment(i,who);cityNote(name+' · '+msg,who);lobby();pop(name,'<p>'+esc(msg)+'</p>'+(id===22?cityButton('查看回忆手记 · 旧照片','historyView()'):'')+cityButton('继续在家','home90(home90Room);modal.close()')+cityButton('回到家中','myPlace()'))
}
const dishes25=['照烧鸡腿饭','柠香三文鱼','番茄牛腩饭','香菇素什锦','玉子烧饭团','咖喱虾仁饭']
function taste(i){
 return Array.from(nameAt(g,i+1)).reduce((s,c)=>s+c.codePointAt(0),i*5)%dishes25.length
}
function tastes(){return '<p>'+town().links.map((_,i)=>esc(nameAt(g,i+1))+' 喜欢 '+dishes25[taste(i)]).join('<br>')+'</p>'}
const lunchHelp='<small>自食 · 体力与心情各 +5，随机技能 +1。送出 · 好感 +3、男性暧昧 +4，对味额外 +1。不扣行动点，送礼耗 2 体力。</small>'
function menu25(){
 pop('制作便当','<p>1 点 · 体力 −4 · ¥300 · 烹饪技能 +4</p>'+lunchHelp+tastes()+dishes25.map((s,i)=>cityButton(s,'pack25('+i+')',g.done||!g.ap||balance()<300||resting())).join('')+cityButton('打开背包','bag()'))
}
function pack25(i){
 if(!dishes25[i]||g.done||!g.ap||balance()<300||!effort(4))return
 g.ap--;post(-300,dishes25[i]);daily().box[i]++;daily().cook+=4
 let msg=dishes25[i]+'已装入背包 · 烹饪技能 +4 · ¥−300 · 1 点'
 msg+=homeMoment(4,-1);cityNote(msg);lobby();bag(msg)
}
function bag(msg=''){
 let v=daily(),all=v.box.flatMap((n,i)=>n?[i]:[])
 pop('随身背包',items25()+(msg?'<div class="note">'+esc(msg)+'</div>':'')+lunchHelp+'<p>烹饪技能 '+v.cook+'　学识 '+v.knowledge+'</p>'+(all.length?all.map(i=>cityButton(dishes25[i]+' × '+v.box[i],'lunch25('+i+')')).join('')+cityButton('随机挑一份','lunch25('+pick(all)+')'):'<p>背包里还没有便当。</p>')+(!resting()?cityButton('去厨房','room25(4)'):''))
}
function lunch25(i,j){
 let v=daily()
 if(!v.box[i]||town().pending||g.end!=null||g.done&&!v.ward)return
 if(j==null)return pop(dishes25[i],lunchHelp+cityButton('自己吃','lunch25('+i+',-1)')+town().links.map((_,k)=>cityButton('送给 '+nameAt(g,k+1)+(taste(k)===i?' · 最爱':'') ,'lunch25('+[i,k]+')')).join('')+cityButton('返回','bag()'))
 let msg=dishes25[i]+' · '
 if(j===-1){
 let r=roll25(0,9)
 if(r===9)v.cook++;else life().points[r]++
 msg+=adjust25(5,5)+' · '+(techniques[r]||'烹饪')+'技能 +1'
 }else{
 if(!town().links[j]||!effort(2,0,true))return
 let fave=taste(j)===i
 msg+=(fave?'「你怎么摸得这么准，连我偏爱哪口都记下了？」':'「收下了。连筷子都摆顺了手，想不认账都难。」')+'\n'+shiftLink(j,fave?4:3,4,0)
 recordChat(j,'收到一份便当',dishes25[i],fave?'正合胃口。下回换我掌勺，算还你这顿。':'会吃干净的，一口不剩。')
 }
 v.box[i]--;cityNote(msg,j);lobby();bag(msg)
}
function nightGain(i){
 // 与 shiftLink 实际结算一致：档位缩放、高位递减、疲惫打折、命格修正
 let l=town().links[i],f=paceScale(3,l[0]),a=g.arc.roles[i].male?paceScale(3,l[1]):0
 if(f>0&&emoOf(i).fatigue>=60)f=Math.ceil(f/2)
 let trait=g.arc?.trait
 if(trait==='magnet'&&a>0)a+=1
 else if(trait==='blunt'&&f>=3)f-=1
 return [Math.min(f,100-l[0]),Math.min(a,100-l[1])]}
function nightList(){
 pop('晚安问候','<p>每人日限 1 次 · 体力 −2 · 0 点<br>好感与男性暧昧按回目节奏结算，按钮上是实际数值</p>'+town().links.map((_,i)=>{let [f,a]=nightGain(i)
  return cityButton(nameAt(g,i+1)+(daily().night[i]===today()?' · 已道晚安':''),'goodnight('+i+')',daily().night[i]===today()||g.done&&!daily().ward)}).join(''))
}
function goodnight(i){
 let v=daily(),link=town().links[i]
 if(!link||v.night[i]===today()||g.done&&!v.ward||!effort(2,0,true))return
 v.night[i]=today()
 let female=i&&rival(g,i-1)?.sex==='女'
 let [a,b]=(female?[['今晚早点熄灯。','等我发完最后一张猫照。行啦，晚安。'],['明儿还一起吃吗？','席位还留着呢，好梦。'],['我关灯了。','那我也关，看今儿谁先断电算赢。']]:link[0]>=70?[['晚安，明见。','可我想听你亲口念，电话接起来，行吗？'],['今晚的梦分你一半。','那去哪找你？上回碰面的地方？'],['醒着吗？','本该睡了，看见你的名字，又舍不得闭眼。']]:[['晚安。','对方也敲来一句晚安，时间戳分秒不差。'],['窗外还有盏灯没灭。','刚掐了，你那头呢？'],['早歇。','等等，今儿那句没说完的，留明晚听。']])[(today()+i)%3]
 recordChat(i,'夜间消息',a,b)
 let msg='你　'+a+'\n'+nameAt(g,i+1)+'　'+b+'\n'+shiftLink(i,3,3,0)
 cityNote(msg,i);lobby();pop('晚安','<p>'+esc(msg)+'</p>'+cityButton('返回联系人','nightList()'))
}
function changeWall25(){
 if(!effort(1,0,true))return
 g.rose.wall=(g.rose.wall+1)%4;lobby();mobile()
}
function validDaily25(p){
 let v=p.city.daily,q=p.city.pending
 if(q?.incoming&&(!validNum(q.variant,2)||!strings([q.place,q.msg])||typeof q.high!=='boolean'||q.i===q.j))return false
 if(v===undefined)return true
 if(!v||!['energy','mood','clean'].every(k=>validNum(v[k],100))||!validNum(v.ward,3)||!validNum(v.ill,3)||v.ward&&v.ill)return false
 if(!['offset','knowledge','cook','absent'].every(k=>validNum(v[k],10000000))||typeof v.out!=='boolean'||typeof v.notice!=='string')return false
 let d=p.t+v.offset
 return seq(v.box,1000000)&&v.box.length===dishes25.length&&Array.isArray(v.night)&&v.night.every(n=>n==null||validNum(n,d))&&['excused','closed','beauty','discharge'].every(k=>v[k]==null||validNum(v[k],d))&&(!v.apply||validNum(v.apply.id,vacancies.length-1)&&validNum(v.apply.day,d+1))
}

// 以实际日历日计薪。上课和上班共享同一份日奖与周出勤计数。
function payWeek34(l,d=today()){
 const week=Math.ceil(d/7)
 if(l.pay34?.week!==week)l.pay34={week,days:0,last:0,closed:0}
 return l.pay34
}
const weeklyAmount34=days=>days*1000+(days===5?3000:0)
function awardShift34(l,study){
 const d=today(),w=payWeek34(l,d)
 if(w.last===d||w.closed||!isWeekday()||w.days>=5)return ''
 const title=study?'课堂奖学金':'上班随机奖金',amount=roll25(12,28)*100
 w.last=d;w.days++
 post(amount,title)
 return '\n'+title+' +'+money(amount)+' · 本周出勤 '+w.days+'/5\n周日预计发放 '+money(weeklyAmount34(w.days))
}
function settleWeek34(l,d){
 const w=payWeek34(l,d)
 if(d%7||w.closed)return
 w.closed=d
 if(!w.days)return
 const title='第 '+w.week+' 周奖金 · 出勤 '+w.days+' 天'+(w.days===5?'（含满勤奖）':''),amount=weeklyAmount34(w.days)
 post(amount,title);cityNote(title+' +'+money(amount))
}
function bonusPanel34(){
 const l=life(),w=payWeek34(l),sum=l.ledger.find(x=>x.day===today()&&['课堂奖学金','上班随机奖金'].includes(x.label))
 return '<section class="weekly34"><div class="row"><b>第 '+w.week+' 周 · '+w.days+' / 5 天</b><span>'+(w.closed?'本周已结算':'周日预计')+' '+money(weeklyAmount34(w.days))+'</span></div><progress aria-label="本周出勤" value="'+w.days+'" max="5"></progress>'+
 (sum?'<div>今天 · '+sum.label+' +'+money(sum.amount)+'</div>':'')+
 '<small>上班或全日制学生上课，每天随机奖励 ¥1,200–2,800，双重身份按工位打卡只计一次。每出勤一天累计 ¥1,000，满 5 天另加 ¥3,000，每周日自动到账。兼职另算。</small></section>'
}

