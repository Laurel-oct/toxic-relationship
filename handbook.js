// 手册中的选择只更新当前弹窗。查询其他人不会改动关注对象。
function lit36(){
 return [...new Set((read('ends')||[]).filter(i=>validNum(i,ends.length-1)))]
}
function bookButtons36(){
 return '<div class="books36"><button onclick="handbook36()">'+icon(6)+'玩法说明 · 新手必看</button><button aria-label="结局图鉴" onclick="album()">'+icon(7)+'结局图鉴<small>'+lit36().length+'/'+ends.length+'</small></button></div>'
}
function forecast36(i){
 const s=finale32(part32(i)),r=g.arc.roles[i],ready=canLove32(i)
 return s.opts.map((o,k)=>{
  const v=g.v.slice()
  let need=r.need
  for(const x of changes32(s,o)){
   if(x.obj===g.v)v[x.key]=x.to
   if(x.obj===r&&x.key==='need')need=x.to
  }
  return endingId36(i,k,ready,v,need)
 })
}
function gaps36(i){
 const r=g.arc.roles[i],a=g.arc,m=mate32(i),[f,,j]=town().links[i]
 const action=r.ex?'复合':'告白',bar=r.ex?[45,30]:[50,25],steps=[]
 if(!m){
  if(f<bar[0])steps.push('好感还差 '+(bar[0]-f))
  if(r.trust<bar[1])steps.push('信任还差 '+(bar[1]-r.trust))
  if(r.ex&&r.split===g.t)steps.push('分手后最快下一回合可复合')
  if(a.partner>=0)steps.push('在感情关系中先与'+who32(a.partner)+'分手')
 }
 if(g.end!=null)steps.push('先在结局页点「继续当前游戏」')
 else if(g.done||r.decision===g.t)steps.push('本回合已结束或已谈过关系，下一回合再谈')
 const lead=m?'你们正在交往':canLove32(i)?action+'数值已达标':action+'需要好感 '+bar[0]+'、信任 '+bar[1]
 const hints=[]
 if(!m&&f<bar[0])hints.push('从「邀约」约他见面，普通约会可加 6 或 9 点好感，最高到 100。')
 if(!m&&r.trust<bar[1])hints.push('在「午夜电台」收到他的留言时，选 C 请他直接说，信任可加 6。')
 if(j>=8)hints.push('醋意已到 8，有其他男角色时可能触发修罗场。')
 const risk=a.partner>=0&&a.partner!==i?'终场 A 会先结束你和'+who32(a.partner)+'的关系，即使新告白失败也一样。':''
 const titles=['明确选择','独自离开','停在今晚','交换真话']
 return '<div class="person36">'+portraitAt(i)+'<div><strong>'+esc(r.kind)+' · '+esc(current32(i))+'</strong><span>好感 '+f+'　信任 '+r.trust+'</span><span>依赖 '+r.need+'　醋意 '+j+'</span></div></div>'+
 '<b>'+esc(lead)+'</b><p>'+esc(steps.length?steps.join('。')+'。':m?'在「感情关系」中可谈分手与挽留。':'进入「感情关系」，打开他的感情线，选择'+(r.ex?'「提出复合」':'「向他告白」')+'。')+'</p>'+
 (hints.length?'<small>'+hints.join('')+'</small>':'')+
 (g.end!=null?'':'<details class="forecast36"><summary>预览他的 4 个终场选择 · 含剧透</summary><small>假设现在就进入终场，已计入每项选择的变化。后续行动可能改变结果。</small>'+
 forecast36(i).map((id,k)=>'<div class="pair36"><span>'+'ABCD'[k]+' · '+titles[k]+'</span><b>'+esc(ends[id][0])+'</b></div>').join('')+(risk?'<p>'+esc(risk)+'</p>':'')+'</details>')
}
function switchGuide36(i){
 if(g?.t&&g.arc&&men32().includes(i))$('person36').innerHTML=gaps36(i)
}
function handbook36(){
 const active=g?.t&&g.arc,i=active?g.arc.focus:0
 const panel=active?'<section class="live36"><label>本局攻略 · 仅查看，不切换主线<select onchange="switchGuide36(+this.value)">'+men32().map(j=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+esc(who32(j))+' · '+esc(g.arc.roles[j].kind)+'</option>').join('')+'</select></label><div id="person36">'+gaps36(i)+'</div></section>':'<section class="live36"><b>第一天怎么安排？</b><p>先上班或上课，接着邀约想攻略的人。剩余行动点用来养成或写论文。回到大厅看一封「午夜电台」的来信，最后再选主线回应。</p><small>每天 5 点。打开地图、手机、人物、商城、衣柜、回忆都不扣点；完成约会、练习、出勤等动作时才扣 1 点。手机回复、晚安、群聊和告白不扣行动点（有些会耗体力）。选定主线回应就会结束当天，剩余点数不会结转。进入游戏后，这里会按人物显示进度。</small></section>'
 const sections=[
 ['行动点与日常状态','每天恢复到 5 点。打开入口本身不扣点；标明消耗的活动每次用 1 点，约会和私会选好回应后才扣点。主线回应、手机回复、晚安问候、展场群聊、告白/复合、购物穿戴和存取款不扣行动点。','浏览手机不扣体力，互动或购物通常消耗 2 点。休息和进食会显示实际恢复量。过夜后体力增加 22 点，心情增加 6 点，清洁减少 6 点。<br>体力低于 20 或心情低于 30 时需要就医。急诊住院 1–3 天，主线保留。主动住院消耗 1 点行动点和 ¥3,500，体力与心情各恢复 40 点。'],
 ['建档与多线攻略','在建档页选择 1–3 位意中人和 1–3 位嫉妒对象。想走情敌线，就把至少一位嫉妒对象设为男性。女性嫉妒对象有竞争与友情剧情。','点每一格旁的骰子只重选该项。点主控的一项初始属性数值，可以锁定它再重掷其他属性。','在大厅点「感情关系」切换关注对象。终场还能重新选人，部分固定情节保留原来的当事人。'],
 ['告白、复合与修罗场','在「主控档案」查看每个人对你的好感。自填对白时要选择对应行动。约会可收集纪念，购入房车后可解锁相应私会地点。','初次告白要好感 ≥ 50、信任 ≥ 25。复合要好感 ≥ 45、信任 ≥ 30，分手当回合不能复合。每人每回合只能谈一次关系。','想加好感，优先选普通约会。私会还会增加暧昧。其他男角色好感达到 35 可能撞见约会，超过 80 可能发现私会。','想触发修罗场，可以在电台约人，再带另一位男角色去。看选项下方的醋意变化，累积到 8 就有机会触发对峙。'],
 ['午夜电台与指名点播','在大厅或手机打开「午夜电台」。不用等到晚上。看不出地点时，展开免费的背景声提示，再从三个地点中选一个。','猜错仍能回信。每猜对 3 次可以点播一次。选择 A 约好见面后，下一回合点「待赴约」。赴约花 1 点，回信或取消不花行动点。处理完约定后才能收新信。'],
 ['学业与升职','在读期间，学业经验达到 100、论文进度达到 100% 并完成两次汇报才能毕业。论文一到 20% 就去第一次汇报，达到 65% 后可做第二次，两次至少相隔 3 天。','工作日上课或到工位出勤，每次消耗 1 点行动点，增加对应经验 5 点。兼职学生两项可各做一次。打工每次净赚 ¥500，职场经验增加 5 点。<br>新档基础属性为 45–95。首次晋升需要 60 点职场经验、两项职业属性各达 70、两项相关技能合计达到 30。成为项目负责人后可进入高端场所，后续晋升还会考核资金、房车和心腹。具体条件见「学业与职业」。<br>从连续缺勤的第 5 个工作日起，每次缺勤都有 50% 的概率被辞退。重新求职可在手机「招聘」里预约面试。'],
 ['收入与资产','开局有 ¥100,000。点击大厅的资金查看收支、存款或取款。每月 30 天，首笔工资或生活费在第 31 天到账。'+internTerms30()+'<br>上班可获 ¥1,200–2,800 随机奖金，上课可获同额区间的奖学金。周日按有效出勤天数结算，每天 ¥1,000，满 5 天另奖 ¥3,000。管理层有月末奖金，每 360 天结算年终奖。<br>在商城买卖房车，回家时点地图上的「我的家」。','点大厅「资金」可以存取款和买房买车。入门住房和小车共 106,600 元。新档满勤两周，按最低日奖、无其他开销计算，买完可剩 21,400 元。'],
 ['存档与联写','换设备前，在「存档管理」导出 JSON 文件。把文件传到新设备，打开同一网址，选择「导入存档」。点击左上角 TR 可返回标题页。<br>使用长篇联写时，可自行复制原文规则和进度，交给选定的外部写作工具，再把正文粘贴回来。游戏不会自动发送资料。'],
 ['一份存档收集多个结局','第 14 或 28 回合进入终场。先在「存档」里手动保存一次，方便回到选择之前。','A 先判定能否交往，再依次检查复合经历、男性嫉妒对象、第二或第三位意中人，最后看第一位意中人的数值。B 可独自离开。C 看伤害，D 看真实暴露和对方好感。','达成后点「继续当前游戏」保留关系和资产。进入后日谈后，随时点「再次选择结局」。已点亮的结局可以在图鉴重温。']
 ]
 pop('玩法说明 · 新手必看','<section class="reader36"><div class="from36"><button onclick="guide()">世界观指南</button><button onclick="album()">结局图鉴</button></div>'+panel+sections.map(([title,...rows])=>'<details><summary>'+title+'</summary>'+rows.map(x=>'<p>'+x+'</p>').join('')+'</details>').join('')+'</section>')
}
function album(y=0,filter=0){
 const ids=lit36(),total=ends.length,n=ids.length
 const shown=routes.filter(([i])=>!filter||ids.includes(i)===(filter===1))
 const top='<section class="reader36"><div class="shelf36"><div><b>已点亮 '+n+' / '+total+'</b><progress aria-label="结局收集进度" max="'+total+'" value="'+n+'"></progress></div><button onclick="handbook36()">玩法说明 · 新手必看</button></div>'+
 '<div class="filter36">'+['全部','已点亮','未点亮'].map((name,k)=>'<button aria-pressed="'+(filter===k)+'" onclick="album(0,'+k+')">'+name+' '+[total,n,total-n][k]+'</button>').join('')+'</div>'+
 '<small>第 14 或 28 回合可选结局。A 在回应前检查交往门槛，其余数值按回应后计算。同一选项下优先命中靠前的条件。重温不会改变游戏进度。</small>'
 const cards=shown.map(([i,path,rule])=>{
  const lit=ids.includes(i),full=routes.find(r=>r[1][0]===path[0])[1]
  return '<article class="end36'+(lit?' lit36':'')+'"><div class="pair36"><small>'+esc(full)+'</small><span>'+(lit?'已点亮':'未点亮')+'</span></div><h3>'+esc(ends[i][0])+'</h3><p>'+esc(rule)+'</p>'+
   (lit?'<button onclick="replay('+i+','+filter+')">▷　重温'+(read('memory'+i)?.l?'首次达成片段':'结局正文')+'</button>':'')+'</article>'
 }).join('')
 pop('结局图鉴',top+(cards||'<p class="live36">'+(filter===1?'还没有点亮结局。点「全部」可以查看达成条件。':'恭喜，已点亮全部 '+total+' 个结局。')+'</p>')+'</section>')
 $('modal').scrollTop=y
}

