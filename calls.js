// 来电沉浸（第三阶段第三批）：主动来电全屏弹窗、多轮通话对白、未接回拨、玩家主动拨打。
// 触发：依赖高深夜来电 / 醋意高查岗来电 / 交往中晚安电话 / 前任深夜来电 / 冷淡期试探来电。
// 每天至多 1 通主动来电，同人同类冷却按档位；不耗活动点，通话耗体力 2（与原打电话一致）。
const callSet=(o,r1,r2,e)=>({o,r:[r1,r2],e})
const callPools={
 need:[
  callSet('（深夜来电）别挂，听我把这支烟抽完再说。',
   [['「行，我听着，看你撑到几秒。」','那边静下来，只剩火星明灭与极沉的呼吸。',[2,1,-1,2,-3]],
    ['「抽完就躺平，别在我这儿装深沉。」','他低笑一声：「你定数，我照单全收。」',[1,1,0,1,-2]],
    ['「大半夜发什么疯？」','「没疯，就想确认你还在。」',[0,0,1,0,2]]],
   [['「灭了没？现在轮到我问话。」','「灭了。」他没挂，「再留我几分钟。」',[2,1,0,2,-3]],
    ['「明早我去堵你，别躲。」','「真来？」他嗓音瞬间醒了，「几点，我候着。」',[2,2,0,1,-2]],
    ['「困了，挂。」','「……行。」他拖着尾音，「晚安。」',[0,0,0,0,2]]],
   '挂断前他贴着话筒蹭了声「算你没掐」。'),
  callSet('（深夜来电）刚梦见你头也不回走了，醒来第一件事就是拨号。',
   [['「还在呢，梦里算哪门子证据。」','他长吐一口气，紧绷的声线才松半寸。',[2,1,-1,2,-3]],
    ['「梦里我往哪儿去了？说来听听。」','「没看清，只记得你背影够狠。」',[1,2,0,1,-1]],
    ['「一场梦而已，闭眼。」','「嗯。」嘴上应着，手指却没按挂断。',[0,0,0,-1,2]]],
   [['「要我留着线，看你什么时候睡死？」','「要。」答得太快，自己都愣了半秒。',[2,2,0,2,-3]],
    ['「明天当面验货，别心虚。」','「好，明天你别想跑。」',[2,1,0,1,-2]],
    ['「别总拿梦来讨债。」','「我也想戒。」声音沉下去，「可管不住。」',[0,0,1,0,1]]],
   '他先睡熟了，听筒里只剩匀长的鼻息。'),
  callSet('（来电）不说话也行，有你的动静我就睡得着。',
   [['「那我开着窗，放点夜风过去。」','风声漫进听筒，他那边慢慢静了。',[2,1,0,2,-3]],
    ['「这算预支，明早两杯咖啡抵债。」','「行，你一杯我一杯。」',[1,1,0,1,-1]],
    ['「拿我当助眠器，胆子挺肥？」','「……是。」居然认了，「只敢对你。」',[1,2,0,1,-2]]],
   [['「睡吧，我不先挂。」','「嗯。」含糊地应了一声。',[2,1,0,2,-3]],
    ['「晚安先交出来。」','「晚安。」顿了顿又补，「明晚也拨？」',[1,2,0,1,-2]],
    ['「我也断电了。」','「好。」停了很久才掐线。',[0,0,0,0,1]]],
   '计时停在四十七分，他先栽进了枕头。'),
  callSet('（深夜来电）忙就挂，就想确认这号还通着。',
   [['「通着呢，说吧，算你赚到。」','「……」沉默几秒，「其实没正事。」',[2,1,-1,2,-3]],
    ['「下次验货挑白天，别半夜扰民。」','「白天怕你忙。」老实交了底。',[1,1,0,1,-1]],
    ['「验完了？那我挂了。」','「验完了。」却没动，「再验一遍行吗？」',[0,1,1,0,2]]],
   [['「想拨就拨，别拿借口垫脚。」','「真的？」声线亮了一截，「我记下了。」',[2,2,0,2,-3]],
    ['「线一直通，人也是。」','他低笑一声又赶紧收住，「算你狠。」',[2,1,0,2,-2]],
    ['「明早聊。」','「好。」忙音拉得很长，像舍不得放。',[0,0,0,0,2]]],
   '挂线后秒弹一条消息：「通着呢，晚安。」')],
 jealous:[
  callSet('（来电）刚跟谁在一块？我路过看见你笑了。',
   [['「路过？哪条街顺路到这儿？」','他噎了一下，「……就，凑巧。」',[1,1,-2,1,0]],
    ['「熟人而已，收起你的酸劲。」','「熟人能让你笑成那样？」',[0,0,2,-1,0]],
    ['「你盯梢盯上瘾了？」','「没有！」急得破音，「就是……不放心。」',[-1,0,3,-2,1]]],
   [['「定位甩你，查完记得报备。」','静了半拍，「……算了，信你。」',[2,1,-3,2,0]],
    ['「查岗还是想我，挑明。」','「想你。」说完自己先哑了。',[2,2,-2,1,1]],
    ['「跟谁走不用向你报批。」','「行。」挂得极脆，像憋着火。',[-2,0,4,-2,1]]],
   '共享亮了一瞬又熄——他到底没敢点开。'),
  callSet('（来电）照片里那只手谁的？路人可不往肩上搭。',
   [['「原图发你，自己睁眼看。」','盯了半天，「……还真是路人。」',[1,0,-2,2,0]],
    ['「放大了几倍才敢拨过来？」','「三倍。」理直气壮，「第四遍才按的。」',[1,2,-1,0,1]],
    ['「关你什么事？」','「关。」声线沉下来，「你说关不关。」',[-1,0,3,-2,0]]],
   [['「下次合照，你站我边上。」','「一言为定。」语气软得没骨头，「别反悔。」',[2,2,-2,1,0]],
    ['「吃醋的样子还挺勾人。」','「……别撩。」那边咳了一声掩饰。',[2,2,-1,0,1]],
    ['「少翻我动态。」','「没翻。」顿了顿，「系统自己推的。」',[0,0,2,-1,0]]],
   '他把那张图存了，备注改叫「路人」。'),
  callSet('（来电）送你到楼下了？对面便利店看得一清二楚。',
   [['「站那儿当望远镜，怎么不递上来？」','「怕你嫌烦。」声音低了下去。',[2,1,-2,1,1]],
    ['「顺路而已，别自己加戏。」','「顺路顺到单元门？」他冷笑。',[0,0,2,-1,0]],
    ['「你在监视我？」','「没有。」急着辩解又泄气，「……抱歉。」',[-1,0,2,-1,1]]],
   [['「下次你来接，省得酸。」','「明晚。」立刻接话，「明晚我接。」',[2,2,-2,1,0]],
    ['「蹲了多久？冻着没？」','「不冻，见着你人就暖了。」',[2,1,-1,2,0]],
    ['「别再这么蹲着。」','「嗯。」应得勉强，「尽量。」',[0,0,1,0,1]]],
   '便利店灯熄了，他还站在对面等窗亮。'),
  callSet('（来电）回他消息的劲头，比回我快多了。',
   [['「他谈正事，你算哪门子正事？」','「我算……」卡壳，「想你也算正事？」',[1,2,-2,1,1]],
    ['「那你多砸几条，我慢慢看。」','「行。」当真了，消息一条接一条往外蹦。',[1,1,0,0,2]],
    ['「连秒差都掐表？」','「掐了。」坦白，「平均快四分钟。」',[0,1,1,0,1]]],
   [['「以后先回你，满意了？」','「满意。」顺手截了屏，「留证。」',[2,1,-2,1,0]],
    ['「想我就明说，别绕弯。」','「想你。」这次没再卡壳。',[2,2,-2,1,1]],
    ['「幼稚得没边。」','「幼稚也得你理我。」',[0,0,2,-1,1]]],
   '挂线后会话列表里，他稳坐第一位。')],
 night:[
  callSet('（晚安电话）睡了没？今晚还没听你交晚安。',
   [['「晚安，明早见。」','「嗯，晚安。」没挂，「再补一遍？」',[2,1,0,1,-1]],
    ['「你先交。」','「晚安。」压低嗓子，「梦里也得见。」',[2,2,0,1,-1]],
    ['「几点了还拨？」','「想你了，几点都敢拨。」',[1,2,0,0,1]]],
   [['「明晚想吃什么？」','「你做的都行，别放香菜。」',[2,1,0,2,-1]],
    ['「陪我耗到睡着。」','「好，先从今天那桩说起。」',[2,2,0,2,-2]],
    ['「困了，挂。」','「好，晚安。」等你先按断。',[1,0,0,0,0]]],
   '通话记录里，晚安已经连成一串。'),
  callSet('（晚安电话）刚进门，第一件事拨给你邀功。',
   [['「算你乖，赏你明早多赖十分钟。」','「才十分钟？」抗议，「得你叫醒。」',[2,1,0,1,-1]],
    ['「路上淋湿没？」','「湿了一点。」拖长音，「要抱才缓得过来。」',[2,2,0,1,0]],
    ['「到家就闭眼。」','「不聊两句就赶人？」',[1,1,0,0,1]]],
   [['「明晚我去接你，别迟到。」','「真接？」立刻精神，「候着你。」',[2,2,0,2,-1]],
    ['「隔空抱一下，凑合着。」','静了两秒，「收到了，暖和了。」',[2,2,0,1,-2]],
    ['「睡吧，明见。」','「晚安。」贴着听筒轻碰了一下。',[1,1,0,1,-1]]],
   '挂线后发来一张照：窗台并排晾着两把伞。'),
  callSet('（晚安电话）白天那句没说完的，现在能兑现吗？',
   [['「说，我听着。」','「就是……」吸了口气，「有你挺好。」',[2,2,0,2,-1]],
    ['「哪句？早忘了。」','「故意的。」咬牙，「再说一遍总行。」',[1,2,0,0,1]],
    ['「当面再算。」','「当面更说不出口。」嘟囔。',[1,1,0,1,0]]],
   [['「我也有句没吐完的。」','「什么？」屏住呼吸等。',[2,2,0,1,0]],
    ['「听到了，记账。」','「记一辈子那种？」追问。',[2,1,0,2,-1]],
    ['「够肉麻的，挂。」','「耳根红了。」笃定，「听得出来。」',[1,2,0,0,0]]],
   '那句话后来成了你们私底下的暗号。'),
  callSet('（晚安电话）窗外横风砸得玻璃响，你那儿呢？',
   [['「也炸得慌，像有人在敲栓。」','「那就听同一场夜。」他声线沉下来。',[2,1,0,2,-2]],
    ['「怕打雷吗？别硬撑。」','「不怕，你在就不怕。」',[2,2,0,1,-1]],
    ['「窗栓落好，别着凉。」','「知道了，越来越像管事的。」',[1,0,0,1,0]]],
   [['「明晚歇了去江堤，敢不敢？」','「敢，带着伞，也带着你。」',[2,1,0,1,-1]],
    ['「别掐线，陪听着。」','「不掐。」把机子压进枕边。',[2,2,0,2,-2]],
    ['「晚安，停了叫我。」','「好，晚安。」尾音渐渐虚掉。',[1,1,0,1,-1]]],
   '风声里，两道呼吸慢慢合了拍。')],
 ex:[
  callSet('（深夜来电）是我，号没换，试着拨了。',
   [['「这么晚，有事摊牌？」','「没事，有事才敢拨的话我早死了。」',[1,1,0,1,1]],
    ['「灌了多少？」','「一点，清醒时不敢。」',[1,2,0,0,2]],
    ['「早散伙了。」','「知道，就想听听你声。」',[0,0,1,-1,2]]],
   [['「以后别挑半夜。」','「行，白天呢？」',[0,1,0,0,1]],
    ['「过得怎样？」','「糟透了，你呢？」',[2,2,0,1,2]],
    ['「挂了，早睡。」','「晚安。」还是旧口吻。',[0,0,0,0,1]]],
   '挂断后，记录里他的名字亮了很久。'),
  callSet('（深夜来电）路过以前常去的馆子，老板问起你。',
   [['「怎么圆的？」','「说你挺好，其实根本没底。」',[1,1,0,1,1]],
    ['「那铺子还在？」','「在，靠窗那座还留着。」',[2,2,0,1,1]],
    ['「少去。」','「嗯，可总顺路。」',[0,0,1,0,2]]],
   [['「改天去坐一趟？」','「真的？」声线一下冲高，「你定。」',[2,2,0,1,1]],
    ['「问起就说搬走了。」','「行，我替你挡。」',[0,0,0,1,1]],
    ['「翻篇了。」','「翻篇了。」像在哄自己。',[0,0,0,0,2]]],
   '招牌灯在夜里熬到很晚。'),
  callSet('（深夜来电）梦见旧事了，梦里你还没走。',
   [['「梦和现实正好反着。」','「那现实里……」没接下去。',[1,1,0,0,2]],
    ['「我也做过。」','静了很久，「哪天？」',[2,2,0,1,2]],
    ['「别往回想，睡。」','「睡不着，一闭眼就是你。」',[0,1,1,0,2]]],
   [['「复盘一下以前？」','「好，从哪头起？」',[2,2,0,2,1]],
    ['「当初为什么憋着不说？」','「怕一说就真散了。」声在发抖。',[2,1,0,2,1]],
    ['「挂，别再梦。」','「晚安，梦里见。」',[0,0,0,0,1]]],
   '掐线后盯着天花板，好久没合眼。'),
  callSet('（来电）起雾了，以前你总忘带伞，现在有人送吗？',
   [['「有人送，用不着操心。」','「……行，那就好。」',[0,0,2,0,2]],
    ['「还是忘，老毛病。」','「我就知道，伞在这儿，老地方？」',[2,2,0,1,1]],
    ['「关你哪门子事？」','「不关，多嘴了。」',[-1,0,1,-1,2]]],
   [['「送过来。」','「马上。」那边响起开门声。',[2,2,1,1,1]],
    ['「自己能走。」','「嗯，到家发个字就行。」',[1,0,0,1,1]],
    ['「别再问这种话。」','「好，最后一回，晚安。」',[0,0,0,0,1]]],
   '有些顺手，散了也戒不掉。')],
 cold:[
  callSet('（来电）……是我，没正事，拨错了。',
   [['「错也能错到我这儿？」','沉默，「……没错。」',[2,1,-1,1,1]],
    ['「有屁快放。」','「没话，挂了。」却没挂。',[1,0,0,0,1]],
    ['「那我挂。」','「等等——」急了又收住，「……算了。」',[0,1,1,0,2]]],
   [['「躲得挺明显啊。」','「没有。」否认太快，「……有一点。」',[1,0,0,2,0]],
    ['「想我就直说。」','「谁想了，就一点点。」',[2,2,-1,1,1]],
    ['「挂吧。」','忙音起，到底没吐完。',[0,0,1,-1,1]]],
   '一分十二秒，凑不够十个字。'),
  callSet('（来电）嗯，是我。……睡了没？',
   [['「没，你呢？」','「我也……没。」声极轻。',[2,1,0,1,1]],
    ['「不是不搭理我？」','「没不搭理，就不知道开哪句。」',[1,0,0,2,0]],
    ['「有话明早。」','「好。」应了却迟迟不放。',[0,0,0,0,1]]],
   [['「摊开聊聊？」','「……好，你先。」',[2,0,0,3,-1]],
    ['「陪着就行，别出声。」','静下来，呼吸慢慢匀了。',[2,1,0,2,-1]],
    ['「挂。」','「嗯。」抢先挂了，像怕反悔。',[0,0,1,-1,1]]],
   '冷战后第一通线，比预想的软。'),
  callSet('（来电）喂。……刚手滑，拨出去了。',
   [['「滑得挺准，正好滑我名上？」','「……嗯。」耳根烧起来似的。',[2,2,-1,1,1]],
    ['「那掐了吧。」','「都接通了，凑两句再掐。」',[1,1,0,1,1]],
    ['「到底想干嘛？」','「没啥，就……还行吗？」',[1,0,0,2,0]]],
   [['「不行，你呢？」','「我也……不行。」总算交了底。',[2,0,0,3,-1]],
    ['「滑就滑，不拆你台。」','轻笑一声，「谢了。」',[2,1,0,2,0]],
    ['「下次滑挑白天。」','「好，白天滑。」',[1,1,0,0,1]]],
   '手滑这借口用完一次，他心知肚明。'),
  callSet('（来电）……把我删了？消息发不出去。',
   [['「没删，是你先断联的。」','沉默，「……抱歉。」',[1,0,0,2,0]],
    ['「删了又怎样？」','「不怎样，就……别删。」',[1,1,1,0,2]],
    ['「查这个干嘛？」','「怕你不要我。」说得直白，自己都愣。',[2,1,0,2,1]]],
   [['「不删，你也别缩了。」','「好，不缩了。」',[2,1,-1,3,-1]],
    ['「看你表现。」','「表现，从现在起。」',[1,1,0,1,0]],
    ['「挂。」','「别——」忙音先盖了过去。',[0,0,1,-1,1]]],
   '挂线后第一条消息跳出来：「在吗？」')],
 dial:[
  callSet('接通了，那边翻书页的轻响。「怎么？」',
   [['「没事，借个声听。」','静了几秒，「……多听会儿。」',[2,1,0,1,0]],
    ['「边上还有谁？」','「没谁，查岗？」',[0,0,2,-1,0]],
    ['「忙就先歇，晚点再说。」','「不忙，放下了，说。」',[1,0,0,1,0]]],
   [['「今天过得怎样？」','「还行，你拨来更顺。」',[2,1,0,1,-1]],
    ['「想你了。」','掩饰地咳了声，「……我也是。」',[2,2,0,1,0]],
    ['「完事了，挂。」','「好。」等你先动。',[0,0,0,0,0]]],
   '挂线后发来一句：「下次也拨。」'),
  callSet('响两声就接起。「喂？你啊。」',
   [['「是我，意外？」','「有点，但挺乐意。」',[2,1,0,1,0]],
    ['「忙着呢？」','「忙也接你的。」',[2,1,0,1,-1]],
    ['「拨错了。」','「错了还耗这么久？」',[1,2,0,0,0]]],
   [['「周末腾得出空？」','「有，你定。」',[2,1,0,1,0]],
    ['「陪扯会儿。」','「好，扯什么都行。」',[2,1,0,2,-1]],
    ['「挂，晚安。」','「晚安。」声线放软。',[1,0,0,1,0]]],
   '时长比算出来的久。'),
  callSet('先是电梯到站音，再是他的声。「等下，找个清静地儿。」',
   [['「行，候着。」','脚步远去，门合上，「好了，说。」',[1,0,0,2,0]],
    ['「哪儿呢？」','「楼下，刚撤。」',[1,0,0,1,0]],
    ['「就一句，不用躲。」','「一句也得找地儿。」',[2,1,0,1,0]]],
   [['「熬坏了吧。」','静了两秒，「……有你这句就不算。」',[2,1,0,2,-1]],
    ['「吃了吗？」','「没，等讨债。」',[1,1,0,0,0]],
    ['「挂，回屋吧。」','「到家报信。」',[1,0,0,1,0]]],
   '十分钟后准点跳出：「到家了。」'),
  callSet('快挂断才接起，带着喘。「刚跑，怕漏你这通。」',
   [['「跑什么，又不会掐。」','喘着笑，「怕你等急。」',[2,1,0,1,0]],
    ['「哪段路？」','「江堤，风够冲吧？」',[1,0,0,1,0]],
    ['「下次慢慢接。」','「好，但得多拨几回。」',[1,2,0,1,0]]],
   [['「分半江景看看。」','「好。」把机子举向风里，浪声扑过来。',[2,2,0,2,-1]],
    ['「想你了。」','脚步停了，「……我也是，很想。」',[2,2,0,1,0]],
    ['「挂，接着跑。」','「跑完回拨。」',[1,0,0,1,0]]],
   '风声里掐断，像没落完的句点。')]
}
const callKindLabel={need:'深夜来电',jealous:'查岗来电',night:'晚安电话',ex:'前任来电',cold:'试探来电',dial:'通话'}
// V148 电话修复：接听/拨打不耗活动点，当天结束、住院、后日谈都应能打；
// 只被待处理偶遇挡（走 encounter），体力照扣 -2，不再被 effort 的 ill/end 静默吞掉。
function callEffort(){if(town().pending){encounter();return false}
 try{if(typeof adjust25==='function')adjust25(-2,0);else daily().energy=Math.max(0,daily().energy-2)}catch{}
 return true}
function callBlockedPop(i){pop('电话','<p>今天已经打过'+esc(nameAt(g,i+1))+'了，每人每天一通，明天再打。未接来电的回拨不受这个限制。</p>'+
 cityButton('返回电话',"callCenter('recent')")+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
function callState(){let a=g.arc;if(!a)return null;a.calls??={lastDay:0,cool:{},recent:{},pending:null,missed:[],shownDay:0,history:[]};a.calls.cool??={};a.calls.recent??={};a.calls.missed??=[];a.calls.history??=[];return a.calls}
function callPick(kind,i){let s=callState(),pool=callPools[kind],blocked=new Set(s.recent[kind+i]||[])
 let base=(g.arc.seed||7)*1049+g.t*131+i*37+kind.length*17
 for(let k=0;k<pool.length;k++){let idx=(Math.floor(dynSeed(base)*pool.length)+k)%pool.length
  if(!blocked.has(idx)){s.recent[kind+i]=[...blocked,idx].slice(-3);return idx}}
 s.recent[kind+i]=[0];return 0}
function genCalls(){
 let s=callState();if(!s||!g.t||s.lastDay>=g.t)return null
 s.lastDay=g.t
 // 昨天没接的来电转未接
 if(s.pending&&s.pending.day<g.t){let p=s.pending;s.pending=null
  s.missed.unshift({i:p.i,kind:p.kind,day:p.day,time:p.time});s.missed=s.missed.slice(0,20)
  let r=g.arc.roles[p.i];if(r){r.need=Math.min(100,(r.need||0)+2)}
  cityNote('未接来电 · '+nameAt(g,p.i+1)+'（'+callKindLabel[p.kind]+'）',p.i)}
 if(s.pending)return null
 let roles=g.arc.roles,links=town().links,partner=g.arc.partner,cands=[]
 roles.forEach((r,i)=>{if(!r.male||bondRetreat(i))return
  let l=links[i],cool=s.cool[i]||{},behCool=g.arc.behavior?.cool?.[i]||{}
  let ok=kind=>g.t-(cool[kind]||-99)>=paceWin(3)&&behCool[kind==='jealous'?'jealous':kind==='need'?'need':'']!==g.t
  if(r.ex&&!(g.arc.exMan&&g.arc.exMan.cut)&&l[0]>=35&&ok('ex'))cands.push({i,kind:'ex',sev:60+l[0]})
  else if(isCold(i)&&l[0]>=40&&ok('cold'))cands.push({i,kind:'cold',sev:55+l[0]})
  else if(i===partner&&l[0]>=50&&!isCold(i)&&ok('night'))cands.push({i,kind:'night',sev:50+l[0]})
  else if(l[2]>=50&&!isCold(i)&&emoOf(i).fatigue<80&&ok('jealous'))cands.push({i,kind:'jealous',sev:l[2]})
  else if(r.need>=60&&r.trust<50&&!isCold(i)&&emoOf(i).fatigue<80&&ok('need'))cands.push({i,kind:'need',sev:r.need})})
 if(!cands.length)return null
 cands.sort((a,b)=>b.sev-a.sev)
 let c=cands[0]
 if(dynSeed((g.arc.seed||7)*1061+g.t*137+c.i*41)>.85)return null // 不是每天必打
 ;(s.cool[c.i]??={})[c.kind]=g.t
 s.pending={i:c.i,kind:c.kind,day:g.t,time:c.kind==='jealous'||c.kind==='cold'?'17:30':'20:00',set:callPick(c.kind,c.i),stage:0,dir:'in',fx:[0,0,0,0,0]}
 cityNote(callKindLabel[c.kind]+' · '+nameAt(g,c.i+1)+' 打来电话',c.i)
 return s.pending}
function callVisible(m){return m&&timeVisible(m.day,m.time)}
function callUnread(){let s=callState();if(!s)return 0;genCalls();return (callVisible(s.pending)?1:0)+s.missed.filter(callVisible).length}
function callRecord(i,kind,dir,day,time){let s=callState();if(!s)return;s.history.unshift({i,kind,dir,day:day??g.t,time:time||roseClock().time});s.history=s.history.slice(0,40)}
function contactNumber(i){return '138'+String(1000+i*137).slice(-4)+' '+String(2000+i*733).slice(-4)}
function callFx(i,fx){let notes=[]
 if(fx[0]||fx[1]||fx[2])notes.push(shiftLink(i,fx[0],fx[1],fx[2]))
 let r=g.arc.roles[i]
 if(fx[3]){r.trust=Math.max(0,Math.min(100,r.trust+fx[3]));notes.push('信任 '+(fx[3]>0?'+':'')+fx[3])}
 if(fx[4]){r.need=Math.max(0,Math.min(100,r.need+fx[4]));notes.push('依赖 '+(fx[4]>0?'+':'')+fx[4])}
 return notes.filter(Boolean)}
const callPhoneSvg='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>'
function callHead(p,sub){return '<div class="callHead"><div class="callAvatar">'+portraitAt(p.i)+'</div><div class="callWho"><h2>'+esc(nameAt(g,p.i+1))+'</h2><small>'+sub+'</small></div></div>'}
function slideShouldAnswer(dx,max){return max>0&&dx>=max*.45}
function initSlideAnswer(){
 let bar=document.getElementById('slideAnswer'),knob=document.getElementById('slideKnob')
 if(!bar||!knob)return
 let startX=null,dx=0,moved=false,done=false
 let max=()=>Math.max(0,bar.clientWidth-knob.offsetWidth-8)
 knob.addEventListener('pointerdown',e=>{startX=e.clientX;dx=0;moved=false;knob.style.transition='none';try{knob.setPointerCapture(e.pointerId)}catch{}})
 knob.addEventListener('pointermove',e=>{if(startX==null||done)return;dx=Math.max(0,Math.min(max(),e.clientX-startX));if(dx>6)moved=true;knob.style.transform='translateX('+dx+'px)'})
 let end=()=>{if(startX==null||done)return;startX=null
  if(slideShouldAnswer(dx,max())||!moved){done=true;knob.dataset.answered='1';answerCall()}
  else{knob.style.transition='transform .25s';knob.style.transform='translateX(0)'}}
 knob.addEventListener('pointerup',end);knob.addEventListener('pointercancel',end)}
function callTimer(p){let sec=p.startedAt?Math.max(0,Math.floor((Date.now()-p.startedAt)/1000)):0
 return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')}
function incomingCall(){
 let s=callState();if(!s?.pending)return
 let p=s.pending;s.shownDay=g.t
 pop('来电','<section class="iphoneCall incoming">'+callHead(p,'第 '+p.day+' 天 · '+p.time+' · '+callKindLabel[p.kind])+
  '<p class="callState">正在呼叫你……</p><div class="callSpacer"></div>'+
  '<div class="callMinor"><button onclick="hangCall()">挂断</button><button onclick="laterCall()">稍后回拨</button></div>'+
  '<div class="slideAnswer" id="slideAnswer"><button class="slideKnob" id="slideKnob" aria-label="滑动或点击接听" onclick="if(!this.dataset.answered)answerCall()">'+callPhoneSvg+'</button><span>滑动来接听</span></div></section>',score37.cue('night','远音'),true)
 initSlideAnswer()}
function callTalk(p){
 let set=callPools[p.kind][p.set],name=nameAt(g,p.i+1)
 if(p.stage>=2)return finishCall(p,set)
 let round=set.r[p.stage]
 let head=p.stage===0?set.o:'（通话中）'
 pop('通话 · '+esc(name),'<section class="iphoneCall talking">'+callHead(p,callKindLabel[p.kind]+' · 通话中 '+callTimer(p))+
  '<div class="callBubble"><p>'+esc(head)+'</p></div><div class="callOpts">'+
  round.map((o,k)=>cityButton(o[0],'callChoose('+k+')')).join('')+'</div>'+
  '<div class="hangWrap"><button class="hangBtn" aria-label="挂断电话" onclick="hangCall(true)">'+callPhoneSvg+'</button><small>挂断</small></div></section>',score37.cue('night','远音'),true)}
function callChoose(k){let s=callState(),p=s?.active;if(!p)return
 let set=callPools[p.kind][p.set],opt=set.r[p.stage][k];if(!opt)return
 opt[2].forEach((v,j)=>p.fx[j]+=v)
 p.stage++
 pop('通话 · '+esc(nameAt(g,p.i+1)),'<section class="iphoneCall talking">'+callHead(p,callKindLabel[p.kind]+' · 通话中 '+callTimer(p))+
  '<div class="callBubble"><p>'+esc(opt[0])+'</p><p>'+esc(opt[1])+'</p></div><div class="callOpts">'+
  cityButton(p.stage>=2?'说完最后一句':'继续聊','callTalk(callState().active)')+'</div>'+
  '<div class="hangWrap"><button class="hangBtn" aria-label="挂断电话" onclick="hangCall(true)">'+callPhoneSvg+'</button><small>挂断</small></div></section>',score37.cue('night','远音'),true)}
function finishCall(p,set){
 let s=callState();s.active=null;if(s.pending===p)s.pending=null;callRecord(p.i,p.kind,p.dir==='out'?'拨出':'已接',p.day,p.time)
 let notes=callFx(p.i,p.fx)
 tagMemory(p.i,'call','第 '+p.day+' 天'+callKindLabel[p.kind]+'，你们聊了很久',p.kind==='ex'||p.kind==='need'?2:1)
 recordChat(p.i,set.o,'（通话）',set.e)
 cityNote(callKindLabel[p.kind]+' · '+nameAt(g,p.i+1)+'\n'+set.e+(notes.length?'\n'+notes.join('　'):''),p.i)
 lobby()
 pop('通话结束','<p>'+esc(set.e)+'</p>'+(notes.length?'<p>'+esc(notes.join('　'))+'</p>':'')+
  cityButton('查看私信','thread('+p.i+')')+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
function hangCall(mid){
 let s=callState(),p=s?.active||s?.pending;if(!p)return
 s.active=null;if(s.pending===p)s.pending=null
 let notes=callFx(p.i,[-1,0,2,0,2])
 tagMemory(p.i,'callHang',mid?'通话说到一半，你挂了他的电话':'他打来电话，你直接挂断了',2)
 s.missed.unshift({i:p.i,kind:p.kind,day:p.day,time:p.time});s.missed=s.missed.slice(0,20);callRecord(p.i,p.kind,'已挂断',p.day,p.time)
 cityNote('挂断电话 · '+nameAt(g,p.i+1)+(notes.length?'\n'+notes.join('　'):''),p.i)
 lobby()
 pop('已挂断','<p>忙音接起，听筒那头多半还握着机子发愣。</p>'+(notes.length?'<p>'+esc(notes.join('　'))+'</p>':'')+
  cityButton('回拨给他','dialCall('+p.i+')')+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)}
function laterCall(){
 let s=callState(),p=s?.pending;if(!p)return
 s.pending=null
 s.missed.unshift({i:p.i,kind:p.kind,day:p.day,time:p.time});s.missed=s.missed.slice(0,20);callRecord(p.i,p.kind,'未接',p.day,p.time)
 cityNote('稍后回拨 · '+nameAt(g,p.i+1)+' 的来电进了未接列表',p.i)
 mobile()}
function callCenter(){
 let s=callState();genCalls()
 let pending=callVisible(s.pending)?s.pending:null
 let head=pending?'<h3>正在呼入</h3><div class="letter"><small>第 '+pending.day+' 天 · '+pending.time+' · '+callKindLabel[pending.kind]+'</small><p><b>'+esc(nameAt(g,pending.i+1))+'</b> 打来电话</p>'+cityButton('接听','answerCall()')+cityButton('挂断','hangCall()')+'</div>':''
 let missedList=s.missed.map((m,k)=>({m,k})).filter(x=>callVisible(x.m))
 let missed=missedList.length?missedList.map(({m,k})=>'<div class="letter"><small>第 '+m.day+' 天 · '+m.time+' · '+callKindLabel[m.kind]+'</small><p><b>'+esc(nameAt(g,m.i+1))+'</b> 未接来电</p>'+cityButton('回拨','dialCall('+m.i+','+k+')')+'</div>').join(''):'<p>没有未接来电。</p>'
 let history=(s.history||[]).filter(callVisible)
 let recent=history.length?history.slice(0,12).map(h=>'<div class="line">第 '+h.day+' 天 '+h.time+'　<b>'+esc(nameAt(g,h.i+1))+'</b>　'+esc(h.dir)+' · '+callKindLabel[h.kind]+'</div>').join(''):'<p>还没有通话记录。拨打或接听后会记在这里。</p>'
 let dial='<h3>拨号盘</h3><p class="wxInputRow"><input id="dialInput" inputmode="tel" maxlength="16" placeholder="输入号码，如 '+contactNumber(0)+'" aria-label="拨号盘号码"><button onclick="dialByNumber()">拨打</button></p>'+
  '<div class="row">'+'123456789*0#'.split('').map(d=>'<button onclick="dialKey(\''+d+'\')" aria-label="按键 '+d+'">'+d+'</button>').join('')+'<button onclick="dialKey(\'del\')" aria-label="删除一位">⌫</button></div>'
 let contacts='<h3>联系人拨打</h3>'+town().links.map((_,i)=>cityButton('打给 '+nameAt(g,i+1)+' · '+contactNumber(i)+' · 体力 −2','dialCall('+i+')',!canRing(i))).join('')
 pop('电话','<small>最近通话、未接来电、拨号盘与联系人拨打都在这里。主动来电每天至多一通；接听、回拨、主动拨打都不耗活动点，通话耗体力 2。电话与微信私聊分开。</small>'+head+'<h3>最近通话</h3>'+recent+'<h3>未接来电</h3>'+missed+dial+contacts+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)
 if(typeof navStack!=='undefined')navStack.forEach(e=>{e.html=e.html.replace(/来电 · \d+ 条未接/g,'电话')})}
function dialKey(k){let el=document.getElementById('dialInput');if(!el)return;el.value=k==='del'?el.value.slice(0,-1):(el.value+k).slice(0,16);el.focus()}
function dialByNumber(){let el=document.getElementById('dialInput'),num=String(el?.value||'').replace(/\D/g,'')
 let i=town().links.findIndex((_,j)=>contactNumber(j).replace(/\D/g,'')===num)
 if(i<0){pop('电话','<p>号码 '+esc(el?.value||'')+' 不在通讯录里。游戏内只能拨打联系人号码，联系人页有每个人的号码。</p>'+cityButton('返回电话','callCenter()'),score37.cue('night','远音'),true);return}
 dialCall(i)}
function dialKind(i){let r=g.arc.roles[i],l=town().links[i]
 if(r.ex)return'ex';if(isCold(i))return'cold';if(g.arc.partner===i)return'night'
 if(l[2]>=50)return'jealous';if(r.need>=60)return'need';return'dial'}
function dialCall(i,missedIdx){
 let s=callState();if(!s)return
 if(missedIdx==null&&!canRing(i)){if(town().pending)return encounter();callBlockedPop(i);return}
 let kind=dialKind(i)
 // 冷淡期/疲惫过高可能无人接听
 let noAnswer=(isCold(i)&&dynSeed((g.arc.seed||7)*1087+g.t*139+i*43)<.5)||emoOf(i).fatigue>=85
 if(!callEffort())return
 let z=town();(z.calls??={})[i]=today()
 if(missedIdx!=null&&s.missed[missedIdx]?.i===i)s.missed.splice(missedIdx,1)
 if(noAnswer){
  callRecord(i,kind,'无人接听');cityNote('拨打 · '+nameAt(g,i+1)+' 无人接听',i)
  lobby()
  pop('无人接听','<p>响到超时自动挂断，对面大概盯了半天没敢接。</p>'+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)
  return}
 let p={i,kind,day:g.t,time:roseClock().time,set:callPick(kind,i),stage:0,dir:'out',fx:[0,0,0,0,0],startedAt:Date.now()}
 s.active=p
 callTalk(p)}
function answerCall(){let s=callState();if(!s?.pending)return
 if(!callEffort())return
 s.active=s.pending;s.active.startedAt=Date.now();callTalk(s.active)}

// V50 iOS 电话五页签
function iosCallTabs(tab){
 const item=(id,label,icon)=>'<button class="'+(tab===id?'on':'')+'" onclick="callCenter(\''+id+'\')"><span>'+icon+'</span>'+label+'</button>'
 return '<nav class="iosCallTabs">'+item('fav','个人收藏','★')+item('recent','最近通话','◷')+item('contacts','联系人','◎')+item('keypad','拨号键盘','⠿')+item('vm','语音留言','▭')+'</nav>'}
function iosCallRow(name,sub,time,fn,missed,avatarHtml){
 return '<button class="iosCallRow" onclick="'+fn+'">'+avatarHtml+'<span class="iosSmsMain"><b class="'+(missed?'iosMissed':'')+'">'+esc(name)+'</b><span class="iosSmsPreview">'+esc(sub)+'</span></span><small>'+esc(time)+'</small><span class="iosInfo">i</span></button>'}
callCenter=function(tab='recent',filter='all'){
 let s=callState();genCalls()
 let pending=callVisible(s.pending)?s.pending:null
 let missedList=s.missed.map((m,k)=>({m,k})).filter(x=>callVisible(x.m))
 let history=(s.history||[]).filter(callVisible)
 let body=''
 if(tab==='recent'){
  let rows=[]
  history.forEach(h=>rows.push({day:h.day,time:h.time,name:h.i>=0?nameAt(g,h.i+1):'未知号码',sub:(/拨出|呼出/.test(h.dir)?'↗ ':'↙ ')+h.dir+' · 雾川 · '+(callKindLabel[h.kind]||'通话'),fn:h.i>=0?'iosCallDetail('+h.i+')':"callCenter('vm')",missed:/未接|拒接|挂断/.test(h.dir),av:h.i>=0?'<span class="iosAvatar">'+portraitAt(h.i)+'</span>':iosSilhouette()}))
  missedList.forEach(({m,k})=>rows.push({day:m.day,time:m.time,name:m.i>=0?nameAt(g,m.i+1):(m.name||'未知号码'),sub:'↙ 未接来电 · 雾川 · '+(callKindLabel[m.kind]||'来电'),fn:m.i>=0?'dialCall('+m.i+','+k+')':"callCenter('vm')",missed:true,av:m.i>=0?'<span class="iosAvatar">'+portraitAt(m.i)+'</span>':iosSilhouette()}))
  rows.sort((a,b)=>b.day-a.day||String(b.time).localeCompare(String(a.time)))
  if(filter==='missed')rows=rows.filter(r=>r.missed)
  body='<div class="iosSeg"><button class="'+(filter==='all'?'on':'')+'" onclick="callCenter(\'recent\',\'all\')">所有通话</button><button class="'+(filter==='missed'?'on':'')+'" onclick="callCenter(\'recent\',\'missed\')">未接来电</button></div>'+
  (pending?'<div class="letter"><p><b>'+esc(nameAt(g,pending.i+1))+'</b> 正在呼入</p>'+cityButton('接听','answerCall()')+cityButton('挂断','hangCall()')+'</div>':'')+
  (rows.length?rows.map(r=>iosCallRow(r.name,r.sub,(r.day===g.t?r.time:'第'+r.day+'天'),r.fn,r.missed,r.av)).join(''):'<p class="wxEmpty">还没有通话记录。</p>')}
 else if(tab==='fav'){
  let favs=town().links.map((l,i)=>({l,i})).filter(x=>x.l[0]>=70||g.partner===x.i)
  body=favs.length?favs.map(x=>iosCallRow(nameAt(g,x.i+1),contactNumber(x.i),'','iosCallDetail('+x.i+')',false,'<span class="iosAvatar">'+portraitAt(x.i)+'</span>')).join(''):'<p class="wxEmpty">好感够高的人会出现在这里。</p>'}
 else if(tab==='contacts'){
  let fixed=Object.values(FIXED_NPC).map(p=>iosCallRow(p.name,p.role+' · '+p.code,'',"wxContactProfile('fx:"+p.code+"')",false,'<span class="iosAvatar">'+fixedNpcImg(p)+'</span>')).join('')
  body='<button class="iosMyCard" onclick="wechatHome(\'me\')">'+protagonistAvatar()+'<span><b>'+esc(g.me||'我')+'</b><small>我的名片 · '+esc(myWxId())+'</small></span></button>'+
  '<h3 class="wxSectionHead">主要人物</h3>'+town().links.map((_,i)=>iosCallRow(nameAt(g,i+1),contactNumber(i),'','iosCallDetail('+i+')',false,'<span class="iosAvatar">'+portraitAt(i)+'</span>')).join('')+
  '<h3 class="wxSectionHead">朋友 · 同事 · 导师</h3>'+fixed}
 else if(tab==='keypad'){
  const letters={'2':'ABC','3':'DEF','4':'GHI','5':'JKL','6':'MNO','7':'PQRS','8':'TUV','9':'WXYZ','0':'+'}
  body='<input id="dialInput" class="iosDialNum" inputmode="tel" maxlength="16" placeholder="输入号码" aria-label="拨号号码"><div class="iosKeypad">'+
  '123456789*0#'.split('').map(d=>'<button onclick="dialKey(\''+d+'\')"><b>'+d+'</b><small>'+(letters[d]||'')+'</small></button>').join('')+
  '<span></span><button class="iosDialBtn" onclick="dialByNumber()" aria-label="拨打">📞</button><button class="iosKeyDel" onclick="dialKey(\'del\')" aria-label="删除">⌫</button></div><p class="wxHint">联系人号码在联系人页，通话耗体力 2，不耗活动点。</p>'}
 else{
  body=missedList.length?missedList.map(({m,k})=>iosCallRow(nameAt(g,m.i+1),'“是我。看到回个电话，不急。” · 0:12','第'+m.day+'天 '+m.time,'dialCall('+m.i+','+k+')',true,'<span class="iosAvatar">'+portraitAt(m.i)+'</span>')).join(''):'<p class="wxEmpty">没有语音留言。未接来电的留言会留在这里。</p>'}
 const titles={fav:'个人收藏',recent:'最近通话',contacts:'联系人',keypad:'拨号键盘',vm:'语音留言'}
 pop('电话','<div class="iosPage iosCallPage"><h2 class="iosBigTitle">'+titles[tab]+'</h2>'+body+iosCallTabs(tab)+'</div>',score37.cue('night','远音'),true)}
function iosCallDetail(i){
 let name=nameAt(g,i+1)
 pop(name,'<div class="iosPage iosCallDetail"><span class="iosAvatar huge">'+portraitAt(i)+'</span><h2>'+esc(name)+'</h2><p class="wxHint">雾川 · '+contactNumber(i)+'</p>'+
 '<div class="iosFourBtns"><button onclick="chatRender(\'p'+i+'\')"><span>💬</span>消息</button><button onclick="dialCall('+i+')"><span>📞</span>电话</button><button onclick="videoCall('+i+')"><span>🎥</span>视频</button><button onclick="phoneOpenApp(\'mail\')"><span>✉</span>邮件</button></div>'+
 '<div class="iosNoteCard"><b>备注</b><p>'+esc(wxRemark('p'+i)||'暂无备注，可在微信通讯录资料页修改。')+'</p></div>'+
 cityButton('在微信里查看资料',"wxContactProfile('p"+i+"')")+
 cityButton('屏蔽此联系人',"chatToggleBlock('p"+i+"')")+
 cityButton('返回电话',"callCenter('contacts')")+'</div>',score37.cue('night','远音'),true)}
