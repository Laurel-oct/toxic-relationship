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
 try{save('release',53)}catch{}
 pop('V53 · 多人群聊','<p>群聊完整了：除雾川群、朋友群、同事群，还有部门私下小群、周末聚会临时群、一家人、导师课题小群，前任回来后还有老朋友小聚。群里的人会自己接话、@人、发表情包、投票聚餐、接龙、吵架又和好；群公告、群昵称、成员主页、建群拉人、退群、群主转让、置顶免打扰都有。群红包拼手气，抢到的钱进钱包，记录可查。还有个你不在的隐藏群——朋友可能把聊天截图转发给你，点开自己决定装没看见、试探还是点破。</p><p>朋友圈点赞评论改回微信式：点动态右下「··」向左展开深色横条，赞和评论都在里面；灰色区只留点赞人名和评论。大厅当前故事卡改回原来的排布。</p><p>朋友圈完整版：动态流单图双图九宫格、灰色点赞评论区，点头像进任何人的朋友圈主页；自己发动态可选图、定位、分享音乐，公开/私密/部分可见/不给谁看都行。可见范围可设三天/一月/半年/全部，只有共同好友的点赞评论你才看得见。秒赞又取消、深夜动态、清空朋友圈、官宣、删合照、分手暗示、被屏蔽都会在后台发生，通知直达那条动态。</p><p>手机状态栏与电源键重新对齐：电源键是正圆小按钮，图标居中，点它一键退出手机；桌面去掉累赘的大胶囊，锁屏收进小组件角落，小组件、图标、Dock、锁屏与通知横幅统一黑粉酒红玻璃质感。</p><p>手机成了第二叙事系统：主要人物、朋友、同事和导师都有独立作息，按游戏时间自己聊天、发朋友圈、互相点赞评论、打电话、出现在城市动态里。你推进活动，通知和角标就陆续进来；同一件事在私聊、群聊、朋友圈和城市动态里口径一致。朋友和同事的目标（策展费、录音署名、夜班调查、工作项目）会随天数推进，导师会提醒论文。还没到点的事不会提前露出，免打扰不弹横幅但计未读。微信号只用字母数字下划线，主控微信名与微信号可在手机设置里修改；通讯录点联系人可改备注、标签与星标，备注同步到会话与群聊。</p><p>朋友唐棠、陆谨、郁乔，同事林知夏、许闻、周霁、孟迟、闻溪、宋予安，导师陈知微，都有了专属形象：通讯录点开能看年龄、性别、身份与气质，群聊拼图、私聊、朋友圈与人物档案统一使用。导师固定为陈知微。</p><p>微信界面按真实微信做减法：扁平紧凑的会话列表、群聊拼图头像、图标页签，一屏看更多；朋友圈评论栏、免打扰标记、群头像拼图与顶栏细节已修整。聊天仍是真的对话过程：自由输入或快捷回复，对方会显示正在输入、延迟回复、连续发多条，也可能已读不回、撤回消息。语音、图片、转账红包、引用、置顶、免打扰、拉黑删除重新添加、聊天记录搜索都已接入，回复节奏可在手机设置里选沉浸/标准/速通。</p><p>桌面与 Dock 的未读气泡完整悬在图标右上角，数字看得清；微信底栏贴底，通知直达会话返回先回会话列表。</p><p>消息、朋友圈、群聊、晚安问候合并为微信；新增朋友群与同事群、嫉妒对象与意中人主动私聊、系统短信，电话补齐最近通话与拨号盘。</p><p>手机与游戏同色调；睡觉体力 +30，家里物品提示常显，钱包存款可手动存入、每日计息。</p><p>点击右上角「音乐」开启配乐。在设置里查看曲名，分别调整音乐和按键音量。每位意中人有自己的旋律，关系变化时，熟悉的旋律也会跟着改变。</p><h3>玩法说明与结局图鉴</h3><p>封面、建档、大厅和剧情页都能直接打开「玩法说明 · 新手必看」和「结局图鉴」。看玩法说明不消耗行动点，也不会切换你的主线。</p><p>进入游戏后，可按人物查看告白或复合还差多少，展开剧透提示可预览四种终场选择。图鉴支持筛选未点亮的结局和重温已点亮的片段。</p><h3>午夜电台</h3><p>大厅和手机都能打开「午夜电台」。23:17 的匿名留言会以文字回放，随时可以读。28 条来信，一轮内不重复。</p><p>从三个地点里猜出他在哪里。猜错也能回信。累计猜中 3 次，获得一张指名点播券。前任、现任和吃醋的人，接通后想说的话各有不同。</p><p>答应见面后，从下一回合起点「待赴约」。可以独自去，也可以带另一位男角色同行。赴约用 1 点。旧存档直接可玩。</p><details><summary>上次更新与基础玩法</summary><p>结局页新增「继续当前游戏」。从第二天起可照常发展关系、上班和购置资产，准备好再点「再次选择结局」。</p><p>新档资金 ¥100,000。工作日出勤得随机奖金，学生可领奖学金。周日另发周奖，点击大厅的资金查看明细和存款。旧档保留原余额。</p><p>建档时，点击输入框或下拉框旁的骰子，只会重选该项。初始属性也能单独重掷，点数值可以锁定一项。只有一位意中人时，牵涉对象会自动固定。</p><p>每位意中人的头像都在自己的姓名和年龄旁。点击头像即可更换，确认开局前也可以再选一次。灰色形象已由其他人使用。</p><p>一段被剪掉十一秒的录音，一张只能用一次的内场票。你准备留给谁？</p><p>篇幅分 14 回合速通、32 回合标准（默认推荐）、71 回合沉浸三档，长档节奏更慢。意中人和嫉妒对象各可设置 1–3 人。每位男角都有独立的好感、醋意、依赖、信任和旧伤。</p><p>在「感情关系」切换主线、邀约、告白、分手或复合。「主控档案」查看大家对你的好感。选择前会列出净变化。</p><p>学识与其他初始属性一起在 45–95 之间生成。自主训练属性 +3、技能 +2，专项训练属性 +4、技能 +2。</p><p>旧档保留人物、已完成记录与养成进度，未结束的故事从新篇章开头衔接。旧档的历史对白保持原样。要设置多位初始意中人，请新建故事。</p></details>'+cityButton('知道了','modal.close()'))
}
