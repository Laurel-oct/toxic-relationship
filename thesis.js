// 青梧大学。导师独立于情感联系人，论文按日历日计时。
const topics31=[
 {
  title:'末班车与夜归动线',lead:'宁可多坐两站，也不在最近站台下车，图的是什么？',
  draft:[
   '搭上末班车记下站灯，几名西巷住户却齐刷刷坐过了站。',
   '摊开图才摸清近路得穿围挡，你把里程折成实测步时重绘。',
   '夜班店员回信说绕路是为了结伴走，你把原话压进图注，删掉武断定论。',
   '双线重走一遍，校完时刻表，尾张底图终于有了利落图例。'
  ],
  review:[
   ['摊开双线步时图','陈老师把图纸转过身：「同一人白昼也这么走？拉两档时段对比，结论才站得住。」'],
   ['拆解绕路动因','指着虚线讲完无灯巷，陈老师合稿：「把当事人的话置顶，读者才懂这张图咬在哪。」']
  ],
  tip:'挑熟站台，从昼夜差异起笔。'
 },{
  title:'旧书页边的批注接力',lead:'借阅同一册书的人，怎样在空白处续上对话？',
  draft:[
   '馆里翻出旧诗集，边角写着「不信」，隔三行另笔追问「为何」，你从此处落笔。',
   '给批注编序拆成提问、回应与独白，细看才发现有几行只是抄前页。',
   '理到第三十册，段尾最闹腾，你把两组匿名摘录并排塞进正文。',
   '逐页核码遮掉署字，结尾扣回首问，留出一整行空白。'
  ],
  review:[
   ['提请审阅分类','陈老师用铅笔在两行间画问号：「凭什么断定后句在答前句？写明判据。」'],
   ['呈报呼应笔迹','读到末组批注她笑了：「这组立得住，时序不明的单列即可。」']
  ],
  tip:'先挑三条确能对答的批注，不必全馆翻透。'
 },{
  title:'咖啡馆等位体感',lead:'同耗十分钟，为何有人觉得刚好，有人却想走？',
  draft:[
   '坐吧台记下单与出杯时点，客三度抬头盯机，你加列「问询频次」。',
   '店员把号写上小黑板，对照上周同档，时长相近但催单明显少。',
   '拆开堂食与外带重算，赶车客最计较均值，混表退入附录。',
   '末次回访拿到预估出杯条，画进流图补齐对策。'
  ],
  review:[
   ['呈报首周底账','陈老师圈出一行：「这位赶车吗？下次问一句，别只盯秒表。」'],
   ['汇报黑板前后差','点点两张拆表：「谁最吃这套看清了，结论只写这家即可。」']
  ],
  tip:'实测时长与体感分开建列，先跑一轮午高峰。'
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
 pop(advisor31()+' · 论文导师',cityButton('回到手机','mobile()')+meter('师生好感',mentorFavor32())+thesisStats31(l)+'<div class="letter"><small>青梧大学 · 文澜楼 306</small><p>'+ (l.graduated?'毕业快乐，定稿我会留存，记得给自己印一册。':q?'《'+q.title+'》'+(t.pct===100?'可归档了，别漏掉余下课时。':'进度如何？拎最近几页来，当面拆。'):'我是陈老师，先从身边想弄透的小事写起，题小但要立得住。')+'</p>'+reply+'</div>'+(l.graduated?'':cityButton('请教写作思路 · 0 点 · 体力 −2','ask31()',g.done||g.end!=null||t.pct===100)+cityButton('前往青梧大学 · 导师办公室','campus31()',!!resting()))+history)
}
function ask31(){
 const l=life(),t=l.paper
 if(!t||l.graduated||g.done||t.pct===100||!effort(2,0,true))return
 const a=t.topic<0?'把眼下困惑压成一句话，先别急着找底。':t.reports.length===2?'重读首尾，确认末段真回了开篇的问。':topics31[t.topic].tip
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
