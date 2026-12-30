// 青梧大学。导师独立于情感联系人，论文按日历日计时。
const topics31=[
 {
  title:'末班车与夜归路线',lead:'为什么有人宁愿多走两站，也不在最近的站台下车？',
  draft:[
   '你坐上最后一班公交，沿途记下每个站台的灯光。几名乘客明明住在西巷，却一起坐过了站。',
   '摊开地图，你才发现最近的那条巷子要穿过一段施工围挡。你把地图上的距离换成实际步行时间，重新画了路线。',
   '一位夜班店员回信说，她绕路是为了和同事一起走。你把这段话留在图表旁边，删掉了原先过于笃定的结论。',
   '你沿着两条路又走了一遍。校对完末班车时刻表，最后一张路线图也有了清楚的图例。'
  ],
  review:[
   ['展示两条步行路线','陈老师把图纸转向自己。「同一个人白天也这样走吗？找两个时段比较，结论会更扎实。」'],
   ['解释乘客为什么绕路','你指着图里的虚线，讲完那段没路灯的小巷。陈老师合上稿子。「把乘客自己的话放在开头，这样读者就知道这张图为什么重要。」']
  ],
  tip:'找一个你熟悉的站台，从白天和夜里的差别写起。'
 },{
  title:'旧书里的手写批注',lead:'借过同一本书的人，怎样在页边接续一段对话？',
  draft:[
   '你在校图书馆翻开一本旧诗集。有人在页边写下「不信」，隔了三行，另一种笔迹追问「为什么」。你决定从这两句话写起。',
   '你给批注编号，分成提问、回应和独白三组。原本以为是回应的几句话，仔细看才发现只是抄下了前一页的诗。',
   '整理到第三十本时，你发现最热闹的讨论往往发生在段落末尾。你在正文里并排放入两组匿名摘录。',
   '你逐页核对页码，遮掉书角的姓名。结尾又回到了开头的问句，这次你给它留了一整行空白。'
  ],
  review:[
   ['请导师看批注分类','陈老师用铅笔在两条批注之间画了个问号。「你怎么知道后一句在回答前一句？把判断依据写出来。」'],
   ['展示前后呼应的笔迹','陈老师读到最后一组批注，笑了一下。「这组特别好。那些看不出先后顺序的，单列出来就行。」']
  ],
  tip:'先挑三条能确定互相回应的批注，不用把整座图书馆都翻一遍。'
 },{
  title:'咖啡馆的等候体验',lead:'同样等十分钟，为什么有人觉得刚好，有人却想离开？',
  draft:[
   '你坐在吧台边记下点单和取杯时间。一位客人第三次抬头看向咖啡机时，你在表格里加了一栏「询问次数」。',
   '店员把排队号码写在小黑板上。你把这天和上周相同时段的记录排在一起，发现等待时长相近，催单声却少了。',
   '你把堂食和外带拆开重新计算，才看清最在意时间的是赶车的人。那张混在一起的平均数表被你移进附录。',
   '最后一次回访时，店员递来一张写着预计取杯时间的纸条。你把它画进流程图，补齐了改进建议。'
  ],
  review:[
   ['展示第一周的记录','陈老师把表格里的一行圈起来。「这位客人赶时间吗？下次记得问一句，别只盯着秒表。」'],
   ['汇报小黑板前后的变化','陈老师点了点两张分开的表。「现在能看出谁最需要这块黑板了。结论只写你观察到的这家店就好。」']
  ],
  tip:'把等了多久和觉得等了多久分成两列，先记录一次午高峰。'
 }
]
function newPaper31(){return {topic:-1,pct:0,writes:0,last:0,reports:[]}}
function validPaper31(l,day){
 const t=l.paper
 if(!t)return l.graduated===true
 if(!validNum(t.pct,100)||!validNum(t.writes,4)||!validNum(t.last,day)||!seq(t.reports,day)||t.reports.length>2)return false
 if(t.writes===0)return t.topic===-1&&!t.last&&!t.pct&&!t.reports.length&&!l.graduated
 if(!validNum(t.topic,topics31.length-1)||!t.last||t.last<t.writes||t.reports.some(d=>!d))return false
 if(t.reports.length===2&&t.reports[1]<t.reports[0]+3)return false
 return t.pct>=20&&t.pct<=80+10*t.reports.length&&(!l.graduated||t.pct===100&&t.reports.length===2&&l.studyXP>=100)
}
function mentorFavor32(){
 const t=life().paper
 return 40+t.writes*5+t.reports.length*15
}
function advisor31(){
 const names=['陈知微','陈书宁','陈予秋','陈望舒','陈怀远','陈清和']
 return names.find(n=>![g.me,g.him,...g.npc.map(r=>r[0])].includes(n))||'陈老师'
}
function canReport31(t){
 return t.reports.length<2&&t.pct>=(t.reports.length?65:20)&&(!t.reports.length||today()>=t.reports[0]+3)
}
function hint31(l=life()){
 const t=l.paper
 if(l.graduated)return '已毕业 · 论文已归档'
 if(t.topic<0)return '先选一个题目，写下你的第一个问题。'
 if(canReport31(t))return t.reports.length?'可到校进行第二次汇报':'可到校进行第一次汇报'
 if(t.reports.length===1&&t.pct>=65)return '第 '+(t.reports[0]+3)+' 天起可做第二次汇报'
 if(t.pct===100)return '论文已通过，继续上课积累学业经验。'
 if(t.last===today())return '今天已写作，明天再继续。'
 return t.reports.length<2?'继续写作，达到 '+(t.reports.length?65:20)+'% 可汇报。':'按导师意见完成定稿。'
}
function paperGain31(){
 const l=life(),d=daily()
 const attr=Math.floor((valueAt(2)+valueAt(7))/40)+Math.min(5,Math.floor(d.knowledge/20))
 const skill=Math.min(5,Math.floor((l.points[2]+l.points[1])/4))
 return {attr,skill,total:20+attr+skill}
}
function thesisStats31(l){
 const t=l.paper
 return '<section class="progress24 thesis31">'+[['学业经验',l.studyXP,100],['毕业论文',t.pct,100],['到校汇报',t.reports.length,2]].map(([s,n,max],i)=>'<div><label>'+s+'</label><progress aria-label="'+s+'" value="'+Math.min(n,max)+'" max="'+max+'"></progress><strong>'+(i===1?n+'%':n+' / '+max)+'</strong></div>').join('')+'<small>'+hint31(l)+'</small></section>'
}
function paperLink31(){
 const l=life()
 return l.paper&&!l.graduated?cityButton('青梧大学 · 毕业论文 '+l.paper.pct+'%'+(canReport31(l.paper)?' · 可汇报':''),'campus31()'):''
}
function mentorCard31(){
 const l=life(),t=l.paper
 if(!t)return ''
 return '<button onclick="wxContactProfile(\'fx:TE01\')">'+(typeof wxPersonAvatar==='function'?wxPersonAvatar('陈知微'):'<span class="stamp31">陈</span>')+'<span><b>'+advisor31()+' · 论文导师</b><small>'+hint31(l)+'</small></span>'+(!l.graduated&&canReport31(t)?'<em>汇报</em>':'')+'</button>'
}
function mentor31(reply=''){
 const l=life(),t=l.paper
 if(!t)return
 if(town().pending)return encounter()
 const q=topics31[t.topic]
 let history=t.reports.map((day,k)=>'<div class="letter"><small>第 '+day+' 天 · 青梧大学 · 第 '+(k+1)+' 次汇报</small><p class="mine">'+q.review[k][0]+'</p><p>'+q.review[k][1]+'</p></div>').reverse().join('')
 pop(advisor31()+' · 论文导师',cityButton('回到手机','mobile()')+meter('师生好感',mentorFavor32())+thesisStats31(l)+'<div class="letter"><small>青梧大学 · 文澜楼 306</small><p>'+ (l.graduated?'恭喜毕业。那份定稿我会留着，记得也给自己印一本。':q?'《'+q.title+'》'+(t.pct===100?'已经可以归档了，别忘了把剩下的课上完。':'进展得怎么样了？带着最近写的几页来找我，我们当面聊。'):'我是陈老师。先从你身边一件想弄明白的小事写起。题目不用大，能说清楚就很好。')+'</p>'+reply+'</div>'+(l.graduated?'':cityButton('请教写作思路 · 0 点 · 体力 −2','ask31()',g.done||g.end!=null||t.pct===100)+cityButton('前往青梧大学 · 导师办公室','campus31()',!!resting()))+history)
}
function ask31(){
 const l=life(),t=l.paper
 if(!t||l.graduated||g.done||t.pct===100||!effort(2,0,true))return
 const a=t.topic<0?'把你最近遇到的一个疑问写成一句话，先别急着找答案。':t.reports.length===2?'读一遍开头和结尾，确认最后一段回答了最初的问题。':topics31[t.topic].tip
 cityNote('导师建议 · '+a);lobby();mentor31('<p class="mine">老师，我该从哪里下笔？</p><p>'+a+'</p>')
}
function campus31(home=false){
 const l=life(),t=l.paper
 if(!t||l.graduated)return
 if(town().pending)return encounter()
 if(resting())return hospital()
 const q=topics31[t.topic],gain=paperGain31(),n=t.reports.length
 const locked=g.done||g.end!=null||g.ap<1
 const inc=Math.min(gain.total,80+n*10-t.pct)
 const canWrite=!locked&&t.last!==today()&&inc>0
 const note='<small>每次基础 20%。智慧、意志、学识再加 '+gain.attr+'%，研究、表达技能再加 '+gain.skill+'%。每天写一次，留出两次汇报各 10%。</small>'
 let writing=q?'<h3>《'+q.title+'》</h3><p>'+q.lead+'</p>'+(inc>0?cityButton(t.last===today()?'今日已写作':'继续写作 · +'+inc+'% · 1 点 · 体力 −4 · 心情 +'+Math.min(1,100-daily().mood)+' · 导师好感 +5','write31('+t.topic+','+home+')',!canWrite):''):'<h3>选题并动笔</h3><small>任选一题，点选即开始写作并确定选题。各题难度相同。</small>'+topics31.map((topic,i)=>'<div class="listing24"><b>'+topic.title+'</b><p>'+topic.lead+'</p>'+cityButton('选定并写作 · +'+inc+'% · 1 点 · 体力 −4 · 心情 +'+Math.min(1,100-daily().mood)+' · 导师好感 +5','write31('+i+','+home+')',!canWrite)+'</div>').join('')
 let report=home?cityButton('去青梧大学汇报','campus31()'):'<h3>文澜楼 306 · '+advisor31()+'</h3><small>完成 20% 和 65% 时各汇报一次，至少相隔 3 天。周末也可见面，晚几天不扣分。</small>'+(n===2?'<p>两次汇报均已完成。</p>':cityButton(canReport31(t)?q.review[n][0]+' · 汇报 +10% · 1 点 · 体力 −3 · 心情 +'+Math.min(2,100-daily().mood)+' · 导师好感 +15':'第 '+(n+1)+' 次汇报 · '+(n===1&&t.pct>=65?'第 '+(t.reports[0]+3)+' 天开放':'需完成 '+(n===1?65:20)+'%'),'reportThesis31()',locked||!canReport31(t)))
 pop(home?'书房 · 毕业论文':'青梧大学 · 毕业论文',thesisStats31(l)+'<small>剩余行动点 '+g.ap+' / 5'+(!g.ap?' · 今天的行动点已用完':'')+'</small>'+(home?'':shiftButtons29())+report+writing+note+cityButton('联系导师','mentor31()')+cityButton(home?'返回书房':'返回地图',home?'room25(2)':'cityMap()'))
}
function paperReceipt31(title,body,home=false){
 const l=life(),done=graduate31(g,l)
 const message=body+(done?'\n\n'+daily().notice:'\n\n'+hint31(l))
 cityNote(title+' · '+message);lobby()
 pop(done?'毕业通知':title,'<p>'+esc(message)+'</p>'+thesisStats31(l)+cityButton(done?'查看学业与职业':'回到论文',done?'career()':'campus31('+home+')')+cityButton('回到大厅','modal.close()'))
}
function paperLocked31(l){
 return !l.paper||l.graduated||g.done||g.end!=null||!g.ap||resting()||town().pending
}
function write31(topic,home=false){
 const l=life(),t=l.paper
 if(paperLocked31(l)||!validNum(topic,topics31.length-1)||t.topic>=0&&t.topic!==topic||t.last===today()||t.writes>=4)return
 const inc=Math.min(paperGain31().total,80+10*t.reports.length-t.pct)
 if(inc<=0||!effort(4,1))return
 g.ap--;t.topic=topic;t.last=today();t.pct+=inc
 const q=topics31[topic],text=q.draft[t.writes++]
 paperReceipt31('《'+q.title+'》',text+'\n论文 +'+inc+'% · 行动点 −1 · 体力 −4 · 心情 +1 · 导师好感 +5',home)
}
function reportThesis31(){
 const l=life(),t=l.paper
 if(paperLocked31(l)||!canReport31(t)||!effort(3,2))return
 const n=t.reports.length,q=topics31[t.topic]
 g.ap--;t.reports.push(today());t.pct+=10
 paperReceipt31('青梧大学 · 第 '+(n+1)+' 次汇报',q.review[n][1]+'\n论文 +10% · 行动点 −1 · 体力 −3 · 心情 +2 · 导师好感 +15')
}
