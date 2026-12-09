/* 《寂》 · 交互层 v2
   白底校园论坛 · 只浏览同学发帖，不与当事人对话
   全部人物、地点、案件为架空虚构。 */
(function () {
  'use strict';

  var KEY = 'jiliao_save_v2';
  var LEGACY_KEY = 'jiliao_save_v1';
  var TOTAL_CLUES = Object.keys(CLUES).length;
  var TOTAL_ROUNDS = (function () {
    var n = Object.keys(VISITS).length;
    Object.keys(THREADS).forEach(function (k) { n += THREADS[k].chapters.length; });
    return n;
  })();

  var phone = document.getElementById('phone');
  var screenEl = document.getElementById('screen');
  var appbar = document.getElementById('appbar');
  var backBtn = document.getElementById('backBtn');
  var appTitle = document.getElementById('appTitle');
  var appSub = document.getElementById('appSub');
  var view = document.getElementById('view');
  var actionbar = document.getElementById('actionbar');
  var newsLayer = document.getElementById('newsLayer');
  var newsScroll = document.getElementById('newsScroll');
  var modalLayer = document.getElementById('modalLayer');
  var modalBox = document.getElementById('modalBox');
  var toastWrap = document.getElementById('toastWrap');
  var tabbar = document.getElementById('tabbar');
  var tabMsgBadge = document.getElementById('tabMsgBadge');
  var fab = document.getElementById('fab');
  var mineFrom = 'hub';
  var threadFrom = 'hub';
  var visitFrom = 'hub';
  var reasonFrom = 'hub';
  var visitStep = 0;
  var visitPhase = 'walk';
  var visitScareEl = null;
  var verdictScareEl = null;
  var tapeTimers = [];
  var tapePostKey = null;
  var scrollPos = {};

  /* ---------------- 状态 ---------------- */
  function blankThreads() {
    var o = {};
    THREAD_ORDER.forEach(function (k) { o[k] = 0; });
    return o;
  }
  function blankPicks() {
    var o = {};
    THREAD_ORDER.forEach(function (k) { o[k] = []; });
    return o;
  }
  function blankDone() {
    var o = {};
    THREAD_ORDER.forEach(function (k) { o[k] = false; });
    return o;
  }
  function blankVisits() {
    var o = {};
    Object.keys(VISITS).forEach(function (k) { o[k] = false; });
    return o;
  }

  function defaultState() {
    return {
      v: 2,
      started: false,
      scene: 'hub',
      round: 0,
      clues: [],
      tension: 0,
      shield: false,
      muted: false,
      threads: blankThreads(),
      threadAct: {},
      tapeSeen: false,
      picks: blankPicks(),
      done: blankDone(),
      evidenceSeen: false,
      images: {},
      visits: blankVisits(),
      currentThread: 'case',
      currentVisit: 'qmg',
      currentDm: 'case',
      dms: {},
      boardFilter: 'all',
      seenThreads: {},
      draft: { clues: [], text: '' },
      ending: null,
      endingFrom: null,
      verdict: null,
      verdictFirst: null,
      exhaustedShown: false,
      memoFilter: 'all'
    };
  }

  var state = defaultState();

  function loadState() {
    try {
      localStorage.removeItem(LEGACY_KEY);
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || saved.v !== 2) return;
      var d = defaultState();
      Object.keys(d).forEach(function (k) {
        if (saved[k] !== undefined) d[k] = saved[k];
      });
      ['threads', 'threadAct', 'picks', 'done', 'visits', 'draft', 'dms', 'seenThreads'].forEach(function (k) {
        if (!saved[k] || typeof saved[k] !== 'object') d[k] = defaultState()[k];
      });
      state = d;
      state.shield = false;
      if (['b1', 'd1', 'b2', 'd2', 'ask'].indexOf(state.verdict) < 0) state.verdict = null;
      if (state.verdictFirst !== 'merchant') state.verdictFirst = 'cleaner';
      THREAD_ORDER.forEach(function (k) {
        if (typeof state.threads[k] !== 'number') state.threads[k] = 0;
        if (!Array.isArray(state.picks[k])) state.picks[k] = [];
        if (typeof state.done[k] !== 'boolean') state.done[k] = false;
      });
      Object.keys(VISITS).forEach(function (k) {
        if (typeof state.visits[k] !== 'boolean') state.visits[k] = false;
      });
      if (!state.images || typeof state.images !== 'object') state.images = {};
      if (!Array.isArray(state.clues)) state.clues = [];
      if (!Array.isArray(state.draft.clues)) state.draft.clues = [];
      state.clues = state.clues.filter(function (id) { return !!CLUES[id]; });
      state.draft.clues = state.draft.clues.filter(function (id) {
        return !!CLUES[id] && state.clues.indexOf(id) > -1;
      });
    } catch (e) {
      state = defaultState();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------------- 工具 ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function tier(n) { return n <= 5 ? 'calm' : (n <= 11 ? 'uneasy' : 'tense'); }

  function toast(text, kind) {
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = text;
    toastWrap.appendChild(t);
    setTimeout(function () {
      t.classList.add('out');
      setTimeout(function () { t.remove(); }, 320);
    }, 2000);
    if (toastWrap.children.length > 3) toastWrap.firstElementChild.remove();
  }

  /* ---------------- 声音（合成，无外部资源） ---------------- */
  var actx = null, ambGain = null, ambOsc = [], ambientOn = false;

  function audioCtx() {
    if (state.muted) return null;
    if (!actx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }

  function startAmbient() {
    if (state.muted || ambientOn) return;
    var ctx = audioCtx();
    if (!ctx) return;
    ambGain = ctx.createGain();
    ambGain.gain.value = 0;
    ambGain.connect(ctx.destination);
    var o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = 57.5;
    var o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = 86.7;
    var g2 = ctx.createGain(); g2.gain.value = 0.32;
    o1.connect(ambGain); o2.connect(g2); g2.connect(ambGain);
    var ns = ctx.createBufferSource();
    ns.buffer = noiseBuffer(ctx);
    ns.loop = true;
    var nlp = ctx.createBiquadFilter(); nlp.type = 'lowpass'; nlp.frequency.value = 260;
    var ng = ctx.createGain(); ng.gain.value = 0.5;
    ns.connect(nlp); nlp.connect(ng); ng.connect(ambGain);
    o1.start(); o2.start(); ns.start();
    try { ambGain.gain.linearRampToValueAtTime(0.018, ctx.currentTime + 4); } catch (e) {}
    ambOsc = [o1, o2, ns];
    ambientOn = true;
  }

  function stopAmbient() {
    if (!ambientOn || !actx) return;
    var nodes = ambOsc.slice();
    try { ambGain.gain.linearRampToValueAtTime(0, actx.currentTime + 0.5); } catch (e) {}
    setTimeout(function () {
      nodes.forEach(function (o) { try { o.stop(); } catch (e) {} });
    }, 600);
    ambOsc = [];
    ambientOn = false;
  }

  /* 连续心跳：n 次，越跳越快、越跳越重 */
  function heartbeat(n) {
    var ctx = audioCtx();
    if (!ctx) return;
    if (n === true || n == null) n = 1;
    var t0 = ctx.currentTime + 0.02;
    for (var i = 0; i < n; i++) {
      var gap = Math.max(0.62, 1.02 - i * 0.07);
      var peak = Math.min(0.42, 0.26 + i * 0.03);
      [[0, 56, peak], [0.26, 45, peak * 0.72], [0.52, 52, peak * 0.38]].forEach(function (p) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(p[1], t0 + p[0]);
        o.frequency.exponentialRampToValueAtTime(p[1] * 0.72, t0 + p[0] + 0.2);
        g.gain.setValueAtTime(0.0001, t0 + p[0]);
        g.gain.linearRampToValueAtTime(p[2], t0 + p[0] + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + p[0] + 0.26);
        o.connect(g); g.connect(ctx.destination);
        o.start(t0 + p[0]); o.stop(t0 + p[0] + 0.3);
      });
      t0 += gap;
    }
  }

  function chime() {
    var ctx = audioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    [392, 523.25, 659.25].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.18);
      g.gain.linearRampToValueAtTime(0.05, t + i * 0.18 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.18 + 1.6);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + i * 0.18); o.stop(t + i * 0.18 + 1.7);
    });
  }

  /* 雪花噪声：模糊、低沉的白噪，模拟坏掉的监控与故障设备 */
  var noiseBuf = null;
  function noiseBuffer(ctx) {
    if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
    var len = Math.floor(ctx.sampleRate * 1.5);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noiseBuf = buf;
    return buf;
  }

  function staticNoise(dur, vol, cutoff) {
    var ctx = audioCtx();
    if (!ctx) return;
    dur = dur || 0.4; vol = vol || 0.05; cutoff = cutoff || 1200;
    var t = ctx.currentTime;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cutoff;
    var g = ctx.createGain();
    var atk = Math.min(0.06, dur * 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(atk + 0.03, dur));
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + dur + 0.06);
  }

  /* 电脑故障：短促爆音加断续电流 */
  function glitchBurst() {
    var ctx = audioCtx();
    if (!ctx) return;
    staticNoise(0.22, 0.15, 5200);
    var t = ctx.currentTime;
    for (var i = 0; i < 5; i++) {
      var tt = t + 0.04 + i * 0.055;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(1800 - i * 260, tt);
      g.gain.setValueAtTime(0.0001, tt);
      g.gain.linearRampToValueAtTime(0.05, tt + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.045);
      o.connect(g); g.connect(ctx.destination);
      o.start(tt); o.stop(tt + 0.05);
    }
  }

  /* 低沉嗡鸣：结局页、录像底噪 */
  function lowDrone(dur, vol) {
    var ctx = audioCtx();
    if (!ctx) return;
    dur = dur || 6; vol = vol || 0.05;
    var t = ctx.currentTime;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 1.6);
    g.gain.setValueAtTime(vol, t + Math.max(1.7, dur - 2.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(ctx.destination);
    [41.2, 41.9, 61.7].forEach(function (f, i) {
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      og.gain.value = i === 2 ? 0.28 : 1;
      o.connect(og); og.connect(g);
      o.start(t); o.stop(t + dur + 0.1);
    });
    staticNoise(dur * 0.9, vol * 0.2, 320);
  }

  /* 极轻的收讯声：消息一条条弹出来时 */
  function msgTick() {
    staticNoise(0.07, 0.022, 2400);
  }

  /* ---------------- 压力 ---------------- */
  function applyTension() {
    phone.dataset.tension = tier(state.tension);
  }

  function bumpTension(n) {
    if (!n || n <= 0) return;
    var before = tier(state.tension);
    state.tension += n;
    var after = tier(state.tension);
    applyTension();
    save();
    if (n >= 2) heartbeat(3);
    if (after !== before) {
      if (after === 'uneasy') {
        toast('你开始反复刷新同一个页面。');
        staticNoise(0.45, 0.03, 700);
      }
      if (after === 'tense') {
        toast('你数了数，自己已经握着手机坐了四十分钟。');
        heartbeat(5);
        staticNoise(0.9, 0.045, 500);
      }
    }
  }

  /* ---------------- 线索 ---------------- */
  function hasClue(id) { return state.clues.indexOf(id) > -1; }

  function collectClue(id, silent) {
    if (!CLUES[id]) return false;
    if (hasClue(id)) {
      if (!silent) toast('该线索已经收集');
      return false;
    }
    state.clues.push(id);
    save();
    updateBadges();
    if (!silent) toast('已存入备忘录 · ' + CLUES[id].name, 'got');
    return true;
  }

  function collectMany(ids, node) {
    var fresh = ids.filter(function (id) { return CLUES[id] && !hasClue(id); });
    ids.forEach(function (id) { collectClue(id, true); });
    if (fresh.length) {
      toast('已存入备忘录 · ' + fresh.map(function (id) { return CLUES[id].name; }).join('、'), 'got');
    } else {
      toast('该线索已经收集');
    }
    if (node) node.classList.add('got');
  }

  function updateBadges() {
    var unread = 0;
    Object.keys(state.dms || {}).forEach(function (k) {
      if (state.dms[k] && !state.dms[k].read) unread += 1;
    });
    if (tabMsgBadge) {
      tabMsgBadge.textContent = unread;
      tabMsgBadge.style.display = unread ? 'block' : 'none';
    }
  }

  function clueSpan(text, ids, extraCls) {
    var cls = 'clue-mark' + (ids.every(hasClue) ? ' got' : '') + (extraCls ? ' ' + extraCls : '');
    return '<span class="' + cls + '" data-clues="' + ids.join(',') + '">' + esc(text) + '</span>';
  }

  /* ---------------- 弹窗 ---------------- */
  function showModal(html) {
    modalBox.innerHTML = html;
    modalLayer.classList.add('show');
  }
  function closeModal() { modalLayer.classList.remove('show'); }

  function showWarning() {
    showModal(
      '<div class="modal-body">' +
        '<h3>虚构声明与内容提示</h3>' +
        '<p>本作人物、地点、案件<strong>全部为架空虚构</strong>，与现实事件无关。</p>' +
        '<p>部分内容含心理惊悚、打码的血腥暗示与恐吓信息，可能引起不适。请自行判断是否继续。</p>' +
        '<p class="warn-line" style="margin-top:10px;">所有结局都只是你的个人推理，本案没有标准答案。</p>' +
      '</div>' +
      '<div class="modal-ops">' +
        '<button class="act primary" data-act="enter-bbs">进入校园论坛</button>' +
        '<button class="act" data-act="back-to-news">再看看报纸</button>' +
      '</div>'
    );
  }

  /* ---------------- 顶栏 / 主题 ---------------- */
  function updateChrome() {
    var scene = state.scene;
    var lightScene = (scene === 'hub' || scene === 'thread' || scene === 'reason' || scene === 'mine' || scene === 'messages' || scene === 'dm' || scene === 'diary' || scene === 'verdict');
    screenEl.classList.toggle('theme-light', lightScene);
    appbar.hidden = (scene === 'hub' || scene === 'mine' || scene === 'messages' || scene === 'diary' || scene === 'ending' || scene === 'video');
    backBtn.hidden = (scene === 'hub' || scene === 'diary' || scene === 'ending' || scene === 'video');
    var showTabs = (scene === 'hub' || scene === 'mine' || scene === 'messages' || scene === 'diary');
    tabbar.hidden = !showTabs;
    fab.hidden = scene !== 'hub';
    if (showTabs) {
      var tabKey = scene === 'mine' ? 'mine' : (scene === 'messages' ? 'msg' : (scene === 'diary' ? 'diary' : 'market'));
      Array.prototype.forEach.call(tabbar.querySelectorAll('.tab-item'), function (b) {
        b.classList.toggle('on', b.dataset.tab === tabKey);
      });
    }
    if (scene === 'hub') {
      appTitle.textContent = '南郊学院论坛';
      appSub.textContent = '在线 ' + online() + ' 人　·　今日发帖 3,481';
    } else if (scene === 'thread') {
      var t = THREADS[state.currentThread];
      appTitle.textContent = BOARDS[t.board].name;
      appSub.textContent = '帖子　·　' + t.replies + ' 条回复';
    } else if (scene === 'visit') {
      var v = VISITS[state.currentVisit];
      appTitle.textContent = '外出走访';
      appSub.textContent = v.name + '　·　' + v.sub;
    } else if (scene === 'reason') {
      appTitle.textContent = '撰写推理';
      appSub.textContent = '最多 8 条线索　·　没有标准答案';
    } else if (scene === 'dm') {
      var dm = DM_SCRIPTS[state.currentDm];
      appTitle.textContent = dm ? dm.name : '私信';
      appSub.textContent = '私信　·　只有你们两人可见';
    } else if (scene === 'verdict') {
      appTitle.textContent = '未知账号';
      appSub.textContent = '无法查看对方资料　·　消息阅后即焚';
    } else if (scene === 'diary') {
      appTitle.textContent = '走访日记';
      appSub.textContent = '只写自己去过的地方';
    } else if (scene === 'video') {
      appTitle.textContent = '恢复的录像';
      appSub.textContent = '滨河路东段 · CAM 04 · 23:47';
    }
    updateBadges();
  }

  function online() { return 960 + (TOTAL_ROUNDS - Math.min(state.round, TOTAL_ROUNDS)) * 17; }

  function setActions(items) {
    actionbar.innerHTML = items.map(function (it) {
      var attrs = '';
      if (it.data) {
        attrs = Object.keys(it.data).map(function (k) {
          return 'data-' + k + '="' + esc(it.data[k]) + '"';
        }).join(' ');
      }
      return '<button class="act ' + (it.cls || '') + '" data-act="' + it.act + '"' + (attrs ? ' ' + attrs : '') +
        (it.disabled ? ' disabled' : '') + '>' + esc(it.label) + '</button>';
    }).join('');
    actionbar.hidden = items.length === 0;
  }

  /* ---------------- 首页（校园集市信息流） ---------------- */
  var BOARD_FILTERS = [
    { key: 'all', name: '最新' },
    { key: 'hot', name: '校园热点' }
  ];

  var THREAD_META = {
    case:      { author: '版主·夜巡', badge: '版主', time: '11-06 09:14', ava: '夜' },
    tape:      { author: '匿名 0917', badge: '监控室', time: '11-06 23:47', ava: '匿' },
    news:      { author: '南郊晚报·程', badge: '媒体', time: '11-06 08:50', ava: '报' },
    dorm:      { author: '匿名 3321', badge: '本科生', time: '11-02 21:10', ava: '匿' },
    quarrel:   { author: '匿名 2044', badge: '同层', time: '11-02 22:05', ava: '匿' },
    qmg:       { author: '吃货老张', badge: '本地人', time: '11-06 12:02', ava: '张' },
    tree:      { author: '匿名', badge: '树洞', time: '11-04 21:12', ava: '洞' },
    river:     { author: '夜航船', badge: '灵异版', time: '11-06 15:31', ava: '船' },
    missing:   { author: '小满', badge: '室友', time: '11-04 18:20', ava: '满' },
    classmate: { author: '陈默', badge: '同班', time: '11-04 20:10', ava: '默' },
    camera:    { author: '阿哲', badge: '值班学生', time: '11-04 20:40', ava: '哲' },
    counsel:   { author: '周医生', badge: '咨询中心', time: '11-04 20:30', ava: '周' },
    market2:   { author: '收废品老刘', badge: '本地人', time: '11-06 12:10', ava: '刘' },
    romance:   { author: '匿名 5502', badge: '本科生', time: '11-06 10:31', ava: '匿' },
    proxy:     { author: '匿名 6011', badge: '本科生', time: '11-06 07:48', ava: '匿' },
    idle:      { author: '匿名 4022', badge: '本科生', time: '11-05 20:12', ava: '匿' },
    delivery:  { author: '匿名 8830', badge: '本科生', time: '11-05 12:40', ava: '匿' },
    window:    { author: '守桥人', badge: '灵异版', time: '11-06 23:41', ava: '桥' },
    voice:     { author: '匿名 0714', badge: '新注册', time: '11-07 02:14', ava: '7' },
    letter:    { author: '匿名', badge: '树洞', time: '11-07 10:02', ava: '信' },
    prank:     { author: '匿名 0000', badge: '新注册', time: '11-07 00:00', ava: '0' },
    final:     { author: '匿名 0000', badge: '该账号不存在', time: '今天 03:14', ava: '0' }
  };

  /* 故事线解锁：前置帖子读到第几轮 */
  function threadLocked(k) {
    var t = THREADS[k];
    if (!t || !t.lock) return false;
    var l = t.lock;
    var reqs = Array.isArray(l.requires) ? l.requires : [l.requires];
    var steps = Array.isArray(l.step) ? l.step : [l.step || 1];
    for (var i = 0; i < reqs.length; i++) {
      var r = reqs[i];
      var need = steps[i] || 1;
      if (!state.done[r] && (state.threads[r] || 0) < need) return true;
    }
    return false;
  }

  function visitLocked(k) {
    var v = VISITS[k];
    if (!v || !v.lock) return false;
    var reqs = Array.isArray(v.lock.requires) ? v.lock.requires : [v.lock.requires];
    var steps = Array.isArray(v.lock.step) ? v.lock.step : [v.lock.step || 1];
    for (var i = 0; i < reqs.length; i++) {
      var r = reqs[i];
      var need = steps[i] || 1;
      if (!state.done[r] && (state.threads[r] || 0) < need) return true;
    }
    return false;
  }

  function unlockedThreadCount() {
    return THREAD_ORDER.filter(function (k) { return !threadLocked(k); }).length;
  }

  var ICO = {
    comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H7l-4 3v-3.5A8.5 8.5 0 0 1 12 3a8.5 8.5 0 0 1 9 8.5z"/></svg>',
    like: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 5h5a2 2 0 0 1 2 2.4l-1.4 6A2 2 0 0 1 16.6 20H7"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>'
  };

  function tapeRowHtml() {
    return '<div class="post-tape" data-act="open-tape">' +
      '<div class="msg-ico tape-ico">▣</div>' +
      '<div class="msg-main">' +
        '<div class="msg-t">恢复的监控录像</div>' +
        '<div class="msg-s">滨河路东段 · CAM 04 · 3 分 12 秒</div>' +
      '</div>' +
      '<span class="post-tape-play">▶</span>' +
    '</div>';
  }

  function feedThread(k) {
    var t = THREADS[k];
    var m = THREAD_META[k];
    var step = state.threads[k] || 0;
    var isDone = state.done[k];
    var stateText = isDone ? '已读' : (step > 0 ? '进度 ' + step + '/' + t.chapters.length : '');
    var thumb = state.shield ? null : (t.img || (t.chapters && t.chapters[0] && t.chapters[0].img));
    return '<article class="feed-item" data-act="open-thread" data-key="' + k + '">' +
      '<div class="fi-head">' +
        '<div class="fi-ava ava-' + k + '">' + esc(m.ava) + '</div>' +
        '<div class="fi-id">' +
          '<div class="fi-name">' + esc(m.author) +
            '<span class="fi-badge' + (k === 'prank' || k === 'final' ? ' hot' : '') + '">' + esc(m.badge) + '</span></div>' +
          '<div class="fi-time">' + esc(m.time) + '</div>' +
        '</div>' +
        '<span class="fi-more">' + ICO.more + '</span>' +
      '</div>' +
      (thumb ? '<figure class="fi-thumb"><img src="' + thumb + '" alt="帖子配图" onerror="this.parentNode.style.display=\'none\'"></figure>' : '') +
      '<h2 class="fi-title">' + (t.pinned ? '<span class="fi-pin">置顶</span>' : '') + esc(t.title) + '</h2>' +
      (t.tapePost ? tapeRowHtml() : '') +
      '<div class="fi-actions">' +
        '<span class="fi-state">' + esc(stateText) + '</span>' +
        '<span class="fi-ico">' + ICO.comment + '</span>' +
        '<span class="fi-ico">' + ICO.like + '</span>' +
      '</div>' +
    '</article>';
  }

  function feedTime(k) {
    var meta = THREAD_META[k];
    var t = (meta && meta.time) || '';
    if (t.indexOf('今天') === 0) return 9e15;
    var m = /^(\d{2})-(\d{2})\s+(\d{2}):(\d{2})$/.exec(t);
    if (!m) return 0;
    return Date.UTC(2026, parseInt(m[1], 10) - 1, parseInt(m[2], 10), parseInt(m[3], 10), parseInt(m[4], 10));
  }

  function renderHub() {
    state.scene = 'hub';
    var filter = state.boardFilter || 'all';
    if (!BOARD_FILTERS.some(function (b) { return b.key === filter; })) {
      filter = 'all';
      state.boardFilter = 'all';
    }

    var tabsHtml = BOARD_FILTERS.map(function (b) {
      return '<button class="mt-tab' + (filter === b.key ? ' on' : '') + '" data-board="' + b.key + '">' + b.name + '</button>';
    }).join('');

    var feedHtml;
    var seen = state.seenThreads || (state.seenThreads = {});
    var unlockedKeys = THREAD_ORDER.filter(function (k) {
      if (threadLocked(k)) return false;
      if (filter !== 'all' && THREADS[k].board !== filter) return false;
      return true;
    });
    unlockedKeys.sort(function (a, b) {
      var pa = THREADS[a].pinned ? 1 : 0, pb = THREADS[b].pinned ? 1 : 0;
      if (pa !== pb) return pb - pa;
      var d = feedTime(b) - feedTime(a);
      if (d) return d;
      return THREAD_ORDER.indexOf(a) - THREAD_ORDER.indexOf(b);
    });
    feedHtml = unlockedKeys.map(feedThread).join('');
    unlockedKeys.forEach(function (k) { seen[k] = true; });
    save();

    view.innerHTML =
      '<div class="market">' +
        '<div class="mt-tabs">' + tabsHtml + '</div>' +
        '<div class="feed">' + feedHtml + '</div>' +
        '<p class="hub-tip">论坛里说的都只是同学之间的传闻。备忘录会区分【客观物证】【网络传闻】【主观猜想】。本作人物、地点、案件全部为架空虚构。</p>' +
      '</div>';

    if (state.round >= TOTAL_ROUNDS && !state.exhaustedShown) {
      state.exhaustedShown = true;
      save();
      setTimeout(showExhausted, 420);
    }
    setActions([]);
  }

  function showExhausted() {
    showModal(
      '<div class="modal-body">' +
        '<h3>帖子不再更新</h3>' +
        '<p>你按下刷新，页面只把同样的楼层往上顶了一格。已经没有人再说新的东西。</p>' +
        '<p>该写点什么了。无论你选哪些线索，都不会得到标准答案。</p>' +
      '</div>' +
      '<div class="modal-ops">' +
        '<button class="act primary" data-act="go-reason">去写推理</button>' +
        '<button class="act" data-act="close-modal">再翻一会儿</button>' +
      '</div>'
    );
  }

  function openQuick() {
    showModal(
      '<div class="modal-body">' +
        '<h3>你想做什么</h3>' +
        '<p>论坛还在刷新。你可以继续翻帖子，也可以现在写下自己的判断。</p>' +
      '</div>' +
      '<div class="modal-ops">' +
        '<button class="act primary" data-act="go-reason">撰写推理</button>' +
        '<button class="act danger" data-act="quit">关掉论坛，不再追问</button>' +
        '<button class="act" data-act="close-modal">继续翻帖子</button>' +
      '</div>'
    );
  }

  /* ---------------- 帖子 ---------------- */
  function openThread(key) {
    if (!THREADS[key]) return;
    if (threadLocked(key)) {
      toast('这条帖子还没有出现在你的时间线上。');
      return;
    }
    threadFrom = (state.scene === 'mine' || state.scene === 'messages') ? state.scene : 'hub';
    state.currentThread = key;
    if (THREADS[key].tapePost && !state.tapeSeen) { openTape(); return; }
    go('thread');
  }

  function renderThread() {
    state.scene = 'thread';
    var key = state.currentThread;
    var t = THREADS[key];
    var step = state.threads[key] || 0;
    var picks = state.picks[key] || [];
    var max = Math.min(step, t.chapters.length - 1);

    var html = '<div class="thread">' +
      '<div class="thread-head">' +
        '<div class="th-board">' + esc(BOARDS[t.board].name) + '</div>' +
        '<h1>' + esc(t.title) + '</h1>' +
        '<p class="th-desc">' + esc(t.desc) + '</p>' +
        '<div class="th-meta"><span>回复 ' + esc(t.replies) + '</span><span>浏览 ' + esc(t.views) + '</span></div>' +
      '</div>';

    if (t.img) html += mediaHtml(t);

    if (t.tapePost) html += '<div class="thread-tape">' + tapeRowHtml() + '</div>';

    for (var i = 0; i <= max; i++) {
      var ch = t.chapters[i];
      if (!ch) break;
      var floorNo = 1;
      html += ch.floors.map(function (f) {
        var s = floorHtml(f, floorNo++);
        return s;
      }).join('');
      if (ch.img) html += mediaHtml(ch);
      if (i < step && picks[i] != null) {
        var c = ch.choices[picks[i]];
        if (c && c.mine) {
          html += '<div class="floor own">' +
            '<div class="floor-head"><span class="floor-name">你</span>' +
            '<span class="floor-time">刚刚</span><span class="floor-no">' + (floorNo++) + '楼</span></div>' +
            '<div class="floor-text">' + esc(c.mine) + '</div></div>';
        }
      }
    }

    if (t.closed) {
      html += '<div class="thread-closed">评论已关闭</div>';
    } else if (step >= t.chapters.length) {
      html += '<div class="thread-closed">本帖已被版主设为只读</div>';
    }
    html += '</div>';
    view.innerHTML = html;

    if (t.closed || step >= t.chapters.length) {
      setActions([{ label: '返回论坛首页', act: 'go-hub', cls: 'primary' }]);
    } else {
      var cur = t.chapters[step];
      setActions(cur.choices.map(function (c, idx) {
        return { label: c.label, act: 'thread-choice', data: { i: idx } };
      }));
    }
  }

  function floorHtml(f, no) {
    var badge = '';
    if (f.badge) badge = '<span class="badge' + (f.badge === '学长' ? ' senior' : '') + '">' + esc(f.badge) + '</span>';
    var text = (f.clues && f.clues.length)
      ? clueSpan(f.text, f.clues)
      : esc(f.text);
    var extra = f.evidence ? evidenceHtml() : '';
    return '<div class="floor' + (f.system ? ' system' : '') + '">' +
      '<div class="floor-head">' +
        '<span class="floor-ava">' + esc((f.name || '匿').slice(0, 1)) + '</span>' +
        '<span class="floor-name">' + esc(f.name) + '</span>' + badge +
        '<span class="floor-time">' + esc(f.time || '') + '</span>' +
        '<span class="floor-no">' + no + '楼</span>' +
      '</div>' +
      '<div class="floor-text">' + text + '</div>' + extra +
    '</div>';
  }

  function evidenceHtml() {
    if (state.shield) {
      return '<div class="evidence text-only">' +
        '<div class="ev-cap ev-shield">已开启内容屏蔽，不显示图片</div>' +
      '</div>';
    }
    return '<div class="evidence revealed">' +
      '<img src="assets/evidence_h.jpg" alt="打码的现场照片" onerror="this.style.display=\'none\'">' +
    '</div>';
  }

  /* 帖子配图：直接展示 */
  function mediaHtml(ch) {
    if (state.shield) {
      return '<div class="post-media shielded">' +
        '<div class="pm-cover"><b>内容已屏蔽</b><span>可在「我的」里关闭屏蔽</span></div>' +
      '</div>';
    }
    return '<figure class="post-media revealed">' +
      '<img src="' + ch.img + '" alt="帖子配图" onerror="this.style.display=\'none\'">' +
    '</figure>';
  }

  function threadChoose(i) {
    var key = state.currentThread;
    var t = THREADS[key];
    var step = state.threads[key] || 0;
    if (step >= t.chapters.length) return;
    var c = t.chapters[step].choices[i];
    if (!c) return;
    var unlockedBefore = unlockedThreadCount();
    var lockedBefore = {};
    THREAD_ORDER.forEach(function (k) { lockedBefore[k] = threadLocked(k); });
    if (!Array.isArray(state.picks[key])) state.picks[key] = [];
    state.picks[key][step] = i;
    state.round += 1;
    if (c.tension) bumpTension(c.tension);
    state.threads[key] = step + 1;
    var now = Date.now();
    state.threadAct[key] = now;
    THREAD_ORDER.forEach(function (k) {
      if (lockedBefore[k] && !threadLocked(k)) state.threadAct[k] = now + 1;
    });
    if (state.threads[key] >= t.chapters.length) {
      state.done[key] = true;
    }
    if (unlockedThreadCount() > unlockedBefore) {
      setTimeout(function () { toast('论坛首页出现了新的帖子。', 'got'); }, 500);
    }
    save();
    if (c.mine) maybeUnlockDm(key);
    if (c.goHub) { go('hub', { restore: true }); return; }
    renderThread();
    var owns = view.querySelectorAll('.floor.own');
    if (owns.length) {
      view.scrollTop = Math.max(0, owns[owns.length - 1].offsetTop - 12);
    } else {
      view.scrollTop = view.scrollHeight;
    }
    updateChrome();
    save();
  }

  /* ---------------- 走访 ---------------- */
  function enterVisit(key) {
    var v = VISITS[key];
    if (!v) return;
    if (visitLocked(key)) {
      toast('现在过去也进不去。先把相关的帖子看完。');
      return;
    }
    visitFrom = (state.scene === 'diary') ? 'diary' : ((state.scene === 'messages') ? 'messages' : 'hub');
    state.currentVisit = key;
    if (!state.visits[key]) {
      state.visits[key] = true;
      state.round += 1;
      if (v.tension) bumpTension(v.tension);
      save();
      updateChrome();
    }
    go('visit');
  }

  function renderVisit() {
    state.scene = 'visit';
    var key = state.currentVisit;
    var v = VISITS[key];
    visitStep = 0;
    visitPhase = 'walk';
    if (visitScareEl && visitScareEl.parentNode) visitScareEl.parentNode.removeChild(visitScareEl);
    visitScareEl = null;
    var dots = v.lines.map(function (_, i) {
      return '<i' + (i === 0 ? ' class="on"' : '') + '></i>';
    }).join('');
    view.innerHTML = '<div class="visit" data-depth="1">' +
      '<div class="visit-bg" id="visitBg" style="background-image:url(\'' + v.img + '\')"></div>' +
      '<div class="visit-pulse"></div>' +
      '<div class="visit-mist" id="visitMist"></div>' +
      '<div class="visit-body">' +
        '<div class="visit-kicker">外 出 走 访</div>' +
        '<div class="visit-title">' + esc(v.name) + '</div>' +
        '<div class="visit-dots" id="visitDots">' + dots + '</div>' +
        '<p class="visit-line" id="visitLine"></p>' +
        '<p class="visit-cap" id="visitCap"></p>' +
      '</div>' +
    '</div>';
    applyVisitStep();
    staticNoise(1.1, 0.028, 900);
    heartbeat(2);
  }

  /* 某一步应该跳出的照片：把照片均匀分散到各步 */
  function photoForStep(v, step) {
    var photos = v.photos || [];
    var n = v.lines.length;
    for (var j = 0; j < photos.length; j++) {
      var idx = Math.round((j + 1) * (n - 1) / (photos.length + 1));
      if (idx === step) return photos[j];
    }
    return null;
  }

  function applyVisitStep() {
    var v = VISITS[state.currentVisit];
    if (!v) return;
    var step = visitStep;
    var photo = photoForStep(v, step);
    var bg = document.getElementById('visitBg');
    if (bg && photo && !state.shield) {
      bg.style.backgroundImage = 'url(\'' + photo.src + '\')';
      bg.style.animation = 'none';
      void bg.offsetWidth;
      bg.style.animation = 'visitBgIn .95s ease';
    }
    var lineEl = document.getElementById('visitLine');
    if (lineEl) {
      var clue = null;
      (v.clues || []).forEach(function (pair) { if (pair[1] === step) clue = pair[0]; });
      lineEl.innerHTML = clue ? clueSpan(v.lines[step], [clue]) : esc(v.lines[step]);
      lineEl.style.animation = 'none';
      void lineEl.offsetWidth;
      lineEl.style.animation = '';
    }
    var capEl = document.getElementById('visitCap');
    if (capEl) {
      var capText = (!state.shield && photo && photo.cap) ? photo.cap : '';
      capEl.textContent = capText;
      if (capText) {
        capEl.style.animation = 'none';
        void capEl.offsetWidth;
        capEl.style.animation = '';
      }
    }
    var visitEl = document.querySelector('.visit');
    if (visitEl) visitEl.dataset.depth = String(step + 1);
    Array.prototype.forEach.call(document.querySelectorAll('#visitDots i'), function (d, i) {
      d.classList.toggle('on', i <= step);
    });
    setActions([{
      label: step < v.lines.length - 1 ? '继续往里走' : '再往前一步',
      act: 'visit-next',
      cls: 'primary'
    }]);
    requestAnimationFrame(function () { view.scrollTop = view.scrollHeight; });
  }

  function visitNext() {
    if (state.scene !== 'visit' || visitPhase !== 'walk') return;
    var v = VISITS[state.currentVisit];
    if (!v) return;
    if (visitStep < v.lines.length - 1) {
      visitStep += 1;
      heartbeat(visitStep >= v.lines.length - 2 ? 3 : 2);
      if (visitStep % 2 === 1) staticNoise(0.32, 0.02, 800);
      applyVisitStep();
      return;
    }
    triggerVisitScare(v);
  }

  function triggerVisitScare(v) {
    visitPhase = 'scare';
    setActions([]);
    scareStinger();
    glitchBurst();
    heartbeat(6);
    staticNoise(1.5, 0.07, 2400);
    var f = v.final || {};
    var el = document.createElement('div');
    el.className = 'visit-scare';
    el.innerHTML = state.shield ? '' :
      '<img src="' + (f.img || (v.photos && v.photos[0] && v.photos[0].src) || 'assets/prank_2.jpg') +
      '" alt="" onerror="this.style.display=\'none\'">';
    screenEl.appendChild(el);
    visitScareEl = el;
    void el.offsetWidth;
    el.classList.add('on');
    var visitEl = document.querySelector('.visit');
    if (visitEl) {
      visitEl.classList.add('shaking');
      setTimeout(function () { visitEl.classList.remove('shaking'); }, 560);
    }
    setTimeout(function () {
      if (state.scene !== 'visit' || visitPhase !== 'scare') {
        if (visitScareEl && visitScareEl.parentNode) visitScareEl.parentNode.removeChild(visitScareEl);
        visitScareEl = null;
        return;
      }
      visitPhase = 'end';
      if (visitScareEl && visitScareEl.parentNode) {
        visitScareEl.classList.remove('on');
        visitScareEl.classList.add('off');
      }
      setTimeout(function () {
        if (visitScareEl && visitScareEl.parentNode) visitScareEl.parentNode.removeChild(visitScareEl);
        visitScareEl = null;
      }, 620);
      showVisitFinal(v);
    }, 1600);
  }

  function showVisitFinal(v) {
    var f = v.final || {};
    var body = document.querySelector('.visit-body');
    if (body) {
      var p = document.getElementById('visitEnd');
      if (!p) {
        p = document.createElement('p');
        p.id = 'visitEnd';
        p.className = 'visit-final';
        body.appendChild(p);
      }
      p.textContent = f.text || '你退了出去。';
      p.style.animation = 'none';
      void p.offsetWidth;
      p.style.animation = '';
    }
    var mist = document.getElementById('visitMist');
    if (mist && !state.shield) mist.classList.add('on');
    staticNoise(1.9, 0.042, 700);
    lowDrone(7, 0.038);
    setActions([{
      label: '离开这里',
      act: 'visit-leave',
      cls: 'primary'
    }]);
    requestAnimationFrame(function () { view.scrollTop = view.scrollHeight; });
  }

  function leaveVisit() {
    if (visitFrom === 'diary') goBack();
    else go('hub', { restore: true });
  }

  function scareStinger() {
    var ctx = audioCtx();
    if (!ctx) return;
    var t = ctx.currentTime;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(1300, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + 0.8);
    var o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o2.type = 'square';
    o2.frequency.value = 46;
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.linearRampToValueAtTime(0.15, t + 0.03);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o2.connect(g2); g2.connect(ctx.destination);
    o2.start(t); o2.stop(t + 0.95);
  }

  /* ---------------- 推理编辑器 ---------------- */
  function goReason() {
    if (state.scene !== 'reason' && state.scene !== 'ending') {
      reasonFrom = (state.scene === 'mine' || state.scene === 'thread') ? state.scene : 'hub';
    }
    go('reason');
  }

  function renderReason() {
    state.scene = 'reason';
    var picked = state.draft.clues;
    var chips = picked.map(function (id) {
      var c = CLUES[id];
      return '<button class="chip" data-act="remove-clue" data-id="' + id + '">' +
        '<span class="t ' + c.cat + '">' + CAT_META[c.cat].short + '</span>' + esc(c.name) +
        '<i>×</i></button>';
    }).join('');

    var all = state.clues;
    var pickHtml = all.map(function (id) {
      var c = CLUES[id];
      var used = picked.indexOf(id) > -1;
      return '<div class="pick-item' + (used ? ' used' : '') + '"' +
        (used ? '' : ' data-act="pick-clue" data-id="' + id + '"') + '>' +
        '<span class="tag ' + c.cat + '">' + CAT_META[c.cat].short + '</span>' +
        '<span class="pi-name">' + esc(c.name) + '</span>' +
        '<span class="pi-desc">' + esc(c.desc) + '</span>' +
      '</div>';
    }).join('');

    view.innerHTML = '<div class="reason">' +
      '<h2>你的推理</h2>' +
      '<p class="reason-hint">从备忘录中最多选取 8 条线索，写下你的判断。系统只会按线索倾向给出一种猜想，但它不是真相，也不会告诉你谁是真凶。</p>' +
      '<div class="slots">' +
        (picked.length ? chips : '<span class="slots-empty">还没有选择线索。至少选 1 条才能提交。</span>') +
      '</div>' +
      '<div class="reason-count">已选 <b>' + picked.length + '</b> / 8　·　备忘录共 ' + all.length + ' 条</div>' +
      '<textarea class="reason-text" id="reasonText" placeholder="写下你的判断。可以是完整的推理，也可以只是一句直觉。没有标准答案。">' + esc(state.draft.text) + '</textarea>' +
      '<div class="pick-head">从备忘录中添加</div>' +
      '<div class="pick-list">' + (all.length ? pickHtml : '<p class="reason-hint">你还没有收集到任何线索。先回去翻翻帖子。</p>') + '</div>' +
    '</div>';

    var ta = document.getElementById('reasonText');
    ta.addEventListener('input', function () {
      state.draft.text = ta.value;
      save();
    });

    setActions([
      { label: '提交这份推理', act: 'submit-reason', cls: 'primary', disabled: picked.length === 0 },
      { label: '返回论坛', act: 'go-hub' }
    ]);
  }

  function addDraftClue(id) {
    if (!hasClue(id)) return;
    if (state.draft.clues.length >= 8) { toast('最多只能放 8 条线索'); return; }
    if (state.draft.clues.indexOf(id) > -1) return;
    state.draft.clues.push(id);
    save();
    var keep = view.scrollTop;
    renderReason();
    view.scrollTop = keep;
    updateChrome();
  }

  function removeDraftClue(id) {
    state.draft.clues = state.draft.clues.filter(function (x) { return x !== id; });
    save();
    var keep = view.scrollTop;
    renderReason();
    view.scrollTop = keep;
    updateChrome();
  }

  function verdictFirstType() {
    var cl = 0, me = 0;
    state.draft.clues.forEach(function (id) {
      var lean = CLUES[id] && CLUES[id].lean;
      if (lean === 'cleaner') cl++;
      if (lean === 'merchant') me++;
    });
    return me > cl ? 'merchant' : 'cleaner';
  }

  var VERDICT_STORY = {
    cleaner: [
      '11月2日晚上十点半，林琴拎着白色帆布袋走进青穆巷。她在肉店门口停了一会儿，最后什么也没买。',
      '十一点五十九分，宿舍门禁刷开了，但监控里没有人上楼。那一次刷卡用的，是本该放在传达室里的备用卡。',
      '凌晨两点，滨河路东段灭了一盏灯。一个穿反光背心的人推着保洁车从桥下出来，车上盖着黑色防水布。她每天都走这条路，没有人会多看她一眼。',
      '11月6日五点，她第一个「发现」了冬青丛下的袋子。五点十二，那部没有实名登记的老年机拨出了报警电话。四十七秒，够她把该说的说完。',
      '她不是在发现现场。她是在确认现场。至于林琴，最后一次出现在监控里，是跟着那辆保洁车走进了桥洞下面。'
    ],
    merchant: [
      '11月2日傍晚，林琴在青穆巷买了一袋牛羊肉，八十六块，拎回宿舍。肉上没有检疫章。',
      '那天夜里，巷子里的灯坏了两盏。拆迁公告贴在卷帘门上，最后期限是十一月十五号。',
      '十一点以后，店里的绞肉机响了很久。隔壁修车铺的人以为他在赶最后一批货。',
      '11月5日深夜到11月6日凌晨，巷口停过一辆没挂牌的三轮。有人分几趟把三只旧旅行袋推出去，袋口系得很紧，像系惯了的人。',
      '11月6日五点，第一只袋子出现在滨河路东段的冬青丛下。切面平整，走向连贯，顺着骨缝下刀的人，知道自己在做什么。林琴的手机几天后在排水沟里被找到，卡已经被拔走了。'
    ],
    watcher: [
      '你选了那些不像线索的线索：窗户里的照片、四十七秒的录音、名单最后一行。',
      '照片是从你宿舍对面拍的。拍摄时间二十三点四十一。玻璃反光里举着手机的人，穿的是和你一样的外套。',
      '名单最上面是林琴，往下是几个已经三天没有上线的 ID，最后一行是你的论坛 ID，墨迹还没干。',
      '凌晨两点十四分，那段语音发进了你的私信。背景里有拖拽声。最后三秒，有人在叫你的名字。',
      '你以为你是在论坛里找凶手。其实从你回复第一帖开始，你就已经在名单上了。现在你写完推理，点了提交。名单的最后一行，该落笔了。'
    ],
    open: [
      '你选的线索互相打架：一边指向青穆巷的肉案，一边指向扫街的保洁，一边又指向盯着你窗户的人。',
      '所以我不替你选。我只把你写不下去的部分补完——那天晚上，河边的监控确实被人手动关掉了，登录账号是教务处的公用账号。',
      '关掉探头的人知道哪一段没有灯，知道几点没有人，也知道警车会从哪个路口进来。',
      '林琴不是被一个人带走的。她是在两个人都以为对方会处理的时候，被留在了河边。',
      '一个负责让现场消失，一个负责让故事成立。他们谁都没有动手，又谁都不干净。你写下的那个名字，只是他们希望你写下的那一个。'
    ]
  };

  var SCARE_IMG = {
    cleaner: 'assets/scare_cleaner.jpg',
    merchant: 'assets/scare_mu_sheep.jpg',
    mask: 'assets/tape_face.jpg'
  };

  function submitReason() {
    if (!state.draft.clues.length) { toast('至少选择 1 条线索'); return; }
    state.verdictFirst = verdictFirstType();
    state.ending = state.verdictFirst;
    state.endingFrom = 'reason';
    state.verdict = null;
    verdictShown = 0;
    scrollPos['reason'] = view.scrollTop;
    go('verdict');
    chime();
  }

  function verdictThem(text) {
    return '<div class="dm-row them">' +
      '<div class="dm-ava dm-ico-final">?</div>' +
      '<div class="dm-bubble">' + esc(text) + '</div></div>';
  }

  function verdictMe(text) {
    return '<div class="dm-row me"><div class="dm-bubble">' + esc(text) + '</div></div>';
  }

  function suspectName(t) { return t === 'merchant' ? '清真肉店店主' : '环卫工一家'; }

  var verdictSeq = 0;
  var verdictShown = 0;

  function verdictBeats() {
    var first = state.verdictFirst === 'merchant' ? 'merchant' : 'cleaner';
    var second = first === 'cleaner' ? 'merchant' : 'cleaner';
    var v = state.verdict;
    var beats = [
      { side: 'them', text: '你提交的推理稿，我收到了。' },
      { side: 'them', text: '按你选的线索，我把你写不下去的那部分补完了。' },
      { side: 'them', text: '你相信' + suspectName(first) + '是真正的凶手对吧？' }
    ];
    if (v === 'b1') {
      beats.push({ side: 'me', text: '我相信。' });
      VERDICT_STORY[first].forEach(function (p) { beats.push({ side: 'them', text: p }); });
      beats.push({ side: 'them', text: '故事就是这样。' });
    } else if (v === 'd1') {
      beats.push({ side: 'me', text: '我不相信，我觉得另有其人。' });
      beats.push({ side: 'them', text: '是不是' + suspectName(second) + '？' });
    } else if (v === 'b2') {
      beats.push({ side: 'me', text: '我不相信，我觉得另有其人。' });
      beats.push({ side: 'them', text: '是不是' + suspectName(second) + '？' });
      beats.push({ side: 'me', text: '我相信。' });
      VERDICT_STORY[second].forEach(function (p) { beats.push({ side: 'them', text: p }); });
      beats.push({ side: 'them', text: '故事就是这样。' });
    } else if (v === 'd2' || v === 'ask') {
      beats.push({ side: 'me', text: '我不相信，我觉得另有其人。' });
      beats.push({ side: 'them', text: '是不是' + suspectName(second) + '？' });
      beats.push({ side: 'me', text: '我也不相信。' });
      if (v === 'ask') beats.push({ side: 'them', text: '你觉得这个人究竟是谁？' });
    }
    return beats;
  }

  function verdictActions(v) {
    if (!v) {
      return [
        { label: '我不相信，另有其人', act: 'verdict-deny-first' },
        { label: '我相信', act: 'verdict-believe-first', cls: 'primary' }
      ];
    }
    if (v === 'd1') {
      return [
        { label: '我还是不相信', act: 'verdict-deny-both' },
        { label: '我相信', act: 'verdict-believe-second', cls: 'primary' }
      ];
    }
    return [];
  }

  function verdictAfterBeats(v, seq) {
    if (state.scene !== 'verdict' || seq !== verdictSeq) return;
    setActions(verdictActions(v));
    if (v === 'b1' || v === 'b2') {
      var first = state.verdictFirst === 'merchant' ? 'merchant' : 'cleaner';
      var type = v === 'b1' ? first : (first === 'cleaner' ? 'merchant' : 'cleaner');
      if (state.scene !== 'verdict' || state.verdict !== v) return;
      playVerdictScare(type, function () {
        if (state.scene === 'verdict') go('ending');
      });
    } else if (v === 'd2') {
      if (state.scene !== 'verdict' || state.verdict !== 'd2') return;
      playVerdictScare('mask', function () {
        state.verdict = 'ask';
        save();
        renderVerdict();
      });
    } else if (v === 'ask') {
      setTimeout(function () {
        if (state.scene === 'verdict' && state.verdict === 'ask') go('ending');
      }, 3000);
    }
  }

  function renderVerdict() {
    state.scene = 'verdict';
    var v = state.verdict;
    var beats = verdictBeats();
    var seq = ++verdictSeq;
    var rowsEl = document.getElementById('verdictRows');
    var fresh = !rowsEl;
    if (fresh) {
      verdictShown = 0;
      view.innerHTML =
        '<div class="dm-page verdict-page">' +
          '<div class="dm-req">未知账号通过你的推理稿添加了你</div>' +
          '<div class="dm-day">今天 00:07</div>' +
          '<div id="verdictRows"></div>' +
        '</div>';
      rowsEl = document.getElementById('verdictRows');
      staticNoise(0.7, 0.03, 1100);
      heartbeat(3);
    }
    var from = Math.min(verdictShown, beats.length);
    setActions([]);
    if (beats.length <= from) {
      setActions(verdictActions(v));
      return;
    }
    function step(i) {
      if (state.scene !== 'verdict' || seq !== verdictSeq) return;
      if (i >= beats.length) {
        view.scrollTop = view.scrollHeight;
        verdictAfterBeats(v, seq);
        return;
      }
      var b = beats[i];
      rowsEl.insertAdjacentHTML('beforeend', b.side === 'me' ? verdictMe(b.text) : verdictThem(b.text));
      if (b.side !== 'me') msgTick();
      verdictShown = i + 1;
      view.scrollTop = view.scrollHeight;
      var wait;
      if (i === beats.length - 1) {
        wait = (v === 'b1' || v === 'b2' || v === 'd2') ? 3000 : 800;
      } else {
        wait = b.side === 'me' ? 620 : Math.min(2400, 560 + b.text.length * 28);
      }
      setTimeout(function () { step(i + 1); }, wait);
    }
    setTimeout(function () { step(from); }, fresh ? 400 : 520);
  }

  function verdictDenyFirst() {
    if (state.verdict) return;
    state.verdict = 'd1';
    save();
    renderVerdict();
  }

  function playVerdictScare(type, done) {
    var el = document.createElement('div');
    el.className = 'visit-scare verdict-scare';
    el.innerHTML = '<img src="' + (SCARE_IMG[type] || SCARE_IMG.mask) + '" alt="">';
    screenEl.appendChild(el);
    verdictScareEl = el;
    void el.offsetWidth;
    el.classList.add('on');
    screenEl.classList.add('shaking');
    setTimeout(function () { screenEl.classList.remove('shaking'); }, 620);
    scareStinger();
    glitchBurst();
    horrorLaugh();
    heartbeat(6);
    setTimeout(function () {
      if (verdictScareEl && verdictScareEl.parentNode) {
        verdictScareEl.classList.remove('on');
        verdictScareEl.classList.add('off');
      }
    }, 1700);
    setTimeout(function () {
      if (verdictScareEl && verdictScareEl.parentNode) verdictScareEl.parentNode.removeChild(verdictScareEl);
      verdictScareEl = null;
      screenEl.classList.remove('shaking');
      if (done) done();
    }, 2250);
  }

  function verdictBelieveFirst() {
    if (state.verdict) return;
    state.verdict = 'b1';
    state.ending = state.verdictFirst;
    save();
    renderVerdict();
  }

  function verdictBelieveSecond() {
    if (state.verdict !== 'd1') return;
    var first = state.verdictFirst === 'merchant' ? 'merchant' : 'cleaner';
    var second = first === 'cleaner' ? 'merchant' : 'cleaner';
    state.verdict = 'b2';
    state.ending = second;
    save();
    renderVerdict();
  }

  function verdictDenyBoth() {
    if (state.verdict !== 'd1') return;
    state.verdict = 'd2';
    state.ending = 'mask';
    save();
    renderVerdict();
  }

  function horrorLaugh() {
    var ctx = audioCtx();
    if (!ctx) return;
    var t0 = ctx.currentTime;
    for (var i = 0; i < 6; i++) {
      var t = t0 + i * 0.13;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(250 - i * 18, t);
      o.frequency.exponentialRampToValueAtTime(118 - i * 7, t + 0.11);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 0.13);
    }
  }

  /* ---------------- 结局 ---------------- */
  function renderEnding() {
    state.scene = 'ending';
    var type = state.ending || 'open';
    lowDrone(9, 0.042);
    staticNoise(1.2, 0.025, 420);
    var e = ENDINGS[type];
    var picked = state.draft.clues.map(function (id) { return CLUES[id].name; });

    var mine = state.draft.text && state.draft.text.trim()
      ? '<div class="ending-body"><p style="color:#c3b18e;">你的原话：</p><div class="ending-quote" style="color:#b9a887;">' + esc(state.draft.text.trim().slice(0, 400)) + '</div></div>'
      : '';

    var pickedHtml = picked.length
      ? '<div class="ending-body"><p style="font-size:10.5px;color:#6f7c86;line-height:1.9;">你放进推理稿的线索：' + picked.map(esc).join('　') + '</p></div>'
      : '';

    view.innerHTML = '<div class="ending">' +
      '<div class="ending-kind">' + esc(e.kind) + '</div>' +
      '<h1 class="ending-title">' + esc(e.title) + '</h1>' +
      '<p class="ending-quote">' + esc(e.quote) + '</p>' +
      '<div class="ending-body">' + e.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>' +
      mine + pickedHtml +
      '<div class="ending-stats">' +
        '<div class="ending-stat"><b>' + state.round + '</b><span>探索步数</span></div>' +
        '<div class="ending-stat"><b>' + state.clues.length + '/' + TOTAL_CLUES + '</b><span>收集线索</span></div>' +
        '<div class="ending-stat"><b>' + (tier(state.tension) === 'calm' ? '平静' : tier(state.tension) === 'uneasy' ? '疑虑' : '紧绷') + '</b><span>心理状态</span></div>' +
      '</div>' +
      '<p class="ending-disc">以下仅为本玩家的个人推理，真相依旧掩埋。本作人物、地点、案件全部为架空虚构，与现实事件无关。</p>' +
    '</div>';

    setActions([
      { label: '回看全部线索', act: 'open-memo' },
      { label: '返回上一步', act: 'back-prev' },
      { label: '重新开始', act: 'confirm-restart', cls: 'danger' }
    ]);
    view.scrollTop = 0;
    updateChrome();
  }

  function quitEnding() {
    state.ending = 'quit';
    state.endingFrom = 'hub';
    scrollPos[scrollKey(state.scene)] = view.scrollTop;
    state.scene = 'ending';
    save();
    renderEnding();
  }

  function backFromEnding() {
    if (state.endingFrom === 'reason') {
      state.ending = null;
      state.endingFrom = null;
      save();
      go('reason', { restore: true });
    } else {
      state.ending = null;
      state.endingFrom = null;
      save();
      go('hub', { restore: true });
    }
  }

  function confirmRestart() {
    showModal(
      '<div class="modal-body">' +
        '<h3>重新开始</h3>' +
        '<p>全部线索、轮次与推理草稿都会被清空。这一步无法撤销。</p>' +
      '</div>' +
      '<div class="modal-ops">' +
        '<button class="act danger" data-act="restart-now">确认清空并重新开始</button>' +
        '<button class="act" data-act="close-modal">取消</button>' +
      '</div>'
    );
  }

  function confirmQuit() {
    showModal(
      '<div class="modal-body">' +
        '<h3>不再追问</h3>' +
        '<p>不写推理也可以离开。收集到的线索会留在备忘录里，但不会有人替你给出答案。</p>' +
      '</div>' +
      '<div class="modal-ops">' +
        '<button class="act danger" data-act="do-quit">就这样离开</button>' +
        '<button class="act" data-act="close-modal">再想想</button>' +
      '</div>'
    );
  }

  function doRestart() {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  }

  /* ---------------- 我的 · 证据备忘录 ---------------- */
  function openMinePage(from) {
    mineFrom = from || state.scene;
    if (mineFrom === 'mine' || mineFrom === 'messages') mineFrom = 'hub';
    go('mine');
  }

  function memoListHtml() {
    var filter = state.memoFilter || 'all';
    var ids = state.clues.filter(function (id) {
      return filter === 'all' || CLUES[id].cat === filter;
    });
    if (!ids.length) {
      return '<div class="memo-empty">' +
        (state.clues.length ? '这一类里还没有线索。' : '备忘录还是空的。<br>新闻、帖子、走访里都有可收集的线索。') +
        '</div>';
    }
    return ids.map(function (id) {
      var c = CLUES[id];
      return '<div class="memo-item">' +
        '<div class="memo-top">' +
          '<span class="tag ' + c.cat + '">' + CAT_META[c.cat].label + '</span>' +
          '<span class="memo-name">' + esc(c.name) + '</span>' +
          '<span class="memo-src">' + esc(c.src) + '</span>' +
        '</div>' +
        '<div class="memo-desc">' + esc(c.desc) + '</div>' +
        (c.cat === 'rumor' ? '<span class="rumor-note">网络流传，无法证实真伪。</span>' : '') +
      '</div>';
    }).join('');
  }

  function memoFiltersHtml() {
    var filter = state.memoFilter || 'all';
    return [['all', '全部'], ['object', '客观物证'], ['rumor', '网络传闻'], ['guess', '主观猜想']].map(function (f) {
      return '<button class="tab' + (filter === f[0] ? ' on' : '') + '" data-filter="' + f[0] + '">' + f[1] + '</button>';
    }).join('');
  }

  function updateMemoFilter(filter) {
    state.memoFilter = filter;
    save();
    var tabs = document.getElementById('memoTabs');
    if (tabs) {
      Array.prototype.forEach.call(tabs.children, function (b) {
        b.classList.toggle('on', b.dataset.filter === filter);
      });
    }
    var list = document.getElementById('memoList');
    if (list) list.innerHTML = memoListHtml();
  }

  function renderMine() {
    state.scene = 'mine';
    state.memoFilter = state.memoFilter || 'all';
    var mood = tier(state.tension);
    mood = mood === 'calm' ? '平静' : (mood === 'uneasy' ? '疑虑' : '紧绷');
    view.innerHTML =
      '<div class="mine-page">' +
        '<div class="page-head">' +
          (mineFrom !== 'hub' ? '<button class="page-back" data-act="mine-back" aria-label="返回">‹</button>' : '') +
          '<b>我的</b>' +
        '</div>' +
        '<div class="mine-prof">' +
          '<div class="mine-ava">我</div>' +
          '<div class="mine-id">' +
            '<div class="mine-name">游客<span class="fi-badge">南郊学院</span></div>' +
            '<div class="mine-sub">探索 ' + Math.min(state.round, TOTAL_ROUNDS) + ' / ' + TOTAL_ROUNDS +
              ' 步　·　状态 ' + mood + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="mine-actions">' +
          '<button class="act primary" data-act="go-reason">撰写推理</button>' +
          '<button class="act" data-act="confirm-restart">重新开始</button>' +
        '</div>' +
        '<div class="memo-head">' +
          '<b>证据备忘录</b>' +
          '<span class="dh-count" id="memoCount">' + state.clues.length + ' / ' + TOTAL_CLUES + '</span>' +
        '</div>' +
        '<div class="tabs" id="memoTabs">' + memoFiltersHtml() + '</div>' +
        '<div class="memo-list" id="memoList">' + memoListHtml() + '</div>' +
      '</div>';
    setActions([]);
  }

  /* ---------------- 走访日记 ---------------- */
  function openDiary() { go('diary'); }

  function renderDiary() {
    state.scene = 'diary';
    var keys = Object.keys(VISITS).filter(function (k) { return !visitLocked(k); });
    var done = keys.filter(function (k) { return state.visits[k]; }).length;
    var list = keys.map(function (k, i) {
      var v = VISITS[k];
      var seenIt = !!state.visits[k];
      return '<button class="diary-entry' + (seenIt ? ' done' : '') + '" data-act="open-visit" data-key="' + k + '">' +
        '<div class="de-photo">' +
          '<img src="' + v.img + '" alt="' + esc(v.name) + '">' +
          '<span class="de-no">' + ('0' + (i + 1)).slice(-2) + '</span>' +
        '</div>' +
        '<div class="de-main">' +
          '<div class="de-name">' + esc(v.name) + '</div>' +
          '<div class="de-sub">' + esc(v.sub) + '</div>' +
          '<div class="de-state">' + (seenIt ? '已写进日记' : '还没去过') + '</div>' +
        '</div>' +
      '</button>';
    }).join('');
    view.innerHTML =
      '<div class="diary">' +
        '<div class="page-head"><b>走访日记</b><span class="page-count">已记录 ' + done + ' / ' + keys.length + '</span></div>' +
        '<div class="diary-list">' +
          (list || '<div class="diary-empty">还没有可以走访的地方。先去论坛翻帖子。</div>') +
        '</div>' +
      '</div>';
    setActions([]);
  }

  /* ---------------- 恢复的监控录像 ---------------- */
  function openTape() {
    tapePostKey = 'tape';
    go('video');
  }

  function clearTapeTimers() {
    tapeTimers.forEach(function (t) { clearTimeout(t); });
    tapeTimers = [];
  }

  function renderTape() {
    state.scene = 'video';
    clearTapeTimers();
    view.innerHTML =
      '<div class="tape">' +
        '<div class="tape-screen" id="tapeScreen">' +
          '<div class="tape-frame" id="tapeFrame" style="background-image:url(\'assets/tape_empty.jpg\')"></div>' +
          '<div class="tape-walker" id="tapeWalker"><i></i></div>' +
          '<div class="tape-grain"></div>' +
          '<div class="tape-scan"></div>' +
          '<div class="tape-vig"></div>' +
          '<div class="tape-face" id="tapeFace"><img src="assets/tape_face.jpg" alt=""></div>' +
          '<div class="tape-osd">' +
            '<span class="ts-cam">CAM 04 · 滨河路东段</span>' +
            '<span class="ts-rec"><i></i>REC</span>' +
            '<span class="ts-clock" id="tapeClock">2026-11-02 23:47:12</span>' +
          '</div>' +
          '<div class="tape-static" id="tapeStatic"></div>' +
          '<div class="tape-tear" id="tapeTear"></div>' +
          '<button class="tape-start" id="tapeStart" data-act="tape-play">' +
            '<span class="ts-play">▶</span><b>播放恢复的录像</b>' +
            '<i>损坏硬盘 · 已修复 3 分 12 秒</i>' +
          '</button>' +
        '</div>' +
        '<div class="tape-bar"><i id="tapeProg"></i></div>' +
      '</div>';
    setActions([]);
    if (tapePostKey) tapeTimers.push(setTimeout(startTape, 350));
  }

  function startTape() {
    clearTapeTimers();
    var screen = document.getElementById('tapeScreen');
    var walker = document.getElementById('tapeWalker');
    var face = document.getElementById('tapeFace');
    var startBtn = document.getElementById('tapeStart');
    var prog = document.getElementById('tapeProg');
    var clock = document.getElementById('tapeClock');
    var staticEl = document.getElementById('tapeStatic');
    var tear = document.getElementById('tapeTear');
    if (!screen || !walker || !face) return;
    if (startBtn) startBtn.classList.add('hide');
    [staticEl, tear].forEach(function (el) { if (el) el.classList.remove('on'); });
    screen.classList.remove('glitch', 'shake');
    walker.className = 'tape-walker';
    face.className = 'tape-face';
    if (prog) prog.style.width = '0%';
    if (clock) clock.textContent = '2026-11-02 23:47:12';
    staticNoise(0.7, 0.05, 2600);
    lowDrone(6, 0.03);
    var steps = [
      { t: 300, prog: 3 },
      { t: 1000, walker: 's1', clock: '23:47:15', prog: 8 },
      { t: 4200, walker: 's2', clock: '23:47:22', prog: 16 },
      { t: 7400, walker: 's3', clock: '23:47:29', prog: 26, beat: true },
      { t: 10600, walker: 's4', clock: '23:47:36', prog: 36, beat: true },
      { t: 13800, walker: 's5', clock: '23:47:43', prog: 46, beat: true },
      { t: 15400, walker: 's5', clock: '23:47:50', prog: 56, beat: true },
      { t: 16600, walker: 's5', clock: '23:47:56', prog: 63, beat: true, glitch: true },
      { t: 17500, face: true, clock: '23:47:59', prog: 78, stinger: true, shake: true },
      { t: 18200, facePush: true, prog: 84 },
      { t: 19300, static: true, prog: 92 },
      { t: 20900, calm: true, prog: 100 }
    ];
    steps.forEach(function (s) {
      tapeTimers.push(setTimeout(function () { tapeStep(s); }, s.t));
    });
    tapeTimers.push(setTimeout(function () {
      if (tapePostKey) { finishTapePost(); return; }
      setActions([{ label: '重播', act: 'tape-replay' }, { label: '关掉录像', act: 'tape-close', cls: 'primary' }]);
    }, 21300));
  }

  function finishTapePost() {
    var k = tapePostKey || 'tape';
    var first = !state.tapeSeen;
    state.tapeSeen = true;
    if (first) state.round += 1;
    state.threads[k] = 1;
    state.done[k] = true;
    state.threadAct[k] = Date.now();
    tapePostKey = null;
    state.currentThread = k;
    threadFrom = 'hub';
    clearTapeTimers();
    save();
    go('thread');
  }

  function tapeStep(s) {
    var screen = document.getElementById('tapeScreen');
    var walker = document.getElementById('tapeWalker');
    var face = document.getElementById('tapeFace');
    var clock = document.getElementById('tapeClock');
    var prog = document.getElementById('tapeProg');
    var staticEl = document.getElementById('tapeStatic');
    var tear = document.getElementById('tapeTear');
    if (!screen || !walker || !face) return;
    if (prog) prog.style.width = s.prog + '%';

    if (s.walker) {
      walker.classList.add('on');
      walker.classList.remove('s1', 's2', 's3', 's4');
      walker.classList.add(s.walker);
    }
    if (s.glitch) { screen.classList.add('glitch'); glitchBurst(); }
    if (s.face) {
      walker.classList.remove('on');
      face.classList.add('on');
      screen.classList.add('glitch');
    }
    if (s.facePush) face.classList.add('push');
    if (s.shake) {
      screen.classList.remove('shake');
      void screen.offsetWidth;
      screen.classList.add('shake');
    }
    if (s.static) {
      if (staticEl) staticEl.classList.add('on');
      if (tear) tear.classList.add('on');
      screen.classList.add('glitch');
      if (clock) clock.textContent = '--:--:--';
      scareStinger();
      staticNoise(1.8, 0.13, 3200);
    }
    if (s.calm) {
      if (staticEl) staticEl.classList.remove('on');
      if (tear) tear.classList.remove('on');
      screen.classList.remove('glitch', 'shake');
      walker.className = 'tape-walker';
      face.className = 'tape-face';
      if (clock) clock.textContent = '2026-11-02 23:47:12';
      staticNoise(0.6, 0.02, 600);
    }
    if (clock && s.clock) clock.textContent = '2026-11-02 ' + s.clock;
    if (s.stinger) scareStinger();
    if (s.beat) heartbeat(2);
  }

  function stopTape() {
    clearTapeTimers();
  }

  /* ---------------- 私信 ---------------- */
  var DM_SCRIPTS = {
    case: {
      name: '版主·夜巡', ava: '夜',
      lines: ['你在集中讨论帖里回的那句话，我看到了。', '有件事不适合放在版里说。最近别一个人去河边。'],
      replies: [
        { label: '为什么提醒我', mine: '为什么突然提醒我？', reply: '因为上一个在帖子里追问监控的人，已经三天没上线了。' },
        { label: '你知道内情？', mine: '你是不是知道什么？', reply: '我只知道，监控坏掉的那段时间，版里一直有人在删帖。' }
      ]
    },
    news: {
      name: '南郊晚报·程', ava: '报',
      lines: ['你回帖问学校为什么比媒体快。', '这个问题我私下回答你：因为通报是学校先看到的。'],
      replies: [
        { label: '你怎么知道', mine: '你怎么知道是学校先拿到的？', reply: '我在这行干了十年。谁先拿到通稿，谁就知道得早。' },
        { label: '你在暗示什么', mine: '你到底在暗示什么？', reply: '别急着写。先确认死者是谁。', clue: 'r12' }
      ]
    },
    dorm: {
      name: '匿名 3321', ava: '匿',
      lines: ['你也在 26 级这栋楼住？', '这两天晚上别走西侧楼梯。查寝只是借口。'],
      replies: [
        { label: '你看到什么了', mine: '你看到什么了？', reply: '有人在楼道里挨个试门。不是宿管，宿管有钥匙。' },
        { label: '为什么告诉我', mine: '为什么告诉我？', reply: '因为你回帖说，你也听见了哭声。' }
      ]
    },
    qmg: {
      name: '吃货老张', ava: '张',
      lines: ['你回帖问的那家清真肉店，上个月就关门了。', '店主搬去河对岸了，别去巷子里找他。'],
      replies: [
        { label: '他怎么突然搬了', mine: '他怎么突然搬了？', reply: '拆迁通知下来的第二天就搬了。连冰柜都没要。' },
        { label: '巷子里有什么', mine: '巷子里到底有什么？', reply: '晚上有人往河边拉东西。别问是谁，我没看清。' }
      ]
    },
    river: {
      name: '夜航船', ava: '船',
      lines: ['你回的那句，和别人说的对上了。', '今晚十二点，老河桥下会有人点烟。别去看。'],
      replies: [
        { label: '你怎么知道', mine: '你怎么知道会有人去？', reply: '因为我也收到过同样的私信。发信人已经注销了。' },
        { label: '你去了吗', mine: '你去了吗？', reply: '去了。回来以后，我手机里多了六张不是我拍的照片。' }
      ]
    },
    tree: {
      name: '匿名', ava: '匿',
      lines: ['你看见的那个人，也在我窗外站过。', '他手里拿着一串钥匙。我数过，一共六把。'],
      replies: [
        { label: '六把钥匙？', mine: '六把钥匙是开什么的？', reply: '我不知道。但第二天，宿舍楼下少了一辆自行车。' },
        { label: '你报警了吗', mine: '你报警了吗？', reply: '报了。警察来之前，那个人就已经不在了。' }
      ]
    },
    missing: {
      name: '小满', ava: '满',
      lines: ['我是林琴的室友。', '你回帖说想找她。今晚别去河边，真的。'],
      replies: [
        { label: '她最后说了什么', mine: '她最后跟你说了什么？', reply: '她说「有人替我回帖」。我以为她在开玩笑。', clue: 'c9' },
        { label: '你还好吗', mine: '你还好吗？', reply: '不好。她的床位还空着，我每天都不敢关灯。' }
      ]
    },
    classmate: {
      name: '陈默', ava: '默',
      lines: ['你回帖的语气，越来越像她。', '我不是在骂你。她也这么问过别人。'],
      replies: [
        { label: '像到什么程度', mine: '像到什么程度？', reply: '连标点都一样。她习惯在句尾留一个空格。', clue: 's8' },
        { label: '她的笔记本还在吗', mine: '她的笔记本还在吗？', reply: '撕了。只剩最后一页，写着一个日期。' }
      ]
    },
    camera: {
      name: '阿哲', ava: '哲',
      lines: ['你还在看那个监控帖吗？', '我刚被叫去谈话了。他们问我，是不是我把日志发到论坛的。'],
      replies: [
        { label: '你说了什么', mine: '你怎么说的？', reply: '我说没有。可登录记录上，确实是我的账号。', clue: 'c20' },
        { label: '你现在在哪', mine: '你现在在哪？', reply: '值班室。门反锁了。走廊里有人走来走去。' }
      ]
    },
    counsel: {
      name: '周医生', ava: '周',
      lines: ['你回帖问谁能改预约记录。', '我把截图删了。但有一件事我没发在论坛上。'],
      replies: [
        { label: '什么事', mine: '还有什么事？', reply: '林琴第三次预约的咨询师签名栏里，写的是你的名字。', clue: 'c13' },
        { label: '你在开玩笑', mine: '你在开玩笑吧。', reply: '我倒希望是。你的名字，上周也出现在预约表上。' }
      ]
    },
    market2: {
      name: '收废品老刘', ava: '刘',
      lines: ['你就是论坛上那个总回帖的学生？', '我劝你一句，别再问了。'],
      replies: [
        { label: '他找过你麻烦吗', mine: '他找过你麻烦吗？', reply: '没有。但他知道我在哪摆摊，知道我几点收摊。', clue: 'c11' },
        { label: '你告诉他什么了', mine: '你告诉他什么了？', reply: '我说论坛上学生多，我哪记得住。' }
      ]
    },
    window: {
      name: '守桥人', ava: '桥',
      lines: ['那张照片不是我拍的。', '发照片的人，用的是你的账号。'],
      replies: [
        { label: '你怎么知道', mine: '你怎么知道是我的账号？', reply: '照片的信息里，设备型号和你发帖的手机一样。', clue: 'c15' },
        { label: '你现在安全吗', mine: '你现在安全吗？', reply: '我把窗帘拉上了。但我知道，他还在对面。' }
      ]
    },
    voice: {
      name: '匿名 0714', ava: '7',
      lines: ['我把录音备份发你了。', '别在宿舍听。去有人的地方。'],
      replies: [
        { label: '你听清最后一句了吗', mine: '你听清最后一句了吗？', reply: '听清了。是你的名字。', clue: 'c16' },
        { label: '你报警了吗', mine: '你报警了吗？', reply: '报了。警察来的时候，录音里只剩下水声。' }
      ]
    },
    letter: {
      name: '匿名', ava: '信',
      lines: ['信是我放的。', '你看到的那一行，是写给你的。'],
      replies: [
        { label: '为什么给我', mine: '为什么给我？', reply: '因为名单上最后一个名字，是你。', clue: 'c14' },
        { label: '你认识林琴吗', mine: '你认识林琴吗？', reply: '不认识。我只是替她把信放回去。', clue: 's13' }
      ]
    },
    prank: {
      name: '匿名 0000', ava: '0',
      lines: ['别再回帖了。', '你每回一句，我就多知道一点你在哪。'],
      replies: [
        { label: '你是谁', mine: '你是谁？', reply: '你不需要知道。你只要知道，我一直在看。' },
        { label: '我不怕', mine: '我不怕你。', reply: '不怕的人，最后都会来河边。' }
      ]
    },
    final: {
      name: '03:14', ava: '我',
      lines: ['你还在看。', '那条回复不是我写的。'],
      replies: [
        { label: '那是谁写的', mine: '那是谁写的？', reply: '你。凌晨三点十四分，你坐起来，打了那行字，然后忘了。', clue: 's12' },
        { label: '你想怎么样', mine: '你想怎么样？', reply: '不想怎么样。名单已经写完了。', clue: 'c17' }
      ]
    }
  };

  function maybeUnlockDm(key) {
    if (!DM_SCRIPTS[key] || state.dms[key]) return;
    state.dms[key] = { read: false, pick: null, time: '刚刚', at: Date.now() };
    save();
    updateBadges();
    toast('「' + DM_SCRIPTS[key].name + '」请求添加你为好友', 'got');
  }

  function openDm(key) {
    if (!DM_SCRIPTS[key] || !state.dms[key]) return;
    state.currentDm = key;
    state.dms[key].read = true;
    save();
    updateBadges();
    go('dm');
  }

  function dmPickOf(d) {
    return (d && (d.pick === 0 || d.pick)) ? d.pick : null;
  }

  function renderDm() {
    state.scene = 'dm';
    var key = state.currentDm;
    var s = DM_SCRIPTS[key];
    var d = state.dms[key];
    if (!s || !d) { go('messages'); return; }
    var rows = '';
    s.lines.forEach(function (line) {
      rows += '<div class="dm-row them">' +
        '<div class="dm-ava dm-ico-' + key + '">' + esc(s.ava) + '</div>' +
        '<div class="dm-bubble">' + esc(line) + '</div></div>';
    });
    var pi = dmPickOf(d);
    var picked = pi === null ? null : s.replies[pi];
    if (picked) {
      rows += '<div class="dm-row me"><div class="dm-bubble">' + esc(picked.mine) + '</div></div>';
      rows += '<div class="dm-row them">' +
        '<div class="dm-ava dm-ico-' + key + '">' + esc(s.ava) + '</div>' +
        '<div class="dm-bubble">' + esc(picked.reply) + '</div></div>';
    }
    view.innerHTML =
      '<div class="dm-page">' +
        '<div class="dm-req">你已添加「' + esc(s.name) + '」为好友</div>' +
        '<div class="dm-day">今天 23:58</div>' +
        rows +
      '</div>';
    if (!picked) {
      setActions(s.replies.map(function (r, i) {
        return { label: r.label, act: 'dm-reply', data: { i: i } };
      }));
    } else {
      setActions([]);
    }
    view.scrollTop = view.scrollHeight;
  }

  function dmReply(i) {
    var key = state.currentDm;
    var s = DM_SCRIPTS[key];
    var d = state.dms[key];
    if (!s || !d || !s.replies[i]) return;
    d.pick = i;
    d.read = true;
    d.time = '刚刚';
    d.at = Date.now();
    if (s.replies[i].clue) collectClue(s.replies[i].clue);
    save();
    updateBadges();
    renderDm();
    updateChrome();
  }

  function renderMessages() {
    state.scene = 'messages';
    var order = Object.keys(DM_SCRIPTS);
    var keys = order.filter(function (k) { return !!state.dms[k]; });
    keys.sort(function (a, b) {
      var ta = state.dms[a].at, tb = state.dms[b].at;
      var na = typeof ta === 'number', nb = typeof tb === 'number';
      if (na && nb && ta !== tb) return tb - ta;
      if (na && !nb) return -1;
      if (!na && nb) return 1;
      return order.indexOf(b) - order.indexOf(a);
    });
    var items = keys.map(function (k) {
      var s = DM_SCRIPTS[k];
      var d = state.dms[k];
      var pi = dmPickOf(d);
      var preview = pi === null ? s.lines[s.lines.length - 1] : s.replies[pi].reply;
      return {
        at: typeof d.at === 'number' ? d.at : 0,
        html: '<div class="msg-item' + (d.read ? '' : ' unread') + '" data-act="open-dm" data-key="' + k + '">' +
          '<div class="msg-ico dm-ico-' + k + '">' + esc(s.ava) + '</div>' +
          '<div class="msg-main">' +
            '<div class="msg-t">' + esc(s.name) + (d.read ? '' : '<i class="dm-dot"></i>') + '</div>' +
            '<div class="msg-s">' + esc(preview) + '</div>' +
          '</div>' +
          '<span class="msg-time">' + esc(d.time || '刚刚') + '</span>' +
        '</div>'
      };
    });
    items.sort(function (a, b) { return b.at - a.at; });
    view.innerHTML =
      '<div class="msg-page">' +
        '<div class="page-head"><b>消息</b><span class="page-count">' + items.length + ' 条</span></div>' +
        '<div class="msg-list">' +
          items.map(function (x) { return x.html; }).join('') +
          (keys.length ? '' : '<div class="dm-empty"><b>还没有新的私信</b><p>在帖子下面回复几句，可能会有人来加你为好友。</p></div>') +
        '</div>' +
        '<p class="hub-tip">私信只有你和对方可见。和不同的人聊，会听到不同的说法。</p>' +
      '</div>';
    setActions([]);
  }

  /* ---------------- 导航 ---------------- */
  function scrollKey(scene) {
    if (scene === 'thread') return 'thread:' + state.currentThread;
    if (scene === 'visit') return 'visit:' + state.currentVisit;
    return scene;
  }

  function go(scene, opts) {
    if (scene !== 'visit' && visitScareEl) {
      if (visitScareEl.parentNode) visitScareEl.parentNode.removeChild(visitScareEl);
      visitScareEl = null;
    }
    if (scene !== 'verdict' && verdictScareEl) {
      if (verdictScareEl.parentNode) verdictScareEl.parentNode.removeChild(verdictScareEl);
      verdictScareEl = null;
      screenEl.classList.remove('shaking');
    }
    if (scene !== 'video') stopTape();
    if (state.scene !== scene) {
      scrollPos[scrollKey(state.scene)] = view.scrollTop;
    }
    state.scene = scene;
    screenEl.scrollTop = 0;
    if (scene === 'hub') renderHub();
    else if (scene === 'thread') renderThread();
    else if (scene === 'visit') renderVisit();
    else if (scene === 'reason') renderReason();
    else if (scene === 'ending') renderEnding();
    else if (scene === 'verdict') renderVerdict();
    else if (scene === 'mine') renderMine();
    else if (scene === 'diary') renderDiary();
    else if (scene === 'video') renderTape();
    else if (scene === 'messages') renderMessages();
    else if (scene === 'dm') renderDm();
    view.scrollTop = (opts && opts.restore) ? (scrollPos[scrollKey(scene)] || 0) : 0;
    updateChrome();
    save();
  }

  function goBack() {
    var s = state.scene;
    if (s === 'thread') go(threadFrom, { restore: true });
    else if (s === 'visit') go(visitFrom, { restore: true });
    else if (s === 'reason') go(reasonFrom, { restore: true });
    else if (s === 'verdict') go('reason', { restore: true });
    else if (s === 'mine') go(mineFrom, { restore: true });
    else if (s === 'diary') go('mine', { restore: true });
    else if (s === 'video') {
      if (tapePostKey) { state.currentThread = tapePostKey; go('thread'); }
      else go('hub', { restore: true });
    }
    else if (s === 'dm') go('messages', { restore: true });
    else go('hub', { restore: true });
  }

  /* ---------------- 事件 ---------------- */
  function handleAct(act, el) {
    switch (act) {
      case 'open-thread': openThread(el.dataset.key); break;
      case 'open-visit': enterVisit(el.dataset.key); break;
      case 'visit-next': visitNext(); break;
      case 'visit-leave': leaveVisit(); break;
      case 'open-dm': openDm(el.dataset.key); break;
      case 'dm-reply': dmReply(parseInt(el.dataset.i, 10)); break;
      case 'go-hub': go('hub', { restore: true }); break;
      case 'open-diary': openDiary(); break;
      case 'tab-diary': openDiary(); break;
      case 'open-tape': openTape(); break;
      case 'tape-play': startTape(); break;
      case 'tape-replay': startTape(); break;
      case 'tape-close': go('messages', { restore: true }); break;
      case 'diary-back': goBack(); break;
      case 'mine-back': go(mineFrom, { restore: true }); break;
      case 'go-reason': closeModal(); goReason(); break;
      case 'thread-choice': threadChoose(parseInt(el.dataset.i, 10)); break;
      case 'pick-clue': addDraftClue(el.dataset.id); break;
      case 'remove-clue': removeDraftClue(el.dataset.id); break;
      case 'submit-reason': submitReason(); break;
      case 'verdict-believe-first': verdictBelieveFirst(); break;
      case 'verdict-deny-first': verdictDenyFirst(); break;
      case 'verdict-believe-second': verdictBelieveSecond(); break;
      case 'verdict-deny-both': verdictDenyBoth(); break;
      case 'back-prev': backFromEnding(); break;
      case 'quit': confirmQuit(); break;
      case 'do-quit': closeModal(); quitEnding(); break;
      case 'confirm-restart': confirmRestart(); break;
      case 'restart-now': doRestart(); break;
      case 'open-memo': openMinePage(state.scene); break;
      case 'close-modal': closeModal(); break;
      case 'enter-bbs': enterBbs(); break;
      case 'back-to-news': closeModal(); go('hub'); newsLayer.classList.remove('hide'); break;
      case 'toggle-shield': toggleShield(); break;
      case 'tab-market': go('hub', { restore: true }); break;
      case 'tab-memo': go('messages'); break;
      case 'tab-mine': openMinePage('hub'); break;
      case 'open-quick': openQuick(); break;
      default: break;
    }
  }

  function enterBbs() {
    state.started = true;
    closeModal();
    newsLayer.classList.add('hide');
    startAmbient();
    if (state.ending) { state.scene = 'ending'; renderEnding(); }
    else go('hub');
    save();
  }

  function resumeScene() {
    var s = state.scene;
    if (s === 'thread' && !THREADS[state.currentThread]) return 'hub';
    if (s === 'visit' && !VISITS[state.currentVisit]) return 'hub';
    if (s === 'ending' && !state.ending) return 'hub';
    if (s === 'dm' && !state.dms[state.currentDm]) return 'messages';
    if (['hub', 'thread', 'visit', 'reason', 'ending', 'verdict', 'mine', 'messages', 'dm', 'diary'].indexOf(s) < 0) return 'hub';
    return s;
  }

  function toggleShield() {
    state.shield = !state.shield;
    save();
    updateChrome();
    Array.prototype.forEach.call(document.querySelectorAll('[data-switch="shield"]'), function (sw) {
      sw.classList.toggle('on', state.shield);
    });
    toast(state.shield ? '已开启恐怖内容屏蔽' : '已关闭恐怖内容屏蔽');
    if (state.scene === 'thread') {
      var keep = view.scrollTop;
      renderThread();
      view.scrollTop = keep;
    }
  }

  document.addEventListener('click', function (e) {
    var clue = e.target.closest('.clue-mark');
    if (clue) {
      e.stopPropagation();
      if (clue.classList.contains('got')) { toast('该线索已经收集'); return; }
      var ids = (clue.dataset.clues || clue.dataset.clue || '').split(',').filter(Boolean);
      collectMany(ids, clue);
      return;
    }
    var actEl = e.target.closest('[data-act]');
    if (actEl) {
      if (actEl.disabled) return;
      e.preventDefault();
      handleAct(actEl.dataset.act, actEl);
      return;
    }
    var board = e.target.closest('[data-board]');
    if (board) {
      state.boardFilter = board.dataset.board;
      save();
      renderHub();
      view.scrollTop = 0;
      updateChrome();
      return;
    }
    var tab = e.target.closest('[data-filter]');
    if (tab) {
      updateMemoFilter(tab.dataset.filter);
    }
  });

  backBtn.addEventListener('click', function () {
    if (state.scene === 'ending') return;
    goBack();
  });
  document.getElementById('closeNewsBtn').addEventListener('click', function () {
    newsLayer.classList.add('hide');
    showWarning();
  });

  function tickClock() {
    var d = new Date();
    document.getElementById('sbTime').textContent =
      String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tickClock();
  setInterval(tickClock, 30000);

  /* ---------------- 启动 ---------------- */
  loadState();
  applyTension();
  updateBadges();
  updateChrome();

  if (state.started) {
    newsLayer.classList.add('hide');
    go(resumeScene());
    toast('已回到上次停留的位置');
  } else {
    newsScroll.scrollTop = 0;
  }
})();
