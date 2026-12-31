// 雾川 · 职业阶梯。金额为元，区间两端均可达到。
const jobs25=['实习生','助理','专员','资深专员','项目负责人','部门主管','部门经理','部门总监','副总裁','总裁','董事长']
const allowance30=6000,internPay30=3000,internXP30=5
const monthly25=[internPay30,6000,8000,10000,15000,20000,30000,50000,60000,80000,90000]
const reductions25=[0,500,800,1000,2000,3000,4000,6000,7000,9000,10000]
const yearly25=[10000,30000,50000,70000,200000,300000,400000,450000,500000,700000,1000000]
const lower25=[3000,8000,15000,25000,60000,100000,140000,175000,200000,300000,500000]
const awards25=[0,0,0,0,5000,8000,12000,16000,20000,25000,30000]
// 房产、车辆、可用资金、心腹人数、最低忠诚度
const gates25=[null,null,null,null,[1,1,5000,1,35],[1,1,15000,2,40],[2,2,30000,2,50],[2,3,60000,3,60],[3,3,100000,4,70],[4,4,200000,5,76],[5,4,350000,5,81]]
const growth25=[0,60,120,200,400,600,1000,1600,2400,3500,5000]
const marks25=[0,70,73,76,79,82,85,88,91,94,97]
const training25=[0,30,55,85,125,170,240,330,460,620,800]
const coworkers25=[
 ['林知夏','项目协调','她收起被退回的进度表。你陪她把每一项改动追溯到提出需求的人，第二天她主动带来了会议记录。','她盯着任务清单看了几秒。「你肯让我自己做决定？」'],
 ['许闻','财务分析','他把两张对不上账的表放在一起。你圈出一笔重复报销，他终于笑了。「欠你一杯。」','汇报时你把话筒交给他。他第一次当着所有人的面，反驳了预算假设。'],
 ['周霁','客户经理','电梯里她接完电话，偏过头揉眼睛。你没有追问，把下一场会议挪后了十分钟。','新客户坚持要你到场。你直接把主持席让给她，自己在后排记了整页笔记。'],
 ['孟迟','技术支持','你陪他等到最后一台设备通过测试。天色已经亮了，他把备用钥匙也留给你一把。','他提出暂停上线。你签下延期说明，把质疑留给了自己。'],
 ['闻溪','品牌策划','她删掉的初稿被你从废纸篓里捡了回来。你指着其中一行，说这才是你记得的句子。','你把署名改回她一个人。她来确认两遍，第二遍手里多了一份下一季的提案。'],
 ['宋予安','人事专员','一场面试结束后，你们留下来争论了很久。她第一次坦白自己当年也曾被相同的问题难住。','你请她独立设计新人培训。散会以后，她发来一条只有你能看懂的消息。']
]
const shiftGain29=5
const degrees29=['本科','硕士','博士']
const degreeXP29=[50,55,60]
const degreeRank84=[1,3,4] // 本科助理/硕士资深专员/博士项目负责人
const degreeJobXP84=[60,300,500]
const degreeOptions29=['按身份识别',...degrees29.map((s,i)=>s+' · '+degreeXP29[i]+' 点')]
function educationField29(i){return field('edu'+i,'学历 / 在读学段','',degreeOptions29)}
function degree29(job,choice){
 const selected=degreeOptions29.indexOf(choice)-1
 if(selected>=0)return selected
 if(/副教授|讲师|博士|博研|博[一二三四五1-5]|Ph\.?D/i.test(job))return 2
 if(/助教|硕士|研究生|研[一二三四1-4]|MBA/i.test(job))return 1
 return 0
}
const gradNeed31=[100,100,100]
function requirements31(){return '本科、硕士、博士均为 100 点，另需完成毕业论文和两次到校汇报'}
function schoolPanel31(){
 const l=life(),left=Math.max(0,gradNeed31[l.edu[0]]-l.studyXP)
 const t86=typeof teacher86Of==='function'?teacher86Of(g.job):null
 const state=t86&&!daily().out?'全职教师':l.fullTime?'全职':daily().out?'待业':l.student?'尚未入职':'实习'
 const info=t86&&!daily().out?'授课与做课题，工作日授课出勤涨职场经验与事业圈声望，月薪按职级结算。'+(/小学老师|中学老师/.test(g.job)?'':'导师陈知微是你的同事。'):l.graduated?(l.fullTime?'已签订全职合同':daily().out?'可在手机招聘中申请按学历定级全职。':'可继续实习，岗位考核达标后申请按学历定级全职。'):(left?'学业经验还差 '+left+' 点，约 '+Math.ceil(left/shiftGain29)+' 次课。':'学业经验已达标。')+'论文 '+l.paper.pct+'% · 汇报 '+l.paper.reports.length+'/2。'
 return '<section class="note"><b>'+degrees29[l.edu[0]]+' · '+(l.graduated?'已毕业':'在读')+'　'+state+'</b><br><small>'+info+'</small>'+paperLink31()+'</section>'
}
function graduate31(p,l){
 if(l.graduated||l.studyXP<gradNeed31[l.edu[0]]||l.paper?.pct!==100||l.paper.reports.length!==2)return false
 l.graduated=true;l.dual=false;p.city.students[0]=false
 const v=daily(p)
 if(l.student){
  l.student=false;v.out=true;l.attend=false
  p.job=degrees29[l.edu[0]]+'毕业生'
 }
 v.notice=degrees29[l.edu[0]]+'毕业 · 学业经验 '+l.studyXP+'，论文通过，两次导师汇报已完成。'+(v.out?'可在手机招聘中申请按学历定级全职。':'仍为实习生。可在学业与职业中查看全职考核。')
 return true
}
function migrate31(p,l){
 migrate30(p,l)
 if(l.edition>=31)return
 const out=!!p.city.daily?.out
 if(l.student||out)l.rank=0
 if(l.student){l.primaryStudent=true;l.entry=0;l.dormClosed=false}
 l.fullTime=!out&&!l.student&&l.rank>=1
 l.graduated=l.fullTime||!l.primaryStudent||!!l.dormClosed
 if(l.graduated){
  l.primaryStudent=false;l.dual=false;p.city.students[0]=false
  if(out)l.entry=1
 }
 if(!l.graduated)l.paper=newPaper31()
 else delete l.paper
 l.edition=31
}
function migrate30(p,l){
 migrate29(p,l)
 if(l.edition===29)l.edition=30
}
function migrate29(p,l){
 migrate27(p,l)
 if(l.edition>=29)return
 l.edu=[p.job,p.role,...p.npc.map(n=>n[1])].map((job,i)=>degree29(job,p.schoolChoices?.[i]))
 l.studyXP+=degreeXP29[l.edu[0]]
 if(!l.student&&p.t<=1){const dr=degreeRank84[l.edu[0]];l.rank=Math.max(l.rank,dr);l.entry=dr;l.xp=Math.max(l.xp,degreeJobXP84[l.edu[0]]);l.fullTime=true;l.graduated=true}
 l.classDay=l.student&&l.attend&&l.last===p.t?p.t+(p.city.daily?.offset||0):0
 l.edition=29
}
function educationPreview29(){
 return '<h3 class="line">初始学业经验</h3><div class="record26"><div><span>'+esc(nameAt(g,0))+'</span><b>'+degrees29[life().edu[0]]+' · '+degreeXP29[life().edu[0]]+'</b></div></div><small>学历只记录主控，在读按当前学段计算。其他人没有学历字段，学生身份按年龄对应学段运行（本科 18–22、硕士 23–26、博士 27–30）；校园也可当老师（助教 23–30 硕士、辅导员 24–35、讲师 28–42 博士、副教授 35–50、小学/中学老师 25–35 本科以上），校园年龄 18–50。</small>'
}
const teamDegree29=[0,1,0,1,0,0]
const partTimeXP26=5
function dormEligible27(l){
 return !!l.primaryStudent&&!l.dormClosed&&(l.student||l.rank===0)
}
function migrate27(p,l){
 migrate26(p,l)
 if(l.edition<27){
  l.dormClosed=false
 }
 if(l.edition<28)l.edition=28
 // 退宿后即使暂时失业、重新实习，也保留原租约。自有住房期间只记录售房后的住所。
 if(!l.student&&l.rank>=1)l.dormClosed=true
 if(l.rent===0&&!dormEligible27(l))l.rent=1
}
function migrate26(p,l){
 migrate25(p,l)
 if(l.edition>=26)return
 // V25 学生的 xp 只记录上课，转入独立学业栏。
 l.studyXP=l.student?l.xp:0
 if(l.student)l.xp=0
 l.jobCredit=0
 l.edition=26
}
function migrate25(p,l){
 if(l.edition>=25)return
 let prior=!!p.t&&l.last>0
 if(prior&&p.city.clash)delete p.city.clash
 l.primaryStudent=!!(l.student||/学生|在读|本科生|研究生|博士生|[大研博][一二三四五]/.test(p.job||'')||l.dual)
 l.entry=l.primaryStudent?0:1
 l.rank=prior?([l.entry,3,4,4,7,8,9][l.rank]??l.entry):l.entry
 l.rent=l.primaryStudent?0:1
 l.team=coworkers25.map(()=>[15,10,0])
 l.items=[0,0,0,0,0,0]
 l.performance=100
 l.edition=25
}
function validTower25(l){
 if(!l?.edition)return true
 return (l.edition===25||(l.edition===26||(l.edition===27||l.edition===28||l.edition===29||l.edition===30||l.edition===31)&&typeof l.dormClosed==="boolean")&&validNum(l.studyXP,1000060)&&validNum(l.jobCredit,5000000))&&validNum(l.entry,1)&&validNum(l.rent,2)&&validNum(l.performance,100)&&Array.isArray(l.team)&&l.team.length===6&&l.team.every(a=>Array.isArray(a)&&a.length===3&&validNum(a[0],100)&&validNum(a[1],100)&&validNum(a[2],10000000))&&seq(l.items,10000000)&&l.items.length===6&&(l.ready==null||validNum(l.ready,5))&&(l.found==null||Array.isArray(l.found)&&l.found.every(k=>k==null||validNum(k,10000000)))
}
function jobTitle(r=life().rank){
 if(daily().out)return '待业'
 if(life().student)return '在校生'
 const t86=r===life().rank&&typeof teacher86Of==='function'?teacher86Of(g.job):null
 if(t86)return t86[0]
 const art=assignment().includes('工作室')
 if(r===8)return /财务|金融|造价|审计/.test(g.job)?'CFO · 财务负责人':/工程|技术|研发|数据/.test(g.job)?'CTO · 技术负责人':/人事|人力/.test(g.job)?'CHO · 人力负责人':/运营|销售|行政/.test(g.job)?'COO · 运营负责人':art?'创意副总裁':'副总裁'
 if(r===9)return 'CEO · 总裁'
 return (art?['实习生','创作助理','创作专员','资深专员','项目负责人','工作室主管','工作室经理','创意总监']:jobs25)[r]||jobs25[r]
}
function compensation25(r,annual=false){
 let l=life(),max=(annual?yearly25:monthly25)[r],delta=(annual?lower25:reductions25)[r]
 return max-Math.round(delta*(100-l.performance)/100)
}
function studentIntern30(){
 const l=life()
 return l.primaryStudent&&!l.student&&!daily().out&&l.rank===0
}
function stipend30(){return [['生活费',allowance30],['实习工资',internPay30]]}
function income30(){
 const l=life()
 if(studentIntern30())return stipend30()
 if(l.student||daily().out&&l.primaryStudent)return [['生活费',allowance30]]
 return daily().out?[]:[['工资',compensation25(l.rank)]]
}
function pay(){return income30().reduce((sum,entry)=>sum+entry[1],0)}
function incomeLine30(rows=income30()){
 if(!rows.length)return '待业期间暂停发薪'
 const parts=rows.map(([s,n])=>(s==='工资'?'月薪':s)+' '+money(n)).join(' ＋ ')
 return parts+(rows.length>1?' · 每月合计 '+money(rows.reduce((a,r)=>a+r[1],0)):'')
}
function internTerms30(){
 return '实习录用时职场经验 +'+internXP30+'，工位出勤每次 +'+shiftGain29+'。'+incomeLine30(stipend30())+'。未毕业只能实习，毕业并转全职后才能成为助理。晋升助理后改领岗位工资，停止发放生活费和实习工资。'
}
function bonusPay(l){
 let d=today(),r=l.rank
 if(l.student||daily().out||d%30||l.rewarded===d)return
 l.rewarded=d
 if(awards25[r]){post(awards25[r],'管理层月末奖金');cityNote('月末奖金 +'+money(awards25[r]))}
 if(!(d%360)){let y=compensation25(r,true);post(y,'年终奖金');cityNote('年终奖金 +'+money(y))}
}
function rent25(){return life().flat?0:[0,1000,3000][life().rent]}
function leaseTitle(){return ['青梧 · 学生公寓','云栖 · 一居室','临江 · 高端小区'][life().rent]}
function homeBoost(){return rent25()===3000?3:0}
function rentMenu(){
 let l=life()
 if(l.flat)return myPlace()
 pop('雾川租住','<p>当前居所　'+leaseTitle()+' · 月租 '+money(rent25())+'</p><small>达到助理后须退宿。无自有住房时，从下一个发薪日起按月收租。换房即时生效，按结算时的居所收取。购房后停租。高端小区居住期间九项属性各 +3，上限 100，不计入永久晋升条件。</small>'+['学生公寓 · 免租','一居室 · ¥1,000 / 月','高端小区 · ¥3,000 / 月'].map((s,j)=>!j&&!dormEligible27(l)?'':cityButton(s,'move25('+j+')',l.rent===j||g.done)).join('')+cityButton('返回住处','myPlace()'))
}
function move25(j){
 let l=life()
 if(l.flat||g.done||!validNum(j,2)||!j&&!dormEligible27(l)||j===l.rent||!effort(3))return
 l.rent=j;cityNote('搬到'+leaseTitle()+' · 月租 '+money(rent25()));lobby();myPlace()
}
function step25(r){
 let index=Math.max(0,r-life().entry)
 return [growth25[index],marks25[index],training25[index]].map((a,j)=>r===10?[5000,97,800][j]:a)
}
function trusted25(min=0){return life().team.filter(([f,t])=>f>=60&&t>=min).length}
function promotion(){
 let l=life(),dr=degreeRank84[l.edu?.[0]??0]
 if(l.graduated&&!l.student&&!daily().out&&l.rank<dr)return{rows:[['学历定级',degrees29[l.edu[0]],degrees29[l.edu[0]]]],r:dr,ready:true,ok:true,salary:compensation25(dr)}
 let r=l.rank+1
 if(l.student||daily().out||r>10)return null
 let [xp,a,b]=step25(r),s=promoStats(),rows=[['职场经验',l.xp,xp],...s.map(i=>[skills[i],permanent(i),a]),['技能合计',s.reduce((n,i)=>n+l.points[i],0),b]]
 if(r>=4){
 let [flat,car,cash,n,min]=gates25[r]
 rows.push(['房产星级',assetIndex('flat'),flat],['车辆星级',assetIndex('car'),car],['可用资金',balance(),cash],['达标心腹',trusted25(min),n])
 }
 const ready=rows.every(x=>x[1]>=x[2])
 return {rows,r,ready,ok:ready&&l.graduated&&(r===1||l.fullTime),salary:compensation25(r)}
}
function careerTable25(){
 let l=life()
 return '<details><summary>全部职级 · 收入区间与晋升要求</summary><p>绩效 '+l.performance+' / 100。缺勤每次 −10，出勤 +1，汇报 +4。实习工资固定。正式岗位工资及各级年终奖按结算时的绩效计算。</p>'+jobs25.map((_,r)=>{
 let [xp,a,b]=step25(r),t=gates25[r]
 return '<div class="note"><b>'+jobTitle(r)+'</b>　出勤 1 点 · 职场经验 +'+shiftGain29+'<br>'+(r===0?incomeLine30(stipend30()):'月薪 '+money(monthly25[r]-reductions25[r])+' – '+money(monthly25[r]))+'　月奖 '+money(awards25[r])+'<br>年奖 '+money(yearly25[r]-lower25[r])+' – '+money(yearly25[r])+(r>l.entry?'<br>经验 '+xp+' · 双属性各 '+a+' · 技能合计 '+b:'')+(t?'<br>房 '+t[0]+' 星 · 车 '+t[1]+' 星 · 资金 '+money(t[2])+'<br>心腹 '+t[3]+' 人 · 每人忠诚 ≥ '+t[4]:'')+'</div>'
 }).join('')+'</details>'
}
function promotionView(){
 let l=life(),x=promotion()
 if(l.student)return '<p>可在手机招聘中申请实习。'+internTerms30()+'</p>'+cityButton('申请实习','hiring()')
 let body='<small>直属汇报对象 · '+(l.rank===10?'董事会':jobTitle(l.rank+1))+'　绩效 '+l.performance+' / 100</small><div class="shelf24">'+cityButton('工作汇报','report25()',g.done||!l.attend||l.report===today()||!g.ap)+cityButton('职场心腹 '+trusted25(),'team25()')+cityButton('薪资流水','walletCity()')+'</div><small>打卡后可向上级汇报 · 1 点 · 经验 +12 · 绩效 +4</small>'
 if(!x)return body+'<h3>已任董事长</h3>'+careerTable25()
 let t=gates25[x.r]
 return body+(studentIntern30()?'<p>升到助理后，实习工资和生活费停止发放，改领定级月薪。无自有住房须按月付租。</p>':'')+'<section class="progress24"><b>下一级 · '+jobTitle(x.r)+'</b><small>预计月薪 '+money(x.salary)+'</small>'+x.rows.map(([s,v,n])=>'<div><label>'+s+'</label><progress max="'+n+'" value="'+Math.max(0,Math.min(n,v))+'"></progress><strong>'+v+' / '+n+'</strong></div>').join('')+cityButton(!l.graduated?'未毕业 · 暂不能转全职':!x.ok?'尚未达到条件':x.r===1?'申请按学历定级全职':'申请晋升','promote()',!x.ok||g.done)+'<small>考核永久属性。技能为 '+promoStats().map(i=>techniques[i]).join(' + ')+'。'+(t?'心腹好感 ≥ 60 且每人忠诚 ≥ '+t[4]+'。资金只考核余额。':'')+'</small></section>'+careerTable25()
}
function report25(){
 let l=life()
 if(!l.attend||l.report===today()||!g.ap||g.done||l.student||daily().out||!effort(6,-1))return
 g.ap--;l.report=today();l.xp+=12;l.performance=limit100(l.performance+4)
 let boss=l.rank===10?'董事会':jobTitle(l.rank+1)
 let msg='向'+boss+'汇报 · '+pick(['你把问题清单按影响重新排序，争取到了额外的人手。','你展示了两版方案的差异，会议当场敲定了交付日期。','你在预算表上圈出一项隐藏成本。对方合上了准备退回的文件。'])+'\n职场经验 +12 · 绩效 '+l.performance
 cityNote(msg);lobby();pop('工作汇报','<p>'+msg+'</p>'+cityButton('回到职业','career()'))
}
function team25(){
 let l=life()
 if(l.student||daily().out||resting())return
 pop('职场关系 · 心腹 '+trusted25()+' 人','<p>好感达到 60 成为心腹。每人每天可互动一次，每次 1 点、体力 −5。晋升时逐人考核忠诚。</p>'+l.team.map(([f,t,last],i)=>{
 let [name,job]=coworkers25[i],lock=g.done||!g.ap||last===today()
 return '<section class="listing24"><b>'+name+'　'+job+(f>=60?' · 心腹':'')+'</b><br><small>'+degrees29[teamDegree29[i]]+' · 学业经验 '+degreeXP29[teamDegree29[i]]+'</small>'+meter('好感',f)+meter('忠诚',t)+cityButton('协助复盘 · 好感 +'+Math.min(12,100-f)+' / 忠诚 +'+Math.min(5,100-t),'bond25('+i+',0)',lock)+cityButton('委以重任 · 好感 +'+Math.min(5,100-f)+' / 忠诚 +'+Math.min(14,100-t),'bond25('+i+',1)',lock||f<40)+'</section>'
 }).join('')+cityButton('返回职业','career()'))
}
function bond25(i,k){
 let l=life(),r=l.team[i]
 if(!r||l.student||daily().out||g.done||!g.ap||r[2]===today()||k&&r[0]<40||!effort(5,1))return
 g.ap--;r[2]=today();r[0]=limit100(r[0]+(k?5:12));r[1]=limit100(r[1]+(k?14:5))
 let msg=coworkers25[i][k+2]+'\n好感 '+r[0]+' · 忠诚 '+r[1]+(r[0]>=60?' · 心腹':'')
 cityNote(coworkers25[i][0]+' · '+msg);lobby();pop(coworkers25[i][0],'<p>'+msg+'</p>'+cityButton('返回职场关系','team25()'))
}
function wages25(){
 let l=life()
 return '<p>'+((daily().out&&!l.primaryStudent)?'待业期间暂停发薪。':incomeLine30()+'　下期第 '+(31+30*l.paid)+' 天')+'<br>'+assetName('flat')+' · 月租 '+money(rent25())+'<br>'+assetName('car')+'</p>'+(l.student||daily().out?'':'<p>月末奖金 '+money(awards25[l.rank])+' · 预计年终奖 '+money(compensation25(l.rank,true))+'</p>')
}
const gifts25=[
 ['留声卡片',1800,'好感 +3','你按下卡片的开关，一小段没唱准的旋律漏了出来。对方居然能接上后半段。',3,0,0],
 ['琥珀香片',3200,'暧昧 +4','你递过去一枚纸封。拆开的时候，那人忽然笑了。「上次你走了以后，围巾上就是这个味道。」',0,4,0],
 ['双人胶卷',6800,'好感 +4 · 暧昧 +3','最后一格底片用来自拍。快门响起的瞬间，你才发现取景框里的人一直在看你。',4,3,0],
 ['手写和解笺',4200,'醋意 −8','一张纸只有三行字。对方却反复读了很久，把它沿着折痕细细叠好，放进了贴身口袋。',0,0,-8],
 ['双人剧票',9900,'好感 +5 · 暧昧 +4','两张连座票递出去，只收回了一张。「这一张你自己留着。别让别人坐我的位置。」',5,4,0],
 ['银色怀表',15800,'好感 +6 · 醋意 −5','你把表针调到第一次见面的时刻。对方低头拨快两分钟。「那时你才看见我，其实我早到了。」',6,0,-5]
]
function itemShop25(){
 pop('私会礼物','<p>余额 '+money(balance())+' · 在背包中选定一件，下次私会时自动使用。</p>'+gifts25.map(([name,fee,desc],i)=>cityButton(name+' · '+money(fee)+'　'+desc,'purchase25('+i+')',balance()<fee||g.end!=null)).join('')+cityButton('前往背包','bag()'))
}
function purchase25(i){
 let [s,f]=gifts25[i]
 if(balance()<f||!effort(2,0,true))return
 post(-f,s);life().items[i]++;cityNote('购得'+s);lobby();bag('购得'+s)
}
function items25(){
 let l=life()
 return '<h3>私会礼物</h3><small>选中一件，下次私会自动使用。再次点击可取消。</small>'+l.items.map((n,i)=>n?cityButton((l.ready===i?'✓ 已选 · ':'')+gifts25[i][0]+' × '+n+'　'+gifts25[i][2],'select25('+i+')'):'').join('')+cityButton('购买私会礼物','itemShop25()')+'<h3>便当</h3>'
}
function select25(i){
 let l=life()
 if(!l.items[i]||town().pending||g.end!=null)return
 if(l.ready===i)delete l.ready
 else l.ready=i
 lobby();bag()
}
function share25(i){
 let l=life(),k=l.ready
 if(k==null||!l.items[k])return ''
 delete l.ready;l.items[k]--
 let [s,,,txt,a,b,c]=gifts25[k]
 return '\n'+s+' · '+txt+'\n'+shiftLink(i,a,b,c)
}
const finds25=['你把夹在旧书里的借书证还给管理员，收到一份谢礼。','你替一位访客找到了正确的会议室，她送来一枚小纸袋。','花房今天刚好开放认养，园丁送你一份纪念品。','你猜中了手冲咖啡的产地，店长从抽屉里挑出一份奖品。','一张电影票上印着星标。检票员笑着让你去柜台领奖。','你帮忙在最后一排找回一只耳钉，失主执意回赠一份小礼物。','一封写给第一百位来客的信正在等你。','江边的摄影师请你帮忙扶住反光板，临走时送来一件谢礼。','你认出了试听机里的前奏，店员把猜歌奖品递给你。','电梯里遇见搬家的邻居，帮忙按住门后，你收到一份临别赠礼。','值班室里有人替你留了一份周年纪念品。','门厅正在举行公益义卖，你认出了展板上的老街，抽中一份礼物。','商场开出今日首张幸运小票，柜台通知你领奖。','礼宾员递过来一张烫金信封，里面藏着会员日礼物。','布告栏边，你帮人贴好卷起的海报，收到一份志愿者礼物。','你认出了活动日历上的一处日期错误，主办方寄来了谢礼。','你帮策展人把走散的两位来客带回队伍，拿到了纪念礼。']
function find25(d){
 let l=life(),f=l.found??=[]
 if(g.done||town().pending||resting()||f[d]===today()||d===13&&l.rank<4||d<9&&hours(d))return ''
 f[d]=today()
 let msg=''
 if(Math.random()<.28){
 let j=roll25(0,5);l.items[j]++
 msg=finds25[d]+' 获得「'+gifts25[j][0]+'」×1，已放入背包。'
 cityNote(msg)
 }
 try{save(0,g)}catch{}
 return msg?'<div class="note"><b>偶然的收获</b><p>'+msg+'</p></div>':''
}
function mapGo25(d){
 let note=find25(d)
 ;[myPlace,career,hospital,shop,salon,jobsBoard,agenda,bag][d-9]()
 if(note)$('modal').insertAdjacentHTML('afterbegin',note)
}
