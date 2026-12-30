// V70 投资理财 + 主控副业/创业。女本位：钱与事业都由主控自己拍板。
// 投资三档风险每日波动、持仓盈亏、短信通知；创业按身份选方向，1 点经营、阶段升级、雇朋友、失败风险、声望联动、朋友圈宣传、伴侣支持/嫉妒。
function s70State(){
 if(!g?.arc)return null
 let s=g.arc.stage70
 if(!s||typeof s!=='object')s=g.arc.stage70={invest:{safe:{value:0,cost:0},bal:{value:0,cost:0},agg:{value:0,cost:0}},lastDay:0,biz:null,log:[]}
 s.invest??={safe:{value:0,cost:0},bal:{value:0,cost:0},agg:{value:0,cost:0}}
 ;['safe','bal','agg'].forEach(k=>{s.invest[k]??={value:0,cost:0};s.invest[k].value=Math.max(0,Math.round(s.invest[k].value||0));s.invest[k].cost=Math.max(0,Math.round(s.invest[k].cost||0))})
 s.log??=[]
 return s
}
const S70_TIERS={
 safe:{name:'稳健基金',desc:'债券与货币为主，涨得慢，跌得也慢。',lo:-0.004,hi:0.008},
 bal:{name:'平衡组合',desc:'股债搭配，适合放一阵子不管。',lo:-0.02,hi:0.026},
 agg:{name:'进取股票',desc:'波动大，心跳也大。别把房租钱放进来。',lo:-0.06,hi:0.08}
}
function s70Seed(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function s70Return(key,day){
 let t=S70_TIERS[key],seed=(g.arc.seed||7)*1000+day*17+key.length*131+key.charCodeAt(0)
 return t.lo+s70Seed(seed)*(t.hi-t.lo)
}
function s70Sms(title,body){
 try{let s=typeof smsState==='function'?smsState():null;if(!s)return
  s.list.push({id:++s.seq,key:'s70:'+g.t+':'+title,day:g.t,time:slotsAt[Math.min(slotNow(),4)],from:'雾川证券',title,body,read:false})
  s.list=s.list.slice(-160)}catch{}
}
function s70Settle(){
 let s=s70State();if(!s)return
 if(!s.lastDay){s.lastDay=g.t;return}
 if(s.lastDay>=g.t)return
 let days=Math.min(30,g.t-s.lastDay),notes=[]
 for(let d=s.lastDay+1;d<=s.lastDay+days;d++){
  Object.keys(S70_TIERS).forEach(k=>{
   let h=s.invest[k];if(h.value<=0)return
   let r=s70Return(k,d),before=h.value
   h.value=Math.max(0,Math.round(h.value*(1+r)))
   if(d===s.lastDay+days)notes.push(S70_TIERS[k].name+' '+(r>=0?'+':'')+(r*100).toFixed(2)+'%（¥'+before.toLocaleString()+'→¥'+h.value.toLocaleString()+'）')
  })
 }
 s.lastDay=g.t
 if(notes.length){
  s70Sms('投资每日结算',notes.join('；')+'。持仓盈亏可在钱包「投资理财」查看。')
  try{cityNote('投资结算：'+notes.join('；'))}catch{}
 }
}
function s70Amt(id){
 let el=document.getElementById(id),raw=String(el?.value||'').trim(),amt=Number(raw)
 if(!raw||!Number.isFinite(amt))return {err:'请输入金额。'}
 if(amt<=0)return {err:'金额要大于 0，不能填负数或 0。'}
 if(amt!==Math.floor(amt))return {err:'金额请填整数元。'}
 return {amt}
}
function invest70(msg=''){
 s70Settle()
 let s=s70State(),total=Object.values(s.invest).reduce((a,h)=>a+h.value,0),cost=Object.values(s.invest).reduce((a,h)=>a+h.cost,0)
 let cards=Object.keys(S70_TIERS).map(k=>{
  let t=S70_TIERS[k],h=s.invest[k],pl=h.value-h.cost,r=s70Return(k,g.t)
  return '<div class="s70card"><b>'+t.name+'</b><small>'+t.desc+'</small>'+
   '<span>持仓 ¥'+h.value.toLocaleString()+' · 成本 ¥'+h.cost.toLocaleString()+' · 盈亏 <em class="'+(pl>=0?'up':'down')+'">'+(pl>=0?'+':'−')+'¥'+Math.abs(pl).toLocaleString()+'</em></span>'+
   '<small>今日参考波动 '+(r>=0?'+':'')+(r*100).toFixed(2)+'% · 每日结算并短信通知</small>'+
   '<div class="row"><input id="inv70-'+k+'" type="number" inputmode="numeric" min="1" step="1" placeholder="输入金额" aria-label="'+t.name+'金额" style="flex:1;min-width:110px">'+
   cityButton('买入','investBuy70(\''+k+'\')',g.end!=null)+cityButton('卖出','investSell70(\''+k+'\')',g.end!=null||h.value<=0)+'</div></div>'
 }).join('')
 pop('投资理财',(msg?'<div class="note" role="alert">'+esc(msg)+'</div>':'')+
  '<p>钱包余额 <b>'+money(balance())+'</b> · 持仓合计 ¥'+total.toLocaleString()+' · 总盈亏 '+(total-cost>=0?'+':'−')+'¥'+Math.abs(total-cost).toLocaleString()+'</p>'+
  '<small>投资有风险，进取档一天跌 6% 也不奇怪。只用闲钱，别动生活费。</small>'+cards+
  cityButton('我的副业 / 创业','biz70()')+cityButton('返回钱包','walletCity()'))
}
function investBuy70(k){
 let {amt,err}=s70Amt('inv70-'+k);if(err)return invest70(err)
 if(balance()<amt)return invest70('钱包余额只有 '+money(balance())+'，不够买入 ¥'+amt.toLocaleString()+'。')
 let s=s70State();s.invest[k].value+=amt;s.invest[k].cost+=amt
 post(-amt,'投资买入 · '+S70_TIERS[k].name)
 try{save(0,g)}catch{}
 invest70('已买入'+S70_TIERS[k].name+' ¥'+amt.toLocaleString()+'。明天结算波动，短信会通知你。')
}
function investSell70(k){
 let {amt,err}=s70Amt('inv70-'+k);if(err)return invest70(err)
 let s=s70State(),h=s.invest[k]
 if(h.value<amt)return invest70(S70_TIERS[k].name+'持仓只有 ¥'+h.value.toLocaleString()+'，不够卖出 ¥'+amt.toLocaleString()+'。')
 let costPart=h.value?Math.round(h.cost*amt/h.value):amt
 h.value-=amt;h.cost=Math.max(0,h.cost-costPart);if(!h.value)h.cost=0
 post(amt,'投资卖出 · '+S70_TIERS[k].name)
 try{save(0,g)}catch{}
 invest70('已卖出 ¥'+amt.toLocaleString()+' 回到钱包，本次盈亏 '+(amt-costPart>=0?'+':'−')+'¥'+Math.abs(amt-costPart).toLocaleString()+'。')
}
// ---- 创业 ----
const S70_BIZ=[
 {id:'curate',name:'独立策展工作室',cost:20000,skill:0,fit:/策展|艺术|美术|展览|设计|摄影/,desc:'接小型展览与品牌快闪，审美就是招牌。'},
 {id:'bake',name:'烘焙小店',cost:15000,skill:6,fit:/烘焙|面包|甜点|厨师/,desc:'清晨出炉，街坊是第一批客人。'},
 {id:'audio',name:'录音工作室',cost:18000,skill:1,fit:/录音|音乐|歌手|乐手|声音/,desc:'给独立音乐人和播客留一间好房间。'},
 {id:'brand',name:'品牌咨询',cost:12000,skill:4,fit:/品牌|策划|营销|运营|公关|文案|编辑|作家/,desc:'帮小品牌把故事讲对，沟通即产品。'},
 {id:'tutor',name:'学业辅导',cost:8000,skill:2,fit:/学生|在读|本科|研究生|硕士|博士|教师|老师/,desc:'把你会的东西，教给正在赶路的人。'},
 {id:'shop',name:'雾川网店',cost:10000,skill:7,fit:/$^/,desc:'选品、上架、发货，执行力变现。'}
]
const S70_STAGE=['筹备中','起步','站稳脚跟','小有名气','雾川招牌']
function s70BizDef(id){return S70_BIZ.find(b=>b.id===id)}
function biz70(msg=''){
 s70Settle()
 let s=s70State(),b=s.biz
 if(!b){
  let sorted=[...S70_BIZ].sort((a,c)=>(c.fit.test(g.job||'')?1:0)-(a.fit.test(g.job||'')?1:0))
  pop('我的副业 / 创业',(msg?'<div class="note" role="alert">'+esc(msg)+'</div>':'')+
   '<p>钱包余额 <b>'+money(balance())+'</b>。选一个方向，启动资金一次投入，之后每次经营 1 点。做得好是第二份底气，做砸了也亏得起——决定权在你。</p>'+
   sorted.map(d=>'<div class="s70card"><b>'+d.name+(d.fit.test(g.job||'')?' · 与你的身份契合':'')+'</b><small>'+d.desc+'</small>'+
    cityButton('启动 · ¥'+d.cost.toLocaleString(),'bizStart70(\''+d.id+'\')',g.end!=null||balance()<d.cost)+'</div>').join('')+
   cityButton('投资理财','invest70()')+cityButton('返回钱包','walletCity()'))
  return
 }
 let d=s70BizDef(b.id),nextXp=[30,80,160,300][b.stage]
 let helpers=b.helpers||[]
 pop('我的副业 · '+d.name,(msg?'<div class="note" role="alert">'+esc(msg)+'</div>':'')+
  '<div class="s70card"><b>'+S70_STAGE[b.stage]+'</b><span>经验 '+b.xp+(nextXp?' / '+nextXp:' · 已满级')+' · 累计收入 ¥'+(b.earned||0).toLocaleString()+' · 经营 '+(b.works||0)+' 次</span>'+
  '<small>帮手：'+(helpers.length?helpers.join('、'):'暂无（雇朋友帮忙，每人收入 +15%）')+'</small></div>'+
  cityButton('经营一次 · 1 点','bizWork70()',g.end!=null||!g.ap||b.workDay===g.t)+
  (b.workDay===g.t?'<small>今天已经经营过了，明天再来。</small>':'')+
  cityButton('朋友圈宣传','bizPromo70()',g.end!=null||b.promoDay===g.t)+
  '<h3>雇朋友帮忙 · ¥500/人</h3>'+
  ['唐棠','陆谨','郁乔'].map(n=>cityButton(helpers.includes(n)?n+' · 已在帮忙':'请'+n+'帮忙','bizHire70(\''+n+'\')',helpers.includes(n)||helpers.length>=3||balance()<500)).join('')+
  cityButton('投资理财','invest70()')+cityButton('返回钱包','walletCity()'))
}
function bizStart70(id){
 let d=s70BizDef(id),s=s70State()
 if(s.biz||balance()<d.cost)return biz70('启动资金不够，或已经有副业在做了。')
 post(-d.cost,'创业启动 · '+d.name)
 s.biz={id,stage:0,xp:0,earned:0,works:0,helpers:[],started:g.t,workDay:0,promoDay:0}
 try{if(typeof s64Gain==='function')s64Gain('career',2,'开启副业 · '+d.name)}catch{}
 try{save(0,g)}catch{}
 biz70(d.name+'开张了。先经营几次，把第一批客人留住。')
}
function bizWork70(){
 let s=s70State(),b=s.biz;if(!b||!g.ap||b.workDay===g.t)return
 let d=s70BizDef(b.id);b.workDay=g.t;b.works=(b.works||0)+1;g.ap--
 let seed=s70Seed((g.arc.seed||7)*733+g.t*37+b.works*13)
 let risk=b.stage===0?0.1:b.stage===1?0.07:0.04,notes=[]
 if(seed<risk){
  let loss=Math.min(balance(),Math.round(600+seed*4000))
  if(loss>0)post(-loss,'副业突发支出 · '+d.name)
  b.xp=Math.max(0,b.xp-4)
  notes.push('今天出了岔子：临时支出 ¥'+loss.toLocaleString()+'，经验 −4。创业就是这样，亏的这课记下来。')
 }else{
  let base=500+b.stage*450,mult=0.8+seed*0.7,helpMult=1+0.15*(b.helpers||[]).length
  let income=Math.round(base*mult*helpMult)
  post(income,'副业收入 · '+d.name);b.earned=(b.earned||0)+income
  let xpGain=8+Math.round(seed*8);b.xp+=xpGain
  notes.push('经营顺利，收入 ¥'+income.toLocaleString()+'，经验 +'+xpGain+'。'+grow(d.skill,1,1))
  let thresholds=[30,80,160,300]
  while(b.stage<4&&b.xp>=thresholds[b.stage]){b.stage++;notes.push('升级了：'+d.name+'进入「'+S70_STAGE[b.stage]+'」阶段。')
   try{if(typeof s64Gain==='function')notes.push(s64Gain('career',3,'副业升级 · '+S70_STAGE[b.stage]))}catch{}}
 }
 // 伴侣支持 / 嫉妒
 try{
  let p=g.arc.partner
  if(p>=0){
   let r=s70Seed((g.arc.seed||7)*911+g.t*53)
   if((b.helpers||[]).length&&r<0.35){notes.push(nameAt(g,p+1)+'看见你和帮手忙到很晚，发来消息：「忙完告诉我，我去接你。」——醋意里全是惦记。');shiftLink(p,1,0,2);tagMemory(p,'biz','你忙副业到很晚，他吃醋又心疼',2)}
   else if(r<0.6){notes.push(nameAt(g,p+1)+'默默帮你把宣传图转发了，还附了一句「我家老板，靠谱。」');shiftLink(p,2,0,-1)}
  }
 }catch{}
 try{save(0,g)}catch{}
 biz70(notes.join(' '))
}
function bizHire70(name){
 let s=s70State(),b=s.biz;if(!b||(b.helpers||[]).includes(name)||balance()<500)return
 post(-500,'请朋友帮忙 · '+name);b.helpers=[...(b.helpers||[]),name]
 try{let c=(g.arc.crew||[]).find(x=>x.name===name);if(c)c.f=Math.min(100,(c.f??40)+3)}catch{}
 try{save(0,g)}catch{}
 biz70(name+'来帮忙了，收入 +15%，好感也涨了。朋友之间，明算账更长久。')
}
function bizPromo70(){
 let s=s70State(),b=s.biz;if(!b||b.promoDay===g.t)return
 let d=s70BizDef(b.id);b.promoDay=g.t
 try{
  let m=momState()
  m.list.push({id:++m.seq,day:g.t,time:slotsAt[Math.min(slotNow(),4)],i:-1,kind:'player-custom',
   tpl:'新店开张 · '+d.name,text:'我的'+d.name+'开张了。'+d.desc+'第一批客人，送你一个拥抱的位置。',
   img:'',imgs:[],place:'',music:'',vis:'public',visList:[],likes:[],comments:[],liked:false,commented:true,read:true})
 }catch{}
 let note=''
 try{if(typeof s64Gain==='function')note=s64Gain('social',2,'朋友圈宣传副业')}catch{}
 try{save(0,g)}catch{}
 biz70('宣传发到朋友圈了。'+note)
}
// 每日结算挂 onDay
if(typeof onDay==='function'){
 const s70OrigOnDay=onDay
 onDay=function(){s70OrigOnDay();try{s70Settle()}catch{}}
}
// 任务板创业/投资支线
if(typeof quest69SideTasks==='function'){
 const s70OrigSide=quest69SideTasks
 quest69SideTasks=function(){
  let out=s70OrigSide(),s=s70State()
  if(s){
   let total=Object.values(s.invest).reduce((a,h)=>a+h.value,0)
   out.push({id:'side-invest70',cat:'side',done:total>0,title:'让闲钱动起来 · 买入任意一档投资',
    where:'钱包 · 投资理财',who:'你自己',how:'稳健、平衡、进取三档，量力而行。每日波动短信通知，盈亏自己看。',
    reward:'持仓盈亏',go:'invest70()',goLabel:'去投资',prog:total>0?'持仓 ¥'+total.toLocaleString():'未买入',score:33})
   if(!s.biz)out.push({id:'side-biz70',cat:'side',done:false,title:'开启你的副业',
    where:'钱包 · 我的副业',who:'你自己',how:'按身份选方向：策展、烘焙、录音、品牌咨询……启动资金一次投入，经营 1 点。',
    reward:'第二份收入',go:'biz70()',goLabel:'选方向',prog:'未开启',score:36})
   else out.push({id:'side-biz70',cat:'side',done:s.biz.stage>=2,title:'副业站稳脚跟 · '+(s70BizDef(s.biz.id)?.name||''),
    where:'钱包 · 我的副业',who:'你自己',how:'经营、宣传、雇朋友帮忙，把阶段升到「站稳脚跟」。',
    reward:'收入 / 事业声望',go:'biz70()',goLabel:'去经营',prog:S70_STAGE[s.biz.stage],score:36})
  }
  return out
 }
}
