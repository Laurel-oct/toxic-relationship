// V51 P1 朋友圈完整版：动态流 / 个人主页 / 发动态 / 权限与共同好友 / 特殊事件。
// 微信式扁平排版，黑粉酒红同色调；旧存档动态自动补字段；不扣活动点。
const MOM51_RANGES={d3:['最近三天',3],m1:['最近一个月',30],m6:['最近半年',180],all:['全部',9999]};
const MOM51_SONGS=['雨夜钢琴 · 雾川电台','旧唱片 · 第十一秒','江边晚风 · 独立乐队','深夜爵士 · 唱片店精选'];
function mom51State(){
 let m=momState();if(!m)return null
 let s=g.arc.mom51&&typeof g.arc.mom51==='object'?g.arc.mom51:{}
 s.range=MOM51_RANGES[s.range]?s.range:'all'
 s.blockedBy=s.blockedBy&&typeof s.blockedBy==='object'?s.blockedBy:{}
 s.cleared=s.cleared&&typeof s.cleared==='object'?s.cleared:{}
 s.sig=s.sig&&typeof s.sig==='object'?s.sig:{}
 s.ranges=s.ranges&&typeof s.ranges==='object'?s.ranges:{}
 s.cool=s.cool&&typeof s.cool==='object'?s.cool:{}
 s.seqC=Number.isFinite(s.seqC)?s.seqC:0
 s.specialDay=Number.isFinite(s.specialDay)?s.specialDay:0
 g.arc.mom51=s
 m.list.forEach(p=>mom51Norm(p))
 return s}
function mom51AuthorKey(p){return p.authorCode?'fx:'+p.authorCode:p.i<0?'me':'p'+p.i}
function mom51Norm(p){
 if(!Array.isArray(p.imgs)){
  p.imgs=p.img?[p.img]:[]
  // 旧动态按 id 确定性补成单图/双图/四宫格/九宫格，同一条每次打开一致
  if(p.imgs.length&&p.i>=0){
   let n=[1,1,2,2,4,9][Math.abs(p.id*7+p.i*3)%6]
   for(let k=1;k<n;k++)p.imgs.push(artAt((p.id+k*2)%9))}}
 p.likes=Array.isArray(p.likes)?p.likes:[]
 p.comments=Array.isArray(p.comments)?p.comments:[]
 p.comments.forEach((c,k)=>{if(!c.cid)c.cid='c'+p.id+'_'+k})
 if(!p.vis)p.vis=p.kind==='player-private'?'private':'public'
 p.visList=Array.isArray(p.visList)?p.visList:[]
 return p}
function mom51Name(key){
 if(key==='me')return myWxName()
 if(key.startsWith('fx:'))return wxDisplayName(key)
 if(key.startsWith('p'))return wxDisplayName(key)
 return key}
function mom51Avatar(key,cls=''){
 if(key==='me')return protagonistAvatar(cls)
 if(key.startsWith('fx:'))return wxPersonAvatar(FIXED_NPC[key.slice(3)].name,cls)
 return '<span class="chatAvatarImg '+cls+'">'+portraitAt(+key.slice(1))+'</span>'}
function mom51Sig(key){
 let s=mom51State()
 if(s?.sig[key])return s.sig[key]
 if(key==='me')return bgStatus()+' · 把日子过成自己喜欢的样子'
 if(key.startsWith('fx:')){let p=FIXED_NPC[key.slice(3)];return p.role+' · '+p.style}
 let r=g.arc.roles[+key.slice(1)]
 return (r?.role||'雾川')+' · '+(r?.male?'有些话，当面说才算数':'日子是自己的')}
function mom51RangeOf(key){
 let s=mom51State();if(!s)return'all'
 if(key==='me')return s.range
 if(!s.ranges[key]){
  // NPC 可见范围种子确定：多数全部，少数三天/一月
  let h=Math.abs([...key].reduce((a,c)=>a+c.codePointAt(0),0))%10
  s.ranges[key]=h===0?'d3':h===1?'m1':h===2?'m6':'all'}
 return s.ranges[key]}
// 共同好友：只有共同好友的点赞评论对主控可见，无上帝视角
function mom51Common(authorKey,otherKey){
 if(otherKey==='me'||otherKey===authorKey)return true
 if(authorKey==='me')return true
 let aMain=authorKey.startsWith('p'),oMain=otherKey.startsWith('p')
 if(aMain&&oMain){
  let pair=webPair(+authorKey.slice(1),+otherKey.slice(1))
  return !pair||(pair.v??0)>-30}
 if(authorKey.startsWith('fx:')&&otherKey.startsWith('fx:')){
  let a=FIXED_NPC[authorKey.slice(3)],b=FIXED_NPC[otherKey.slice(3)]
  return a&&b&&(a.group===b.group||a.code.startsWith('FR')||b.code.startsWith('FR'))}
 // 主要人物与固定 NPC：朋友是共同好友，同事/导师只与主控生活圈重叠时可见
 let fx=authorKey.startsWith('fx:')?authorKey:otherKey
 return fx.startsWith('fx:FR')}
function mom51LikeKey(x){return x===-1?'me':typeof x==='string'?x:'p'+x}
function mom51Visible(p){
 let s=mom51State();if(!s||p.deleted)return false
 if(!timeVisible(p.day,p.time))return false
 let ak=mom51AuthorKey(p)
 if(ak!=='me'){
  if(s.blockedBy[ak]&&s.blockedBy[ak]>=g.t)return false
  if(s.cleared[ak]&&p.day<s.cleared[ak])return false
  if(p.vis==='private')return false
  if(p.vis==='partial'&&!p.visList.includes('me'))return false
  if(p.vis==='hide'&&p.visList.includes('me'))return false}
 return true}
function mom51Feed(){
 mom51State();genMoments()
 return momState().list.filter(mom51Visible)
  .sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time))||b.id-a.id)}
function mom51Imgs(p){
 let imgs=(p.imgs||[]).slice(0,9);if(!imgs.length)return''
 let cls=imgs.length===1?'n1':imgs.length===2?'n2':imgs.length===4?'n4':'n9'
 return '<div class="momImgs51 '+cls+'">'+imgs.map(src=>'<img loading="lazy" src="'+src+'" alt="">').join('')+'</div>'}
let mom51ReplyTo={},mom51MoreOpen=null,mom51Highlight=null,mom51CommentOpen=null
function mom51Item(p,compact=false){
 let ak=mom51AuthorKey(p),mine=ak==='me'
 let place=p.place||''
 let likes=p.likes.map(mom51LikeKey).filter(k=>mom51Common(ak,k))
 let comments=p.comments.filter(c=>{
  let ck=c.authorCode?'fx:'+c.authorCode:c.i<0?'me':'p'+c.i
  return mom51Common(ak,ck)})
 let likesHtml=likes.length?'<div class="momLikes">♥ '+likes.map(k=>'<button class="momNameBtn" onclick="momProfile(\''+k+'\')">'+esc(mom51Name(k))+'</button>').join('、')+'</div>':''
 let commentsHtml=comments.map(c=>{
  let ck=c.authorCode?'fx:'+c.authorCode:c.i<0?'me':'p'+c.i
  return '<p class="momComment51"><button class="momNameBtn" onclick="momProfile(\''+ck+'\')">'+esc(mom51Name(ck))+'</button>'+
   (c.replyTo?' 回复 <b>'+esc(c.replyTo)+'</b>':'')+'：'+esc(c.text)+
   (ck==='me'?'<button class="momDelC" onclick="mom51DelComment('+p.id+',\''+c.cid+'\')" aria-label="删除评论">删除</button>'
    :'<button class="momDelC" onclick="mom51SetReply('+p.id+',\''+ck+'\')">回复</button>')+'</p>'}).join('')
 let liked=p.likes.includes(-1)
 let more=mom51MoreOpen===p.id
 let actions=more?'<span class="momBar52"><button onclick="mom51Like('+p.id+')">'+(liked?'♥ 取消':'♡ 赞')+'</button><i></i>'+
   '<button onclick="mom51FocusComment('+p.id+')">💬 评论</button>'+
   (mine?'<i></i><button onclick="mom51DeletePost('+p.id+')">删除</button>':'')+'</span>':''
 let preset=mine?'':(momCommentOpts[p.kind]||momCommentOpts.daily).map((o,k)=>
   '<button onclick="mom51PresetComment('+p.id+','+k+')">'+esc(o[0])+'</button>').join('')
 let reply=mom51ReplyTo[p.id]
 let commentRow='<span class="momCommentRow"><input id="momCommentInput-'+p.id+'" maxlength="120" placeholder="'+
   (reply?'回复 '+esc(mom51Name(reply))+'…':'写评论…')+'" aria-label="写评论" onkeydown="if(event.key===\'Enter\')mom51FreeComment('+p.id+')">'+
   '<button onclick="mom51FreeComment('+p.id+')">发送</button></span>'
 let visTag=mine&&p.vis!=='public'?'<small class="momVisTag">'+({private:'仅自己可见',partial:'部分可见',hide:'不给谁看'}[p.vis]||'')+'</small>':''
 return '<article class="momItem'+(mom51Highlight===p.id?' momHighlight':'')+'" id="mom-post-'+p.id+'">'+
  '<button class="momAvatarBtn" onclick="momProfile(\''+ak+'\')" aria-label="'+esc(mom51Name(ak))+'的朋友圈主页">'+mom51Avatar(ak)+'</button>'+
  '<div class="momMain"><button class="momNameBtn momName" onclick="momProfile(\''+ak+'\')">'+esc(mom51Name(ak))+'</button>'+
  '<p>'+esc(p.text)+'</p>'+mom51Imgs(p)+
  (p.music?'<div class="momMusic51">♪ '+esc(p.music)+'</div>':'')+(p.article?'<div class="momMusic51">📰 '+esc(p.article)+'</div>':'')+
  '<div class="momMeta"><small>'+momRelative(p.day,p.time)+(place?' · '+esc(place):'')+'</small>'+visTag+actions+
  '<button class="momMore51" onclick="mom51ToggleMore('+p.id+')" aria-label="赞和评论">··</button></div>'+
  ((likesHtml||commentsHtml||(!compact&&mom51CommentOpen===p.id))?'<div class="momGrey">'+likesHtml+commentsHtml+
   (!compact&&mom51CommentOpen===p.id?'<div class="momActions">'+preset+commentRow+'</div>':'')+'</div>':'')+
  '</div></article>'}
// V68：单条局部更新，不整页重渲染，滚动位置天然不动；找不到节点才整页重渲染并恢复实际滚动容器
function mom51ScrollBox(){return document.getElementById('phoneAppContent')||document.getElementById('modal')}
function mom51RefreshPost(id){
 let el=document.getElementById('mom-post-'+id)
 let post=momState()?.list.find(x=>x.id===id)
 if(!el||!post){mom51Rerender();return}
 if(post.deleted){el.remove();return}
 el.outerHTML=mom51Item(post)}
function mom51ToggleMore(id){mom51MoreOpen=mom51MoreOpen===id?null:id;mom51RefreshPost(id)}
function mom51FocusComment(id){mom51MoreOpen=null;mom51CommentOpen=id;mom51RefreshPost(id);setTimeout(()=>document.getElementById('momCommentInput-'+id)?.focus({preventScroll:true}),30)}
function mom51SetReply(id,key){mom51ReplyTo[id]=key;mom51FocusComment(id)}
let mom51View={page:'feed',key:'me'}
function mom51Rerender(){
 let box=mom51ScrollBox(),top=box?box.scrollTop:0
 if(mom51View.page==='profile')momProfile(mom51View.key)
 else moments()
 let restore=()=>{let b=mom51ScrollBox();if(b)b.scrollTop=top}
 restore();requestAnimationFrame(restore);setTimeout(restore,60)}
function mom51Cover(key){
 if(key==='me')return '<div class="momCover"><img src="'+MOM_COVER_CAT+'" alt="朋友圈封面"><div class="momCoverMe"><span>'+esc(myWxName())+' · '+bgStatus()+'</span>'+protagonistAvatar('big')+'</div></div>'
 let seed=Math.abs([...key].reduce((a,c)=>a+c.codePointAt(0),0))%9
 return '<div class="momCover momCoverOther"><img src="'+artAt(seed)+'" alt=""><div class="momCoverMe"><span>'+esc(mom51Name(key))+'</span>'+mom51Avatar(key,'big')+'</div></div>'}
function moments(){
 mom51View={page:'feed',key:'me'}
 let items=mom51Feed()
 let head=mom51Cover('me')+
  '<div class="momPostBar"><button class="momComposeBtn" onclick="momCompose()">＋ 发动态</button>'+
  '<button onclick="momProfile(\'me\')">我的朋友圈</button>'+
  '<button onclick="mom51Settings()">朋友圈设置</button></div>'
 let body=items.length?items.map(p=>mom51Item(p)).join('')
  :'<p class="wxEmpty">还没有动态。过一天再来看看，或自己发一条。</p>'
 momState().list.forEach(x=>{if(mom51Visible(x))x.read=true})
 pop('朋友圈',wxShell('discover',head+body),score37.cue('night','远音'),true)
 if(mom51Highlight)setTimeout(()=>document.getElementById('mom-post-'+mom51Highlight)?.scrollIntoView({block:'center'}),60)}
function momProfile(key){
 mom51View={page:'profile',key}
 let s=mom51State(),range=mom51RangeOf(key),days=MOM51_RANGES[range][1]
 let blocked=key!=='me'&&s.blockedBy[key]&&s.blockedBy[key]>=g.t
 let cleared=key!=='me'&&s.cleared[key]
 let posts=mom51Feed().filter(p=>mom51AuthorKey(p)===key&&(key==='me'||g.t-p.day<days))
 let head=mom51Cover(key)+
  '<div class="momProfileHead"><p class="momSig">'+esc(mom51Sig(key))+'</p>'+
  '<small>微信号：'+esc(key==='me'?myWxId():wxIdFor(key))+' · 地区：雾川 · 可见范围：'+MOM51_RANGES[range][0]+'</small>'+
  (key==='me'
   ?'<div class="momPostBar"><button class="momComposeBtn" onclick="momCompose()">＋ 发动态</button><button onclick="mom51Settings()">朋友圈设置</button><button onclick="mom51EditSig()">改签名</button></div>'
   :'<div class="momPostBar"><button onclick="chatRender(\''+key+'\')">发消息</button><button onclick="moments()">返回朋友圈</button></div>')+'</div>'
 let body=blocked?'<p class="wxEmpty">对方已将你屏蔽，朋友圈不可见。</p>'
  :posts.length?posts.map(p=>mom51Item(p)).join('')
  :'<p class="wxEmpty">'+(cleared?'对方清空了朋友圈，只剩一条横线。':'这个范围内没有动态。')+'</p>'
 pop(mom51Name(key)+'的朋友圈',wxShell('discover',head+body),score37.cue('night','远音'),true)}
function mom51EditSig(){
 let s=mom51State()
 pop('个性签名','<div class="wxPage" data-wx-tab="discover"><p><input id="momSigInput" maxlength="40" value="'+esc(s.sig.me||'')+'" placeholder="写一句以自己为中心的签名" style="width:100%"></p>'+
  cityButton('保存',"mom51SaveSig()")+cityButton('返回我的朋友圈',"momProfile('me')")+'</div>',score37.cue('night','远音'),true)}
function mom51SaveSig(){
 let s=mom51State(),v=(document.getElementById('momSigInput')?.value||'').trim().slice(0,40)
 if(v)s.sig.me=v;else delete s.sig.me
 try{save(0,g)}catch{}
 momProfile('me')}
function mom51Settings(){
 let s=mom51State()
 pop('朋友圈设置','<div class="wxPage" data-wx-tab="discover"><h3>允许朋友查看朋友圈的范围</h3>'+
  '<div class="wxConvList wxFlatList">'+Object.entries(MOM51_RANGES).map(([k,v])=>
   '<button class="wxConv wxStatusRow" onclick="mom51SetRange(\''+k+'\')"><span class="wxConvMain"><b>'+v[0]+'</b></span>'+
   (s.range===k?'<span class="wxStatusCheck">✓</span>':'')+'</button>').join('')+'</div>'+
  '<p class="wxHint">共同好友才能看到彼此的点赞和评论；你看不到非共同好友的互动。</p>'+
  cityButton('返回朋友圈','moments()')+'</div>',score37.cue('night','远音'),true)}
function mom51SetRange(k){
 if(!MOM51_RANGES[k])return
 mom51State().range=k
 try{save(0,g)}catch{}
 mom51Settings()}
// ---------- 发动态 ----------
let mom51Draft={imgs:[],vis:'public',visList:[]}
function momCompose(){
 mom51Draft={imgs:[],vis:'public',visList:[]}
 let people=[...town().links.map((l,i)=>({key:'p'+i,name:nameAt(g,i+1)})),
  ...Object.values(FIXED_NPC).map(p=>({key:'fx:'+p.code,name:p.name}))]
 let imgPool=[0,1,2,3,4,5,6,7,8].map(i=>artAt(i))
 pop('发动态','<div class="wxPage" data-wx-tab="discover">'+
  '<textarea id="momDraftText" maxlength="240" rows="4" placeholder="这一刻的想法…" style="width:100%;box-sizing:border-box"></textarea>'+
  '<div class="momPostBar">'+[['daily','日常'],['food','吃喝'],['travel','旅行'],['fit','健身'],['book','读书'],['emo','emo'],['love','秀恩爱']].map(([k,l])=>
   '<button onclick="mom51FillDraft(\''+k+'\')">'+l+'文案</button>').join('')+'</div>'+
  '<h3>选图（最多九张）</h3><div class="momPickImgs" id="momPickImgs">'+imgPool.map((src,k)=>
   '<button onclick="mom51ToggleImg('+k+')" aria-label="选图 '+(k+1)+'"><img src="'+src+'" alt=""></button>').join('')+'</div>'+
  '<p><label>所在位置<br><select id="momDraftPlace" style="width:100%"><option value="">不显示位置</option>'+
   districts.map(d=>'<option>'+esc(d[1])+'</option>').join('')+'</select></label></p>'+
  '<p><label>分享音乐<br><select id="momDraftMusic" style="width:100%"><option value="">不分享</option>'+
   MOM51_SONGS.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></label></p>'+
  '<h3>谁可以看</h3><div class="momPostBar" id="momVisBar">'+
   [['public','公开'],['private','私密'],['partial','部分可见'],['hide','不给谁看']].map(([k,l])=>
   '<button data-vis="'+k+'" onclick="mom51SetVis(\''+k+'\')" class="'+(k==='public'?'on':'')+'">'+l+'</button>').join('')+'</div>'+
  '<div id="momVisPeople" hidden><p class="wxHint">勾选的人'+'<span id="momVisHint">可以看到</span>这条动态。</p>'+
   '<div class="momVisList">'+people.map(p=>'<label><input type="checkbox" value="'+p.key+'" onchange="mom51ToggleVisPerson(this)"> '+esc(p.name)+'</label>').join('')+'</div></div>'+
  cityButton('发表','mom51Publish()')+cityButton('取消','moments()')+'</div>',score37.cue('night','远音'),true)}
function mom51FillDraft(kind){
 let pool=momPlayerPools[kind]||momPlayerPools.daily
 let el=document.getElementById('momDraftText')
 if(el)el.value=pool[Math.floor(dynSeed((g.arc.seed||7)*757+g.t*73+kind.length*29)*pool.length)]}
function mom51ToggleImg(k){
 let src=artAt(k),at=mom51Draft.imgs.indexOf(src)
 if(at>=0)mom51Draft.imgs.splice(at,1)
 else if(mom51Draft.imgs.length<9)mom51Draft.imgs.push(src)
 document.querySelectorAll('#momPickImgs button').forEach((b,j)=>{
  b.classList.toggle('on',mom51Draft.imgs.includes(artAt(j)))})}
function mom51SetVis(k){
 mom51Draft.vis=k
 document.querySelectorAll('#momVisBar button').forEach(b=>b.classList.toggle('on',b.dataset.vis===k))
 let box=document.getElementById('momVisPeople')
 if(box)box.hidden=!(k==='partial'||k==='hide')
 let hint=document.getElementById('momVisHint')
 if(hint)hint.textContent=k==='hide'?'看不到':'可以看到'}
function mom51ToggleVisPerson(el){
 let k=el.value
 mom51Draft.visList=el.checked?[...new Set([...mom51Draft.visList,k])]
  :mom51Draft.visList.filter(x=>x!==k)}
function mom51Publish(){
 let text=(document.getElementById('momDraftText')?.value||'').trim().slice(0,240)
 if(!text&&!mom51Draft.imgs.length){if(typeof statToast==='function')statToast(['写点什么或选张图再发表']);return}
 let place=document.getElementById('momDraftPlace')?.value||''
 let music=document.getElementById('momDraftMusic')?.value||''
 let m=momState(),s=mom51State()
 let post={id:++m.seq,day:g.t,time:slotsAt[Math.min(slotNow(),4)],i:-1,
  kind:'player-custom',tpl:text,text,img:mom51Draft.imgs[0]||'',imgs:[...mom51Draft.imgs],
  place,music,vis:mom51Draft.vis,visList:[...mom51Draft.visList],
  likes:[],comments:[],liked:false,commented:true,read:true}
 m.list.push(post)
 let firstToday=m.lastPlayerDay!==g.t
 m.lastPlayerDay=g.t
 let notes=[]
 if(post.vis!=='private'&&firstToday){
  let canSee=key=>post.vis==='public'||(post.vis==='partial'&&post.visList.includes(key))||(post.vis==='hide'&&!post.visList.includes(key))
  let ranked=town().links.map((l,i)=>({i,f:l[0],key:'p'+i})).filter(x=>canSee(x.key)).sort((a,b)=>b.f-a.f)
  ranked.forEach(({i,f})=>{if(f>=35||dynSeed((g.arc.seed||7)*761+g.t*79+i*41)<.4)post.likes.push(i)})
  ;['FR01','FR02','FR03'].forEach(code=>{if(canSee('fx:'+code)&&dynSeed((g.arc.seed||7)*763+g.t+code.length)<.7)post.likes.push('fx:'+code)})
  let commenters=ranked.filter(x=>post.likes.includes(x.i)).slice(0,2)
  let love=/伞偏|便签|有人等|合照|两个人/.test(text)
  commenters.forEach(({i},idx)=>{
   let pool=love&&g.arc.partner===i?momReactPools.sweetPartner:love?momReactPools.love:momReactPools.daily
   post.comments.push({cid:'c'+post.id+'_r'+idx,i,text:pool[Math.floor(dynSeed((g.arc.seed||7)*769+g.t*83+i*31+idx)*pool.length)]})})
  let p=g.arc.partner
  if(p>=0&&canSee('p'+p)){
   if(love){let r=g.arc.roles[p];r.trust=Math.min(100,r.trust+1);notes.push(shiftLink(p,2,1,-2)+'　信任 +1')
    tagMemory(p,'moment','你发了秀恩爱的朋友圈，他嘴上没说，心里高兴',2)}
   else if(post.vis==='hide'&&post.visList.includes('p'+p)){}
  }
  if(post.vis==='hide'){
   town().links.forEach((l,i)=>{if(post.visList.includes('p'+i)&&g.arc.roles[i].male&&l[0]>=40)
    notes.push(nameAt(g,i+1)+'被你屏蔽在这条之外，什么也没看见。')})}
  // 嫉妒者反应：现任不在可见名单或秀恩爱被别人点赞
  if(p>=0&&town().links[p][2]>=40&&commenters.some(x=>x.i!==p)&&m.jealousDay!==g.t){
   m.jealousDay=g.t
   bondMail(p,'朋友圈我看了。评论区挺热闹啊。……我呢？',
    ['「顺手发的。你别多想。」','「你吃醋了？那我下次只给你看。」'],'jealous')
   notes.push(nameAt(g,p+1)+'看见评论区，发来了查岗私信。')}}
 cityNote('你发了朋友圈'+(post.vis==='private'?'（仅自己可见）':'')+'\n'+text+(notes.length?'\n'+notes.join('\n'):''),-1)
 try{save(0,g)}catch{}
 mom51Highlight=post.id
 moments()}
// ---------- 点赞 / 评论 / 回复 / 删除 ----------
function mom51Like(id){
 let post=momState()?.list.find(x=>x.id===id);if(!post)return
 let at=post.likes.indexOf(-1)
 if(at>=0){post.likes.splice(at,1);post.liked=false}
 else{
  post.likes.push(-1);post.liked=true
  if(!post.likedOnce){
   post.likedOnce=true
   if(post.authorCode){
    let crew=(g.arc.crew||[]).find(x=>fixedNpcByName(x.name)?.code===post.authorCode)
    if(crew)crew.f=Math.min(100,(crew.f||0)+1)}
   else if(post.i>=0){
    shiftLink(post.i,1,0,0)
    tagMemory(post.i,'moment','你给他的朋友圈点了赞，他记住了',1)
    momPartnerJealous(post.i,'点了赞')}}}
 mom51MoreOpen=null
 try{save(0,g)}catch{}
 mom51RefreshPost(id)}
function mom51AddComment(post,text,replyKey){
 let s=mom51State()
 let c={cid:'c'+post.id+'n'+(++s.seqC),i:-1,text}
 if(replyKey)c.replyTo=mom51Name(replyKey)
 post.comments.push(c)
 if(!post.commentedOnce){
  post.commentedOnce=true;post.commented=true
  if(post.authorCode){
   post.comments.push({cid:c.cid+'r',i:-3,authorCode:post.authorCode,text:'你来了。回头细聊，我请咖啡。'})
   let crew=(g.arc.crew||[]).find(x=>fixedNpcByName(x.name)?.code===post.authorCode)
   if(crew)crew.f=Math.min(100,(crew.f||0)+1)}
  else if(post.i>=0){
   let replies=['你来了。','这句我收下了。','嗯，听你的。','下次当面说。']
   let reply=replies[Math.abs(post.id+text.length)%replies.length]
   post.comments.push({cid:c.cid+'r',i:post.i,text:reply,replyTo:myWxName()})
   shiftLink(post.i,1,0,0)
   tagMemory(post.i,'moment','你在他的朋友圈留了言，他回复了你',1)
   momPartnerJealous(post.i,'留了言')}}
 else if(replyKey&&replyKey.startsWith('p')){
  let i=+replyKey.slice(1)
  post.comments.push({cid:c.cid+'r',i,text:'收到。回头当面说。',replyTo:myWxName()})}
 try{save(0,g)}catch{}}
function mom51FreeComment(id){
 let el=document.getElementById('momCommentInput-'+id),text=el?.value.trim();if(!text)return
 let post=momState()?.list.find(x=>x.id===id);if(!post)return
 mom51AddComment(post,text.slice(0,120),mom51ReplyTo[id])
 delete mom51ReplyTo[id]
 mom51RefreshPost(id)}
function mom51PresetComment(id,k){
 let post=momState()?.list.find(x=>x.id===id);if(!post)return
 let opt=(momCommentOpts[post.kind]||momCommentOpts.daily)[k];if(!opt)return
 mom51AddComment(post,opt[0],null)
 mom51RefreshPost(id)}
function mom51DelComment(id,cid){
 let post=momState()?.list.find(x=>x.id===id);if(!post)return
 post.comments=post.comments.filter(c=>!(c.cid===cid&&c.i<0&&!c.authorCode))
 try{save(0,g)}catch{}
 mom51RefreshPost(id)}
function mom51DeletePost(id){
 let m=momState(),post=m?.list.find(x=>x.id===id)
 if(!post||post.i>=0||post.authorCode)return
 post.deleted=true;mom51MoreOpen=null
 try{save(0,g)}catch{}
 mom51RefreshPost(id)}
// ---------- 特殊事件（接后台引擎，每天至多一桩） ----------
function mom51Special(){
 if(!g?.arc||!g.t)return null
 let s=mom51State();if(!s||s.specialDay>=g.t)return null
 s.specialDay=g.t
 if(bgSeed(201)>.6)return null
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner
 let types=[]
 let myPosts=momState().list.filter(p=>p.i<0&&!p.authorCode&&!p.deleted)
 if(myPosts.length&&roles.length)types.push('instant')
 types.push('lateNight')
 if(partner>=0)types.push('official')
 if(partner>=0&&(isCold(partner)||g.arc.bond?.crisis?.i===partner))types.push('deleteCouple','breakupHint')
 if(roles.some((r,i)=>emoOf(i).fatigue>=75||links[i][2]>=65))types.push('blockMe')
 types.push('clear')
 let type=types[Math.floor(bgSeed(202)*types.length)]
 if(g.t-(s.cool[type]||-99)<paceWin(3))return null
 s.cool[type]=g.t
 let slot=Math.min(slotNow(),4),time=slotsAt[slot]
 if(type==='instant'){
  let post=myPosts[myPosts.length-1]
  let i=partner>=0?partner:links.map((l,k)=>k).sort((a,b)=>links[b][0]-links[a][0])[0]
  // 秒赞又取消：通知留痕，点赞列表里已经没有他
  post.likes=post.likes.filter(x=>x!==i)
  bgNotify('朋友圈',nameAt(g,i+1)+' 秒赞了你的朋友圈，又取消了。','moments',post.id,slot)
  tagMemory(i,'moment','他秒赞了你的朋友圈，又取消了',1)
 }else if(type==='lateNight'){
  let i=Math.floor(bgSeed(203)*roles.length)
  let post=bgMomPost({i,slot:4,place:'家里',kind:'emo',text:'睡不着。窗外的雨下了整夜，我数了半夜。谁还没睡？'})
  if(post){post.time='22:30';post.special='lateNight'}
 }else if(type==='official'){
  let place=districts[schedule(partner,slot)][1]
  let post=bgMomPost({i:partner,slot,place,kind:'sweet',text:'官宣一下。'+place+'的雨，以后有人一起躲了。',img:artAt(schedule(partner,slot))})
  if(post)post.special='official'
  bgNotify('朋友圈',nameAt(g,partner+1)+' 发了官宣动态','moments',post?.id,slot)
 }else if(type==='deleteCouple'){
  let post=bgMomPost({i:partner,slot,place:'家里',kind:'emo',text:'合照删了。相册空了一块，心里也是。'})
  if(post)post.special='deleteCouple'
  momState().list.forEach(p=>{if(p.i===partner&&p.kind==='sweet')p.deleted=true})
 }else if(type==='breakupHint'){
  let post=bgMomPost({i:partner,slot,place:'家里',kind:'emo',text:'有些位置，空出来也不是坏事。'})
  if(post)post.special='breakupHint'
 }else if(type==='blockMe'){
  let i=roles.map((r,k)=>k).filter(k=>emoOf(k).fatigue>=75||links[k][2]>=65)
   .sort((a,b)=>links[b][2]-links[a][2])[0]
  if(i!=null){
   s.blockedBy['p'+i]=g.t+paceWin(2)
   cityNote(nameAt(g,i+1)+' 把你屏蔽了朋友圈。他的主页只剩一条横线。',i)
   tagMemory(i,'moment','他屏蔽了你的朋友圈',1)}
 }else if(type==='clear'){
  let i=Math.floor(bgSeed(204)*roles.length)
  s.cleared['p'+i]=g.t
  cityNote(nameAt(g,i+1)+' 清空了朋友圈。点进主页，只剩一条横线。',i)
 }
 try{save(0,g)}catch{}
 return type}
const mom51OrigBgTick=bgTick;
bgTick=function(){let r=mom51OrigBgTick();try{mom51Special()}catch{}return r};
// 未读只数看得见的、没读过的别人动态
momUnread=function(){
 mom51State();genMoments()
 return momState().list.filter(p=>mom51AuthorKey(p)!=='me'&&!p.read&&mom51Visible(p)).length};
// 通知直达具体动态并高亮
const mom51OrigOpenNotif=phoneOpenNotif;
phoneOpenNotif=function(banner,idx){
 let n=(banner?phoneBannerList:phoneNotifList)[idx]
 if(n&&n.route==='moments'){
  mom51Highlight=n.arg||null
  phoneDismissBanners()
  if(!phoneOpen)phoneOpenShell(true)
  phoneCurrentAppId='wechat';phoneStack=[];phoneCurrent=null
  wechatHome('discover');moments();return}
 return mom51OrigOpenNotif(banner,idx)};
