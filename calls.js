// 来电沉浸（第三阶段第三批）：主动来电全屏弹窗、多轮通话对白、未接回拨、玩家主动拨打。
// 触发：依赖高深夜来电 / 醋意高查岗来电 / 交往中晚安电话 / 前任深夜来电 / 冷淡期试探来电。
// 每天至多 1 通主动来电，同人同类冷却按档位；不耗活动点，通话耗体力 2（与原打电话一致）。
const callSet=(o,r1,r2,e)=>({o,r:[r1,r2],e})
const callPools={
 need:[
  callSet('（深夜来电）睡了吗？没事，就是……你别挂，听我把这支烟抽完。',
   [['「我陪你。你慢慢抽。」','那边安静下来，只有雨声和很轻的呼吸。',[2,1,-1,2,-3]],
    ['「抽完就去睡，我数着。」','他笑了一声。「你数到几，我就睡到几。」',[1,1,0,1,-2]],
    ['「大半夜的，你又怎么了？」','「没怎么。」他顿了顿，「就是想确认你还在。」',[0,0,1,0,2]]],
   [['「烟抽完了吗？」','「抽完了。」他没挂，「再陪我一会儿，就一会儿。」',[2,1,0,2,-3]],
    ['「明天我去找你。」','「真的？」他立刻精神了，「几点？我等你。」',[2,2,0,1,-2]],
    ['「我困了，先睡了。」','「……好。」他说得很慢，「晚安。」',[0,0,0,0,2]]],
   '挂断前他小声说了一句「谢谢你没挂」。'),
  callSet('（深夜来电）我刚梦见你走了。醒来第一件事是确认你还在。',
   [['「我在。你听，雨声还在。」','他长长地出了一口气。「听见了。」',[2,1,-1,2,-3]],
    ['「梦里我走去哪了？」','「不知道。醒来只记得你没回头。」',[1,2,0,1,-1]],
    ['「一个梦而已，睡吧。」','「嗯。」他答应了，却没有挂的意思。',[0,0,0,-1,2]]],
   [['「要不要我陪你到睡着？」','「要。」他答得太快，自己都愣了一下。',[2,2,0,2,-3]],
    ['「明天见面，你当面确认。」','「好。明天你别躲我。」',[2,1,0,1,-2]],
    ['「别总做这种梦。」','「我也不想。」声音低下去，「可我控制不了。」',[0,0,1,0,1]]],
   '他睡着前，电话里只剩均匀的呼吸声。'),
  callSet('（来电）别说话也行。你那边有声音，我就睡得着。',
   [['「那我把窗开着，你听雨。」','雨声漫进来，他那边慢慢安静了。',[2,1,0,2,-3]],
    ['「明天你得请我喝咖啡。」','「请。两杯，你一杯我一杯。」',[1,1,0,1,-1]],
    ['「你这是把我当助眠的？」','「……是。」他居然承认了，「只对你这样。」',[1,2,0,1,-2]]],
   [['「睡吧，我不挂。」','「嗯。」他含糊地应了一声。',[2,1,0,2,-3]],
    ['「你先说句晚安。」','「晚安。」他说完又补，「明天也打，好不好？」',[1,2,0,1,-2]],
    ['「我也要睡了。」','「好。」他停了很久才按下挂断。',[0,0,0,0,1]]],
   '通话时长停在四十七分钟，他先睡着了。'),
  callSet('（深夜来电）你要是忙就挂。我就是想确认，这个号码还通。',
   [['「通着呢。你说，我听。」','「……」他沉默了几秒，「其实没什么事。」',[2,1,-1,2,-3]],
    ['「下次别挑半夜确认。」','「白天我怕你忙。」他老实交代。',[1,1,0,1,-1]],
    ['「你确认完了？」','「确认完了。」他却没挂，「再确认一遍行吗？」',[0,1,1,0,2]]],
   [['「以后想打就打，别找借口。」','「真的？」他声音亮了一点，「那我可当真了。」',[2,2,0,2,-3]],
    ['「号码一直通，人也是。」','他笑出声，又赶紧收住。「记下了。」',[2,1,0,2,-2]],
    ['「挂了，明天聊。」','「好。」忙音响了很久，像他舍不得先放下。',[0,0,0,0,2]]],
   '挂断后他发来一条消息：「通着呢。晚安。」')],
 jealous:[
  callSet('（来电）你今天和谁在一起？我路过的时候，看见你笑了。',
   [['「路过？你在哪条路上路过的？」','他噎住。「……就，顺路。」',[1,1,-2,1,0]],
    ['「普通朋友。你先别急。」','「普通朋友能让你笑成那样？」',[0,0,2,-1,0]],
    ['「你跟踪我？」','「没有！」他急了，「我就是……不放心。」',[-1,0,3,-2,1]]],
   [['「定位发你，查完记得回我。」','那边安静了。「……不用了。我信你。」',[2,1,-3,2,0]],
    ['「你这是查岗，还是想我？」','「想你。」他说完自己先沉默了。',[2,2,-2,1,1]],
    ['「别管我和谁在一起。」','「好。」他挂得很快，快得不像没事。',[-2,0,4,-2,1]]],
   '挂断后定位共享亮了一下，又灭了——他到底没敢看。'),
  callSet('（来电）照片里那只手是谁的？别说是路人，路人不搭你肩膀。',
   [['「我把原图发你，你自己看。」','他盯着看了半天。「……还真是路人。」',[1,0,-2,2,0]],
    ['「你放大看了几遍？」','「三遍。」他理直气壮，「第四遍才打的电话。」',[1,2,-1,0,1]],
    ['「关你什么事？」','「关。」他声音沉下来，「你说关不关。」',[-1,0,3,-2,0]]],
   [['「下次合照，你站我旁边。」','「说好了。」他语气立刻软了，「不许反悔。」',[2,2,-2,1,0]],
    ['「你吃醋的样子还挺可爱。」','「……你少来。」那边传来掩饰的咳嗽。',[2,2,-1,0,1]],
    ['「别再翻我朋友圈了。」','「我没翻。」他顿了顿，「是它自己推送的。」',[0,0,2,-1,0]]],
   '他把那张照片存了下来，备注改成了「路人」。'),
  callSet('（来电）他送你到楼下了？我在对面便利店，看得挺清楚。',
   [['「那你怎么不过来？」','「我怕你嫌我烦。」他声音低下去。',[2,1,-2,1,1]],
    ['「顺路而已，你别多想。」','「顺路顺到你家楼下？」他冷笑。',[0,0,2,-1,0]],
    ['「你在监视我？」','「我没有。」他急着辩解，又泄了气，「……对不起。」',[-1,0,2,-1,1]]],
   [['「下次你来送我。」','「明天。」他立刻接话，「明天我送。」',[2,2,-2,1,0]],
    ['「你等多久了？冷不冷？」','「不冷。」他说，「看见你回来就不冷了。」',[2,1,-1,2,0]],
    ['「以后别这样了。」','「嗯。」他答应得勉强，「我尽量。」',[0,0,1,0,1]]],
   '便利店的灯灭了，他还站在对面，直到你房间的灯亮起。'),
  callSet('（来电）你回他消息的速度，比回我快。',
   [['「他问的是正事。你问的是什么？」','「我问的是……」他卡住，「想你算正事吗？」',[1,2,-2,1,1]],
    ['「那你多发点，我慢慢回。」','「行。」他当真了，消息一条接一条。',[1,1,0,0,2]],
    ['「你连这个都数？」','「数了。」他坦白，「平均快四分钟。」',[0,1,1,0,1]]],
   [['「以后先回你，行了吧？」','「行。」他满意了，「截图为证。」',[2,1,-2,1,0]],
    ['「你直接说想我不就行了。」','「想你。」这次他说得很快。',[2,2,-2,1,1]],
    ['「别这么幼稚。」','「幼稚就幼稚。」他闷闷地说，「反正你得理我。」',[0,0,2,-1,1]]],
   '挂断后你的消息列表里，他排在了第一个。')],
 night:[
  callSet('（晚安电话）睡了吗？今天还没听你说晚安。',
   [['「晚安。明天见。」','「嗯，晚安。」他没挂，「再说一遍？」',[2,1,0,1,-1]],
    ['「你先说。」','「晚安。」他压低声音，「梦里也要见。」',[2,2,0,1,-1]],
    ['「都几点了还打？」','「想你了，几点都打。」他理直气壮。',[1,2,0,0,1]]],
   [['「明天想吃什么？」','「你做的都行。」他笑，「没有香菜就行。」',[2,1,0,2,-1]],
    ['「陪我聊到睡着。」','「好。讲讲我今天……」他絮絮说起来。',[2,2,0,2,-2]],
    ['「挂了，困。」','「好，晚安。」他等你先挂。',[1,0,0,0,0]]],
   '通话记录里，晚安电话已经连成了一串。'),
  callSet('（晚安电话）我刚到家。第一件事是给你打电话，邀功。',
   [['「乖。奖励你明天多睡十分钟。」','「就十分钟？」他抗议，「我要你叫我起床。」',[2,1,0,1,-1]],
    ['「路上淋雨没？」','「淋了一点。」他故意拖长音，「要抱抱才好。」',[2,2,0,1,0]],
    ['「到家了就早点睡。」','「你不陪我聊会儿？」他不依。',[1,1,0,0,1]]],
   [['「明天我去接你下班。」','「真的？」他立刻精神，「我等你，不许迟到。」',[2,2,0,2,-1]],
    ['「抱抱，隔着电话的。」','他安静了两秒。「收到了。暖和了。」',[2,2,0,1,-2]],
    ['「睡吧，明天见。」','「晚安。」他亲了下听筒，声音很轻。',[1,1,0,1,-1]]],
   '挂断后他发来一张照片：窗台上两把伞并排晾着。'),
  callSet('（晚安电话）今天那句没说完的话，现在能说了吗？',
   [['「说吧，我听着。」','「就是……」他深吸一口气，「有你真好。」',[2,2,0,2,-1]],
    ['「哪句？我忘了。」','「你故意的。」他咬牙，「我再说一遍总行了吧。」',[1,2,0,0,1]],
    ['「明天当面说。」','「当面我更说不出口。」他小声嘟囔。',[1,1,0,1,0]]],
   [['「我也有句没说完的。」','「什么？」他屏住呼吸等。',[2,2,0,1,0]],
    ['「听到了。记下了。」','「记一辈子那种？」他追问。',[2,1,0,2,-1]],
    ['「肉麻。挂了。」','「你脸红了。」他笃定地说，「我听得出来。」',[1,2,0,0,0]]],
   '那句话后来成了你们之间的暗号。'),
  callSet('（晚安电话）窗外雨好大。你那边呢？',
   [['「也大。像在敲窗户。」','「那我们听同一场雨。」他安静下来。',[2,1,0,2,-2]],
    ['「你怕打雷吗？」','「不怕。」他顿了顿，「你在就不怕。」',[2,2,0,1,-1]],
    ['「关好窗，别感冒。」','「知道了。」他笑，「你越来越像我妈了。」',[1,0,0,1,0]]],
   [['「明天雨停了去江边。」','「好。带伞，带你。」他说。',[2,1,0,1,-1]],
    ['「别挂，陪我听雨。」','「不挂。」他把手机放在枕边。',[2,2,0,2,-2]],
    ['「晚安，雨停了叫我。」','「好。晚安。」他声音渐渐低下去。',[1,1,0,1,-1]]],
   '雨声里，两个人的呼吸慢慢同了频。')],
 ex:[
  callSet('（深夜来电）是我。号码没换，我就试着打了。',
   [['「这么晚了，有事？」','「没事。」他苦笑，「有事才敢打的话，我永远打不了。」',[1,1,0,1,1]],
    ['「你喝酒了？」','「一点点。」他承认，「清醒的时候不敢。」',[1,2,0,0,2]],
    ['「我们已经分开了。」','「我知道。」他声音哑了，「我就是……想听听你的声音。」',[0,0,1,-1,2]]],
   [['「以后别半夜打了。」','「好。」他答应，又问，「白天可以吗？」',[0,1,0,0,1]],
    ['「你过得好吗？」','「不好。」他答得干脆，「你呢？」',[2,2,0,1,2]],
    ['「挂了。你早点睡。」','「晚安。」他说的是以前的语气。',[0,0,0,0,1]]],
   '挂断后，通话记录里他的名字亮了很久。'),
  callSet('（深夜来电）路过我们以前常去的那家店，老板问起你。',
   [['「你怎么说的？」','「我说你挺好的。」他顿了顿，「其实我不知道。」',[1,1,0,1,1]],
    ['「那家店还在？」','「在。老板还留着我们常坐的位置。」',[2,2,0,1,1]],
    ['「别再去了。」','「嗯。」他闷闷地应，「可我总路过。」',[0,0,1,0,2]]],
   [['「改天一起去坐坐？」','「真的？」他声音一下子亮了，「你定时间。」',[2,2,0,1,1]],
    ['「老板问起，就说我搬走了。」','「好。」他笑得勉强，「我替你圆。」',[0,0,0,1,1]],
    ['「都过去了。」','「过去了。」他重复一遍，像在说服自己。',[0,0,0,0,2]]],
   '那家店的招牌灯，在雨里亮到很晚。'),
  callSet('（深夜来电）我梦见以前的事了。梦里你还没走。',
   [['「梦和现实是反的。」','「那现实里……」他没说完。',[1,1,0,0,2]],
    ['「我也梦到过。」','他沉默了很久。「什么时候？」',[2,2,0,1,2]],
    ['「别想了，睡吧。」','「睡不着。」他老实说，「一闭眼就是你。」',[0,1,1,0,2]]],
   [['「我们聊聊以前？」','「好。」他深吸一口气，「从哪说起？」',[2,2,0,2,1]],
    ['「有些话，当时为什么不说？」','「怕说了就真的结束了。」他声音发颤。',[2,1,0,2,1]],
    ['「挂了。别再梦了。」','「晚安。」他轻声说，「梦里见。」',[0,0,0,0,1]]],
   '挂断后你盯着天花板，很久没睡着。'),
  callSet('（来电）下雨了。以前这种天你总忘带伞，现在有人给你送吗？',
   [['「有人送。你放心。」','「……好。」他停了很久，「那就好。」',[0,0,2,0,2]],
    ['「还是忘带。老毛病。」','「我就知道。」他笑，「伞在我这，老地方等你？」',[2,2,0,1,1]],
    ['「关你什么事？」','「不关。」他低声说，「是我多嘴了。」',[-1,0,1,-1,2]]],
   [['「你送来吧。」','「马上。」他那边传来开门的声音。',[2,2,1,1,1]],
    ['「我自己能回去。」','「嗯。」他没坚持，「到家发个消息，行吗？」',[1,0,0,1,1]],
    ['「别再问这种问题了。」','「好。最后一次。」他说，「晚安。」',[0,0,0,0,1]]],
   '雨还在下。有些习惯，分开了也改不掉。')],
 cold:[
  callSet('（来电）……是我。没什么事，就是打错了。',
   [['「打错了还打给我？」','他沉默。「……没打错。」',[2,1,-1,1,1]],
    ['「有话就说。」','「没话。」他嘴硬，「挂了。」却没挂。',[1,0,0,0,1]],
    ['「那我挂了。」','「等一下。」他急了，又收住，「……没事了。」',[0,1,1,0,2]]],
   [['「你最近躲我躲得挺明显。」','「没有。」他否认得太快，「……有一点。」',[1,0,0,2,0]],
    ['「想我了就直说。」','「谁想你了。」他停顿，「就一点点。」',[2,2,-1,1,1]],
    ['「好，挂吧。」','忙音响起。他到底没说出口。',[0,0,1,-1,1]]],
   '通话只有一分十二秒，他说了不到十个字。'),
  callSet('（来电）嗯。是我。……你睡了吗？',
   [['「没睡。你呢？」','「我也……没睡。」他声音很轻。',[2,1,0,1,1]],
    ['「你不是不理我吗？」','「没有不理。」他闷闷地说，「就是不知道说什么。」',[1,0,0,2,0]],
    ['「有事明天说。」','「好。」他答应了，却迟迟不挂。',[0,0,0,0,1]]],
   [['「我们谈谈吧。」','「……好。」他深吸一口气，「你先说。」',[2,0,0,3,-1]],
    ['「陪我待会儿，不用说话。」','电话那头安静下来，呼吸慢慢匀了。',[2,1,0,2,-1]],
    ['「挂了。」','「嗯。」他先挂了，像怕你反悔。',[0,0,1,-1,1]]],
   '冷淡期的第一通电话，比想象中软。'),
  callSet('（来电）喂。……刚才手滑，拨出去了。',
   [['「手滑滑到我名字上？」','「……嗯。」他耳根发烫，你听得出来。',[2,2,-1,1,1]],
    ['「那挂了吧。」','「都接通了。」他小声说，「说两句再挂。」',[1,1,0,1,1]],
    ['「你到底想说什么？」','「没什么。」他停了很久，「就是……你还好吗？」',[1,0,0,2,0]]],
   [['「我不好。你呢？」','「我也……不好。」他终于说了实话。',[2,0,0,3,-1]],
    ['「手滑就手滑，我不拆穿你。」','他笑了一声，很轻。「谢谢。」',[2,1,0,2,0]],
    ['「下次手滑，别半夜。」','「好。」他答应，「下次白天滑。」',[1,1,0,0,1]]],
   '手滑的借口用一次就够了，他心里清楚。'),
  callSet('（来电）……你把我删了吗？消息发不出去。',
   [['「没删。是你先不回的。」','他沉默。「……对不起。」',[1,0,0,2,0]],
    ['「删了又怎样？」','「不怎样。」他声音低下去，「就是……别删。」',[1,1,1,0,2]],
    ['「你查这个干什么？」','「怕你不要我了。」他说得直白，自己都愣了。',[2,1,0,2,1]]],
   [['「不删。你也别躲了。」','「好。」他长长出了一口气，「不躲了。」',[2,1,-1,3,-1]],
    ['「看你表现。」','「我表现。」他立刻说，「从今天起。」',[1,1,0,1,0]],
    ['「挂了。」','「别挂——」话没说完，忙音先响了。',[0,0,1,-1,1]]],
   '挂断后，他的第一条消息发了过来：「在吗？」')],
 dial:[
  callSet('电话接通了，那边有书页翻动的轻响。「怎么了？」',
   [['「没事，就是想听听你的声音。」','那边静了几秒。「……那你多听会儿。」',[2,1,0,1,0]],
    ['「你旁边还有谁？」','「没谁。」他答得快，「你查岗啊？」',[0,0,2,-1,0]],
    ['「你先忙，我晚点再找你。」','「不忙。」他放下手里的东西，「你说。」',[1,0,0,1,0]]],
   [['「今天过得怎么样？」','「还行。」他顿了顿，「你打来就更好了。」',[2,1,0,1,-1]],
    ['「想你了。」','那边传来掩饰的咳嗽。「……我也是。」',[2,2,0,1,0]],
    ['「没事了，挂吧。」','「好。」他等你先挂。',[0,0,0,0,0]]],
   '挂断后，他发来一条消息：「下次也打。」'),
  callSet('电话响了两声就被接起。「喂？是你啊。」',
   [['「是我。意外吗？」','「有点。」他笑，「但挺高兴的。」',[2,1,0,1,0]],
    ['「在忙吗？」','「忙也接你的。」他说得自然。',[2,1,0,1,-1]],
    ['「打错了。」','「打错了还聊这么久？」他拆穿你。',[1,2,0,0,0]]],
   [['「周末有空吗？」','「有。你定。」他答得干脆。',[2,1,0,1,0]],
    ['「陪我聊会儿。」','「好。聊什么都行。」他靠进椅子里。',[2,1,0,2,-1]],
    ['「挂了，晚安。」','「晚安。」他声音放软。',[1,0,0,1,0]]],
   '通话时长比你以为的长。'),
  callSet('那边先传来电梯抵达的提示音，然后是他的声音。「等我一下，找个安静的地方。」',
   [['「好，我等你。」','脚步声渐远，门关上。「好了，你说。」',[1,0,0,2,0]],
    ['「你在哪？」','「公司楼下。」他老实交代，「刚下班。」',[1,0,0,1,0]],
    ['「不用，我就说一句。」','「一句也等我找个地方。」他坚持。',[2,1,0,1,0]]],
   [['「辛苦了。」','他安静了两秒。「……有你这句，不辛苦。」',[2,1,0,2,-1]],
    ['「吃饭了吗？」','「没。」他笑，「等你请。」',[1,1,0,0,0]],
    ['「挂吧，你先回家。」','「到家给你发消息。」他承诺。',[1,0,0,1,0]]],
   '挂断后十分钟，他的消息准时到了：「到家了。」'),
  callSet('铃声快结束时他才接起，声音有点喘。「刚才在跑，怕错过你的电话。」',
   [['「跑什么，我又不会挂。」','「怕。」他喘着气笑，「怕你等急了。」',[2,1,0,1,0]],
    ['「你在哪跑？」','「江边。」他说，「风很大，听见没？」',[1,0,0,1,0]],
    ['「下次慢慢接。」','「好。」他答应，「但你得多打几次。」',[1,2,0,1,0]]],
   [['「陪我看会儿江？」','「好。」他把手机举向风里，浪声漫过来。',[2,2,0,2,-1]],
    ['「想你了。」','那边脚步停了。「……我也是。很想。」',[2,2,0,1,0]],
    ['「挂了，你继续跑。」','「跑完给你打回去。」他说。',[1,0,0,1,0]]],
   '风声里挂的电话，像一句没说完的话。')]
}
const callKindLabel={need:'深夜来电',jealous:'查岗来电',night:'晚安电话',ex:'前任来电',cold:'试探来电',dial:'通话'}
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
function slideShouldAnswer(dx,max){return max>0&&dx>=max*.65}
function initSlideAnswer(){
 let bar=document.getElementById('slideAnswer'),knob=document.getElementById('slideKnob')
 if(!bar||!knob)return
 let startX=null,dx=0,moved=false,done=false
 let max=()=>Math.max(0,bar.clientWidth-knob.offsetWidth-8)
 knob.addEventListener('pointerdown',e=>{startX=e.clientX;dx=0;moved=false;knob.style.transition='none';try{knob.setPointerCapture(e.pointerId)}catch{}})
 knob.addEventListener('pointermove',e=>{if(startX==null||done)return;dx=Math.max(0,Math.min(max(),e.clientX-startX));if(dx>6)moved=true;knob.style.transform='translateX('+dx+'px)'})
 let end=()=>{if(startX==null||done)return;startX=null
  if(slideShouldAnswer(dx,max())||!moved){done=true;answerCall()}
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
  '<div class="slideAnswer" id="slideAnswer"><button class="slideKnob" id="slideKnob" aria-label="滑动或点击接听" onclick="if(event.detail===0)answerCall()">'+callPhoneSvg+'</button><span>滑动来接听</span></div></section>',score37.cue('night','远音'),true)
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
 pop('已挂断','<p>忙音响起。那边大概还握着手机，站了很久。</p>'+(notes.length?'<p>'+esc(notes.join('　'))+'</p>':'')+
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
 if(!canRing(i)){cityNote('今天已经给他打过电话了，明天再打。',i);callCenter();return}
 let kind=dialKind(i)
 // 冷淡期/疲惫过高可能无人接听
 let noAnswer=(isCold(i)&&dynSeed((g.arc.seed||7)*1087+g.t*139+i*43)<.5)||emoOf(i).fatigue>=85
 if(!effort(2,0,true))return
 let z=town();(z.calls??={})[i]=today()
 if(missedIdx!=null&&s.missed[missedIdx]?.i===i)s.missed.splice(missedIdx,1)
 if(noAnswer){
  callRecord(i,kind,'无人接听');cityNote('拨打 · '+nameAt(g,i+1)+' 无人接听',i)
  lobby()
  pop('无人接听','<p>铃声响到自动挂断。那边大概看见了，只是还没想好怎么接。</p>'+cityButton('返回手机','mobile()'),score37.cue('night','远音'),true)
  return}
 let p={i,kind,day:g.t,time:roseClock().time,set:callPick(kind,i),stage:0,dir:'out',fx:[0,0,0,0,0],startedAt:Date.now()}
 s.active=p
 callTalk(p)}
function answerCall(){let s=callState();if(!s?.pending)return
 if(!effort(2,0,true))return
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
