// 居家场景。只在原活动成功结算时抽取插曲，写入同一份手记。
function homeMoment(i,who){
 const v=daily()
 if(who>=0||v.homeDay===today()||resting()||town().pending||Math.random()>=.28)return ''
 const lines=[
 ['枕头底下硌着一枚袖扣。你摊开手，才想起来，那天他来时穿的是短袖。','刚要睡着，手机亮了。那句「睡了吗」被撤回，隔了半分钟，又原样发来。'],
 ['热气慢慢爬上镜子，一行用手指写过的字浮了出来。你只辨出最后两个字，等我。','你伸手去拿毛巾，碰到一条干净的。昨天那条还挂在阳台上。'],
 ['书页里滑出一张电影票。背面是他的字，「她笑的时候，我错过了结尾。」','台灯下，旧便签上透出上一页留下的笔痕。有人把你的名字练了整整一行。'],
 ['楼下的车闪了两下灯。你拉上窗帘再掀开，那辆车还在，驾驶座却空了。','沙发缝里有张小票。两杯咖啡，一杯没加糖。那天他说他一个人。'],
 ['冰箱里的柠檬被切成薄片，仔细挑掉了籽。你只提过一次，嫌柠檬籽苦。','橱柜最里侧多了一只杯子。和你常用的那只一样，连杯柄上的缺口都在同一边。']
 ]
 v.homeDay=today()
 return '\n\n◇　'+pick(lines[i])
}
;(()=>{
 const original=myPlace,oldMenu=roomsMenu
 window.classicRoom41=room25
 roomsMenu=()=>oldMenu().replaceAll("room25(","classicRoom41(")
 let current=0,hints=false
 const names=['客厅','卧室','厨房','浴室','玄关','书房']
 const actions={
 手机:()=>mobile(),衣柜:()=>shop(2),背包:()=>bag(),便当:()=>menu25(),手记:()=>historyView(),
 出门:()=>cityMap(),住宅:original,电脑:()=>life().paper&&!life().graduated?campus31(true):career(),
 邀请:()=>visit(0),车库:()=>visit(1)
 }
 function visit(c){let why=quietReason(c,0);if(why)note(why);else guestList(c)}
 const plans=[
 [[1,40,18,32,30],[20,5,57,55,31],[1,73,34,24,'衣柜'],[64,67,16,22,20],[42,64,22,22,'背包']],
 [[8,62,15,27,'手机'],[24,45,20,22,1],[27,68,55,30,0],[85,24,15,45,'衣柜'],[1,6,14,31,'手记']],
 [[0,12,16,84,'便当'],[39,57,36,28,40],[73,30,25,45,'背包']],
 [[0,43,29,32,11],[30,8,24,73,10],[62,54,37,36,10],[2,0,23,42,'衣柜']],
 [[17,59,16,24,'车库'],[70,13,12,29,'邀请'],[82,6,18,77,'衣柜'],[40,3,29,87,'出门'],[17,27,17,31,'住宅']],
 [[0,12,17,50,'衣柜'],[17,53,13,28,'背包'],[31,44,14,27,20],[45,39,14,31,'电脑'],[59,52,15,24,21],[74,9,14,37,22]]
 ]
 const css=document.createElement('style')
 css.textContent=`
 #modal:has(.apt41){width:min(98vw,1040px);max-width:100vw;padding:12px;background:#151419;color:#f3ebe4}
 .apt41 .view41{position:relative;isolation:isolate;overflow:hidden;border-radius:12px;background:#201d20}
 .apt41 img{display:block;width:100%;aspect-ratio:1672/941;height:auto;pointer-events:none}
 #modal .apt41 .view41 button{position:absolute;display:grid;place-items:center;padding:0;margin:0;min-width:0;min-height:0;background:transparent;border:0;box-shadow:none;transform:none;touch-action:manipulation}
 .view41 span{opacity:0;pointer-events:none;white-space:nowrap;font:12px/1.5 sans-serif;color:#fff5ea;background:#171419ed;padding:3px 5px;border:1px solid #efd5b463;border-radius:7px;transition:opacity .16s}
 .view41.show41 span,.view41 button:focus-visible span{opacity:1}
 @media(hover:hover){.view41 button:hover span{opacity:1}}
 .apt41 .tabs41{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:2px;margin:6px 0}
 #modal .apt41 .tabs41 button,#modal .apt41 .tools41 button{background:none;color:#d1c6c2;font-size:14px;letter-spacing:0;padding:9px 0;margin:0;border:0;border-radius:6px;min-width:0;min-height:44px;touch-action:manipulation;box-shadow:none}
 #modal .apt41 button[aria-pressed=true]{background:#493b39;color:#ffe2bd}
 .apt41 .tools41{display:flex;position:static;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
 .apt41 output{display:block;font:13px/1.6 sans-serif;color:#dfcbb6}
 .apt41 .notes41{margin-top:8px;border-top:1px solid #efd5b433;padding-top:8px}
 .apt41 .notes41 div{display:flex;justify-content:space-between;gap:12px;padding:3px 2px;font-size:13px;line-height:1.6}
 .apt41 .notes41 b{color:#ffe2bd;white-space:nowrap}
 .apt41 .notes41 span{color:#d8c6bd;text-align:right}
 @media(max-width:520px){#modal:has(.apt41){padding:7px}.view41 span{font-size:10px;padding:3px 2px}}
 `
 document.head.append(css)
 function note(s){const o=document.querySelector('.apt41 output');if(o)o.textContent=s}
 const actionNotes={手机:'打开手机 · 0 点',衣柜:'打开衣柜 · 穿戴后属性加成生效',背包:'查看便当 · 自己吃：体力 +5 · 心情 +5 · 随机技能 +1；赠送：好感 +3（命中喜好 +4）· 男性暧昧 +4 · 体力 −2',便当:'制作便当 · 1 点 · 体力 −4 · ¥300 · 烹饪技能 +4',手记:'打开回忆手记 · 0 点',出门:'打开城市地图 · 行动 1 点',住宅:'住宅与车库 · 查看房产、车辆与原活动菜单',电脑:'学业与职业 / 毕业论文 · 写作 1 点 · 体力 −4 · 心情 +1 · 导师好感 +5',邀请:'邀请到家 · 选定回应后私会 1 点，好感等数值随回应变化',车库:'车内私会 · 选定回应后私会 1 点，好感等数值随回应变化'}
 function info(k){
 if(typeof k==='string')return [{便当:'制作便当',电脑:life().paper&&!life().graduated?'毕业论文':'职业',住宅:'房车管理',邀请:'邀请到家'}[k]||k,actionNotes[k]||'']
 const i=Math.floor(k/10),j=k%10
 return [rooms25[i][2][j][0],houseNote(i,j)]
 }
 function enter(k){
 if(resting())return hospital()
 if(town().pending)return encounter()
 if(typeof k==='string')return actions[k]()
 if(g.done||g.end!=null)return note('今天已经结束。')
 if(!g.ap&&k!==1)return note('行动点不足，晚安问候仍可使用。')
 houseAct(Math.floor(k/10),k%10)
 }
 function draw(i){
 if(resting())return hospital()
 if(town().pending)return encounter()
 if($('modal').open&&$('modal').querySelector('.apt41'))navTitle=''
 current=i
 const spots=plans[i].map(([x,y,w,h,k],n)=>{
 let [s,d]=info(k)
 return `<button data-spot="${n}" aria-label="${s}" title="${s} ${d}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"><span>${s}</span></button>`
 }).join('')
 pop('家　·　'+names[i],`<section class="apt41" data-scene="${i}"><div class="frame44"><div class="view41 ${hints?'show41':''}"><img alt="${names[i]}" src="apartment-2-5d-prototype/${i}.webp">${spots}</div></div><div class="side44">
 <div class="tabs41">${names.map((s,j)=>`<button data-room="${j}" aria-pressed="${i===j}">${s}</button>`).join('')}</div>
 <div class="tools41"><small>行动点　${g.ap} / 5</small><button id="hint41" aria-pressed="${hints}">${hints?'隐藏提示':'显示提示'}</button><button id="manage41">住宅与车库</button><button onclick="cityMap()">出门</button></div>
 <button class="info41">活动说明与消耗</button><output aria-live="polite">轻点画面中的物品。日常活动 1 点，晚安问候和打开功能 0 点。</output>
 <div class="notes41">${[...new Map(plans[i].map(p=>[p[4],info(p[4])])).values()].map(([n,d])=>`<div><b>${n}</b><span>${d}</span></div>`).join('')}</div></div></section>`)
 }
 // Dialog history restores HTML. Delegate once so restored rooms stay interactive.
 const dlg=$('modal')
 dlg.addEventListener('click',e=>{
 const b=e.target.closest('button'),root=b?.closest('.apt41')
 if(!root)return
 const i=current=+root.dataset.scene
 if(b.hasAttribute('data-room'))return draw(+b.dataset.room)
 if(b.hasAttribute('data-spot'))return enter(plans[i][+b.dataset.spot][4])
 if(b.id==='hint41'){
 hints=root.querySelector('.view41').classList.toggle('show41')
 b.setAttribute('aria-pressed',String(hints));b.textContent=hints?'隐藏提示':'显示提示'
 }else if(b.id==='manage41')original()
 else if(b.classList.contains('info41'))pop(names[i]+' · 活动说明',root.querySelector('.notes41').outerHTML+cityButton('返回房间','closeModal()'),undefined,true)
 })
 for(const type of ['focusin','pointerover'])dlg.addEventListener(type,e=>{
 const b=e.target.closest('.apt41 [data-spot]')
 if(b)note(b.title)
 })
 dlg.addEventListener('error',e=>{if(e.target.matches?.('.apt41 img'))note('场景未加载，请点住宅与车库使用原活动菜单。')},true)
 myPlace=()=>draw(current)
 room25=i=>draw([1,3,5,0,2][i])
})()
