const gain32=(m,k)=>m?(k?6:8):(k?6:9)
function suffix32(fn){
 const found=/^(\w+)\(([-\d, truefals]+)?\)$/.exec(fn)
 if(!found)return ''
 let [,method,args]=found,[a,b,c,k]=(args||'').split(',').map(Number),v=daily(),extra=[]
 const add=(s,n)=>{if(n)extra.push(s+(n>0?' +':' −')+Math.abs(n))}
 const vital=(e,m)=>{add('体力',limit100(v.energy+e)-v.energy);add('心情',limit100(v.mood+m)-v.mood)}
 const link=(i,f,m=0,j=0,gift=false,show=false)=>{
 let l=town().links[i]
 if(!l)return
 let ds=[typeof paceScale==='function'?paceScale(f,l[0]):f,g.arc.roles[i].male?(typeof paceScale==='function'?paceScale(m,l[1]):m):0,j],copy=l.map((x,z)=>limit100(x+ds[z])),key=life().ready
 if(gift&&key!=null&&life().items[key]){
 let row=gifts25[key];extra.push('含'+row[0]+' ×1');copy=copy.map((x,j)=>limit100(x+row[4+j]))
 }
 difference(l,copy).forEach((x,j)=>add((show?who32(i):'')+axes32[j],x))
 }
 switch(method){
 case 'settle':extra.push('行动点 −1','费用 ¥'+districts[a][4]);link(b,gain32(c,k),c?(k?3:6):0,0,c);vital(-10,4);break
 case 'privatePass':if(args.includes('null'))return '';extra.push('行动点 −1');link(b,c?6:9,c?3:7,0,true);vital(-10,5);break
 case 'ring':if(!Number.isInteger(b))break;link(a,[2,-1,1][b],0,b===1?1:0);vital(-2,b===1?-3:1);break
 case 'chance':if(!Number.isInteger(c))break;link(b,c?3:6);vital(-7,2);break
 case 'forecastText':if(!args)break;link(0,a?0:1,0,a?1:0);vital(-2,0);break
 case 'answerCity':{let m=messages()[b]
  if(m?.kind==='chain'&&typeof chainDefs!=='undefined'){let def=chainDefs.find(d=>d.id===m.chain),st=g.arc?.chains?.per?.[m.chain],stage=def?.stages[m.chainStage??st?.sentStage??st?.stage],opt=stage?.options[Math.max(0,Math.min(a,stage.options.length-1))]
   if(opt){let f=opt.fx[0];if(f>0&&typeof emoOf==='function'&&emoOf(m.i).fatigue>=60)f=Math.ceil(f/2);link(m.i,f,opt.fx[1],opt.fx[2]);if(opt.trust)add('信任',opt.trust)}else link(m.i,a?1:2)}
  else if(m?.kind==='secretFrag'){link(m.i,[2,0,-2][a]??0,[1,0,0][a]??0,[-1,0,2][a]??0);if(a===0)add('信任',3)}
  else if(m?.kind==='secretTruth'){link(m.i,[1,3,-3][a]??0,[0,2,0][a]??0,[-1,-2,3][a]??0);if(a===1)add('信任',5)}
  else if(m?.kind==='exContact'||m?.kind==='exChat'){link(m.i,[3,-2,-8][a]??0,[2,0,0][a]??0);if(a===0)add('信任',2)}
  else if(m?.kind==='exConflict'){if(a===0){add('信任',4);add('醋意',-3)}else if(a===1)add('醋意',3);else{add('信任',3);add('醋意',-4)}}
  else if(m?.kind==='exFound'){add('信任',a?-8:-4);add('醋意',a?8:6)}
  else link(m?.i,a?1:2);vital(-2,0);break} // 连续事件按钮预览与实际结算同源，不再用通用 +2/+1 预测
 case 'roof':if(!Number.isInteger(b))break;link(a,b?1:3,b?0:2);vital(-7,2);break
 case 'goodnight':if(v.night[a]!==today()&&typeof nightGain==='function'){let [nf,na]=nightGain(a);add('好感',nf);add('暧昧',na);vital(-2,0)}break
 case 'lunch25':if(b===-1){vital(5,5);extra.push('随机技能 +1')}else if(Number.isInteger(b)){link(b,taste(b)===a?4:3,4);vital(-2,0)}break
 case 'pack25':extra.push('烹饪 +4','¥−300','行动点 −1');vital(-4,0);break
 case 'interview':if(!args)break;extra.push('行动点 −1');vital(-6,b===undefined&&a===vacancies[v.apply?.id]?.[4]?6:-5);break
 case 'resolveCity':{let q=town().pending;if(!q)break;link(q.j,q.m?[-1,-6,-2][a]:0,0,q.m?[1,4,2][a]:[1,2,1][a],false,true);link(q.i,[-8,2,-1][a],[-4,1,0][a],[5,0,1][a],false,true);vital(-2,-7);break}
 case 'finishClash':{let q=town().pending;if(!q)break;link(q.j,[-1,2,-3][a],0,[-2,-4,1][a],false,true);link(q.i,[0,-5,2][a],0,[0,3,-1][a],false,true);vital(-2,-6);break}
 case 'bond25':extra.push('行动点 −1');vital(-5,1);break
 }
 return extra.length?'　·　'+extra.join(' / '):['forecastText','answerCity','goodnight'].includes(method)&&args?'　·　数值不变':''
}
function invite(d=-1){
 if(resting())return hospital()
 currentRose=3
 pop('选择同行的人','<small>约会与私会每次 1 点。好感达到 35 的其他男角可能撞见约会，超过 80 才可能发现私会。醋意达到 8 会引发对峙。</small>'+g.arc.roles.map((r,i)=>{
 const l=town().links[i]
 return '<div class="note"><b>'+esc(who32(i))+'</b>　<small>'+current32(i)+' · 好感 '+l[0]+(r.male?' · 暧昧 '+l[1]+' · 醋意 '+l[2]:'')+'</small><div>'+(r.male?[0,1]:[0]).map(m=>cityButton(r.male?m?'私会':'约会':'朋友出行',d<0?'cityMap('+i+','+m+')':'visit('+d+','+i+','+m+')',g.done||g.ap<1)).join('')+cityButton('关系选择','relation32('+i+')')+'</div></div>'
 }).join('')+activityButton(4),null,true)
}
const friends32=[
 ['她把一本绝版书借给你，里面有整页读书笔记。','替她整理索引','请她把笔记投给校刊'],
 ['展方把你俩排在同一个签到时段，她赶着去面试。','帮她把展示板搬过去','替她换一个时段'],
 ['她要给新租的屋子挑一盆花。房间朝北，阳光很少。','一起请教园丁','帮她把最喜欢的那盆送回家'],
 ['店里临时取消了她的试饮活动。她对着一整排杯子发愁。','陪她把咖啡分给街坊','帮她在群里重新招募'],
 ['字幕滚到末尾，朋友的短片名字一闪而过。她举起手机，没来得及拍。','请工作人员帮忙找片尾页','把导演交流会的时间抄给她'],
 ['有人临时缺席读剧会。她捏着两个人的台本，看了看你。','替她接另一角的台词','帮她联系候场的朋友'],
 ['她把一沓没贴邮票的明信片递给你，全是写给老同学的。','帮忙写上地址','提议趁大家都在办场聚会'],
 ['河边的公益跑少一位志愿者，她一手拿水一手举路牌。','接过路牌','去补给站叫人'],
 ['旧唱片义卖的价格标签全掉了。她翻到第三箱还是没找到清单。','一起重新编号','问店主借进货单核对']
]
function friendship32(d,i,k){
 let qa=friends32[d],why=blocked(d,i),b=districts[d][1],fee=districts[d][4],r=g.arc.roles[i]
 if(r.male||town().pending)return
 let s=scene32(part32(r.origin,-1,i),'friend'+d,b,'@q约你来'+b+'。'+qa[0],qa[1]+'|「我还以为你会介意上次的事。」她收好东西，主动约了下一次。|竞好感+8 竞信任+5 行动点-1 体力-6 心情+3',qa[2]+'|她把联系方式存进手机。「这回算我欠你个人情。」|竞好感+6 竞信任+7 行动点-1 体力-6 心情+3')
 if(k==null)return pop(b,'<p>'+esc(s.body)+'</p>'+(why?'<p>'+why+'</p>':s.opts.map((o,j)=>{o.say+=' · ¥'+fee;return choice32(s,j,'friendship32('+[d,i,j]+')')}).join(''))+cityButton('返回地图','cityMap()'))
 if(why)return
 post(-fee,b+' · 朋友出行')
 let o=s.opts[k],delta=apply32(s,o)
 cityNote(b+' · '+o.say+'\n'+o.out,i);town().book.at(-1).d=d;recordChat(i,b,o.say,o.out);questDone(2);questDone(4)
 lobby();if(!resting())pop(b,'<p>'+esc(o.out)+'</p>'+amounts32(delta)+cityButton('返回地图','cityMap()'))
}
function discover32(i,m,place,via,d,msg){
 const z=town(),a=g.arc,ids=men32().filter(j=>j!==i&&(m?z.links[j][0]>80:z.links[j][0]>=35))
 if(!ids.length||Math.random()>=(m ? .38 : .24))return
 const j=ids.includes(a.partner)?a.partner:pick(ids),c=part32(j,i)
 const source=d<0?'通话接通时，@b在身旁叫了你的名字':schedule(j,Math.max(0,slotNow()-1))===d?'@n从'+place+'出来，正好看见@b接过你的包':via+'，消息传到了@n那里'
 let s=scene32(c,'witness',m?'私会 · 露出的破绽':'约会 · 多出来的人',source+'。\n\n'+(mate32(j)?'「我问过你要不要一起去，你说再看。」':'「我差点也约你去那儿。」')+'@n停了两秒。「是你先约的他吗？」',
 '直接说出和@b见面的事|「你说得这么坦白，我连生气都像没资格。」他没再往下问。|信任+4 醋意+1'+(m?' 好感-2':''),
 '「我一个人来的。」把同行的事瞒下来|他没争，隔了几分钟又把原话重复了一遍。|信任-6 醋意+'+(m?'5 好感-6':'2')+' 伤害+3|lie',
 '「我不打算为了见你就不再见他。」|「明白了。」他改了明天的安排，没再把空出来的时间发给你。|次好感+4 醋意+'+(m?'4 好感-4':'2')+' 真心+3')
 s.source=s.body.split('。')[0];z.pending={i,j,m,scene32:s,context:msg}
}
function checkHeat25(){
 let z=town(),a=g.arc
 if(!a||z.pending||resting()||g.done||g.end!=null)return
 let j=men32().filter(i=>z.links[i][2]>=8&&a.roles[i].heated!==g.t).sort((x,y)=>z.links[y][2]-z.links[x][2])[0]
 if(j===undefined)return
 const evidence=a.evidence.filter(e=>e.j===j).at(-1),i=evidence?.i??men32().find(i=>i!==j)
 if(i==null)return
 let c=part32(j,i),r=a.roles[j]
 let s=evidence?.day===today()&&validNum(evidence.fmPlace,8)&&validNum(evidence.fmChoice,2)?radioClash35(c,evidence):scene32(c,'clash','修罗场 · '+['别替她答','第三把椅子','晚到的解释'][r.chapters%3],
 (evidence?evidence.source+'。'+(evidence.lied?'可你明明说过那天只有你自己。':''):'展场散会，@n看见@b在等你。')+'\n\n'+['@n先叫住了@b。「有件事想请教你。她也让你别等吗？」\n「没问过。」@b看向你，「我愿意等。」','@b刚坐下，@n把第三把椅子挪到了你身边。「这次别私聊了。你把那天的话再讲一遍。」','@n放下两杯水。「我只准备了两杯。」@b去柜台又拿了一杯。「正好，我们有时间说清楚。」'][r.chapters%3],
 '让@b先走，单独和@n说清楚|人真的走了，@n又把话咽了回去。「你会追出去吗？」|醋意-7 好感+5 次好感-4 次醋意+3',
 '「@n，我想跟@b走。」|他点头让路，等两个人都走出门，才发来一句「我还是想听你说为什么」。|好感-7 醋意-4 次好感+8 伤害+4',
 '「两个人都留下。我自己说。」|没有人替你打断那段沉默。@n把两只杯子都推远了一点。「我听着。」|信任+7 次信任+5 醋意-6 真心+4')
 z.pending={i,j,scene32:s}
}
function trouble32(k){
 const z=town(),q=z.pending,s=q.scene32
 if(k==null)return pop(esc(s.title),(q.context?'<details open><summary>刚才的约会</summary><p>'+esc(q.context)+'</p></details>':'')+'<p>'+esc(s.body)+'</p>'+s.opts.map((o,j)=>choice32(s,j,'trouble32('+j+')')).join(''))
 const o=s.opts[k],delta=apply32(s,o),a=g.arc
 if(s.key==='witness'){
 a.evidence.push({j:q.j,i:q.i,day:today(),source:s.source,lied:o.action==='lie'})
 a.evidence=a.evidence.slice(-36)
 }else{a.roles[q.j].heated=g.t;a.roles[q.j].chapters++}
 stamp32(s,k,o,delta);cityNote(s.title+'\n'+o.say+'\n'+o.out,q.j)
 delete z.pending
 lobby();if(!z.pending&&!resting())pop('余波','<p>'+esc(o.out)+'</p>'+amounts32(delta)+cityButton('感情关系','network32()'))
}
function legacyCall32(){
 let q=town().pending
 q.scene32=scene32(part32(q.j,q.i),'witness','旧日来电','@n来电，@b将手机递还给你。','接起来，告诉他自己在哪里|他说知道了。|信任+3 醋意+1','稍后再回|来电安静了。|醋意+2')
 q.scene32.source=who32(q.j)+'曾在你们见面时打来电话';q.context=q.msg;delete q.incoming;trouble32()
}
function obsession25(k){let q=town().pending;delete town().pending;shiftLink(q.i,[2,-3,0][k],0,[-8,5,-5][k]);lobby()}
function actionButton32(i){
 if(i===3)return '<button onclick="invite()">主动邀约 · 1 点</button>'
 if(i===5)return '<button onclick="archive32()">展场群聊</button>'
 if(g.spent.includes(i))return activityCard(g,i)
 const s=g.arc.scene||part32(0),o={fx:['信任+3 体力-4 行动点-1','不安+1 体力-2','不安-4 心情+6 体力-3 行动点-1','','好感+4 暧昧+4 体力-5 行动点-1'][i]}
 return '<button class="activity32" onclick="act('+i+')" '+(g.done||g.ap<cost[i]?'disabled':'')+'>'+acts[i]+preview32(s,o)+'</button>'
}
function act(i){
 if(g.done||g.spent.includes(i)||g.ap<cost[i]||town().pending||resting())return
 const s=g.arc.scene,prior=values(g),o={fx:['信任+3 体力-4 行动点-1','不安+1 体力-2','不安-4 心情+6 体力-3 行动点-1','','好感+4 暧昧+4 体力-5 行动点-1'][i]}
 g.moves??={};g.arc.activity??={};g.arc.activity[i]=apply32(s,o);g.moves[i]=difference(prior,values(g));g.spent.push(i)
 refresh32();render()
}
function clue(i){
 let s=g.arc.scene,a=g.arc,r=a.roles[s?.i??0],n=who32(s?.i??0)
 return [n+['一直在等你先看他。','在你抬头时把目光挪开了。','想说话，又突然抿住嘴角。'][attach.indexOf(r.style)],a.feed.at(-1)?.line||'暂时没有新动态。','你先关了消息提醒，等呼吸平稳才重新打开。','邀约已记录。',n+'说：「你想听真话，还是想听我说离不开你？」',g.echo][i]
}
function activityCard(p,i){return '<div class="note">'+acts[i]+amounts32(p.arc.activity?.[i]||[])+'<p>'+esc(clue(i))+'</p></div>'}
function showRelease25(){
 try{save('release',152)}catch{}
 pop('V154 · 第二局修复','<p>大厅一键日常不再遮挡出勤/我的家/医院/背包，任务板与来电横幅不再重叠。修罗场对手固定，选项预览与结算一致、隐藏醋意也写明，点一次进余波。undefined、笑脸占位、备忘录日志、音乐分享方向修好；海边书店不再串展场，交往后档案状态同步。好感起步与免费涨幅放慢，轻活动体力减半。天气当天冻结、角标统一、生日起提醒、创建空名定位、结局总结剧本名分清、设置全中文、感情页可读。上一版：未读不再爆炸：两天前的旧消息自动归档已读，徽标最多显示 20+，微信列表顶部有一键全部已读，通知同会话只留最新一条。朋友圈只保留近 3 天、每天最多 10 条新动态，打开不再滚到底部刷屏。经济有了压力：新档开局资金 ¥30,000，打卡随机奖 ¥600–1,400，周奖每天 ¥500、满勤另加 ¥1,500，买房买车要认真攒。好感节奏放慢：同一人每天正向好感有上限，好感 80 后涨幅减半、95 后每次最多 +1，不再第 7 天满格第 8 天求婚。清洁有明确恢复：大厅一键日常旁有「洗澡 · 清洁 +35」，清洁偏低时状态栏会提示。一键日常一次清未读、洗澡、打卡。修罗场 3 天冷却，不再天天同桌对峙。大厅常驻工作日历：周几、休息日、今天要不要打卡一目了然，休息日硬性不打卡、兼职照常。上一版：完整试玩后修了一批体验问题：首日任务「回一条消息」私聊、群聊、短信回复都算数，已回过的旧档会自动补记；任务板和剧本弹窗不再提前剧透伏笔，只给模糊线索。约会结果「查看回信」直接打开信件页看原文并回复，不再跳去微信。商城文案统一：购物穿戴不耗行动点、只花钱扣体力 2，钱包新增「资金流水」标题，每笔收支都查得到。未知号码短信按号码合并成一条会话，详情里能拉黑，拉黑后短信和来电都不再来，未知号也不会被合并进群通话；短信回复有自动回执。地点去不了会写清原因：午夜唱片店午后开放的时间、小剧场收班、今天已在同地点打过工或到访过。弹窗关掉不再留残层，回大厅或主页会清掉旧层；通话选项和输入框不再横向溢出。聊天里不再出现 undefined 和未填占位符，同一人重复发的同一句只留一条，快捷回复去重并补足 6 条对题。男性角色头像按性别绑定固定形象，不再顶着女性头像；朋友圈配图跟地点走，非雨天不再配雨图，家园阳台文案随当天天气变。上一版：存档不再撑爆：朋友圈和聊天里的地图图以前把整张图片重复存进存档几百次，存档涨到 22MB 后自动保存一直失败；现在只存图片编号，读档时自动还原，导出文件也一起瘦身。保存真失败时会明确弹窗告诉你，并引导导出备份，手动保存失败也不再静默。同居、求婚、结婚、选称呼这一串弹窗不再层层叠压：关掉一层不会再露出旧的未设置弹窗，大厅也不会同一次刷新连弹同居和求婚。新开游戏前会先警告：已有自动存档时会提醒覆盖，可以先导出备份或转存到手动存档再新开。住院不再打乱回目：休养不推日历、不占主线回数，14 回就是 14 天，短信群聊日期不再跳号，秘密真相未回复前不重复推送；体力或心情偏低时状态栏会提前红字预警。上一版：全屏通话页「返回手机」修好了：此前通话页压在手机上面，点了只在底下切换、看似没反应，现在直接回到手机桌面。深夜拨打不再总关机：离线时关机、无人接听、被吵醒接听都有可能，重拨结果也会变。群聊回复不再混在一起：雾川、朋友、同事、部门小群、聚会群、一家人、老朋友、课题小群与自建群各用各的回复池，再按吃喝、工作、天气、八卦、难过、秀恩爱等话题分开；第二位接话的人也说本群本话题的话，不再全是「同意楼上」。家人群每位家人说自己的话，不会被通用句盖掉。群里的快捷回复也改走各群专属池，不同群、不同消息给的回复不一样。上一版：攻略指南文案已更新 67 条：游戏指南引言、玩法说明与本局攻略提示、玩法章节前 10 章与后 16 章、结局路线条件；数字门槛、点数金额与按钮入口名原样保留。润色稿第二段在「微信」章截断，微信至来电共 6 章保留原文待补发。上一版：电话修好了：接听、回拨、联系人拨打、拨号键盘四处都能打了。此前当天活动点用完（或住院、后日谈）时，拨打被当天结束的限制挡死、点下去只跳回通话列表像没反应，接听也被住院与结局状态静默吞掉；现在电话不耗活动点、晚上和住院时照样能接能打，体力照扣 2 点。未接来电回拨不受每人每天一通的限制；今天已经打过的人再拨会明确提示明天再打，不再没反应。滑动接听更容易触发，点按滑钮也能接。上一版：城市动态文案 78 条已按三段润色稿全部更新：主要人物每日动向 40 条、NPC 同框播报 17 条（只到暧昧不真谈）、前任无署名痕迹 3 条、新城初到线索 3 条、单条与模板动态 6 条、后台见面与城市补充 6 条、隐藏关系与前任偶遇 2 条、动态页引言 1 条；地点、姓名、现任与结局占位符原样保留，数值不变。地点约会/私会结果弹窗的「查看回信」修好了：点击直接打开对方的回信页，不再没反应。上一版：职业日常文案 139 条已按四段润色稿全部更新：25 个场景今日实践 75 条（参观、课程、兼职各贴合原场景）、9 个城市地点参观课程兼职 27 条、同事互动 12 条、工作汇报与打卡句、招聘面试 4 题（选项顺序与正确答案不变）、毕业论文 3 题与导师台词、副业方向 6 个与经营文案、专项训练名与投资三档说明；女本位、靠自己立足，副业占位符原样保留，价格、数值与结算不变。上一版：群聊晚安最后一批 21 条已补齐接入：吵架和好收尾、群红包 3 条、系统消息 2 条、隐藏群截图 5 条、晚安问候 9 对与说明 1 条，群聊晚安 120 条全部润色完成；{b} 占位符原样保留，晚安三档暧昧拉扯、女本位。快捷回复再深修：6 条全部按对方最新一句的语义生成，不再 4 条对题加 2 条泛用，不再同模板换引用；对面换一句，可选回复整组跟着换，不同联系人也不同。上一版：群聊文案 99 条已按四段润色稿更新：雾川群聊与朋友同事同学群消息池、主控预设、按话题群回复、多人群自主谈话 20 组、群成员回复、群快捷回复、家人群定向回复、群公告、投票接龙与吵架和好，像真人群聊、接话顺、暧昧拉扯女本位；姓名、地点、天气占位符原样保留。第四段润色稿在吵架和好第 4 条处截断，红包、系统消息、隐藏群截图与晚安问候共 21 条保留原文待补发。上一版：商城衣柜文案 77 条已按三段润色稿全部更新：饰品服装 24 件（含此前没有专属故事的单品补齐故事）、商城与衣柜说明、私会礼物 6 件、成长课程 9 门与丹药 9 种补上描述、房产车辆各 5 条、高端场所 3 处与项目 9 个，女本位、拉扯感更足；价格、属性加成与数值不变。私聊快捷回复修好对不上题：此前一个脚本标签没闭合，上下文快捷回复根本没加载，私聊才只剩 4 条通用寒暄、不同联系人还一样；现在所有私聊按对方最新一句生成 6 条对题回复，暧昧拉扯、不用通用句凑数，不同联系人不同，已发送过的不重复。竖版大厅任务单条填进玩法说明/结局图鉴与公司/兼职之间，不再空一行。上一版：竖版大厅平时只有一条任务栏：今日探秘、推荐几个、有没有奖励可领，右边是任务板；只有点它才跳出任务弹窗，秘密任务在弹窗里紧跟今日推荐，右上角叉号关闭回大厅。横版保持右侧任务板可收起不变。朋友圈封面换成雪窗双猫图并按参考排版：背景大图铺满、昵称在背景右下、头像右下叠压背景下沿、签名在头像下方右对齐，双猫完整保留。主控快捷回复修好卡死：秘密/剧情选项答过即清除、不再重复出现，也不会盖住更新的消息；快捷回复按对方最新消息的话题生成 6 条多样回复（逼问表态就回表态、带暧昧拉扯），已发送过的不再出现。任务文案最后 5 条已按润色稿更新，任务与秘密文案至此全部润色完成。上一版：竖版微信回复消息后不再自动弹回屏幕最上方：聊天页改成只有消息区一层滚动，发送和收到回复后都停在当前聊天、正常滚到最新消息，输入栏位置不动；横版分屏保持原样不弹，朋友圈点赞评论保持滚动位置也不受影响。秘密任务也不再失踪：任务板标题常驻显示秘密线条数（收起时也看得见），展开后「秘密探秘」紧跟今日推荐排在前面，不用滚到最下面找，未探完的秘密线不会消失。竖版大厅任务板改成按键：就在玩法说明与结局图鉴那一带，点开跳出任务页面，秘密任务在任务页里紧跟今日推荐，右上角叉号关闭回大厅；横版保持右侧任务板可收起。上一版：雨丝只出现在封面，封面雨丝开关保留、照常记住；进入游戏后只有当天天气为雨时背景才下雨，雨层在背景图之上、信息与按钮层之下，不再浮到文字上遮字，非雨天气游戏内无雨。上一版：任务与秘密其余文案 38 条、家园日常 56 条已按润色稿更新：秘密回应与档案提示、首日与主线支线新手任务引导、房间简介、日常活动、便当、租住、邀请到家、同居与婚后日常，画面更具体、拉扯感更足，女本位不娇妻；姓名、规则、装修占位符原样保留。任务缺失稿在第 39 条处截断，其余 5 条保留原文待补发。横版大厅「今日探秘」任务板现在可以收起：点右上角「收起」只留任务板小入口，点「展开」恢复，默认展开并记住状态；较窄、较矮的横版下任务板也不再被挤出画面，竖版不变。上一版：秘密池 27 条已按润色稿更新：过去、谎言、软肋各 9 条，每条线索、试探、碎片、真相四层层层加深，画面更具体、拉扯感更足，女本位不娇妻；姓名占位符 {n} 原样保留。上一版：旅行地图文案 45 条与此前截断的通话对白 13 组已按四段润色稿全部更新：地图地点简介 11 条、九地点约会短篇 9 条、旅行目的地 8 条、出发地介绍 2 条、邀请拒绝回复 3 条、场景模板 5 条、旅行收尾故事 7 条与通话对白 13 组（晚安 1 组、前任 4 组、试探 4 组、通话 4 组），地点短句有画面、旅行与来电拉扯感更足，女本位不娇妻；姓名、同行者与目的地占位符及 fx 数值原样保留。短信来电 74 条至此全部润色完成。上一版：短信与来电文案 61 条已按两段润色稿更新：短信 14 条、通话对白 11 组、特殊来电开场 5 条、语音留言 10 条、通话回复 11 条与结果文案 10 条，像真人短信与通话，暧昧拉扯、女本位不娇妻；天气、金额、姓名、留言与群成员占位符及 fx 数值原样保留。通话对白其余 13 组润色稿截断，保留原文待补发。上一版：朋友圈文案 222 条已按三段润色稿全部更新：NPC 动态 83 条、预设评论与回复 18 对、主控发动态 28 条、点赞反应 12 条、固定 NPC 动态 58 条、特殊动态 10 条、评论回复 9 条与分享音乐 4 条，像真人发朋友圈，短、具体、有画面，暧昧吃醋秀恩爱带拉扯感，女本位不娇妻；地点、姓名、婚礼场景与婚戒占位符原样保留，数值不变。上一版：此前截断缺失的通用事件 26 条已按五段润色稿补齐：通用第十批缺 2 条、第十一批缺 6 条与第十二批缺 18 条，更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。通用事件 240 条至此全部润色完成。上一版：16 个结局正文已按润色稿更新：扭曲的平衡、精疲力竭的放手、破裂后的残影、死死撑着谁也不肯放、终于有人先认输、真实相对的一刻、他先离开了、你先离开了、循环继续、开放式、别人的第二顺位、替补席空了、第二次初恋、留一盏灯作证、婚后日常与离婚后的人生，女本位、去娇妻化，各结局气质更分明；对方姓名占位与达成条件不变。上一版：通用事件第十二批前 6 条已按润色稿更新 line、选项与后续：感情博弈 3 条与约会暧昧 3 条，动作化选项、拉扯感更足，数值不变。其余 18 条润色稿截断，保留原文待补发。上一版：通用事件第十一批前 14 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属与分手复合，动作化选项、拉扯感更足，数值不变。嫉妒修罗场、隐藏秘密、事业学业与好友家庭共 6 条润色稿截断，保留原文待补发。上一版：通用事件第十批前 18 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场与隐藏秘密，动作化选项、拉扯感更足，数值不变。事业学业与好友家庭各 1 条润色稿截断，保留原文待补发。上一版：通用事件第九批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：通用事件第八批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：通用事件第七批 26 条（含通用第五批截断缺失 6 条）已按润色稿更新 line、选项与后续：隐藏秘密、事业学业、同居婚后、好友家庭、感情博弈、约会暧昧、身份专属、分手复合与嫉妒修罗场，动作化选项、拉扯感更足，数值不变。上一版：通用事件第六批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：通用事件第五批前 14 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场与隐藏秘密「藏起的药」，动作化选项、拉扯感更足，数值不变。上一版：通用事件第四批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：通用事件第三批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：通用事件第二批 20 条已按润色稿更新 line、选项与后续：感情博弈、约会暧昧、身份专属、分手复合、嫉妒修罗场、隐藏秘密、事业学业、同居婚后与好友家庭，动作化选项、拉扯感更足，数值不变。上一版：此前截断缺失的 21 条专属情节已按润色稿补齐：职场后 3 条、交响乐团巡演 4 条、职业电竞联赛 4 条、花滑训练中心后 2 条、建筑事务所 4 条、当代美术馆 4 条，更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。上一版：开局剧本《陌生的旧爱》《镜头之外》《亲密陌生人》《第三个人》全四幕与自由人生 12 条过渡句已按润色稿更新选项与后续，动作化选项、拉扯感更足，数值不变。上一版：旅行纪录片摄制组、城市律所、清晨面包房各 4 条共 12 条专属情节已按润色稿更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。上一版：现代舞团、城市攀岩馆、山间天文台、海边独立书店各 4 条与花滑训练中心前 2 条共 18 条专属情节已按润色稿更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。上一版：雪山滑雪营地、古镇非遗工坊、国际邮轮航线、赛车围场、野生动物救助站 5 组 20 条专属情节已按润色稿更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。上一版：校园、都市日常 8 条与职场「加班夜宵」共 9 条专属情节已按润色稿更新 line、选项与后续，动作化选项、拉扯感更足，数值不变。上一版：开局剧本润色补全：《利益共犯》真相幕与《陌生的旧爱》开场已按完整版润色稿更新，数值不变。上一版：微信回复池 59 条与扩充 12 条已按润色稿更新：私聊意图、场景话题、快捷回复、群聊与固定 NPC 回复更带拉扯感，家人导师同事保持正常边界，数值不变。上一版：通用事件 16 条（撤回的晚安、故意已读、借口的伞、借钱的试探、定位的邀约、试探的婚纱、藏起的戒指盒、雨天共伞、摩天轮顶点、同事的伞、课题组夜话、复合的试探、抽屉里的信、升职的代价、同居的牙刷、妈妈的电话）已按润色稿更新 line、选项与后续，去重复意象、女本位拉扯更足，数值不变。上一版：开局剧本《失物招领》《未寄出的情书》《利益共犯》已按润色稿更新，女主视角更利、拉扯感更足，数值不变。上一版：娱乐圈 4 条专属情节（热搜同框、后台耳返、剧本围读、粉丝信）已按润色稿更新，选项带动作、后续更带拉扯感。上一版：气味实验室 4 条专属情节已按润色稿更新。上一版：极地科考站 4 条专属情节已按润色稿更新。上一版：海岛潜水基地 4 条专属情节已按润色稿更新。上一版：深夜电台 4 条专属情节与 10 条微信回复已按润色稿更新，微信回复更带拉扯感。上一版：事件数统一 340。任务板事件库标题与进度统一为 340（240 个通用事件加 25 场景专属 100 个），玩法说明同步。上一版：封面飘动雨丝恢复了：细密斜落的雨丝浮在封面上，横版竖版都看得见，不挡按钮和文字；默认打开，雨丝开关和音乐播放器放在一起，关掉或打开都会记住。上一版：25个场景各有专属情节：校园图书馆占座、深夜电台没播出去的话、海岛夜潜、极地极光……每场景4条共100条，只在本场景触发不串场，日常私信优先推本场景事件，微信聊天也会带本场景话题。上一版：微信发消息对方必回复：私聊、群聊、快捷回复、语音图片表情转账都来有回，冷淡或生气也回，不再已读不回。身份按场景随机：只有校园是学生与老师，其他场景刷新身份按各自职业池走——都市日常、娱乐圈、职场，以及深夜电台等 25 个预设特殊场景都有对应身份，不再全是学生。主控、心动对象一二三、嫉妒对象 A/B/C 的身份骰子、人物总随机、随机生成档案与切换场景都适用。上一版：情景/世界选择恢复原来的样子：上方大图预览、下方小图横向滚动挑选，不再是等宽图格；生成档案字段重排保留。校园身份不只学生还有老师：身份骰子与随机生成档案都能随到助教、辅导员、讲师、副教授、小学老师、中学老师，随到后年龄自动落入职称区间、主控学历同步对齐（助教硕士、讲师与副教授博士）。上一版：主控生成档案三列等宽：学历 / 在读学段、真实状态所在首列与后两列一样宽，框里的字能看完；头像只占左上两行，不再把字段挤进窄列。改年龄时学段和学历一起同步（大三本科、研二硕士、博二博士）。上一版：生成档案页面全部重排：顶部人数、篇幅、剧本、特质与开关等宽整齐，25 个背景当时改成等宽图格（V102 已恢复原样）；主控、心动对象、嫉妒对象字段横版头像列加两列等宽、竖版两列等宽，骰子有自己的位置不再压住输入文字，标签不再重叠，框里的字能看完，童年阴影等末行与整行对齐；初始属性整行成卡、多选两列、生成按钮居中。手动把身份改成「研二 | 新闻系」会保留学段和系别并自动把年龄修正到研二，学历同步硕士；改年龄学段仍跟着变。上一版：朋友圈页的「＋ 发动态 / 我的朋友圈 / 朋友圈设置」三个按钮移进右上角「···」菜单，和通知中心、手机设置、锁屏、退出手机放在一起，只在朋友圈页显示这三项，横版竖版都一样；朋友圈页封面下方不再有那排按钮。创建页字段重新均匀分布：学历、真实状态、身份等窄框加宽，标签不折行，框里的字能看完不截断，竖版字段两两配对、横版末行字段拉满，嫉妒对象字段同样均匀、「牵涉哪位心动对象」拉满不截断。学生身份标成「研二 | 新闻系」这样，学段和年龄绑定、改年龄学段跟着变，身份骰子只随机系别。上一版：横版微信改成 iPad 分屏：左栏约三分之一是会话、通讯录、发现菜单与底部四栏，右栏打开聊天、联系人资料和朋友圈，未选时右侧是气泡空状态，点左侧不再整页跳。竖版微信不变。上一版：横版内置手机改成 iPad 宽屏：壳变宽，桌面左侧小组件时间横排、右侧图标网格，Dock 居中不挤压，锁屏时间横排，微信列表双栏。竖版手机不变。上一版：横版大厅状态块（DAY、时间、活动点、资金、天气、体力心情清洁、上课与我的家医院背包）整块移到左侧玩法说明与结局图鉴上方；今日探秘任务板仍在右侧宽栏常驻展开。上一版：横版大厅左右位置调换，任务板占右侧宽栏。上一版：大厅任务板直接常驻显示，没有切换键。上一版：当前故事整块上方空块去掉紧凑上移。横版大厅「今日探秘」也和竖版一样深色半透明底、粉色虚线边框、圆角粉字。上一版：竖版大厅「今日探秘」改成单行紧凑键，和其他键一样深色底、虚线边框、粉字，点开任务列表照常打开。上一版：大厅「今日探秘」点开直接在页面打开任务板，再点合上，不跳页，领取与直达入口都在打开区里。玩法说明与结局图鉴那排移到当前故事整块上面，当前故事整块（公司待出勤、找兼职、午夜电台与继续剧情等）移到下面，不拆开。上一版：大厅点「我的家」直接全屏进家：客厅、卧室、厨房、阳台四间房可切换，点沙发、落地窗、茶几、台灯、床、书桌、灶台、栏杆就能互动，耗点与收益都写在热点上。客厅用你原来的横竖版房间图按时段光影切换，阳台窗景是雨窗烟花图。上一版：手机锁屏换上新壁纸了：雨窗红纱、蕾丝窗帘，窗外粉色烟花，下半暗渐变，时间、日期和通知压在图上依然清晰。已自动设为当前壁纸，也可在手机设置「外观 · 壁纸」里换回封面、雨夜或暗红。女主形象新增 F27 蕾丝发带，共 27 张。上一版：嫉妒对象 A/B/C 点「随机生成档案」总随机时，年龄也会跟着随机：按身份区间走，约九成落在 18–35 岁，学生按学段、老师按职称对应，不再固定不变。上一版：所有人随机年龄尽量落在 18–35 岁：主控、心动对象、嫉妒对象、前任与随机人物约九成在 18–35 岁，超过 35 岁只有小概率；副教授随机出现率压低，讲师多落在 28–35 岁。手动填写仍可到职称上限（讲师 42、副教授 50）。固定 NPC 导师陈知微 42 岁与家人是既定设定，不受影响。上一版：校园场景可以当老师了：助教（23–30 岁，硕士）、辅导员（24–35）、讲师（28–42，博士）、副教授（35–50）、小学老师与中学老师（25–35，本科以上），主控、心动对象、嫉妒对象都能随机或手动填写，身份骰子能随到老师，随到后年龄自动落入职称区间，学历也对应校验。校园年龄范围放大到 18–50，学生仍是 18–30 按学段。老师授课出勤，涨职场经验与事业圈声望，月薪按职级结算；导师陈知微是你的同事，不冲突。上一版：本科以上进入职场初始职业按学历定级：本科助理、硕士资深专员、博士项目负责人，毕业入职、毕业转正与开局职场身份都适用，薪资与职场经验同步对应职级。上一版：学生身份年龄统一 18–30 岁，学段按年龄走：18–22 本科、23–26 硕士、27–30 博士，具体年级按年龄推（18 大一、23 研一、27 博一，以此类推），主控与心动、嫉妒对象一致，随机和手动填写都会校验。上一版：封面雨丝飘动动画恢复了：细密斜落的雨丝浮在封面上，不挡按钮和文字；雨丝开关和音乐播放器放在一起，关掉或打开都会记住，下次进来保持。上一版：主控头像没少：更换女主形象弹窗现在明确显示共 26 张（F23–F26 已恢复）、可以向下滑动看全部，嫉妒对象已占用的会灰掉并标注「已占用」，当前选中的标注「已选」，其余都能选。心动对象男性形象库同样共 21 张可滑动查看。微信快捷回复修好：每条新消息后按上文重算、跟暧昧/心动/嫉妒对象至少半数是暧昧拉扯句、发送过的句子不再出现、快捷行可横向滑动且不超出手机框。上一版：创建页三类人物布局统一了：嫉妒对象 A/B/C 的头像与信息改成和心动对象一模一样——左侧头像框（编号角标＋更换形象）、右侧姓名年龄，字段顺序一致，性别放到字段行，不再是大椭圆框居中小图。你的角色也一样：女主形象移到「你的角色」区做左侧头像框，点击更换形象，删掉原来独立的「选择女主形象」大区块，标题右端总随机骰子保留。横竖屏都整齐不溢出。上一版：微信快捷回复现在会看上文：按对方最后一条消息的话题生成（邀请、拼单、排班、照片、告白逼问、秘密线索、家人吃饭等三十类，每类多种说法），还会带上文里的时间、地点、物品和人名；你已经发送过的句子不会再出现，每次打开会轮换一组，私聊和群聊都适用。跟暧昧、心动、嫉妒对象聊天时，快捷回复和他的回话还会带暧昧拉扯感，按暧昧试探、交往撩拨、前任拉扯、嫉妒挑衅递进；朋友家人同事保持正常。顺手修了群聊一条气泡逗号拼接多个人发言（拆成各自的气泡）和「他回了个笑脸」旁白（改成真的表情包气泡）。上一版：家人有了专属形象：妈妈、爸爸、哥哥、小姨、外婆、舅舅、表姐、表弟八位（FA01–FA08）永久绑定，不进创建与随机池。通讯录新增「家人」分组可私聊、改备注、打电话；「一家人」群八位都在，群头像拼图、私聊、来电、朋友圈与人物档案里都是同一张脸。上一版：随机生成的前任现在从男性形象库里随机挑一张形象，自动避开你已选的心动对象与嫉妒对象，不会撞脸；旧存档里前任若与别人撞脸，读档时自动换一张未用的。通讯录、私聊、群聊、来电与档案里都是同一张。上一版：事件库再扩 120 个独立事件（与第一批不重题）：感情博弈 20、约会暧昧 20、身份专属 15、分手复合 15、嫉妒修罗场 15、隐藏秘密 10、事业学业 10、同居婚后 8、好友家庭 7，合计 240 个。每事件三选一，结算好感、信任与情感引擎 11 维并记进「他记得的事」；按关系阶段、身份、性格触发，单局不重复、相似主题间隔、跨周目优先没见过的。任务板「关系与生活」进度更新为 x/240。上一版：周目继承删掉了，像外挂；成就保留，只记录不加成。已继承的存档不回滚。上一版：竖屏继续游戏按钮文字不再超出边框，名字再长 DAY 也完整可见；主页与创建页长按钮一并做了防溢出。上一版：创建时除主控外，其他人（心动对象、嫉妒对象）删掉「学历 / 在读学段」字段，主控保留学历。随机到学生身份时只随机专业/院系，不随机学历段，年龄按学段对应：本科 18–22、硕士 23–26、博士 26–32；手动填写学生身份也会校验年龄与学段是否对得上。上一版新增 120 个独立事件（非换皮）：感情博弈 20、约会暧昧 20、身份专属 15、分手复合 15、嫉妒修罗场 15、隐藏秘密 10、事业学业 10、同居婚后 8、好友家庭 7。每事件三选一，结算好感、信任与情感引擎 11 维并记进「他记得的事」；按关系阶段、身份、性格触发，单局不重复、相似主题间隔、跨周目优先没见过的。任务板「关系与生活」可看进度，待回复事件直达私聊。创建页删掉累赘的独立随机面板，骰子移到每个角色与背景、剧本、形象区块标题右端，每格小骰子保留，全局随机只留底部「随机生成档案」。嫉妒对象人数与心动对象人数挑选放在同一区块两行；全游戏「意中人」改名为「心动对象」。选择世界删掉「自订」只留 25 个预设，旧档自订世界兼容显示不报错。主页五钮、封面原图、大厅图都没有动。</p>')
}

// V98 横版微信分屏（iPad 式）：左栏约 1/3 会话/通讯录/发现/我 + 搜索 + 底部四栏，
// 右栏聊天/资料/朋友圈等内容，未选时气泡空状态；点左侧不整页跳。竖版不介入。
(function(){
let installed=false,leftByTab={},curTab=null,capturing=null,lastRight=null
const TITLES={chat:'微信',contacts:'通讯录',discover:'发现',me:'我'}
const EMPTY={chat:'选择左侧会话开始聊天',contacts:'选择左侧联系人',discover:'选择左侧内容',me:'选择左侧功能'}
const wide98=()=>window.matchMedia('(orientation:landscape) and (min-width:700px)').matches
function esc98(s){return typeof esc==='function'?esc(s):String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function stripTabbar98(h){return h.replace(/<nav class="wxTabbar"[\s\S]*?<\/nav>/,'')}
function leftHead98(tab){
 const act=tab==='chat'?'<button class="wxSplitAct" onclick="wechatHome(\'contacts\')" aria-label="发起聊天">＋</button>'
  :tab==='contacts'?'<button class="wxSplitAct" onclick="wechatHome(\'chat\')" aria-label="新的朋友">＋</button>'
  :'<span></span>'
 return '<div class="wxSplitHead"><span></span><b>'+TITLES[tab]+'</b>'+act+'</div>'}
function rightHead98(title){
 return '<div class="wxSplitHead wxSplitHeadRight"><span></span><b>'+esc98(title||'')+'</b><button class="wxSplitAct" onclick="phoneMore()" aria-label="更多">···</button></div>'}
function build98(tab,rightTitle,rightHtml,isChat){
 let right
 if(!rightTitle)right=rightHead98('')+'<div class="wxSplitEmpty"><svg viewBox="0 0 120 90" aria-hidden="true"><ellipse cx="46" cy="38" rx="34" ry="26"/><path d="M28 58 L22 76 L44 62Z"/><ellipse cx="78" cy="52" rx="30" ry="23" class="wxSplitBubble2"/><path d="M94 68 L102 84 L80 72Z" class="wxSplitBubble2"/></svg><p>'+EMPTY[tab]+'</p></div>'
 else if(isChat)right=rightHtml
 else right=rightHead98(rightTitle)+'<div class="wxSplitRightBody">'+rightHtml+'</div>'
 return '<div class="wxSplit98" data-wx-tab="'+tab+'">'
  +'<section class="wxSplitLeft">'+leftHead98(tab)+'<div class="wxSplitLeftBody">'+(leftByTab[tab]||'')+'</div></section>'
  +'<section class="wxSplitRight'+(isChat?' wxSplitChat':'')+'">'+right+'</section></div>'}
function install98(){
 if(installed||typeof phoneRenderApp!=='function'||typeof wechatHome!=='function')return
 installed=true
 const orig=phoneRenderApp
 function render98(title,splitHtml,appId,rightTitle){
  const pl=document.querySelector('.wxSplitLeftBody'),pr=document.querySelector('.wxSplitRightBody')
  const ls=pl?pl.scrollTop:0,rs=pr?pr.scrollTop:0,same=!!rightTitle&&rightTitle===lastRight
  orig(title,splitHtml,appId)
  lastRight=rightTitle
  const l=document.querySelector('.wxSplitLeftBody');if(l&&ls)l.scrollTop=ls
  const r=document.querySelector('.wxSplitRightBody');if(r&&same&&rs)r.scrollTop=rs
  if(rightTitle)document.querySelectorAll('.wxSplitLeftBody .wxConv').forEach(el=>{
   const b=el.querySelector('.wxConvMain b')
   if(b&&b.textContent.trim()===rightTitle)el.classList.add('wxSplitSel')})}
 function capture98(tab){capturing=tab;try{wechatHome(tab)}catch(e){}capturing=null}
 window.phoneRenderApp=function(title,html,appId){
  html=String(html??'')
  const tab=(html.match(/data-wx-tab="(\w+)"/)||[])[1]||null
  const isPrimary=!!tab&&TITLES[tab]===title&&html.includes('wxTabbar')&&!html.includes('chatPage')
  if(capturing&&isPrimary&&tab===capturing){leftByTab[tab]=html;return}
  if(!wide98()||typeof phoneOpen==='undefined'||!phoneOpen)return orig(title,html,appId)
  const eff=appId||(typeof phoneCurrentAppId!=='undefined'?phoneCurrentAppId:null)
  const wxApps=['wechat','moments','group','contacts','messages']
  if(isPrimary){
   leftByTab[tab]=html;curTab=tab
   return render98(title,build98(tab,null,null,false),appId,null)}
  if(tab&&TITLES[tab]&&(wxApps.includes(eff)||curTab)){
   if(!leftByTab[tab])capture98(tab)
   curTab=tab
   return render98(title,build98(tab,title,stripTabbar98(html),html.includes('chatPage')),appId,title)}
  if(curTab&&wxApps.includes(eff)&&!html.includes('wxSplit98')){
   return render98(title,build98(curTab,title,html,false),appId,title)}
  curTab=null;lastRight=null
  return orig(title,html,appId)}
 try{
  const m=window.matchMedia('(orientation:landscape) and (min-width:700px)')
  const on98=()=>{if(typeof phoneOpen!=='undefined'&&phoneOpen&&typeof phoneView!=='undefined'&&phoneView==='app'&&document.querySelector('.wxSplit98,.wxPage')){
   try{wechatHome(curTab||(typeof phoneCurrent!=='undefined'&&phoneCurrent?.wxTab)||'chat')}catch(e){}}}
  if(m.addEventListener)m.addEventListener('change',on98);else if(m.addListener)m.addListener(on98)
 }catch(e){}}
const timer98=setInterval(()=>{install98();if(installed)clearInterval(timer98)},120)
document.addEventListener('DOMContentLoaded',install98)
})()
