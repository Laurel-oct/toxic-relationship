const dieIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(12 12 12)"><rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="2.7" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/></g></svg>'
const specials=[
'交响乐团巡演|主唱 吉他手 鼓手 贝斯手 调音师|试音结束，空场里只剩一支开着的麦克风。',
'职业电竞联赛|战队分析师 首发选手 解说 教练 领队|复盘视频停在最后一秒，耳机里还能听见他的呼吸。',
'海岛潜水基地|潜水教练 水下摄影师 民宿主理人 救生员 船员|潮水退到礁石背后，两套湿衣并排挂在栏杆上。',
'雪山滑雪营地|单板教练 滑雪爱好者 跟拍摄影师 巡逻员 雪具师|缆车在半山停下，白雾把山下的灯都遮住了。',
'古镇非遗工坊|陶艺师 漆艺师 修复师 策展人 学徒|窑门前还留着余温，架子上两只杯子挨得很近。',
'国际邮轮航线|驻唱歌手 大副 甜点师 翻译 舞者|汽笛响起，甲板上的风把最后一句话吹散。',
'赛车围场|车手 机械师 赛事记者 车队经理 数据工程师|维修区的电子钟在跳，隔音门刚好落下。',
'野生动物救助站|兽医 志愿者 饲养员 观察员 摄影师|值班簿被翻到新的一页，保温灯下的小兽刚睡着。',
'深夜电台|主播 导播 音乐编辑 嘉宾 制作人|直播灯灭了，耳机里却传来一句没有播出去的话。',
'极地科考站|气象员 地质学家 队医 通信员 工程师|窗外风声很大，今天的联络时间只剩五分钟。',
'现代舞团|领舞 编舞 舞者 灯光师 排练助理|镜墙前的胶带又翘了起来，音响还在重复最后八拍。',
'城市攀岩馆|定线员 攀岩教练 攀岩爱好者 保护员 店长|白色镁粉沾在他袖口，最后一条线还没人试过。',
'山间天文台|观测员 研究助理 科普讲师 天文摄影师 设备工程师|穹顶慢慢打开，红光下只看得清他半张脸。',
'海边独立书店|店主 作家 插画师 译者 常客|海风翻动书页，你在扉页认出了他的字。',
'花滑训练中心|花滑选手 冰舞教练 编舞师 体能师 随队翻译|清冰车刚刚离开，空旷的冰场把脚步声放得很大。',
'城市律所|律师 律师助理 法务专员|证物袋封口前，他抽出了那张写着你名字的便签。',
'气味实验室|调香师 香氛顾问 配方师|他递来的试香纸上，写着你们初遇那条街的名字。',
'清晨面包房|烘焙师 甜点师 店员|你推开第一炉面包的热气，发现他正把最漂亮的那只藏到身后。',
'建筑事务所|建筑师 造价师 设计师|模型里多了一扇窗，正对你说过想看的日落。',
'当代美术馆|策展人 讲解员 艺术家|开幕前最后五分钟，他把两张邀请函并排压在画册下。',
'旅行纪录片摄制组|导演 摄像 向导 收音师 制片助理|收音杆放下了，镜头却仍对着你们。'
].map(x=>x.split('|'))
specials.splice(15,0,specials.pop())
function pickSetting(x){
 if(x==='')return
 let n=Math.max(0,Math.min(24,+x||0)) // 只留25预设，旧自订序号映射默认
 world(Math.min(n,4))
 if(n>=4&&n<4+specials.length){$('custom').value=specials[n-4][0];for(let k of identityKeys103)rerollIdentity103(k);updateAges()}
 syncScene()
}
// 预设背景图片选择：上方大图预览当前场景，下方一行小图挑选（25 个预设）。
// 图片优先用仓库现有场景资产（0–3.jpg 世界图、place0–3、wide/tall、rain39、art），
// 每项叠不同色调渐变与取景位置保证可辨识；无合适资产的场景用渐变占位图，不引入外部图链。
const sceneArt={
 '校园':['0.jpg','#2b3a67','#7a4a63','center 35%'],'都市日常':['1.jpg','#3a2b4d','#8a4a3a','center 40%'],
 '娱乐圈':['2.jpg','#4d1f3a','#a03a5a','center 30%'],'职场':['3.jpg','#1f2f4d','#3a5a6b','center 40%'],
 '交响乐团巡演':['2.jpg','#3a1f5a','#b03a6b','center 25%'],'职业电竞联赛':['','#0f2b3a','#1f6b5a','center'],
 '海岛潜水基地':['place3.webp','#0f3a4d','#1f7a8a','center 60%'],'雪山滑雪营地':['','#3a4a6b','#9ab8d8','center'],
 '古镇非遗工坊':['place0.webp','#4d3520','#8a6b3a','center 45%'],'国际邮轮航线':['place3.webp','#1f2f5a','#c98a4a','center 30%'],
 '赛车围场':['1.jpg','#4d1f1f','#8a8a9a','center 55%'],'野生动物救助站':['','#1f3a2b','#5a8a4a','center'],
 '深夜电台':['rain39.webp','#1a1430','#6b3a6b','center 35%'],'极地科考站':['','#24344d','#b8d8e8','center'],
 '现代舞团':['2.jpg','#33204d','#d88ab0','center 45%'],'城市攀岩馆':['','#3a2b1f','#c97a3a','center'],
 '山间天文台':['rain39.webp','#0f1830','#3a4a8a','center 20%'],'海边独立书店':['place0.webp','#2b3a4d','#d8b88a','center 30%'],
 '花滑训练中心':['','#2b3a5a','#cfe4f2','center'],'旅行纪录片摄制组':['1.jpg','#2b4d3a','#d8a04a','center 30%'],
 '城市律所':['place1.webp','#26262e','#8a7a5a','center 40%'],'气味实验室':['place2.webp','#3a2b3f','#b08ac9','center 35%'],
 '清晨面包房':['place2.webp','#4d3320','#e8b87a','center 55%'],'建筑事务所':['3.jpg','#2e3440','#b8c4d0','center 30%'],
 '当代美术馆':[ART_RAIN,'#33262e','#a03a4a','center 35%'],'自订':[ART_RAIN,'#2b2438','#6b5a8a','center 45%']}
const sceneNames=()=>[...worlds.slice(0,4),...specials.map(a=>a[0])] // V72 只留25个预设，删自订选项
function sceneStyle(name){
 const art56=typeof BG_ART56!=='undefined'&&BG_ART56[name]
 if(art56)return 'background-image:linear-gradient(180deg,transparent 55%,#100b14cc),url('+art56+');background-size:cover;background-position:center'
 const [img,c1,c2,pos]=sceneArt[name]||sceneArt['自订'],a=c1.trim(),b=c2.trim()
 return img?'background-image:linear-gradient(155deg,'+a+'d9,'+b+'8c),url('+img+');background-size:cover;background-position:'+pos
 :'background-image:radial-gradient(circle at 78% 18%,'+b+'cc,transparent 55%),linear-gradient(155deg,'+a+','+b+');background-size:cover;background-position:'+pos
}
function sceneDesc(i){
 const names=sceneNames()
 if(i<4)return['大学与研究所的走廊、社团与课题组。','不限定职业的一般都市生活。','演艺、选秀、经纪与幕后制作。','公司、专案团队与跨部门合作。'][i]
 if(i<4+specials.length)return specials[i-4][2]
 return '25 个预设背景，点下方小图挑选。'
}
function bgPickerHTML(){
 const names=sceneNames()
 return '<div class="bgPreview" id="bgPreview" style="'+sceneStyle(names[0])+'"><div class="bgPreviewText"><b id="bgPreviewName">'+names[0]+'</b><small id="bgPreviewDesc">'+sceneDesc(0)+' 点下方小图，上方图片随之变化。</small></div></div>'
 +'<div class="bgRow" id="bgRow" aria-label="预设背景场景">'+names.map((name,i)=>'<button type="button" class="bgTile'+(i===0?' sel':'')+'" data-scene="'+i+'" aria-pressed="'+(i===0)+'" aria-label="背景 · '+name+'" onclick="pickSetting('+i+')"><span class="bgThumb" style="'+sceneStyle(name)+'"></span><span class="bgName">'+name+'</span></button>').join('')+'</div>'
}
function syncBgPicker(eff){
 const row=$('bgRow');if(!row)return
 const names=sceneNames();eff=Math.max(0,Math.min(names.length-1,eff||0));const name=names[eff] // 旧档自订映射默认显示，不报错
 const prev=$('bgPreview');if(prev)prev.setAttribute('style',sceneStyle(name))
 const nm=$('bgPreviewName');if(nm)nm.textContent=name
 const ds=$('bgPreviewDesc');if(ds)ds.textContent=sceneDesc(eff)
 row.querySelectorAll('.bgTile').forEach(t=>{const on=+t.dataset.scene===eff;t.setAttribute('aria-pressed',on);t.classList.toggle('sel',on);if(on)row.scrollLeft=t.offsetLeft-row.clientWidth/2+t.clientWidth/2})
}
function syncScene(){let n=w<4?w:specials.findIndex(x=>x[0]===val('custom'))+4;const eff=n<4&&w===4?0:n; // 旧档自订世界不在25预设内时映射默认显示，存档原文保留
 $('worldChoice').value=String(eff);syncBgPicker(eff)}
function wScene(p){return p.w===4&&p.t===1?(specials.find(x=>x[0]===p.world)?.[2]||setting(p)):setting(p)}
const stages=['大一','大二','大三','大四','研一','研二','研三','博一','博二','博三','博四']
const ranges=[[18,18],[19,19],[20,20],[21,22],[23,23],[24,24],[25,26],[27,27],[28,28],[29,29],[30,30]]
function stageForAge83(a){const i=ranges.findIndex(r=>a>=r[0]&&a<=r[1]);return i>=0?stages[i]:null}
// V86 校园老师：职称定年龄与学历（助教硕士/辅导员本科起/讲师博士/副教授博士），与导师陈知微是同事关系不冲突
const teacher86=[['助教',23,30,1],['辅导员',24,35,0],['讲师',28,42,2],['副教授',35,50,2],['小学老师',25,35,null],['中学老师',25,35,null]] // 小学/中学老师本科以上，学历不锁死
function teacher86Of(job){job=String(job||'');const t=teacher86.find(x=>job.includes(x[0]));if(t)return t;return /老师|教师/.test(job)?['老师',23,50,null]:null}
const depts86=()=>words('建筑系 中文系 计算机系 心理系 音乐系 新闻系 经济系 外语系')
// V99 学生身份：学段 | 系别，学段与年龄绑定，随机只随机系别
function isStudentJob99(job){job=String(job||'');return !teacher86Of(job)&&(stages.some(x=>job.includes(x))||/学生|在读|本科生|研究生|硕士生|博士生/.test(job))}
function studentDept99(job){return depts86().find(d=>String(job||'').includes(d))||''}
function syncEdu101(stage){if($('edu0')&&typeof degreeOptions29!=='undefined'){const si=stages.indexOf(stage);if(si>=0)$('edu0').value=degreeOptions29[(si<4?0:si<7?1:2)+1]}}
function syncTeacherEdu102(job,force){const t=teacher86Of(job);if(!t||!$('edu0')||typeof degreeOptions29==='undefined')return;if(t[3]!=null)$('edu0').value=degreeOptions29[t[3]+1];else if(force&&degreeOptions29.indexOf($('edu0').value)<1)$('edu0').value=degreeOptions29[1]}
function syncStudent99(jobKey,ageKey){const el=$(jobKey),ak=$(ageKey);if(!el||!ak||!isStudentJob99(el.value))return;const st=stageForAge83(+ak.value);if(st){const d=studentDept99(el.value);el.value=d?st+' | '+d:st;if(jobKey==='job')syncEdu101(st)}}
// V100 手动改身份：保留学段与系别，按学段修正年龄（不再被旧年龄回退）
function alignAgeToJob100(jobKey,ageKey){
 const el=$(jobKey),ak=$(ageKey);if(!el||!ak)return
 const job=String(el.value||'').trim();if(!job)return
 const clamp=(lo,hi)=>{const a=+ak.value;if(!a||a<lo)ak.value=lo;else if(a>hi)ak.value=hi}
 const si=stages.findIndex(x=>job.includes(x))
 if(si>=0&&!teacher86Of(job)){clamp(ranges[si][0],ranges[si][1]);const d=studentDept99(job);el.value=d?stages[si]+' | '+d:job;
  if(jobKey==='job')syncEdu101(stages[si])}
 else{const[lo,hi]=limits(job);if(hi>=18)clamp(Math.max(18,lo),hi);if(jobKey==='job')syncTeacherEdu102(job)}
 try{updateAges();updateExtraBounds34()}catch{}
}
function syncAllStudents99(){[['job','age'],['role','hage'],['extraJob0','extraAge0'],['extraJob1','extraAge1'],['n01','rAge320'],['n11','rAge321'],['n21','rAge322']].forEach(([j,a])=>syncStudent99(j,a))}
document.addEventListener('input',e=>{const id=e.target?.id;if(!id)return;const pair={age:'job',hage:'role',extraAge0:'extraJob0',extraAge1:'extraJob1',rAge320:'n01',rAge321:'n11',rAge322:'n21'}[id];if(pair){syncStudent99(pair,id);try{updateAges();updateExtraBounds34()}catch{}}})
document.addEventListener('change',e=>{const id=e.target?.id;if(!id)return;const pair={job:'age',role:'hage',extraJob0:'extraAge0',extraJob1:'extraAge1',n01:'rAge320',n11:'rAge321',n21:'rAge322'}[id];if(pair)alignAgeToJob100(id,pair);
 const jp={age:'job',hage:'role',extraAge0:'extraJob0',extraAge1:'extraJob1',rAge320:'n01',rAge321:'n11',rAge322:'n21'}[id];if(jp&&isStudentJob99(val(jp))&&!stageForAge83(+e.target.value))alignAgeToJob100(jp,id)})
document.addEventListener('focusout',e=>{const id=e.target?.id;if(!id)return;const pair={job:'age',role:'hage',extraJob0:'extraAge0',extraJob1:'extraAge1',n01:'rAge320',n11:'rAge321',n21:'rAge322'}[id];if(pair)alignAgeToJob100(id,pair)})
function teacher86Pool(a){const d=depts86();return teacher86.map((t,i)=>(/小学老师|中学老师/.test(t[0])?'':d[(Math.abs(a||21)+i*3)%d.length])+t[0])}
function limits(job){
 const t86=teacher86Of(job);if(t86)return [t86[1],t86[2]]
 if(/高中|初中|小学/.test(job))return [0,0]
 const gi=stages.findIndex(x=>String(job).includes(x));if(gi>=0)return ranges[gi]
 if(/博士|博[一二三四1-4]/.test(job))return [27,30]
 if(/硕士|研究生|研[一二三四1-4]/.test(job))return [23,26]
 if(/本科|大[一二三四1-4]/.test(job))return [18,22]
 if(/学生|同学|在读/.test(job))return [18,30]
 if(w!==0)return [18,50]
 const s=job.replace(/博士研究生/g,'博').replace(/硕士研究生/g,'研').replace(/年级/g,'').replace(/大学|本科|硕士研究生|硕士|研究生|博士研究生|博士/g,x=>x.includes('博')?'博':/硕|研/.test(x)?'研':'大').replace(/[12345]/g,n=>'一二三四五'[n-1])
 const i=stages.findIndex(x=>s.includes(x))
 if(i>=0)return ranges[i]
 if(/大学生/.test(job))return [18,30]
 return [18,50]
}
const ints=([lo,hi])=>Array.from({length:hi-lo+1},(_,i)=>String(lo+i))
const diffPick=(a,v)=>pick(a.filter(x=>String(x)!==String(v)))??a[0]
const words=s=>s.split(' ')
const pools={
 face:'冷静独立 明朗外向 礼貌克制 温柔随和 爱开玩笑 不爱寒暄 慢热细心 直来直去 八面玲珑 安静可靠 清醒果断 松弛洒脱',
 nature:'疏离寡言 笑里藏锋 坦率热情 自信张扬 温和有耐心 周到却有距离感 看似漫不经心 说话很轻 不轻易表态 喜欢逗人 认真守时 寡言却善于倾听',
 inner:'总在等别人先开口 害怕被忽略 很难相信承诺 怕自己太依赖别人 不擅长接受好意 在意每一次消息停顿 越心动越想退缩 渴望被坚定选择 不敢说出委屈 怕期待落空',
 other:'他记得我随口提过的小事 他从来不催我把话说完 我最狼狈的时候他没有追问 他每次都能认出我的脚步声 他让我觉得沉默也可以很舒服 他替我保守了一个秘密',
 meet2:'在朋友的生日聚会上分到了同一块蛋糕 一场暴雨让我们在屋檐下聊到天亮 一次临时换座让我们坐到了彼此身边 在末班车上捡到了对方的耳机 一次迷路让我们多走了三站路 因为认错了背影闹了一场笑话 从同一本书里的留言开始认识',
 vibe:'清冷 明艳 直率 亲切 随性 温柔 敏锐 内敛 干练 慵懒 健谈 沉静',
 ties:'旧识 共同好友 邻居 朋友的朋友 偶尔联系的熟人 从小认识的朋友 兴趣相投的朋友 刚认识的伙伴 点头之交 曾经的搭档'
}
const jobs=['','摄影师 插画师 咖啡师 花艺师 独立设计师 调香师 建筑师 图书编辑 烘焙师 律师 宠物医生 旅行作者 国家级运动员 舞蹈演员','演员 歌手 编剧 化妆师 经纪人 导演 造型师 制片人 音乐制作人 舞者 主持人 舞蹈演员 国际超模 知名导演','产品经理 品牌策划 项目专员 设计师 数据分析师 行政助理 财务专员 研发工程师 市场专员 运营专员 金融分析师 心理咨询师 工程造价师','搭档 新成员 老成员 合作伙伴 朋友 组织者']
const ageJob34={age:'job',hage:'role',extraAge0:'extraJob0',extraAge1:'extraJob1',rAge320:'n01',rAge321:'n11',rAge322:'n21'}
const ageFor34=job=>Object.keys(ageJob34).find(a=>ageJob34[a]===job)
function jobPool(k){
 if(w===0){
 let ageKey=ageFor34(k)||'hage',a=$(ageKey)?+val(ageKey):21
 // 学生18-30学段按年龄；老师身份骰子可随到，随到后年龄自动落入职称区间（校园年龄18-50）
  const st=stageForAge83(a)
  const stu=st?[...depts86().map(y=>st+' | '+y),'课题组成员','社团负责人']:words('图书管理员 校友会成员 校园活动策划 校报编辑')
  return [...stu,...teacher86Pool(a)]
 }
 return words(w===4?specials.find(a=>a[0]===val('custom'))?.[1]||jobs[4]:jobs[w])
}
// V103 身份按场景：只有校园是学生/老师，其他场景按各自职业池（都市/娱乐圈/职场/25预设特殊场景）
const identityKeys103=['job','role','extraJob0','extraJob1','n01','n11','n21']
function isCampusJob103(job){job=String(job||'');return isStudentJob99(job)||!!teacher86Of(job)||/同系同学|隔壁班同学|学生会成员|社团成员|社团负责人|课题组成员|课题组老师|同系老师|社团指导员|校报编辑|校园活动策划|图书管理员|校友会成员/.test(job)}
function identityMismatch103(job,prev,k){
 job=String(job||'').trim();if(!job)return false
 const cur=k&&$(k)?pool(k):jobPool(k||'role')
 if(cur.includes(job))return false
 if(w!==0&&isCampusJob103(job))return true
 if(w===0&&isCampusJob103(job))return false
 const other=[...jobs.slice(1,4).flatMap(x=>words(x)),...specials.flatMap(a=>words(a[1])),...roles.flat()]
 return other.includes(job)||(prev!=null&&prev!==w&&!!roles[prev]?.includes(job))
}
function rerollIdentity103(k){
 const el=$(k);if(!el)return
 el.value=weightedJob87(jobPool(k),el.value)
 const ak=ageFor34(k)
 if(ak&&$(ak)){let[lo,hi]=limits(el.value);if(hi&&(+val(ak)<lo||+val(ak)>hi))$(ak).value=weightedAge87(lo,hi)}
 const extra=k.match(/^extraJob(\d)$/)
 if(extra&&typeof extras32!=='undefined'&&extras32[+extra[1]]){extras32[+extra[1]].Job=el.value;if(ak&&$(ak))extras32[+extra[1]].Age=+val(ak)}
}
function fixIdentities103(prev){
 for(const k of identityKeys103){const el=$(k);if(el&&identityMismatch103(el.value,prev,k))rerollIdentity103(k)}
 if(typeof extras32!=='undefined')extras32.forEach((x,j)=>{if(x&&identityMismatch103(x.Job,prev,'extraJob'+j)){x.Job=weightedJob87(jobPool('extraJob'+j),x.Job);let[lo,hi]=limits(x.Job);if(hi&&(+x.Age<lo||+x.Age>hi))x.Age=weightedAge87(lo,hi);if($('extraJob'+j))$('extraJob'+j).value=x.Job;if($('extraAge'+j))$('extraAge'+j).value=x.Age}})
 syncAllStudents99();if($('job'))syncTeacherEdu102(val('job'),true)
}
function fullName(k){
 let used=['me','him','n00','n10','n20','extraName0','extraName1'].filter(k=>$(k)).map(val).concat(extras32.map(x=>x?.Name),coworkers25.map(x=>x[0]))
 if(/^n[012]0$/.test(k)&&drafts[k[1]])k=drafts[k[1]].sex==='男'?'him':'me';const given=words(k==='him'?'以珩 叙 闻舟 时安 清越 景和 予白 砚辞 承远 聿 南屿 京澈 知衡 修言 淮川 亦辰 行简 序言 明野 旭 白 榆深':k==='me'?'知意 温宁 初晴 晚棠 栀夏 时宜 语桐 明舒 映雪 予安 青禾 书妍 以南 月白 若溪 思澄 望舒 南乔 宁 绮 轻舟':'知夏 星野 林溪 乐言 晏 如一 南星 昀 云舒 嘉禾 怀瑾 安然 昭宁 沐言 昕 绪 以澄 听澜 清和')
 return pick(Array.from('沈江许顾林陆陈周徐苏温夏叶乔季程尹宋黎萧秦齐段贺白杨方唐池韩余舒').flatMap(x=>given.map(y=>x+y)).filter(x=>!used.includes(x)))
}
function pool(k){
 const el=$(k)
 if(el.tagName==='SELECT')return Array.from(el.options).filter(o=>!o.disabled&&o.value!==''&&o.value!=='随机'&&o.value!=='按身份识别').map(o=>o.value)
 if(k==='custom')return specials.map(x=>x[0])
 if(ageJob34[k]){
  if(w===0&&isStudentJob99(val(ageJob34[k])))return ints([18,30])
  const [lo,hi]=limits(val(ageJob34[k]))
  return hi>=18?ints([Math.max(18,lo),Math.min(50,hi)]):[]
 }
 if(k==='job'||k==='role'||/^extraJob\d$/.test(k))return jobPool(k) // V103 身份按场景：校园学生/老师，其他场景各自职业池，不再被当前学生身份锁住只换系别
 if(/^extraName\d$/.test(k))return [fullName('him')]
 if(/^extraTone\d$/.test(k))return words(pools.nature)
 if(k==='me'||k==='him'||/^n\d0$/.test(k))return [fullName(k)]
 if(k==='look')return words('黑色长发 齐肩短发 栗色卷发 高马尾 自然微卷 利落短发 低丸子头').flatMap(x=>words('身形修长 肩背挺拔 身材匀称 骨架纤细 身形健美').map(y=>x+'，'+y))
 if(k==='nick'||k==='call'){let n=val(k==='nick'?'me':'him');return n?[n,n.slice(-2),'阿'+n.slice(-1),'小'+n[0],n.slice(-1).repeat(2)]:['小朋友','同桌','小太阳','月亮']}
 if(/^n\d1$/.test(k)){
  if(w!==0)return jobPool(k)
  const age=+val(ageFor34(k))
  return (age>=18&&age<=22?words('同系同学 社团成员 隔壁班同学 学生会成员 课题组成员 校友'):words('同系老师 课题组老师 社团指导员 校友 校报编辑 校园活动策划')).concat(jobPool(k))
 }
 return words(pools[k]||pools[k.endsWith('2')?'vibe':'ties'])
}
let countNPC=1
function setupRoll(){
 $('roller').innerHTML=castControls32()+'<div class="row"><button class="primary" onclick="rollAll()">'+dieIcon+'随机生成档案</button></div><small>点字段旁的骰子可单独随机。男角可攻略，女角可结盟或竞争。</small><div id="rollNote" role="status"></div>'
}
function setCount(n){
 rememberExtras32();countNPC=n;setupRoll();syncPortraits()
 if($('n00')){ensureRivals32();showNPC();drawExtras32();syncPortraits()}
}
function showNPC(){
 for(let j=0;j<3;j++){const box=$('n'+j+'0').closest('details');box.hidden=j>=countNPC;box.open=!box.hidden}
}
function buttonRoll(title,fn){
 let b=document.createElement('button');b.className='die';b.type='button';b.title='随机生成'+title;b.setAttribute('aria-label',b.title);b.innerHTML=dieIcon
 b.onclick=e=>{e.preventDefault();e.stopPropagation();fn()};return b
}
// 固定表单和后续插入的人物字段都从这里创建独立的骰子。
function fieldOwner34(k){
 if(k==='worldChoice'||k==='custom')return '场景'
 if(/^extra/.test(k))return leadTitle33(1+Number(k.at(-1)))
 if(/^n\d\d$/.test(k))return '嫉妒对象 '+'ABC'[k[1]]
 if(/^(target32|rAge32|rStyle32)/.test(k))return '嫉妒对象 '+'ABC'[k.at(-1)]
 if(/^edu[234]$/.test(k))return '嫉妒对象 '+'ABC'[Number(k.at(-1))-2]
 if(['him','hage','role','nature','ha','call','nick','edu1'].includes(k))return leadTitle33(0)
 if(['rel','pref','meet','meet2'].includes(k))return '关系背景'
 return '主控'
}
function attachDie34(el){
 const k=el.id,label=el.closest('label')
 if(!label)return
 let wrap=label.closest('.fieldwrap'),button
 if(!wrap){
  wrap=document.createElement('div');wrap.className='fieldwrap'
  const title=label.firstChild.textContent.split(' · ')[0]
  const action=k==='worldChoice'?'场景':fieldOwner34(k)+' · '+title
  button=buttonRoll(action,k==='worldChoice'?rollScene:()=>rollOne(k))
  button.setAttribute('aria-controls',k)
  label.replaceWith(wrap);wrap.append(label,button)
  if(k==='age'||k==='hage'){
   const hint=document.createElement('small');hint.id='hint'+k;el.before(hint)
  }
  if(ageFor34(k)&&k!=='role'&&k!=='job')el.addEventListener('input',updateExtraBounds34)
 }else button=wrap.querySelector('.die')
 if(/^target32/.test(k)){
  button.disabled=el.options.length<2
  button.title=button.disabled?'只有一位心动对象，已固定':button.getAttribute('aria-label')
 }
}
function updateExtraBounds34(){
 for(const [age,job] of Object.entries(ageJob34)){
  if(age==='age'||age==='hage'||!$(age)||!$(job))continue
  const el=$(age),[lo,hi]=limits(val(job))
  el.min=Math.max(18,lo);el.max=hi
  el.title=hi?'可选年龄 '+el.min+'–'+hi+' 岁':'仅支持成年大学阶段'
 }
}
function updateAges(){
 drawSheet();updateExtraBounds34()
 for(const [age,job] of [['age','job'],['hage','role']]){
 const el=$(age),[lo,hi]=limits(val(job));el.min=Math.max(18,lo);el.max=hi
 $('hint'+age).textContent=hi?' · '+lo+'–'+hi+' 岁':' · 仅限成年大学阶段'
 }
}
function validateSchool(){
 for(let j=0;j<countNPC;j++)if(!Number.isInteger(drafts[j]?.id)||occupied(drafts[j].sex,drafts[j].id,j,false)){
 const b=$('rival'+j);b.closest('details').open=true;b.querySelector('button').focus();$('err').textContent='请选择嫉妒对象 '+'ABC'[j]+' 的性别和形象';rivalPicker(j,false);return false
 }
 updateAges()
 const t86=teacher86Of(val('job')),edu86=typeof degreeOptions29!=='undefined'?degreeOptions29.indexOf(val('edu0'))-1:-1
 if(t86&&t86[3]!=null&&edu86>=0&&edu86!==t86[3]){$('err').textContent='你的身份是'+t86[0]+'，学历应为'+degrees29[t86[3]]+'，请核对学历与身份。';$('edu0').focus();return false}
 for(const k of ['age','hage']){
 let x=$(k)
 if(!x.value||!x.checkValidity()){
 $('err').textContent=(k==='age'?'你的年龄':'心动对象的年龄')+(+x.max?'应为 '+x.min+'–'+x.max+' 岁，请核对身份与年龄。':'仅支持成年大学阶段，请修改学段。')
 x.focus();x.reportValidity();return false
 }}
 if(!Array.from({length:countNPC},(_,j)=>val('n'+j+'0')).every(Boolean)){$('err').textContent='请填写所选嫉妒对象的姓名，或调整人数。';return false}
 return true
}
function multiLabel(k){
 let ids=checked(k);$('desc'+k).textContent=ids.length?(k==='types'?ids.map(i=>types[i]).join('、'):'已选 '+ids.length+' 项'):'未选择'
}
function rollGroup(k){
 const items=[...document.querySelectorAll('[name='+k+']')],before=checked(k).join()
 const eligible=k==='why'?items.filter(x=>{let r=rels.indexOf(val('rel'));return +x.value===10?r===0:+x.value===7?r<2:r===0?[1,6,9,11,12,13].includes(+x.value):true}):items
 let candidate
 do{candidate=Array.from({length:pick([1,2,3])},()=>pick(eligible));if(candidate.some(x=>x.value==='10')&&k==='why')candidate=candidate.filter(x=>x.value==='10')}while(items.filter(x=>candidate.includes(x)).map(x=>x.value).join()===before)
 items.forEach(x=>x.checked=candidate.includes(x));multiLabel(k)
}
// V87 年龄权重：所有人随机年龄约90%落在18-35，超过35约10%（固定NPC导师42/家人除外）；手动仍可填到职称上限
function weightedAge87(lo,hi){lo=Math.max(18,lo);hi=Math.min(50,hi);const yHi=Math.min(hi,35),oLo=Math.max(lo,36)
 if(lo<=yHi&&oLo<=hi)return Math.random()<0.9?lo+Math.floor(Math.random()*(yHi-lo+1)):oLo+Math.floor(Math.random()*(hi-oLo+1))
 return lo+Math.floor(Math.random()*(hi-lo+1))}
function rollAge(options,old){
 const choices=options.filter(x=>x!==String(old))
 const young=choices.filter(x=>+x>=18&&+x<=35)
 const older=choices.filter(x=>+x>35&&+x<=50)
 if(young.length&&older.length)return pick(Math.random()<0.9?young:older)
 return pick(young.length?young:older)??options[0]
}
// 身份骰子权重：副教授随机出现率压低，讲师次之，其余正常
function jobWeight87(x){return /副教授/.test(x)?1:/讲师/.test(x)?4:6}
function weightedJob87(options,old){const c=options.filter(x=>String(x)!==String(old));if(!c.length)return options[0]
 let total=c.reduce((a,x)=>a+jobWeight87(x),0),r=Math.random()*total
 for(const x of c){r-=jobWeight87(x);if(r<0)return x}return c.at(-1)}
function rollOne(k){
 const el=$(k),options=pool(k)
 if(!options.length){
  $('err').textContent=fieldOwner34(k)+'的身份没有可选的成年年龄，请先调整身份。'
  return
 }
 el.value=ageJob34[k]?rollAge(options,el.value):(k==='job'||k==='role'||/^extraJob\d$/.test(k)||/^n\d1$/.test(k))?weightedJob87(options,el.value):diffPick(options,el.value)
 if(/学生|同学|在读|本科|硕士|博士|助教|辅导员|讲师|副教授|老师|教师/.test(el.value)){let ak=k==='role'?'hage':k==='job'?'age':ageFor34(k);if(ak&&$(ak)){let[lo,hi]=limits(el.value);if(hi&&(+val(ak)<lo||+val(ak)>hi))$(ak).value=weightedAge87(lo,hi)}}
 syncAllStudents99()
 if(k==='job')syncTeacherEdu102(el.value,true)
 if(k==='job'||k==='role')updateAges()
 else if(ageFor34(k))updateExtraBounds34()
 if(k==='custom')syncScene()
 if(/^n\d5$/.test(k))hintCast32(+k[1])
 const extra=k.match(/^extra([A-Za-z]+)(\d)$/)
 if(extra)extras32[+extra[2]][extra[1]]=el.value
 $('err').textContent=''
}
function world(i,fresh=false,sceneOnly=false){
 const prev=w,stored={},groups={}
 if(!fresh&&$('me')){
 for(const el of $('form').querySelectorAll('input[id],select'))stored[el.id]=el.value
 for(let k of ['why','types'])groups[k]=checked(k)
 }
 rememberExtras32();baseWorld(i)
 const fields=[...$('form').querySelectorAll('input[id],select')]
 for(let el of fields){
 attachDie34(el)
 if(el.id in stored)el.value=stored[el.id]
 }
 const cu=$('custom');if(cu)cu.oninput=()=>{if(w===4){const nm=$('bgPreviewName');if(nm&&sceneNames().includes(cu.value.trim()))nm.textContent=cu.value.trim()}}
 for(const k of ['why','types']){
 let items=[...document.querySelectorAll('[name='+k+']')],summary=items[0].closest('details').querySelector('summary')
 summary.innerHTML='<span>'+summary.textContent+'<small id="desc'+k+'"></small></span>'
 summary.append(buttonRoll(k==='why'?'喜欢他的原因':'行为方向',()=>rollGroup(k)))
 items.forEach(x=>{x.checked=!!groups[k]?.includes(+x.value);x.onchange=()=>multiLabel(k)})
 multiLabel(k)
 }
 for(let k of ['job','role'])$(k).oninput=updateAges
 ensureRivals32(stored);showNPC();drawExtras32();syncAllStudents99()
 if(sceneOnly)for(const [key,value] of Object.entries(stored))if(key!=='custom'&&$(key))$(key).value=value
 if(prev!==i&&stored.me!==undefined)fixIdentities103(prev) // V103 换场景后主控/心动/嫉妒身份跟场景走，学生老师只留校园
 if(sceneOnly)for(let j=0;j<countNPC;j++)hintCast32(j)
 updateAges();syncPortraits()
 $('rollNote').textContent='';syncScene()
}
function rollScene(){
 let scene=diffPick([...worlds.slice(0,4),...specials.map(x=>x[0])],w===4?val('custom'):worlds[w])
 const i=worlds.indexOf(scene),keep=!!$('me')
 world(i<0?4:i,false,keep)
 if(i<0){
  $('custom').value=scene
  for(let k of identityKeys103)rerollIdentity103(k);updateAges()
 }
 syncScene()
 $('rollNote').textContent='场景 · '+scene
}
function randomMan(){
 for(let k of ['him','hage','role','nature','ha','call','nick'])rollOne(k)
 rollGroup('types')
}
function rollAll(keep=false){
 const saved=keep&&w===4?val('custom'):''
 if(!keep&&sheet)sheet=sheet.map((x,i)=>i===kept?x:aptitude());const i=keep?w:pick([0,1,2,3,4,4,4,4]);world(i,true)
 if(i===4){if(saved)$('custom').value=saved;else rollOne('custom')}
 for(let k of ['me','age','job','look','face','inner','att','past','other','him','hage','role','nature','ha','call','nick','meet','rel','pref'])rollOne(k)
 for(let j=0;j<countNPC;j++)for(let z=0;z<6;z++)rollOne('n'+j+z)
 for(let j=0;j<countNPC;j++){rollOne('rAge32'+j);rollOne('rStyle32'+j)}randomExtras32();rollGroup('types');rollGroup('why') // V88 嫉妒A/B/C总随机年龄按身份区间加权18-35
 if(val('rel')===rels[0]){
 $('other').value=pick(['只是远远听见他的声音，就想知道他在和谁说话','我在人群中总是先看到他'])
 $('meet').selectedIndex=3
 }
 $('meet2').value=pick([['在同一场活动散场时拿错了包','常在同一个角落碰见，后来才互通姓名'],['在旅行途中为对方指路，一直聊到天亮'],['第一次合作就被安排在一起，交换了联系方式'],['他是第一个过来向你打招呼的人']][Array.from($('meet').options,x=>x.value).indexOf(val('meet'))])
 if(val('rel')===rels[0])$('meet2').value='第一次到这里就注意到了他，之后一直没有正式说过话'
 $('rollNote').textContent='档案已生成。可直接拉到底部确认，或修改任一项。'
 updateAges();syncScene()
}
