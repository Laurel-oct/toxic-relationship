const rooms=['图书馆','会议室','街角咖啡馆','江边步道']
const rosePaths=[
'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M10 18h4',
'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20q0-6 7-6t7 6M16 4q6 4 0 8M18 15q4 1 4 5',
'M3 6h18v14H3zM3 6l9 8 9-8M3 20l6-8M21 20l-6-8',
'M10 4Q10 12 2 13q8 1 8 9 1-8 8-9-7-1-8-9M18 2v6M15 5h6',
'M5 8h14l2 13H3zM8 10V7a4 4 0 1 1 8 0v3',
'M9 7a3 3 0 1 1 3 3v2L2 18v1h20v-1l-10-6',
'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14']
function roseState(){
 let r=g.rose||{}
 let owned=goods.map((_,i)=>i).filter(i=>!i||Array.isArray(r.owned)&&r.owned.includes(i))
 return g.rose={owned,wear:!isDress25(r.wear)&&owned.includes(r.wear)?r.wear:0,wall:validNum(r.wall,3)?r.wall:3}
}
function roseClock(){
 let i=g.done?5:5-g.ap
 return {time:['07:30','10:00','13:30','17:30','20:00','22:30'][i],light:[0,1,1,2,3,3][i],sky:/雨|伞/.test((g.event||'')+(g.story||'').split('\n')[0])||g.t===29?'小雨':['晴','多云','小雨','晴','大风','晴','多云','大风','小雨','多云','晴'][(g.t+g.w)%11]}
}
function storyArt(){
 let s=(g.event||'')+' '+(g.story||'').split('\n')[0]
 let j=[/图书馆|书架|自习/,/会议|汇报|提案/,/咖啡|餐厅|菜单|小店/,/江边|河边|步道|散步/].findIndex(re=>re.test(s))
 let url=j>=0?'place'+j+'.webp':/公寓|客厅|家里/.test(s)?'wide'+roseClock().light+'.webp':/教室|选课/.test(s)?'0.jpg':/街道|打车|车站|屋檐/.test(s)?'1.jpg':/化妆间|后台/.test(s)?'2.jpg':/办公室|工位/.test(s)?'3.jpg':g.w===4?'wide'+roseClock().light+'.webp':g.w+'.jpg'
 $('back').classList.remove('coverArt','titleArt');$('back').style.backgroundImage='url('+url+')'
 document.body.dataset.sky=roseClock().sky
}
function lobby(){
 preparePeople(g);town();roseState();onDay();refresh32();checkHeat25();sceneMusic(2)
 let upgraded=life().showUpgrade&&!town().pending&&!daily().ill
 if(upgraded)delete life().showUpgrade
 try{save(0,g)}catch{alert('自动保存失败，请导出存档。')}
 const {time,light,sky}=roseClock(),labels=['地图',town().mail?'手机 · '+messages().length:'手机','人物','邀约','养成','商城','衣柜','回忆'],costs=['行动 1 点','','','见面 1 点','练习 1 点','','','']
 screen(`<section class="rose">
 <picture><source media="(orientation:portrait)" srcset="tall${light}.webp"><img src="wide${light}.webp" alt=""></picture>
 <div class="dayline"><div><small>DAY ${String(today()).padStart(2,'0')}　星期${'一二三四五六日'[(today()-1)%7]}</small><div class="clock">${time}</div></div>
 <div class="ledger"><span>活动点 <strong>${g.ap} / 5</strong></span><button class="wallet34" onclick="walletCity()">资金 <strong data-balance>${money(balance())}</strong></button><span>天气 <strong>${sky}</strong></span></div></div>
 ${dayTools()}
 ${lobbyQuest44()}
 ${bookButtons36()}
 <div class="chapter"><div><button class="shiftTag" onclick="career()">${assignment()} · ${shiftName()}　${(today()>1&&today()%30===1)?'本月已结算':life().pay34?.closed===today()&&life().pay34.days?'周奖 +'+money(weeklyAmount34(life().pay34.days)):life().rewarded===today()?'奖金到账':'学业与职业'}</button><button class="shiftTag" onclick="jobsBoard()">找兼职 · 接班 1 点</button><button class="shiftTag fmTag35" onclick="radio35()"><span aria-hidden="true">◉</span> <span data-fm35>${radioLabel35()}</span></button><br><small>${g.done?'今日回顾':'当前故事'}　/　${chapterLabel34()}</small>
 <h2>${esc(g.event||'')}</h2><p>${esc(g.done?g.log.at(-1).out:(g.story||'').split('\n')[0])}</p>
 <button class="primary" onclick="render()">${g.done?'查看结果':'继续剧情'}</button>${g.end!=null?'<button class="primary" onclick="continue34()">进入后日谈 · 继续生活</button> <button onclick="afterSummary()">结束本局 · 看总结</button>':g.done?'<button onclick="next()">下一天</button>':''}${g.arc.after34&&g.end==null?'<button onclick="afterSummary()">后日谈 · 本局总结</button>':''}${g.arc.after34?.notice?'<p class="questDoneLine">'+esc(g.arc.after34.notice)+'</p>':''}<button class="line32" onclick="network32()">感情关系 · ${esc(who32(g.arc.focus))}</button>${calendarButton()}<button onclick="slots()">存档</button></div></div>
 <nav>${labels.map((l,i)=>`<button onclick="roseOpen(${i})"><svg viewBox="0 0 24 24"><path d="${rosePaths[i]}"/></svg><span>${l}</span><small>${costs[i]}</small></button>`).join('')}</nav></section>`,1)
 document.body.dataset.sky=sky
 if(town().pending)encounter();else if(daily().ill)hospital();else if(typeof callState==='function'&&callState()?.pending&&callVisible(callState().pending)&&callState().shownDay!==g.t)incomingCall();else if(upgraded)showRelease25()
}
function activityButton(i){
 if(g.arc)return actionButton32(i)
 return g.spent.includes(i)?activityCard(g,i):`<button class="roseAct" onclick="roseDo(${i})" ${g.done||g.ap<cost[i]?'disabled':''}>${acts[i]}<span>${g.done?'今日已结束':g.ap<cost[i]?'活动点不足':cost[i]?'−'+cost[i]+' 点':''}</span></button>`
}
let currentRose=0
function roseDo(i){
 if(g.done||g.spent.includes(i)||g.ap<cost[i])return
 if(!effort(cost[i]?6:2,0,!cost[i]))return
 activity(g,i);g.ap-=cost[i];g.spent.push(i);lobby();roseOpen(currentRose)
}
function roseOpen(i){
 if(typeof navReset==='function')navReset()
 if(resting()&&![1,2,5,6,7].includes(i))return hospital()
 currentRose=i
 if(town().pending)return encounter()
 if(i===0)return cityMap()
 if(i===1)return mobile()
 if(i===2)return peopleView()
 if(i===3)return invite()
 if(i===4)return training()
 if(i===7)return historyView()
 return shop(i===5?0:2)
}

function lobbyQuest44(){
 const card=questCard()
 if(!card)return ''
 return card+'<button class="questOpen44" onclick="openQuest44()">首日任务　'+questCount(questState())+' / 6 <span>查看任务 ›</span></button>'
}
function openQuest44(){
 questCollapsed=false
 pop('首日任务',questCard().replace(/<button onclick="questCollapsed=[^<]*<\/button>/,''),undefined,true)
}
