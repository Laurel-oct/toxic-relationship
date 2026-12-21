const limit100=x=>Math.max(0,Math.min(100,x))
function preparePeople(p){
 if(!p.people)p.people=p.npc.map(a=>[a[5]==='喜欢你'?55:25,a[5]==='喜欢他'?55:25,0])
 if(p.n&&(!Number.isInteger(p.nid)||!p.npc[p.nid]))p.nid=p.npc.findIndex(a=>JSON.stringify(a)===JSON.stringify(p.n))
}
function values(p){return [...p.v,p.h,p.a,...p.people.flat()]}
function nameAt(p,i){return [p.me,p.him,...p.npc.map(n=>n[0])][i]}
const npcLabels=['对你的好感','对他的好感','介入程度']
function dataNames(p){
 return [p.me+' · 执着',p.me+' · 不安','共同伤害','真实暴露','嫉妒浓度',p.him+' · 心动',p.him+' · 不安',...p.npc.flatMap(a=>npcLabels.map(n=>a[0]+' · '+n))]
}
function difference(a,b){return b.map((x,i)=>x-a[i])}
function badges(ds,p=g){
 const names=dataNames(p)
 return '<div class="changes">'+ds.map((x,i)=>x&&names[i]?'<span class="'+(x>0?'plus':'minus')+'">'+esc(names[i])+' '+(x>0?'+':'')+esc(x)+'</span>':'').join('')+'</div>'
}
function meter(n,v,max=100){
 return '<div class="meter"><div class="row">'+esc(n)+'<strong>'+esc(v)+' / '+max+'</strong></div><div class="bar"><div style="width:'+Math.min(100,Math.max(0,Number(v)*100/max))+'%"></div></div></div>'
}
function popFaces(){pop("更换女主形象",faces(true))}
function playerSummary26(){
 const l=life(),v=daily(),x=promotion(),pair=x?promoStats():[]
 const rows=(names,values,kind)=>names.map((n,i)=>{
  let base=kind==='attr'&&i<skills.length?permanent(i):null
  let detail=base!==null&&base!==values[i]?'<small>永久 '+base+'</small>':''
  return '<div'+(kind&&pair.includes(i)?' class="key26"':'')+'><span>'+esc(n)+'</span><b>'+esc(values[i])+detail+'</b></div>'
 }).join('')
 let body='<h3 class="line">属性与技能汇总</h3><div class="sheet26"><section><h4>个人属性</h4>'+rows([...skills,'学识'],[...skills.map((_,i)=>valueAt(i)),v.knowledge],'attr')+'</section><section><h4>技能点数</h4>'+rows([...techniques,'烹饪'],[...l.points,v.cook],'skill')+'</section></div>'
 body+='<small>属性显示当前值，含穿搭与居所加成。晋升只看永久值。'+(x?'粉色标记为下一级考核项。':'')+'</small>'
 body+='<h3 class="line">学业与职业 · '+esc(jobTitle())+'</h3><div class="record26">'+rows(['学历 / 学段','学业经验','职场经验','打工次数',...(!l.student&&!v.out?['绩效','心腹人数','连续缺勤']:[])],[degrees29[l.edu[0]],l.studyXP,l.xp,l.work,l.performance,trusted25(),v.absent])+'</div>'
 if(x){
  let brief=x.rows.map(([n,a,b],i)=>'<div><span>'+esc(i===3?pair.map(k=>techniques[k]).join('＋'):n)+'</span><b>'+a+' / '+b+'</b><small>'+(a>=b?'已达标':'还差 '+(b-a))+'</small></div>').join('')
  body+='<h3 class="line">晋升至'+esc(jobTitle(x.r))+'</h3><div class="checklist26">'+brief+'</div>'
 }
 return body
}
function peopleView(i=0){
 const p=g;preparePeople(p)
 let a=p.npc[i-2],tags=['我','意中人',...p.npc.map((_,j)=>'嫉妒对象 '+ 'ABC'[j])]
 const tabs=tags.map((tag,j)=>'<button aria-pressed="'+(i===j)+'" onclick="peopleView('+j+')"><small>'+tag+'</small>'+esc(nameAt(p,j))+'</button>').join('')
 let rows=i===0?[['穿搭',outfit().map(j=>goods[j][0]).join(' · ')],['收入',(life().student||daily().out&&life().dual?'生活费':'月薪')+' ¥'+pay()],['年龄',p.age+' 岁'],['身份',p.job],['职级',jobTitle()],['居所',assetName('flat')],['车辆',assetName('car')],['外貌',p.look],['表面性格',p.face],['真实状态',p.inner],['依恋模式',p.att],['童年阴影',p.past],['他叫你',p.nick],['心动原因',p.why.join('。')]]:i===1?[['年龄',p.hage+' 岁'],['身份',p.role],['表面性格',p.nature],['依恋模式',p.ha],['你叫他',p.call],['主要模式',types[p.m[0]]],['次要模式',p.m.slice(1).map(x=>types[x]).join('、')]]:[['性别',rival(p,i-2)?.sex||'待选择'],['身份',a[1]],['气质',a[2]],['与你的关系',a[3]],['与他的关系',a[4]],['真实感情',a[5]],['本回合',p.n&&p.nid===i-2?'已介入':'未介入']]
 let metrics=i===0?meter('执着值',p.v[0])+meter('不安触发',p.v[1])+meter('剩余行动点',p.ap,5):i===1?meter('对你的心动',p.h)+meter('不安触发',p.a):npcLabels.slice(1).map((n,j)=>meter(n,p.people[i-2][j+1])).join('')
 if(i>0)metrics+='<div class="record26"><div><span>学历 / 学段</span><b>'+degrees29[life().edu[i]]+'</b></div><div><span>学业经验</span><b>'+degreeXP29[life().edu[i]]+'</b></div></div>'+linkPanel(i-1)+'<p>喜欢的便当 · '+dishes25[taste(i-1)]+'</p>'
 else metrics=playerSummary26()+'<h3 class="line">行动与情绪</h3>'+metrics
 pop('人物档案','<div class="peopleTabs">'+tabs+'</div>'+(i===0?'<div class="portrait26">'+bigFace(p)+'<button onclick="popFaces()">更换形象</button></div>':i===1?malePic(p.maleID??0,'width:min(100%,280px);margin:16px auto;border-radius:16px')+'<button onclick="editMale()">更换形象</button>':rivalCard(p,i-2))+'<h3>'+esc(nameAt(p,i))+'　<small>第 '+p.t+' 回合</small></h3>'+(i?riverProfile(i-1):'')+metrics+'<dl>'+rows.filter(r=>r[1]).map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'+(i<2?'<h3 class="line">你们的关系</h3><p>'+esc([p.world,p.bond?'已确认关系':p.rel,p.meet,p.pref].join(' · '))+'</p>'+[2,3,4].map(j=>meter(labels[j],p.v[j])).join('')+(i===1?'<details><summary>意中人档案摘要</summary>'+profile().split('意中人档案 · 摘要</h3>').pop()+'</details>':''):'<small>好感和介入程度随当事人出场及你的回应变化。</small>'))
}
function activity(p,i){
 const before=values(p)
 if(!p.startValues)p.startValues=before
 if(!p.moves)p.moves={}
 if((i===0||i===1)&&!p.spent.includes(1-i))p.v[1]++
 if(i===2)p.v[1]-=2
 if(i===3){p.v[0]++;p.v[3]++;p.h=limit100(p.h+1)}
 if(i===4){p.v[2]++;p.v[1]++}
 p.v=p.v.map(limit100)
 p.moves[i]=difference(before,values(p))
}
function npcUpdate(p,k){
 p.people=p.people.map((v,j)=>{
 if(!p.n||p.nid!==j)return [v[0],v[1],limit100(v[2]-1)]
 let a=p.npc[j],d=p.t<=20?2:p.t<=50?4:5
 return [limit100(v[0]+[a[5]==='喜欢你'?-1:0,-1,p.t>10?d:1,1][k]),limit100(v[1]+[1,0,-1,a[5]==='喜欢他'?-1:0][k]),limit100(v[2]+(k===2?d:1))]
 })
}
function activityCard(p,i){
 let ds=p.moves?.[i]
 return '<div class="note"><b>'+acts[i]+'</b><div class="changes"><span class="minus">'+(cost[i]?'行动点 −'+cost[i]:'免费')+'</span></div>'+(ds?badges(ds,p)+(ds.some(Boolean)?'':'<small>人物数值无变化</small>'):'<small>旧存档活动随本回合结算</small>')+'<div>'+esc(clue(i))+'</div></div>'
}
function logChanges(l){
 const recordedCost=l.singleAP?cost:[1,0,2,2,2,0]
 return (l.actions||[]).map(i=>'<div class="note">'+acts[i]+ (recordedCost[i]?' · 行动点 −'+recordedCost[i]:' · 免费')+badges(l.moves?.[i]||[])+'</div>').join('')+'<div class="note">'+esc(l.txt)+badges(l.effect||l.delta)+'</div>'
}

const maleCount=21
let maleID=0
function malePic(i,style=''){
 return '<span class="fpic" style="background-image:url(M'+String(i+1).padStart(2,'0')+(i===20?'.jpg':'.png')+');background-size:cover;background-position:center 35%;'+style+'"></span>'
}
function maleFaces(edit=false){
 return '<div class="faces">'+Array.from({length:maleCount},(_,i)=>'<button type="button" '+(occupied('男',i,-1,edit)?'disabled title="已被选用" ':'')+'aria-pressed="'+(i===(edit?g.maleID??0:maleID))+'" onclick="chooseMale('+i+','+edit+')">'+malePic(i)+'M'+String(i+1).padStart(2,'0')+'</button>').join('')+'</div>'
}
function occupied(sex,id,j,edit){
 let group=edit?g.rivals||[]:drafts.slice(0,countNPC)
 let lead=sex==='男'?(edit?g.maleID??0:maleID):(edit?g.faceID??0:faceID)
 return (j>=0&&id===lead)||group.some((x,k)=>k!==j&&x?.sex===sex&&x.id===id)
}
function syncPortraits(){
 for(let [node,sex] of [['faceChoice','女'],['maleChoice','男']]){
 document.querySelectorAll('#'+node+' button').forEach((b,i)=>{
 b.disabled=occupied(sex,i,-1,false);b.title=b.disabled?'已被选用':''
 })
 }
}
function chooseMale(i,edit){
 if(occupied('男',i,-1,edit))return alert('该形象已由嫉妒对象使用，请先更换对方形象。')
 if(edit){g.maleID=i;render();peopleView(1);return}
 maleID=i
 document.querySelectorAll('#maleChoice button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
function editMale(){pop('更换意中人形象',maleFaces(true))}

let drafts=[]
function rival(p,j){
 const x=p.rivals?.[j]
 return x&&['男','女'].includes(x.sex)&&Number.isInteger(x.id)&&x.id>=0&&x.id<(x.sex==='女'?femaleCount:maleCount)?x:null
}
function rivalPic(x,size=72){
 return x?(x.sex==='男'?malePic:pic)(x.id,'width:'+size+'px;max-width:100%;border-radius:12px;flex:none;margin:6px auto;'):''
}
function rivalCode(x){return x.sex+' · '+(x.sex==='男'?'M':'F')+String(x.id+1).padStart(2,'0')}
function draftView(j){
 const x=drafts[j],selected=Number.isInteger(x?.id)
 $('rival'+j).innerHTML='<div class="row"><strong>性别</strong><div class="countbar">'+['男','女'].map((s,k)=>'<button type="button" aria-pressed="'+(x?.sex===s)+'" onclick="setSex('+j+','+k+')">'+s+'</button>').join('')+'</div></div>'+(x?'<button class="outline" type="button" style="width:100%;margin:10px 0" onclick="rivalPicker('+j+',false)">'+(selected?rivalPic(x,96)+rivalCode(x)+'　更换形象':'选择形象 · 必选')+'</button>':'<small>点击性别，亲自挑选形象</small>')
}
function setSex(j,k){
 const sex=['男','女'][k]
 if(drafts[j]?.sex!==sex)drafts[j]={sex}
 draftView(j);syncPortraits();$('err').textContent='';rivalPicker(j,false,k)
}
function rivalPicker(j,edit,k){
 const x=edit?rival(g,j):drafts[j]
 const sex=['男','女'][k]||x?.sex
 const tabs=['男','女'].map((s,i)=>'<button aria-pressed="'+(sex===s)+'" onclick="rivalPicker('+j+','+edit+','+i+')">'+s+'</button>').join('')
 pop('嫉妒对象 '+ 'ABC'[j]+' · 选择形象','<div class="countbar">'+tabs+'</div>'+(sex?'<div class="faces">'+Array.from({length:sex==='女'?femaleCount:maleCount},(_,id)=>'<button '+(occupied(sex,id,j,edit)?'disabled title="已被选用" ':'')+'aria-pressed="'+(x?.sex===sex&&x.id===id)+'" onclick="applyRival('+j+','+edit+','+Number(sex==='女')+','+id+')">'+(sex==='男'?malePic:pic)(id)+rivalCode({sex,id})+'</button>').join('')+'</div>':'<p>请先选择性别</p>'))
}
function applyRival(j,edit,k,id){
 const x={sex:['男','女'][k],id}
 if(occupied(x.sex,id,j,edit))return
 if(edit){(g.rivals??=[])[j]=x;render();peopleView(j+2)}
 else{$('err').textContent='';drafts[j]=x;draftView(j);syncPortraits();$('modal').close()}
}
function rivalCard(p,j){
 const x=rival(p,j)
 return rivalPic(x,220)+'<button onclick="rivalPicker('+j+',true)">设置性别与形象</button>'
}

