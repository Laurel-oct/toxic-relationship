// V90 家园沉浸式房间互动：大厅「我的家」全屏直达，四房间热点互动，结算复用 houseAct。
let home90Room=0
const home90Rooms=[
 {name:'客厅',desc:'落地玻璃外，整座城正沉进暮色，屋里却还没开灯。',spots:[
  ['沙发 · 小憩','体力 +12 · 心情 +8 · 1 点',51,14,68],
  ['落地窗 · 眺望','心情 +5 · 观察技能 +1–2 · 1 点',31,50,42],
  ['茶几 · 阅读','学识 +4 · 表达技能 +2 · 1 点',20,72,74],
  ['台灯 · 看电视','体力 +3 · 心情 +7 · 1 点',30,86,58]]},
 {name:'卧室',desc:'床头灯还亮着，锁屏跳出一行未读，像在等谁先翻面。',spots:[
  ['床 · 休息睡觉','体力 +30 · 心情 +20 · 1 点',0,30,70],
  ['书桌 · 学习工作','学识 +4 · 表达技能 +2 · 1 点',20,74,62],
  ['手机 · 晚安问候','打开联系人 · 0 点',1,52,80]]},
 {name:'厨房',desc:'冰箱门上吸着张手写菜谱，字迹被水汽晕开半笔。',spots:[
  ['灶台 · 试做新菜','心情 +5 · 烹饪技能 +1–3 · 1 点',40,36,64],
  ['餐桌 · 制作便当','选菜 · ¥300 · 烹饪技能 +4 · 1 点',41,68,72]]},
 {name:'阳台',desc:'细雨打湿栏杆，天边炸开几簇粉烟花，转瞬即散。',spots:[
  ['栏杆 · 看雨','心情 +8 · 体力 +5 · 1 点',50,50,58],
  ['窗边 · 眺望','心情 +5 · 观察技能 +1–2 · 1 点',31,78,40]]}
]
function home90Art(r){
 const light=roseClock().light
 if(r===0)return `<picture><source media="(orientation:portrait)" srcset="tall${light}.webp"><img src="wide${light}.webp" alt=""></picture>`
 if(r===1)return `<picture><source media="(orientation:portrait)" srcset="tall${light}.webp"><img src="wide${light}.webp" alt="" style="filter:brightness(.72) saturate(.9);object-position:30% 60%"></picture>`
 if(r===2)return `<img src="place2.webp" alt="" style="filter:brightness(.85)">`
 return `<img src="${typeof phoneWallNye!=='undefined'?phoneWallNye:'rain39.webp'}" alt="" style="object-position:50% 26%">`
}
function home90(r=0){
 if(resting())return hospital()
 if(town().pending)return encounter()
 home90Room=r
 const c=roseClock(),room=home90Rooms[r],desc152=r===3&&!/雨/.test(c.sky)?'栏杆外是'+c.sky+'的天，城市灯火一层层亮起来，风把心事吹散了些。':room.desc
 const spots=room.spots.map(([label,note,id,x,y])=>{
  const off=g.done||(!g.ap&&id!==1)
  return `<button class="home90Spot" style="left:${x}%;top:${y}%" ${off?'disabled':''} onclick="home90Act(${id})"><b>${label}</b><small>${off?(g.done?'今日已结束':'活动点不足'):note}</small></button>`
 }).join('')
 screen(`<section class="home90">${home90Art(r)}
 <div class="home90Head"><small>DAY ${String(today()).padStart(2,'0')}　${c.time}　${c.sky}　活动点 ${g.ap} / 5</small><h2>我的家 · ${room.name}</h2><p>${desc152}</p></div>
 ${spots}
 <nav class="home90Bar">${home90Rooms.map((x,i)=>`<button class="${i===r?'on':''}" onclick="home90(${i})">${x.name}</button>`).join('')}<button onclick="myPlace()">资产 · 邀请</button><button onclick="lobby()">回大厅</button></nav>
 </section>`,'wide'+c.light)
}
function home90Act(id){
 if(id===50||id===51){
  if(g.done||resting()||town().pending||!g.ap)return
  g.ap--
  const msg=id===50?'你扶着栏杆听雨声，烟花在云层后明灭，像没说出口的暗号。\n'+adjust25(5,8):'蜷进沙发半晌，靠垫还留着日照的余温。\n'+adjust25(12,8)
  const name=id===50?'阳台看雨':'沙发小憩'
  cityNote(name+' · '+msg);lobby();home90(home90Room)
  pop(name,'<p>'+esc(msg)+'</p>'+cityButton('继续在家','modal.close()'))
  return
 }
 houseAct(Math.floor(id/10),id%10)
}
