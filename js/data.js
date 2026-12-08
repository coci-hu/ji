/* 《寂》数据层 v3
   白底校园论坛 · 按故事线推进 · 私信与心理恐怖
   全部人物、地点、案件为架空虚构。 */

/* 线索：客观物证 20 / 网络传闻 17 / 主观猜想 13 = 50 */
const CLUES = {
  c1: { name: '违规电锅', cat: 'object', lean: null, src: '宿舍楼帖子',
    desc: '林琴宿舍被查出学校明令禁止的小电锅，锅底有一层煮过肉的油迹。查寝当天锅被收走。' },
  c2: { name: '生鲜小票', cat: 'object', lean: 'merchant', src: '本地新闻',
    desc: '林琴随身口袋里的购物小票：10月24日18:47，青穆巷「老穆牛羊肉」，牛腩与羊腿，共86元。' },
  c3: { name: '三只二手旅行袋', cat: 'object', lean: null, src: '论坛打码图',
    desc: '装尸块的袋子共三只，品牌和年份都不同，内衬夹着旧报纸，报头日期跨了三年。' },
  c4: { name: '平整的切面', cat: 'object', lean: 'merchant', src: '本地新闻',
    desc: '勘验记录称，创口切面平整、走向连贯，不像慌乱砍切，更像熟悉牲畜结构的处理方式。' },
  c5: { name: '河边第一现场', cat: 'object', lean: 'cleaner', src: '新闻 / 走访',
    desc: '11月2日5点40分，滨河路东段绿化带冬青丛下，发现第一只黑色塑料袋包裹。' },
  c6: { name: '47秒报警电话', cat: 'object', lean: 'cleaner', src: '走访',
    desc: '5点52分，一部没有实名登记的老年机拨出报警电话，通话时长47秒。号码归属地不明。' },
  c7: { name: '青穆巷拆迁公告', cat: 'object', lean: null, src: '青穆巷帖子 / 走访',
    desc: '青穆巷片区11月启动拆迁，牛羊肉商户陆续搬离。公告上的最后期限是11月15日。' },
  c8: { name: '排水沟骨屑', cat: 'object', lean: 'merchant', src: '青穆巷帖子 / 走访',
    desc: '青穆巷公共排水沟的格栅上，检出微量动物骨屑，以及被反复冲洗过的痕迹。' },
  c9: { name: '寻人启事', cat: 'object', lean: null, src: '寻人帖',
    desc: '林琴，21岁，10月24日21:40最后一次出现在青穆巷口，穿灰色连帽衫，拎白色帆布袋。' },
  c10: { name: '被撕掉一角的通报', cat: 'object', lean: null, src: '本地新闻',
    desc: '校内通报被撕掉了一角，只剩「失联」两个字。发布日期和落款单位都看不清。' },
  c11: { name: '六只旧旅行袋', cat: 'object', lean: 'merchant', src: '二手群帖子',
    desc: '11月1日，有人用现金一次买走六只旧旅行袋，专挑最旧最脏的，没有还价。' },
  c12: { name: '监控离线日志', cat: 'object', lean: null, src: '监控室帖子',
    desc: '10月24日22:03到01:17，沿河六个探头同时离线。不是故障，是手动关闭。登录账号是教务处公用账号。' },
  c13: { name: '心理预约单', cat: 'object', lean: null, src: '咨询中心帖子',
    desc: '林琴预约过三次咨询。第三次的记录被改到11月3日，状态显示「已完成」，咨询师签名是空的。' },
  c14: { name: '没寄出的信', cat: 'object', lean: null, src: '树洞帖子',
    desc: '「如果你看到这封信，说明我又去了河边。别来找我。」落款「琴」，日期10月24日。后面还有一句被撕掉了。' },
  c15: { name: '对面的照片', cat: 'object', lean: 'watcher', src: '灵异版帖子',
    desc: '一张长焦偷拍照，拍的是你宿舍的窗户。拍摄时间昨晚23:41，玻璃反光里有一个举着手机的人。' },
  c16: { name: '47秒语音', cat: 'object', lean: 'watcher', src: '凌晨语音帖',
    desc: '凌晨02:14的录音，背景有拖拽声，末尾有人说「她在看」。最后三秒，有人在叫听者的名字。' },
  c17: { name: '名单', cat: 'object', lean: 'watcher', src: '最后一帖',
    desc: '一张手写ID名单，最上面是林琴，最后一行是你的论坛ID。墨迹还没干。' },
  c18: { name: '门禁记录', cat: 'object', lean: null, src: '宿舍楼帖子',
    desc: '林琴10月24日21:20刷开门禁出楼，23:59又刷开进门，但监控里没有人上楼。值班宿管坚持说那晚没人回来。' },
  c19: { name: '旧报纸剪报', cat: 'object', lean: null, src: '灵异故事帖',
    desc: '2006年街边发现三只旅行袋的剪报。边缘有人用圆珠笔圈出「未破」两个字。' },
  c20: { name: '空白值班表', cat: 'object', lean: 'cleaner', src: '监控室帖子',
    desc: '10月24日监控室值班表签名栏是空的，但门禁显示有人刷卡进入过监控室。' },

  r1: { name: '保洁有前科', cat: 'rumor', lean: 'cleaner', src: '论坛',
    desc: '匿名帖称，最先发现尸块的保洁陈阿姨十年前因偷窃被处理过。帖中没有任何凭证。' },
  r2: { name: '她儿子在肉联厂', cat: 'rumor', lean: 'cleaner', src: '论坛',
    desc: '有网友说，陈阿姨的儿子在肉联厂上班，会剔骨。该说法后来被同厂职工否认。' },
  r3: { name: '无牌面包车', cat: 'rumor', lean: 'merchant', src: '树洞 / 论坛',
    desc: '有人说10月24日深夜，青穆巷巷口有辆没挂牌的面包车停了很久，一直没人下车。' },
  r4: { name: '楼道里的哭声', cat: 'rumor', lean: null, src: '宿舍楼帖子',
    desc: '同楼层匿名帖：查寝那晚十一点多，楼道尽头有人压着声音哭，没人敢开门看。' },
  r5: { name: '她其实没失踪', cat: 'rumor', lean: null, src: '论坛',
    desc: '阴谋论帖：林琴是自己走的，河边那些不是她。理由是「警方至今没公布比对结果」。' },
  r6: { name: '警方锁定屠夫', cat: 'rumor', lean: 'merchant', src: '论坛',
    desc: '有人自称「分局内部消息」，说已锁定青穆巷一名屠夫。版主随后辟谣并封楼。' },
  r7: { name: '坏掉的监控', cat: 'rumor', lean: null, src: '论坛',
    desc: '传言沿河六个监控探头当晚同时故障，「有人提前动过手脚」。运维方没有回应。' },
  r8: { name: '二十年前的旧案', cat: 'rumor', lean: null, src: '灵异故事帖',
    desc: '有人说，二十年前街边的垃圾堆里也翻出过被分装的尸块，切成了两千余块，案子一直没破。' },
  r9: { name: '收废品的袋子', cat: 'rumor', lean: null, src: '论坛 / 青穆巷帖',
    desc: '有人指出，那种旧旅行袋在收废品的人手里论斤卖，谁都能拿到，不是稀缺物。' },
  r10: { name: '网贷催收', cat: 'rumor', lean: null, src: '论坛',
    desc: '匿名帖称林琴借过网贷，催收电话打到过辅导员那里。学院方面没有证实。' },
  r11: { name: '凶手在论坛里', cat: 'rumor', lean: null, src: '论坛',
    desc: '一个匿名账号发帖：凶手就在这个论坛里，你们每一条回复他都在看。' },
  r12: { name: '学校在删帖', cat: 'rumor', lean: null, src: '本地新闻帖',
    desc: '有学生说班级群通知被撤回，版务也收到了批量隐藏关键词帖子的通知。' },
  r13: { name: '保研名额', cat: 'rumor', lean: null, src: '寻人帖',
    desc: '传林琴拿到了保研名额，失踪前和家里大吵过。室友说她其实已经放弃了名额。' },
  r14: { name: '六把钥匙', cat: 'rumor', lean: 'watcher', src: '树洞',
    desc: '树洞有人说，看见一个人拿着一串钥匙，一共六把，对应六栋宿舍楼。' },
  r15: { name: '河对岸的灯', cat: 'rumor', lean: null, src: '凌晨语音帖',
    desc: '有人说凌晨河对岸有一盏灯一直亮着，案发后第二天就拆了。' },
  r16: { name: '辅导员被约谈', cat: 'rumor', lean: null, src: '本地新闻帖',
    desc: '有学生说辅导员被叫去谈话，回来后把班级群公告删了，什么也没解释。' },
  r17: { name: '内部消息', cat: 'rumor', lean: 'merchant', src: '论坛',
    desc: '「分局内部消息」再次出现，这次说凶手是巷子里卖肉的，帖子十分钟后被删。' },

  s1: { name: '灯下黑', cat: 'guess', lean: 'cleaner', src: '论坛',
    desc: '「第一个发现现场的人，往往最熟悉现场。」——网友对保洁的推断，没有任何实证。' },
  s2: { name: '手艺论', cat: 'guess', lean: 'merchant', src: '论坛',
    desc: '「那个切面不是拿刀砍的，是顺着骨缝走的。」——网友与商户都提到过的工艺推断。' },
  s3: { name: '熟人作案', cat: 'guess', lean: 'merchant', src: '树洞',
    desc: '树洞帖说，林琴走到巷口时回过头，朝墙根下的一个人点了下头。那个人一直没动。' },
  s4: { name: '随机掳走', cat: 'guess', lean: null, src: '灵异故事帖',
    desc: '有人更倾向随机作案：拆迁区流动人口太杂，熟人反而容易留下痕迹。' },
  s5: { name: '尸体不是她', cat: 'guess', lean: null, src: '论坛',
    desc: '在比对结果公布前，一切都只是推测。也许河边那个人，从来不是林琴。' },
  s6: { name: '旧案复刻', cat: 'guess', lean: null, src: '灵异故事帖',
    desc: '有人把两起案子的细节并排写下，越看越像。「像是有人在照着一份旧答卷抄。」' },
  s7: { name: '有人在善后', cat: 'guess', lean: 'cleaner', src: '树洞',
    desc: '树洞帖说，第二天清早看见有人在河边冲地，冲了很久。像是要把什么冲干净。' },
  s8: { name: '帖子在回应你', cat: 'guess', lean: 'watcher', src: '多个帖子',
    desc: '你回复完不到一分钟，就有人用你的原话发了一条新帖。像是有人在替你接话。' },
  s9: { name: '两个凶手', cat: 'guess', lean: null, src: '论坛',
    desc: '旧案与本案的细节像到不自然。更像是有人在照着旧案重演，而不是同一个人活了二十年。' },
  s10: { name: '你也在名单上', cat: 'guess', lean: 'watcher', src: '最后一帖',
    desc: '有人把论坛活跃ID列了出来，你的ID在最后，后面画了一条横线。' },
  s11: { name: '旧案是彩排', cat: 'guess', lean: null, src: '灵异故事帖',
    desc: '如果二十年前那起才是第一次，那这一次只是第二次。有人把两起案子当成同一份剧本。' },
  s12: { name: '有人在替你回帖', cat: 'guess', lean: 'watcher', src: '咨询中心 / 最后一帖',
    desc: '你的账号在凌晨03:14发过一条你完全没有印象的回复。IP、设备、输入法都和你一致。' },
  s13: { name: '她不是失踪', cat: 'guess', lean: null, src: '树洞帖子',
    desc: '门禁、监控、聊天记录都停在同一天，像是有人替她按了暂停。' }
};

const CAT_META = {
  object: { label: '客观物证', short: '物证' },
  rumor:  { label: '网络传闻', short: '传闻' },
  guess:  { label: '主观猜想', short: '猜想' }
};

const BOARDS = {
  hot:   { name: '校园热点' },
  ghost: { name: '灵异故事' },
  tree:  { name: '树洞' }
};

/* ------------------------------------------------------------------
   论坛帖子：16 个帖子，按故事线解锁；加上 5 次走访 = 44 轮
------------------------------------------------------------------ */
const THREADS = {
  /* ---------------- 主讨论帖 8 轮 ---------------- */
  case: {
    key: 'case', board: 'hot', pinned: true,
    title: '【集中讨论】滨河路那个案子，到底怎么回事',
    desc: '警方通报、现场传闻、各种猜测都放这里。禁无码图，禁点名。',
    replies: '12,847', views: '308,921',
    last: '匿名 0000：凶手就在这个论坛里。',
    img: 'assets/case_2.jpg',
    chapters: [
      {
        floors: [
          { name: '版主·夜巡', badge: '楼主', time: '11-02 09:14',
            text: '先立规矩：只搬运警方公开信息。不传无码图，不点名未证实的人，违反直接删。' },
          { name: '匿名 4471', time: '11-02 09:20',
            text: '早上七点路过滨河路，蓝帐篷搭了一排，整段都封了。' },
          { name: '匿名 2210', time: '11-02 09:26', clues: ['r7'],
            text: '有人说是六个监控一起坏了？这说法哪儿来的。' },
          { name: '匿名 8830', time: '11-02 09:31', clues: ['r4'],
            text: '我室友住26级那栋，说查寝那晚十一点多，楼道里有人哭。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：先等通报，别自己吓自己', mine: '先等通报吧，别自己吓自己。', tension: 0 },
          { label: '回复：六个监控一起坏，太巧了', mine: '六个监控一起坏，这也太巧了吧。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 1024', time: '11-02 10:02',
            text: '最先报警的是个保洁，姓陈，五十多岁，扫那段路的。' },
          { name: '匿名 1024', time: '11-02 10:04', clues: ['r1'],
            text: '有人翻出她十年前偷东西被处理过，真的假的？' },
          { name: '匿名 5566', time: '11-02 10:09', clues: ['s1'],
            text: '第一个发现的人，往往最懂现场。我不多说。' },
          { name: '版主·夜巡', badge: '楼主', time: '11-02 10:12',
            text: '楼上这条已举报。没有凭证的指控，一律删。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：没有证据别乱扣帽子', mine: '没有证据就别乱扣帽子，删帖也算轻的。', tension: 0 },
          { label: '回复：那她为什么第一时间报警？', mine: '真要有问题，她第一时间报警图什么？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 9001', time: '11-02 11:15', clues: ['c3'], evidence: true,
            text: '群里传的袋子照片我打了厚码。三只袋子，牌子都不一样，里面还垫着旧报纸。' },
          { name: '匿名 3377', time: '11-02 11:20', clues: ['r9'],
            text: '那种旧旅行袋，收废品那堆论斤卖，谁都能拿到。' },
          { name: '匿名 7788', time: '11-02 11:28', clues: ['r3'],
            text: '昨晚青穆巷巷口有辆没牌的面包车，停到快十二点。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：袋子是关键，别删图', mine: '袋子可能比尸体更能说明问题，别急着删。', tension: 0 },
          { label: '回复：面包车查了吗', mine: '那辆面包车有人去查过吗？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 6060', time: '11-02 12:40', clues: ['r2'],
            text: '听说保洁的儿子在肉联厂上班，会剔骨。' },
          { name: '匿名 0421', time: '11-02 12:44',
            text: '肉联厂的我表哥就在。查无此人，别传了。' },
          { name: '匿名 6060', time: '11-02 12:45', text: '那我删。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：造谣的成本太低了', mine: '一句听说，别人全家都得跟着倒霉。', tension: 0 },
          { label: '回复：删了就没事了？', mine: '删了就没事了？截图早传出去了。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 3131', time: '11-02 13:50', clues: ['r5', 's5'],
            text: '有没有一种可能，她根本没死。河边那个不是她。' },
          { name: '匿名 3131', time: '11-02 13:51',
            text: '警方到现在没公布比对结果，你们不觉得奇怪吗。' },
          { name: '匿名 8899', time: '11-02 14:03', clues: ['r10'],
            text: '她借过网贷，催收都打到辅导员那了。这事没人提？' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：等比对结果，别猜了', mine: '等比对结果吧，现在猜什么都没用。', tension: 0 },
          { label: '回复：网贷这条有人证实吗', mine: '网贷那条有实锤吗？没实锤就是二次伤害。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 1212', time: '11-02 15:22', clues: ['r6'],
            text: '我舅在分局，说已经锁定青穆巷一个屠夫了，这两天就通报。' },
          { name: '版主·夜巡', badge: '楼主', time: '11-02 15:30',
            text: '此条已核实为编造，账号封禁。请不要再搬运。' },
          { name: '匿名 4545', time: '11-02 15:41', clues: ['s2'],
            text: '说句难听的，那个切口不是普通人能切出来的。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：切面平整不代表职业', mine: '切面平整也可能只是刀快，别直接推职业。', tension: 0 },
          { label: '回复：那得是怎样的手法', mine: '顺着骨缝走……这得练过多久？', tension: 2 }
        ]
      },
      {
        floors: [
          { name: '匿名 2020', time: '11-02 16:18',
            text: '你们越说越玄。有这功夫不如去复习。' },
          { name: '匿名 6688', time: '11-02 16:25', clues: ['r8'],
            text: '灵异版有个帖子在讲老河的事，说九几年也捞上来过。你们去看。' },
          { name: '版主·夜巡', badge: '楼主', time: '11-02 16:30',
            text: '那个帖我看了。故事可以讲，别拿真案子编。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：我去看看那个帖', mine: '我去灵异版看看那个帖。', tension: 0 },
          { label: '回复：旧案跟这次没关系吧', mine: '二十年前的事，跟这次能有什么关系。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 0000', time: '11-02 23:58', clues: ['r11'],
            text: '凶手就在这个论坛里。你们每一条回复，他都在看。' },
          { name: '匿名 0000', time: '11-02 23:59', text: '包括现在。' },
          { name: '匿名 2021', time: '11-03 00:01', text: '楼上神经病吧，大半夜的。' },
          { name: '系统', time: '11-03 00:02', system: true,
            text: '一个新注册的账号，在树洞版发了一个只有标题的帖子。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：你是谁', mine: '你是谁？', tension: 1 },
          { label: '回复：已举报', mine: '已举报，等封号吧。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 本地新闻 2 轮 ---------------- */
  news: {
    key: 'news', board: 'hot',
    title: '【本地新闻】滨河路东段发现袋装尸块，现场已封锁',
    desc: '转自南郊晚报。以警方公开信息为准，请勿传播未经证实的图片。',
    replies: '5,612', views: '190,338',
    last: '南郊晚报·程：请以通报为准。',
    img: 'assets/news_2.jpg',
    chapters: [
      {
        floors: [
          { name: '南郊晚报·程', badge: '楼主', time: '11-02 08:50',
            text: '11月2日5时40分许，滨河路东段绿化带内发现疑似人体组织。警方已封锁现场，未公布更多信息。' },
          { name: '匿名 7710', time: '11-02 08:56',
            text: '我家就在河对岸。早上五点多，警笛一直响。' },
          { name: '匿名 2244', time: '11-02 09:03',
            text: '听说不止一袋。' },
          { name: '匿名 8801', time: '11-02 09:11', clues: ['r16'],
            text: '辅导员六点就在群里发消息，让我们别去河边。学校怎么比新闻还快？' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：通报里没说几袋', mine: '通报里只写了「疑似人体组织」，没说几袋。别自己加。', tension: 0 },
          { label: '回复：学校为什么这么紧张', mine: '学校六点就发通知，是不是提前知道了什么？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '南郊晚报·程', badge: '楼主', time: '11-02 10:30', clues: ['c10'],
            text: '更新：警方表示死者身份尚未确认。配图里的校内通报被撕掉了一角，「失联」两个字还在。' },
          { name: '匿名 3312', time: '11-02 10:36', clues: ['r12'],
            text: '我们班群的通知被撤回了，我截了图。' },
          { name: '匿名 9021', time: '11-02 10:44',
            text: '别转无码图，家属会看到。' },
          { name: '匿名 0000', time: '11-02 10:49', clues: ['r11'],
            text: '你们只看得到袋子，看不到装袋子的人。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：最后一句是谁', mine: '最后那句是谁发的？', tension: 2 },
          { label: '回复：等官方比对', mine: '等官方比对结果吧，别越传越离谱。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 宿舍楼帖 3 轮 ---------------- */
  dorm: {
    key: 'dorm', board: 'hot',
    title: '14栋查寝查疯了，电锅全收还全寝连坐',
    desc: '宿舍区的事都放这。别带真名。',
    replies: '863', views: '12,470',
    last: '匿名 4477：你们别说了，我去把门反锁。',
    img: 'assets/dorm_check.jpg',
    chapters: [
      {
        floors: [
          { name: '匿名 3321', badge: '楼主', time: '11-02 21:10',
            text: '14栋最近天天查寝。那天晚上九点多，宿管带两个人直接推门进来，柜子抽屉全拉开。' },
          { name: '匿名 0912', time: '11-02 21:16',
            text: '电煮锅、热水壶、插线板，见一个收一个。收完还让签字，说违规电器一律记过。' },
          { name: '匿名 4477', time: '11-02 21:22',
            text: '最离谱的是连坐。一个人被查到，全宿舍跟着通报写检查，班主任还在班会上点名。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：查寝至于翻柜子吗', mine: '查寝就查寝，翻人柜子是不是过分了。', tension: 1 },
          { label: '回复：连坐真的合理吗', mine: '一个人藏锅，全寝背处分，这规定合理吗。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 5530', time: '11-02 21:40',
            text: '你们说的是林琴那屋吧。她被记过之后，跟室友在宿舍吵了一架，整层都听见了。' },
          { name: '匿名 3321', badge: '楼主', time: '11-02 21:44', clues: ['c1'],
            text: '她桌上那台电锅被收走的时候，锅底还有一层油。说是煮过肉。' },
          { name: '匿名 0912', time: '11-02 21:51',
            text: '吵完她穿了件灰连帽衫下楼，手里拎着白帆布袋。九点二十门禁响的，我正好在楼下。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：她那天晚上出去了？', mine: '她那天晚上就这么出去了？有人问她去哪吗。', tension: 1 },
          { label: '回复：吵架是因为处分吗', mine: '她们到底为什么吵？就因为一个处分？', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 5530', time: '11-04 00:20', clues: ['c18'],
            text: '我去问了宿管。林琴10月24日21:20刷开出门，23:59又刷开进门，记录都在。' },
          { name: '匿名 0912', time: '11-04 00:26',
            text: '但那天值班的宿管说，23:59那下监控里根本没人上楼。' },
          { name: '匿名 3321', badge: '楼主', time: '11-04 00:31', clues: ['s13'],
            text: '门禁不会错。除非刷卡的人，根本没打算进楼。' },
          { name: '匿名 4477', time: '11-04 00:38',
            text: '你们别说了。我现在就去把门反锁。' }
        ],
        img: 'assets/dorm_3.jpg',
        imgCap: '14栋宿舍楼门禁读卡器。凌晨的指示灯一直是红的。',
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：刷卡的人是谁', mine: '23:59刷开门禁的人，到底是谁？', tension: 2 },
          { label: '回复：门禁卡也能借人', mine: '门禁卡也能借给别人用吧。', tension: 1 }
        ]
      }
    ]
  },

  /* ---------------- 深夜争吵帖 2 轮 ---------------- */
  quarrel: {
    key: 'quarrel', board: 'hot',
    lock: { requires: ['dorm'], step: 1 },
    title: '14栋4楼小号那边那晚到底在吵什么，大半夜不睡觉',
    desc: '不是爆料。就想知道那天晚上那屋为什么吵成那样，后来那个女生去哪了。',
    replies: '296', views: '8,431',
    last: '匿名 0912：别对时间了，警察问的就是这一段。',
    img: 'assets/dorm.jpg',
    chapters: [
      {
        floors: [
          { name: '匿名 2044', badge: '楼主', time: '11-02 22:05',
            text: '10月24号晚上九点多，14栋4楼小号那边吵得整层都听见。先是查寝的在那屋待了很久，后来有人摔门。' },
          { name: '匿名 3310', time: '11-02 22:12',
            text: '我也听见了。宿管让她们把柜子全打开，收了一堆东西走，门一直开着。' },
          { name: '匿名 5182', time: '11-02 22:19', clues: ['r4'],
            text: '查寝的走了以后她们还在吵。快十一点的时候，楼道尽头有人压着声音哭。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：查寝跟吵架有关系吧', mine: '是不是查寝收了东西，回去才吵起来的？', tension: 1 },
          { label: '回复：别问了，人都没了', mine: '别问了。人都没了，说这些有什么用。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 6620', time: '11-02 22:31',
            text: '我住斜对门。吵完她穿了件灰色连帽衫出来，手里拎个白帆布袋，眼睛是红的。九点二十左右下的楼。' },
          { name: '匿名 2044', badge: '楼主', time: '11-02 22:38',
            text: '九点二十下楼，九点四十有人在青穆巷口见过她。中间就二十分钟。' },
          { name: '匿名 4477', time: '11-02 22:44',
            text: '所以那天晚上她根本没说要去哪。' },
          { name: '匿名 0912', time: '11-02 22:51',
            text: '别在帖子里对时间了。警察问过我们宿舍，问的就是九点二十到十点这一段。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：吵架是因为处分吗', mine: '她们吵成那样，真就因为一个处分？', tension: 2 },
          { label: '回复：她为什么往青穆巷走', mine: '她那个时间往青穆巷走，是去见谁？', tension: 1 }
        ]
      }
    ]
  },

  /* ---------------- 青穆巷帖 3 轮 ---------------- */
  qmg: {
    key: 'qmg', board: 'hot',
    title: '青穆巷下个月就拆了，最后去吃一顿',
    desc: '拆迁、老店、巷子里的记忆。',
    replies: '1,204', views: '18,663',
    last: '匿名 8899：排水沟冲了一整夜。',
    img: 'assets/qmg_2.jpg',
    chapters: [
      {
        floors: [
          { name: '吃货老张', badge: '楼主', time: '11-03 12:02',
            text: '青穆巷下个月就拆了。最后去吃了一顿，老穆家的刀工还是那么绝。' },
          { name: '匿名 7788', time: '11-03 12:10',
            text: '一片片跟纸似的，涮三秒就熟。以后吃不到了。' },
          { name: '匿名 1203', time: '11-03 12:18', clues: ['c7'],
            text: '公告贴出来了，最后期限11月15号。这片的铺子都要搬去北环。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：老穆家还开吗', mine: '老穆家还开着吗？想去最后吃一次。', tension: 0 },
          { label: '回复：拆得也太快了', mine: '说拆就拆，一点缓冲都没有。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 4471', time: '11-03 13:22',
            text: '河边那事之后，巷子里好几家连夜搬了，卷帘门都没锁。' },
          { name: '匿名 8899', time: '11-03 13:30', clues: ['c8'],
            text: '排水沟那几天一直在冲水，冲了一整夜。第二天格栅上全是白渣。' },
          { name: '匿名 5566', time: '11-03 13:36', clues: ['r9'],
            text: '装东西的旧旅行袋？收废品那堆论斤卖，谁都能拿。' },
          { name: '吃货老张', badge: '楼主', time: '11-03 13:44',
            text: '别乱说。人家做了几十年生意。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：冲排水沟是什么意思', mine: '大半夜冲排水沟，冲什么？', tension: 2 },
          { label: '回复：搬得也太急了', mine: '连夜搬走，连门都不锁，急成这样？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 4471', time: '11-04 11:20',
            text: '老穆家卷帘门今天开了条缝。里面灯亮着，人没出来。' },
          { name: '吃货老张', badge: '楼主', time: '11-04 11:26',
            text: '别进去。他把刀都收在案板下面。' },
          { name: '匿名 8899', time: '11-04 11:33', clues: ['r17'],
            text: '我路过的时候闻见消毒水味，很重。跟医院一样。' },
          { name: '匿名 1203', time: '11-04 11:40',
            text: '一个肉铺，为什么要用那么多消毒水。' }
        ],
        img: 'assets/butcher.jpg',
        imgCap: '青穆巷最里面那家肉铺。卷帘门只拉起一半。',
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：他现在还在里面吗', mine: '老穆现在还在里面吗？', tension: 2 },
          { label: '回复：消毒水味不对劲', mine: '消毒水味太重了，不像正常打扫。', tension: 1 }
        ]
      }
    ]
  },

  /* ---------------- 灵异故事帖 3 轮 ---------------- */
  river: {
    key: 'river', board: 'ghost',
    title: '【接龙】南郊老河的故事，一人讲一个',
    desc: '老河的旧事、校园怪谈、半夜别一个人看。',
    replies: '2,310', views: '41,882',
    last: '匿名 0520：我赌是随机。',
    img: 'assets/oldriver.jpg',
    chapters: [
      {
        floors: [
          { name: '夜航船', badge: '楼主', time: '11-03 00:31',
            text: '老规矩，一人讲一个。我先来：九几年，这段河也捞上来过东西。' },
          { name: '夜航船', badge: '楼主', time: '11-03 00:33', clues: ['r8', 's6'],
            text: '三个袋子，切得很齐。案子没破。跟现在这次，像得离谱。' },
          { name: '匿名 2001', time: '11-03 00:40',
            text: '我哥那届说过。那年宿舍熄灯后全在讲这个。' },
          { name: '匿名 1999', time: '11-03 00:44',
            text: '别拿这个开玩笑。我小时候真听过。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：旧案有卷宗吗', mine: '旧案有卷宗吗？网上能查到吗。', tension: 0 },
          { label: '回复：别把两件事混一起', mine: '别把两件事混一起，隔了二十年。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '夜航船', badge: '楼主', time: '11-03 00:52',
            text: '你们觉不觉得，这次跟二十年前太像了。' },
          { name: '匿名 2001', time: '11-03 00:58',
            text: '像得离谱。可二十年过去，那个人还能是谁？' },
          { name: '匿名 0520', time: '11-03 01:06', clues: ['s4'],
            text: '青穆巷在拆迁，人来人往。我赌是随机，熟人反而容易露。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：随机更可怕', mine: '随机作案才最可怕，连排查方向都没有。', tension: 2 },
          { label: '回复：旧案凶手还在？', mine: '要是同一个人，他当年才多大？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '夜航船', badge: '楼主', time: '11-04 00:10', clues: ['c19'],
            text: '我找到一张旧剪报。2006年，老街那边，三只旅行袋，里面的人被切成了两千多块。剪报边缘有人用圆珠笔圈了「未破」。' },
          { name: '匿名 2001', time: '11-04 00:16',
            text: '谁圈的？剪报是老的，笔迹不一定是。' },
          { name: '匿名 1999', time: '11-04 00:22', clues: ['s11'],
            text: '二十年前还没有这个论坛。那这次，是谁在讲给谁听？' },
          { name: '夜航船', badge: '楼主', time: '11-04 00:29',
            text: '我查了。那张剪报不是图书馆的。它是有人放在我宿舍门口的。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：旧案是彩排', mine: '如果这是第二次，那二十年前那次就是彩排。', tension: 2 },
          { label: '回复：别自己吓自己', mine: '可能只是有人想讲个故事。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 树洞帖 3 轮 ---------------- */
  tree: {
    key: 'tree', board: 'tree',
    title: '树洞：10月24号晚上，我在青穆巷口看见一个人',
    desc: '匿名树洞。不要截图，不要外传。',
    replies: '96', views: '3,120',
    last: '楼主：第二天清早，有人在河边冲地。',
    img: 'assets/tree_2.jpg',
    chapters: [
      {
        floors: [
          { name: '匿名', badge: '楼主', time: '11-03 01:12',
            text: '树洞。10月24号晚上，我在青穆巷口见过一个拎白色袋子的女生。' },
          { name: '匿名', badge: '楼主', time: '11-03 01:13', clues: ['s3'],
            text: '她走到巷口回头，跟墙根下一个人点了下头。那个人一直没动。' },
          { name: '匿名 4471', time: '11-03 01:20',
            text: '你确定是点头？不是招手？' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：你看清那个人的脸了吗', mine: '墙根下那个人，你看清脸了吗？', tension: 1 },
          { label: '回复：别吓自己，可能只是熟人', mine: '可能只是熟人打个招呼，别自己吓自己。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名', badge: '楼主', time: '11-03 01:26', clues: ['r3'],
            text: '看不清。巷口还停着一辆没牌的面包车，停了很久，一直没人下车。' },
          { name: '匿名 4471', time: '11-03 01:31',
            text: '你为什么不报警？' },
          { name: '匿名', badge: '楼主', time: '11-03 01:34',
            text: '我怕是看错了。而且那天晚上，我也是逃寝出来的。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：现在说也不晚', mine: '现在去说也不晚，真的。', tension: 0 },
          { label: '回复：那个人手上有什么', mine: '你离得近吗？那个人手上拿着什么？', tension: 2 }
        ]
      },
      {
        floors: [
          { name: '匿名', badge: '楼主', time: '11-03 21:40',
            text: '今天有人来楼里问话了。我把能想起来的都说了。' },
          { name: '匿名', badge: '楼主', time: '11-03 21:42', clues: ['s7'],
            text: '有件事我没说——那个人手上油味很重，像刚碰过生肉。' },
          { name: '匿名', badge: '楼主', time: '11-03 21:44',
            text: '还有，第二天清早，我看见有人在河边冲地。冲了很久。' },
          { name: '匿名 2021', time: '11-03 21:50',
            text: '你到底想说什么？' },
          { name: '系统', time: '11-03 21:52', system: true,
            text: '楼主已关闭回复。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：油味……我想到了什么', mine: '油味。我好像想到什么了。', tension: 2 },
          { label: '回复：谢谢你愿意说', mine: '谢谢你愿意说出来。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 寻人帖 2 轮 ---------------- */
  missing: {
    key: 'missing', board: 'hot',
    lock: { requires: ['case'], step: 2 },
    title: '【寻人】林琴，21岁，10月24日晚失联',
    desc: '家属授权发布。有线索请联系辅导员或家属，不要传播未经证实的照片。',
    replies: '742', views: '26,510',
    last: '小满：她放弃保研了。',
    chapters: [
      {
        floors: [
          { name: '小满', badge: '室友', time: '11-03 18:20', clues: ['c9'],
            text: '林琴，21岁，10月24日21:40最后一次出现在青穆巷口，灰色连帽衫，白色帆布袋。' },
          { name: '小满', badge: '室友', time: '11-03 18:22',
            text: '她手机最后一条消息是发给我的：「如果我明天没回来，帮我把桌子底下的信交给辅导员。」' },
          { name: '匿名 3321', time: '11-03 18:30',
            text: '那天晚上她是不是去河边了？' },
          { name: '匿名 4471', time: '11-03 18:36',
            text: '别猜了，先把人找到。' }
        ],
        img: 'assets/notice.jpg',
        imgCap: '贴在公告栏上的寻人启事，被雨泡皱了一角。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：最后一条消息说了什么', mine: '她最后那条消息，还说了别的吗？', tension: 1 },
          { label: '回复：她为什么去青穆巷', mine: '她那天晚上为什么去青穆巷？', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '小满', badge: '室友', time: '11-03 19:02',
            text: '她最近一直在查一个论坛ID名单。她说有人在替别人写故事。' },
          { name: '匿名 8899', time: '11-03 19:10', clues: ['r13'],
            text: '听说她拿了保研名额，家里不让她去外地，为这事吵过。' },
          { name: '小满', badge: '室友', time: '11-03 19:14',
            text: '不是。她早就放弃名额了。她怕的不是家里。' },
          { name: '匿名 2021', time: '11-03 19:22',
            text: '你们有没有想过，她发过的帖子被人删过？' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：名单在哪', mine: '那个名单，你知道在哪吗？', tension: 2 },
          { label: '回复：节哀，别再看论坛', mine: '先别再看论坛了，照顾好自己。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 同学回忆 2 轮 ---------------- */
  classmate: {
    key: 'classmate', board: 'hot',
    lock: { requires: ['missing'], step: 1 },
    title: '我和林琴同班三年，有些事想说出来',
    desc: '不是爆料。只是一个同学记得的她。',
    replies: '418', views: '15,209',
    last: '陈默：她说有人能看见她没说过的话。',
    chapters: [
      {
        floors: [
          { name: '陈默', badge: '同班', time: '11-03 20:10',
            text: '她总坐最后一排，笔记本上画满箭头和ID。她说那是在画人物关系。' },
          { name: '陈默', badge: '同班', time: '11-03 20:14', clues: ['s8'],
            text: '她说过，论坛里有人会把别人没说完的话补完。她管那个人叫「代笔」。' },
          { name: '匿名 2210', time: '11-03 20:20',
            text: '代笔？什么意思。' },
          { name: '陈默', badge: '同班', time: '11-03 20:24',
            text: '你回一句，他替你回下一句。慢慢地，你会以为那是你自己想的。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：你也被代笔过吗', mine: '你也被「代笔」过吗？', tension: 2 },
          { label: '回复：她查到了谁', mine: '她最后查到谁了？', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '陈默', badge: '同班', time: '11-03 20:40', clues: ['c13'],
            text: '她查到一个心理中心的预约记录。第三次咨询的时间，写在她失踪以后。' },
          { name: '匿名 5530', time: '11-03 20:46',
            text: '心理咨询中心的记录不是保密的吗？' },
          { name: '陈默', badge: '同班', time: '11-03 20:50',
            text: '所以她才害怕。她说有人能看到她没说过的话。' },
          { name: '陈默', badge: '同班', time: '11-03 20:54',
            text: '她失踪前一天，把笔记本撕了。只剩最后一页，上面写着一个日期：11月3日。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：你还好吗', mine: '你还好吗？最近别一个人待着。', tension: 0 },
          { label: '回复：预约记录能改吗', mine: '咨询记录，普通人有办法改吗？', tension: 1 }
        ]
      }
    ]
  },

  /* ---------------- 监控室 2 轮 ---------------- */
  camera: {
    key: 'camera', board: 'hot',
    lock: { requires: ['case'], step: 4 },
    title: '我在保卫处值班，那晚的监控日志有问题',
    desc: '匿名。只说我看过的东西，不猜。',
    replies: '633', views: '22,840',
    last: '阿哲：我现在不敢回宿舍。',
    chapters: [
      {
        floors: [
          { name: '阿哲', badge: '值班学生', time: '11-04 00:40', clues: ['c12'],
            text: '10月24日22:03到01:17，沿河六个探头同时离线。不是故障，是手动关闭。' },
          { name: '阿哲', badge: '值班学生', time: '11-04 00:43',
            text: '登录账号是教务处公用账号。密码全院老师都知道。' },
          { name: '匿名 7710', time: '11-04 00:49',
            text: '那不等于谁都能关？' },
          { name: '阿哲', badge: '值班学生', time: '11-04 00:53', clues: ['c20'],
            text: '那晚值班表上，签名栏是空的。但门禁显示有人刷卡进过监控室。' }
        ],
        img: 'assets/cctv.jpg',
        imgCap: '监控室屏幕墙。六格全黑，只有右下角一格还亮着。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：刷卡记录能查吗', mine: '那张刷卡记录还能查吗？', tension: 1 },
          { label: '回复：你在值班吗', mine: '那晚是你在值班吗？', tension: 2 }
        ]
      },
      {
        floors: [
          { name: '阿哲', badge: '值班学生', time: '11-04 01:02',
            text: '我查了。那张卡是临时卡，登记人姓名是「林琴」。' },
          { name: '匿名 2021', time: '11-04 01:08',
            text: '她不是失踪了吗？怎么可能去关监控？' },
          { name: '阿哲', badge: '值班学生', time: '11-04 01:12', clues: ['s8'],
            text: '更奇怪的是，你刚才回帖之后，日志里多了一条访问记录。账号是你的学号。' },
          { name: '阿哲', badge: '值班学生', time: '11-04 01:17',
            text: '我现在不敢回宿舍。你们谁也别再回这个帖了。' },
          { name: '系统', time: '11-04 01:19', system: true,
            text: '该帖已被设为只读。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：把你的账号密码改了', mine: '先去改密码，把能登的设备都退掉。', tension: 0 },
          { label: '回复：删日志的人知道你在这发帖', mine: '删日志的人，知道你在哪发帖。', tension: 2 }
        ]
      }
    ]
  },

  /* ---------------- 咨询中心 2 轮 ---------------- */
  counsel: {
    key: 'counsel', board: 'hot',
    lock: { requires: ['classmate'], step: 1 },
    title: '心理咨询中心三楼，晚上别一个人去',
    desc: '预约系统出过一次故障。有人看到了不该看到的记录。',
    replies: '302', views: '11,476',
    last: '系统：该帖已被设为只读。',
    chapters: [
      {
        floors: [
          { name: '周医生', badge: '咨询中心', time: '11-04 08:30', clues: ['c13'],
            text: '我是中心的值班助理，不是医生。有件事我想了很久。' },
          { name: '周医生', badge: '咨询中心', time: '11-04 08:33',
            text: '林琴预约过三次咨询。前两次正常，第三次的记录被改到了11月3日。' },
          { name: '匿名 2210', time: '11-04 08:40',
            text: '11月3日她已经失踪了。' },
          { name: '周医生', badge: '咨询中心', time: '11-04 08:44',
            text: '系统里显示「已完成」。咨询师签名是空的。' }
        ],
        img: 'assets/counsel.jpg',
        imgCap: '心理咨询中心三楼走廊。最里面那扇门，今晚没有锁。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：谁能改记录', mine: '除了咨询师，还有谁能改预约记录？', tension: 1 },
          { label: '回复：你为什么要发出来', mine: '你为什么要现在把这些发出来？', tension: 2 }
        ]
      },
      {
        floors: [
          { name: '周医生', badge: '咨询中心', time: '11-04 09:02', clues: ['s12'],
            text: '我查了操作日志。改记录的人，用的是你的账号。' },
          { name: '匿名 5530', time: '11-04 09:08',
            text: '这不可能。' },
          { name: '周医生', badge: '咨询中心', time: '11-04 09:11',
            text: '我也不信。所以我把截图删了。你们别再来问我。' },
          { name: '系统', time: '11-04 09:14', system: true,
            text: '该帖已被设为只读。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：把截图发我', mine: '把截图发我。我不会说是你给的。', tension: 2 },
          { label: '回复：你还好吗', mine: '你还好吗？先保护好自己。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 二手群 2 轮 ---------------- */
  market2: {
    key: 'market2', board: 'hot',
    lock: { requires: ['qmg'], step: 2 },
    title: '二手群那个卖旅行袋的，有人认识吗',
    desc: '不是广告。想问问他从哪收的货。',
    replies: '211', views: '8,932',
    last: '系统：楼主已关闭回复。',
    chapters: [
      {
        floors: [
          { name: '收废品老刘', badge: '本地人', time: '11-04 12:10', clues: ['c11'],
            text: '昨天有人来我这儿，一次买走六只旧旅行袋。现金，没还价。' },
          { name: '收废品老刘', badge: '本地人', time: '11-04 12:13',
            text: '都挑最旧的，越脏越好。我说洗干净再给他，他说不用。' },
          { name: '匿名 3377', time: '11-04 12:20',
            text: '六只？一个人拿得走吗。' },
          { name: '收废品老刘', badge: '本地人', time: '11-04 12:25', clues: ['r3'],
            text: '他开了辆面包车，没挂牌。' }
        ],
        img: 'assets/market_h.jpg',
        imgCap: '旧货市场角落。剩下的旅行袋堆在一起，绳子上还沾着水。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：他长什么样', mine: '那个人长什么样？', tension: 1 },
          { label: '回复：为什么不报警', mine: '都这样了，你为什么不报警？', tension: 2 }
        ]
      },
      {
        floors: [
          { name: '收废品老刘', badge: '本地人', time: '11-04 12:40',
            text: '戴口罩，说话很轻。左手虎口有一道旧疤。' },
          { name: '匿名 1203', time: '11-04 12:46',
            text: '这描述太普通了，满大街都是。' },
          { name: '收废品老刘', badge: '本地人', time: '11-04 12:50', clues: ['s10'],
            text: '还有一点。他走的时候问我，论坛上是不是有个总在回帖的学生。' },
          { name: '系统', time: '11-04 12:53', system: true,
            text: '楼主已关闭回复。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：你怎么回答的', mine: '你是怎么回答他的？', tension: 2 },
          { label: '回复：别告诉他任何事', mine: '别告诉任何人你在论坛上看到的事。', tension: 1 }
        ]
      }
    ]
  },

  /* ---------------- 对面的照片 2 轮 ---------------- */
  window: {
    key: 'window', board: 'ghost',
    lock: { requires: ['tree'], step: 1 },
    title: '【灵异】有人在拍我们宿舍楼',
    desc: '不是故事。照片是刚刚收到的。',
    replies: '1,042', views: '37,615',
    last: '系统：楼主上传的图片已被删除。',
    chapters: [
      {
        floors: [
          { name: '守桥人', badge: '楼主', time: '11-04 23:41',
            text: '我住4号楼。今晚有人在对面楼顶拍照，闪光灯闪了三下。' },
          { name: '守桥人', badge: '楼主', time: '11-04 23:43', clues: ['c15'],
            text: '然后我的私信里多了一张照片。拍的是我这层窗户。' },
          { name: '匿名 2021', time: '11-04 23:49',
            text: '谁拍的？' },
          { name: '守桥人', badge: '楼主', time: '11-04 23:52',
            text: '照片里，我站在窗边。可我那时候在洗澡。' }
        ],
        img: 'assets/window_h.jpg',
        imgCap: '照片里的窗户，和你宿舍的朝向一样。拍摄时间：今天 23:41。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：照片的拍摄角度在哪', mine: '这个角度，是从哪栋楼拍的？', tension: 2 },
          { label: '回复：可能是恶作剧', mine: '可能是谁恶作剧，别自己吓自己。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '守桥人', badge: '楼主', time: '11-05 00:02',
            text: '我放大了照片。玻璃反光里有个人，举着手机。' },
          { name: '匿名 5530', time: '11-05 00:07',
            text: '那不是你自己吗？' },
          { name: '守桥人', badge: '楼主', time: '11-05 00:10', clues: ['s8'],
            text: '穿的衣服不一样。而且……他拿的手机，和我的一样。' },
          { name: '守桥人', badge: '楼主', time: '11-05 00:13',
            text: '那张照片的拍摄者，好像就站在我房间里。' },
          { name: '系统', time: '11-05 00:15', system: true,
            text: '楼主上传的图片已被删除。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：你现在安全吗', mine: '你现在安全吗？先去人多的地方。', tension: 0 },
          { label: '回复：那个人在楼里', mine: '拍照片的人，可能就在这栋楼里。', tension: 2 }
        ]
      }
    ]
  },

  /* ---------------- 凌晨语音 2 轮 ---------------- */
  voice: {
    key: 'voice', board: 'ghost',
    lock: { requires: ['window'], step: 1 },
    title: '凌晨2:14，有人在我录音里说话',
    desc: '47秒。戴耳机听。不要外放。',
    replies: '1,876', views: '52,401',
    last: '系统：该帖已被删除。',
    chapters: [
      {
        floors: [
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:14',
            text: '我睡觉习惯开录音。昨晚录到47秒的杂音。' },
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:16', clues: ['c16'],
            text: '里面有拖拽声，还有一句很轻的「她在看」。' },
          { name: '匿名 2021', time: '11-05 02:22', clues: ['r15'],
            text: '听不清，像风。不过我想起来，那晚河对岸有盏灯一直亮着。' },
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:26',
            text: '我把音量拉满了。最后三秒，有人在叫我的名字。' }
        ],
        img: 'assets/bridge_h.jpg',
        imgCap: '录音里的背景声，像老桥下面的水。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：你住哪栋楼', mine: '你住哪栋楼？录音里能听见楼道声吗？', tension: 1 },
          { label: '回复：报警吧', mine: '别听了，直接报警。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:40',
            text: '我报警了。警察来之前，录音文件自己删了。' },
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:43',
            text: '但云端还有一份。我听了第十七遍，发现结尾还有一句。' },
          { name: '匿名 2021', time: '11-05 02:47',
            text: '什么？' },
          { name: '匿名 0714', badge: '新注册', time: '11-05 02:50',
            text: '「下一个是你。」' },
          { name: '系统', time: '11-05 02:52', system: true,
            text: '该帖已被删除。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：把云端备份发我', mine: '把云端备份发我，我帮你听。', tension: 2 },
          { label: '回复：别再听了', mine: '别再听那个录音了。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 课桌里的信 2 轮 ---------------- */
  letter: {
    key: 'letter', board: 'tree',
    lock: { requires: ['counsel'], step: 1 },
    title: '树洞：我在课桌里捡到一封信',
    desc: '没有署名。字迹很轻。看完请放回去。',
    replies: '88', views: '2,704',
    last: '系统：楼主已注销。',
    chapters: [
      {
        floors: [
          { name: '匿名', badge: '楼主', time: '11-05 10:02',
            text: '信藏在最里面那张课桌的桌肚里。信纸折了三折。' },
          { name: '匿名', badge: '楼主', time: '11-05 10:04', clues: ['c14'],
            text: '「如果你看到这封信，说明我又去了河边。别来找我。」' },
          { name: '匿名', badge: '楼主', time: '11-05 10:06',
            text: '落款是「琴」。日期是10月24日。' },
          { name: '匿名 4471', time: '11-05 10:12',
            text: '你确定不是谁抄的歌词？' }
        ],
        img: 'assets/letter.jpg',
        imgCap: '信纸上的字很轻，像怕被人听见。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：信里还写了什么', mine: '信里还写了别的吗？', tension: 1 },
          { label: '回复：应该交给警方', mine: '这封信应该交给警方，别放在课桌里了。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名', badge: '楼主', time: '11-05 10:30',
            text: '后面还有一段。「他们不是在找人。他们在找下一个人。」' },
          { name: '匿名', badge: '楼主', time: '11-05 10:32',
            text: '最后一行被撕掉了。只剩一个「你」字。' },
          { name: '匿名 2210', time: '11-05 10:38',
            text: '「你」是收信人？' },
          { name: '匿名', badge: '楼主', time: '11-05 10:41', clues: ['s13'],
            text: '不知道。但我看完信以后，桌肚里多了一张纸条。上面写着：别回头。' },
          { name: '系统', time: '11-05 10:43', system: true,
            text: '楼主已注销。' }
        ],
        choices: [
          { label: '收起帖子', mine: null, goHub: true },
          { label: '回复：纸条上写了什么', mine: '那张纸条上，还写了什么？', tension: 2 },
          { label: '回复：把信交给辅导员', mine: '把信交给辅导员吧，别自己留着。', tension: 0 }
        ]
      }
    ]
  },

  /* ---------------- 恶搞帖 2 轮（主帖读完后出现） ---------------- */
  prank: {
    key: 'prank', board: 'tree', secret: true,
    lock: { requires: ['case'], step: 8 },
    title: '凶手就在这个论坛里',
    desc: '新注册账号。内容仅一条。',
    replies: '442', views: '9,016',
    last: '该账号已注销。',
    img: 'assets/prank_2.jpg',
    chapters: [
      {
        floors: [
          { name: '匿名 0000', badge: '楼主', time: '11-03 00:00', clues: ['r11'],
            text: '凶手就在这个论坛里。你们每一条回复，他都在看。' },
          { name: '匿名 0000', badge: '楼主', time: '11-03 00:01', text: '包括现在。' },
          { name: '匿名 2021', time: '11-03 00:04', text: '楼上神经病吧。' }
        ],
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：你是谁', mine: '你是谁？说清楚。', tension: 1 },
          { label: '回复：已举报', mine: '已举报，等封号。', tension: 0 }
        ]
      },
      {
        floors: [
          { name: '匿名 0000', badge: '楼主', time: '11-03 00:06',
            text: '开玩笑的。别当真。' },
          { name: '匿名 0000', badge: '楼主', time: '11-03 00:07',
            text: '不过你们想过没有——最先发现的人，为什么偏偏那个时间，在那个地方？' },
          { name: '匿名 2021', time: '11-03 00:09', text: '你到底想说什么？' },
          { name: '系统', time: '11-03 00:11', system: true,
            text: '该账号已注销。帖子被设为只读。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：这种玩笑一点也不好玩', mine: '这种玩笑一点也不好玩。', tension: 1 },
          { label: '回复：你在暗示保洁？', mine: '你是在暗示保洁阿姨？', tension: 2 }
        ]
      }
    ]
  },

  /* ---------------- 最后一帖 2 轮 ---------------- */
  final: {
    key: 'final', board: 'tree', secret: true,
    lock: { requires: ['prank', 'voice', 'letter'], step: 2 },
    title: '【最后一帖】名单',
    desc: '本帖没有正文。只有一张图。',
    replies: '0', views: '1',
    last: '该账号不存在。',
    chapters: [
      {
        floors: [
          { name: '匿名 0000', badge: '楼主', time: '今天 03:14',
            text: '最后一条。' },
          { name: '匿名 0000', badge: '楼主', time: '今天 03:14', clues: ['c17'],
            text: '名单。' },
          { name: '匿名 0000', badge: '楼主', time: '今天 03:15', clues: ['s10'],
            text: '名单上的人，都回过我的帖子。' },
          { name: '匿名 2021', time: '今天 03:16',
            text: '你想干什么？' },
          { name: '匿名 0000', badge: '楼主', time: '今天 03:17',
            text: '不想干什么。只是确认一下，谁在认真看。' }
        ],
        img: 'assets/list.jpg',
        imgCap: '一张手写名单。最后一个ID是你的。墨迹还没干。',
        choices: [
          { label: '继续往下翻', mine: null },
          { label: '回复：你到底是谁', mine: '你到底是谁？', tension: 2 },
          { label: '回复：删帖，报警', mine: '我已经截图了。删帖也没用。', tension: 1 }
        ]
      },
      {
        floors: [
          { name: '匿名 0000', badge: '楼主', time: '今天 03:20', clues: ['s12'],
            text: '你昨晚03:14发过一条回复。你记得吗？' },
          { name: '匿名 0000', badge: '楼主', time: '今天 03:20',
            text: '那条回复写的是：「我会替你把故事写完。」' },
          { name: '匿名 0000', badge: '楼主', time: '今天 03:21',
            text: '不是你写的。但用的是你的账号。' },
          { name: '系统', time: '今天 03:22', system: true,
            text: '帖子已锁定。该账号不存在。' }
        ],
        choices: [
          { label: '收起帖子，回到论坛首页', mine: null, goHub: true },
          { label: '回复：我没有发过', mine: '我没有发过那句话。', tension: 2 },
          { label: '回复：你在替谁说话', mine: '你是在替谁说话？', tension: 1 }
        ]
      }
    ]
  }
};

const THREAD_ORDER = [
  'case', 'news', 'quarrel', 'dorm', 'qmg', 'tree', 'river',
  'missing', 'classmate', 'camera', 'counsel', 'market2',
  'window', 'voice', 'letter', 'prank', 'final'
];

/* 走访：5 个地点，各 1 轮 */
const VISITS = {
  qmg: {
    name: '青穆巷',
    sub: '牛羊肉聚居街区 · 拆迁中',
    img: 'assets/qmg_h.jpg',
    lines: [
      '巷口的卷帘门有一半刷了红漆的「拆」字。',
      '地上是湿的，牛油混着水，踩上去发黏。',
      '三米外就是公共排水沟。格栅上挂着一层白花花的碎屑。',
      '墙上还贴着拆迁公告，最后期限是11月15日。',
      '你把口罩往上拉了拉。'
    ],
    clues: [['c8', 2], ['c7', 3]],
    photos: [
      { src: 'assets/qmg_2.jpg', cap: '你按下快门时，巷子最深处好像有个人一直站着。放大后，那里只剩一扇关着的门。' },
      { src: 'assets/qmg_3.jpg', cap: '排水沟的格栅下面，反光里多出一个不属于你的影子。' }
    ],
    final: {
      kind: 'person',
      img: 'assets/qmg_2.jpg',
      text: '收废品的老头从巷口探进半个身子：「找谁？」你张了张嘴，什么也没说，转身走了。'
    },
    tension: 0
  },
  dorm: {
    name: '14栋 · 26级女生宿舍楼',
    sub: '林琴生前住处 · 门禁已恢复',
    img: 'assets/dorm.jpg',
    lines: [
      '宿管在登记本上划掉一个名字，笔尖顿了顿。',
      '林琴的床位已经空了。桌上留着一台被收走电源线的电锅。',
      '同层有人说，查寝那晚十一点多，楼道尽头有人在哭。',
      '窗户对着操场，风把晾衣绳上的衣服吹得笔直。'
    ],
    clues: [['c1', 1], ['r4', 2]],
    photos: [
      { src: 'assets/dorm_2_h.jpg', cap: '你举着手机照亮楼梯拐角。闪光灯亮起的那一瞬，暗处有一张脸正对着镜头。' },
      { src: 'assets/dorm_3.jpg', cap: '门禁读卡器上贴着一张便签，上面的字迹和你的一模一样。' }
    ],
    final: {
      kind: 'ghost',
      img: 'assets/dorm_2_h.jpg',
      text: '走廊的声控灯一盏接一盏地灭过来，最后一盏就在你身后。你几乎是跑下楼的。'
    },
    tension: 1
  },
  river: {
    name: '滨河路东段',
    sub: '发现尸块的沿河路段',
    img: 'assets/river.jpg',
    lines: [
      '警戒线还没撤，被雨泡得发白。',
      '冬青丛被压倒了一小片，草叶上还有没干的水。',
      '保洁的三轮车停在路边，车斗里有一只老年机。',
      '你听见自己的心跳。'
    ],
    clues: [['c5', 1], ['c6', 2]],
    photos: [
      { src: 'assets/river_2_h.jpg', cap: '桥墩的阴影里有一个没有动的轮廓。你连着拍了两张，第二张里，它离镜头近了一点。' }
    ],
    final: {
      kind: 'ghost',
      img: 'assets/river_2_h.jpg',
      text: '河面倒影里那张脸慢慢抬起来看向你。你后退一步，再抬头，岸上什么也没有。'
    },
    tension: 2
  },
  counsel: {
    name: '心理咨询中心',
    sub: '三楼 · 预约系统故障后',
    img: 'assets/counsel.jpg',
    lock: { requires: ['classmate'], step: 1 },
    lines: [
      '三楼的灯只开了一半，走廊尽头有一扇门虚掩着。',
      '门上挂着一块预约板，11月3日那一格被黑笔涂掉了。',
      '值班室没有人。电脑屏幕还亮着，停留在预约列表。',
      '你看见林琴的名字，后面跟着一个你熟悉的账号。'
    ],
    clues: [['c13', 1]],
    photos: [
      { src: 'assets/counsel_2_h.jpg', cap: '虚掩的门后有人贴着门缝看你。你退出去时，门轴上没有发出一点声音。' }
    ],
    final: {
      kind: 'person',
      img: 'assets/counsel_2_h.jpg',
      text: '值班老师突然推门进来：「同学，这里不能进。」你被请了出去，门在身后合上。'
    },
    tension: 2
  },
  cctv: {
    name: '保卫处监控室',
    sub: '值班室 · 凌晨',
    img: 'assets/cctv.jpg',
    lock: { requires: ['camera'], step: 1 },
    lines: [
      '监控室的门没锁。值班椅上搭着一件外套。',
      '屏幕墙上，沿河的六个画面全是黑的。',
      '值班表挂在墙上，10月24日那一栏是空的。',
      '桌角有一张临时门禁卡，背面用铅笔写着一个名字。'
    ],
    clues: [['c20', 1], ['c12', 2]],
    photos: [
      { src: 'assets/cctv_2_h.jpg', cap: '最角落那块屏幕没有黑。画面里是一个监控室，镜头前站着的人，穿着你今天穿的衣服。' }
    ],
    final: {
      kind: 'ghost',
      img: 'assets/cctv_2_h.jpg',
      text: '所有黑着的屏幕同时亮起，画面里都是你。你伸手去关灯，灯没有反应。你退了出去。'
    },
    tension: 2
  }
};

/* 结局：没有正确与错误 */
const ENDINGS = {
  cleaner: {
    kind: '猜想提交 · 保洁理论',
    title: '保洁灯下黑',
    quote: '「第一个看见的人，也许不是最后一个知道的。」',
    body: [
      '你把关于保洁的线索排在最前面：那通47秒的报警电话，那部没有实名登记的老年机，还有她绕开的那段路。',
      '一个每天扫那条街的人，知道哪一段没有灯，知道几点没有人。',
      '你在推理的末尾写下：她不是在发现现场，她是在确认现场。',
      '但这只是你的写法。警方从未把她列为首要嫌疑人，也没有任何一条证据能把她留在河边。',
      '你把文档保存，关了灯。窗外有人在扫地，声音一直持续到天亮。'
    ]
  },
  merchant: {
    kind: '猜想提交 · 商户屠夫理论',
    title: '商户作案猜想',
    quote: '「顺着骨缝下刀的人，知道自己在做什么。」',
    body: [
      '你把青穆巷的线索串在一起：86元的生鲜小票，平整得不像话的切面，排水沟里的骨屑，还有那条被反复冲洗的巷子。',
      '一个会剔骨的人，一个在拆迁前夜还在开店的商户，一个看着林琴拎着肉走进夜色的人。',
      '你在推理的末尾写下：她退的不是肉，是一条回不去的路。',
      '但这条巷子里会剔骨的人有几十个，拆迁前夜离开的商户有上百家。',
      '你写下的每一个名字，都只是你选择相信的那一个。'
    ]
  },
  watcher: {
    kind: '猜想提交 · 被观察者理论',
    title: '被写进名单的人',
    quote: '「你以为你在看帖子。帖子也在看你。」',
    body: [
      '你把那些不像线索的线索放在一起：窗户里的照片、47秒的录音、名单最后一行，还有凌晨三点十四分那条不是你发的回复。',
      '它们不指向任何一个人，只指向一个位置——你坐着的这个位置。',
      '你终于明白，论坛里那些帖子不是在等你破案。它们在等你开口。你每回复一句，名单就往下写一行。',
      '你删掉推理稿，关掉页面。手机在桌上震了一下。',
      '新消息来自你自己的账号：「写完了吗？」'
    ]
  },
  open: {
    kind: '猜想提交 · 无指向开放式',
    title: '开放式悬案',
    quote: '「所有线索都指向不同的方向。也许这正是它本来的样子。」',
    body: [
      '你把线索摊开：传闻与物证互相打架，时间线对不上，动机一个比一个勉强。',
      '你试着写下一个名字，又划掉；再写一个，再划掉。',
      '最后你只留下一句话：有人知道那天晚上发生了什么，但那个人不在这份文档里。',
      '论坛第二天又多了三百层回复，没有一层能说服另一层。',
      '你关掉页面。案子还在那里，像河面上没有散开的雾。'
    ]
  },
  quit: {
    kind: '未提交推理',
    title: '中途放弃探索',
    quote: '「你关掉了页面。第二天，帖子还在更新。」',
    body: [
      '你把收集到的线索留在备忘录里，没有写下一个字。',
      '也许再过几天，警方会发布通报；也许不会。',
      '论坛里的人会继续争吵，继续编造，继续在深夜里互相惊吓。',
      '你退出登录，把手机扣在桌上。',
      '南郊的雨还在下。河边的警戒线，没有人去收。'
    ]
  }
};

const ENDING_ORDER = ['cleaner', 'merchant', 'watcher', 'open'];
