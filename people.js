const limit100=x=>Math.max(0,Math.min(100,x))
function preparePeople(p){
 if(!p.people)p.people=p.npc.map(()=>[25,0,0])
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
 const tone=/执着/.test(n)?'obsession':/不安/.test(n)?'anxiety':/伤害|危险/.test(n)?'danger':/嫉妒|醋意/.test(n)?'jealousy':/暧昧/.test(n)?'flirt':/好感|心动/.test(n)?'affection':/信任|忠诚/.test(n)?'trust':'neutral'
 return '<div class="meter" data-tone="'+tone+'"><div class="row">'+esc(n)+'<strong>'+esc(v)+' / '+max+'</strong></div><div class="bar"><div style="width:'+Math.min(100,Math.max(0,Number(v)*100/max))+'%"></div></div></div>'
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
 let career='<h3 class="line">学业与职业 · '+esc(jobTitle())+'</h3><div class="record26">'+rows(['学历 / 学段','学业经验','职场经验','打工次数',...(!l.student&&!v.out?['绩效','心腹人数','连续缺勤']:[])],[degrees29[l.edu[0]],l.studyXP,l.xp,l.work,l.performance,trusted25(),v.absent])+'</div>'
 career+=schoolPanel31()
 if(x){
  let brief=x.rows.map(([n,a,b],i)=>'<div><span>'+esc(i===3?pair.map(k=>techniques[k]).join('＋'):n)+'</span><b>'+a+' / '+b+'</b><small>'+(a>=b?'已达标':'还差 '+(b-a))+'</small></div>').join('')
  career+='<h3 class="line">晋升至'+esc(jobTitle(x.r))+'</h3><div class="checklist26">'+brief+'</div>'
 }
 return [body,career]
}
function logChanges(l){
 if(l.actual)return '<div class="note">'+esc(l.txt)+amounts32(l.actual)+'</div>'
 const recordedCost=l.singleAP?cost:[1,0,2,2,2,0]
 return (l.actions||[]).map(i=>'<div class="note">'+acts[i]+ (recordedCost[i]?' · 行动点 −'+recordedCost[i]:'')+badges(l.moves?.[i]||[])+'</div>').join('')+'<div class="note">'+esc(l.txt)+badges(l.effect||l.delta)+'</div>'
}

const maleCount=21
let maleID=0
function malePic(i,style=''){
 return '<span class="fpic" style="background-image:url(M'+String(i+1).padStart(2,'0')+(i===20?'.jpg':'.png')+');background-size:cover;background-position:center 35%;'+style+'"></span>'
}
function occupied(sex,id,j,edit){
 let group=edit?g.rivals||[]:drafts.slice(0,countNPC).concat(extras32.slice(0,leadCount32-1))
 let lead=sex==='男'?(edit?g.maleID??0:maleID):(edit?g.faceID??0:faceID)
 return (j>=0&&id===lead)||group.some((x,k)=>k!==j&&x?.sex===sex&&x.id===id)
}
function syncPortraits(){
 document.querySelectorAll('#faceChoice button').forEach((b,i)=>{
 b.disabled=occupied('女',i,-1,false);b.title=b.disabled?'已被选用':''
 })
 const mp=document.getElementById('mePic80');if(mp)mp.outerHTML=mePic80()
}
// V80：女主形象移到「你的角色」区做左侧头像框，与心动对象同款，点击更换
function mePic80(){
 const code='F'+String(faceID+1).padStart(2,'0')
 return '<button type="button" class="leadPic33" id="mePic80" aria-label="你的角色 · 更换形象 · '+code+'" aria-haspopup="dialog" onclick="openMeFace80()">'+pic(faceID)+'<span class="code33">'+code+'</span><span class="edit33">更换形象</span></button>'
}
function openMeFace80(){pop('更换女主形象',faces())}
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
 // V80：嫉妒对象头像框与心动对象一模一样（左头像框编号角标+更换形象），性别放字段行
 $('rival'+j).innerHTML=selected?'<button type="button" class="leadPic33" aria-label="嫉妒对象 '+'ABC'[j]+' · 更换形象 · '+rivalCode(x)+'" aria-haspopup="dialog" onclick="rivalPicker('+j+',false)">'+(x.sex==='男'?malePic:pic)(x.id)+'<span class="code33">'+rivalCode(x).split(' · ')[1]+'</span><span class="edit33">更换形象</span></button>':'<button type="button" class="leadPic33 rivalEmpty80" aria-label="嫉妒对象 '+'ABC'[j]+' · 选择形象" onclick="rivalPicker('+j+',false)"><span class="edit33">选择形象 · 必选</span></button>'
 const sx=$('rivalSex'+j);if(sx)sx.innerHTML='<span class="sexLabel80">性别</span><div class="countbar">'+['男','女'].map((s,k)=>'<button type="button" aria-pressed="'+(x?.sex===s)+'" onclick="setSex('+j+','+k+')">'+s+'</button>').join('')+'</div>'
}
function setSex(j,k){
 const sex=['男','女'][k]
 if(drafts[j]?.sex!==sex)drafts[j]={sex}
 draftView(j);syncMotive32(j);syncPortraits();$('err').textContent='';rivalPicker(j,false,k)
}
function rivalPicker(j,edit,k){
 const x=edit?rival(g,j):drafts[j]
 const sex=['男','女'][k]||x?.sex
 const tabs=['男','女'].map((s,i)=>'<button aria-pressed="'+(sex===s)+'" onclick="rivalPicker('+j+','+edit+','+i+')">'+s+'</button>').join('')
 pop((edit?esc(nameAt(g,j+2)):'嫉妒对象 '+ 'ABC'[j])+' · 选择形象','<div class="countbar">'+(edit?'':tabs)+'</div>'+(sex?'<p class="faceCount81">共 '+(sex==='女'?femaleCount:maleCount)+' 张形象，向下滑动查看全部；灰色为已被占用。</p><div class="faces">'+Array.from({length:sex==='女'?femaleCount:maleCount},(_,id)=>{const used=occupied(sex,id,j,edit),cur=x?.sex===sex&&x.id===id;return '<button '+(used?'disabled title="已被选用" ':'')+'aria-pressed="'+cur+'" onclick="applyRival('+j+','+edit+','+Number(sex==='女')+','+id+')">'+(sex==='男'?malePic:pic)(id)+rivalCode({sex,id})+(used?' · 已占用':cur?' · 已选':'')+'</button>'}).join('')+'</div>':'<p>请先选择性别</p>'))
}
function applyRival(j,edit,k,id){
 const x={sex:['男','女'][k],id}
 if(occupied(x.sex,id,j,edit))return
 if(edit&&x.sex!==g.rivals?.[j]?.sex)return
 if(edit){(g.rivals??=[])[j]=x;render();peopleView(j+2)}
 else{$('err').textContent='';drafts[j]=x;draftView(j);syncMotive32(j);syncPortraits();$('modal').close()}
}
function rivalCard(p,j){
 const x=rival(p,j)
 return rivalPic(x,220)+'<button onclick="rivalPicker('+j+',true)">更换形象</button>'
}

