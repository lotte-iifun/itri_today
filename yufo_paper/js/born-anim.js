/* =========================================================
   首頁「悉達多太子誕生」動畫控制

   時間軸（循環播放，幕與幕之間以 1.4 秒淡入淡出交疊）
   第一幕 太子誕生    7.0 秒
   第二幕 七步蓮花    9.5 秒
   第三幕 光芒擴散    7.0 秒
   第四幕 覺醒之光    8.0 秒
   ========================================================= */
(function () {
  'use strict';

  const SCENES = [
    { name: '悉達多太子誕生', duration: 7000 },
    { name: '七步蓮花綻放',   duration: 9500 },
    { name: '光芒逐漸擴散',   duration: 7000 },
    { name: '佛陀誕生・覺醒之光', duration: 8000 }
  ];

  /* 七步蓮花的落點：x, y 是舞台百分比（y 為蓮花底部），w 為蓮花寬度 */
  const STEPS = [
    { x: 11, y: 66, w: 21 }, { x: 23, y: 84, w: 23 }, { x: 37, y: 68, w: 22 },
    { x: 50, y: 87, w: 26 }, { x: 63, y: 70, w: 23 }, { x: 77, y: 89, w: 27 },
    { x: 87, y: 72, w: 25 }
  ];
  const STEP_START = 1200;   // 第二幕淡入後才起步
  const STEP_TIME  = 950;    // 每一步的時間
  const HOP_TIME   = 650;    // 其中跳躍占用的時間
  const NUMS = '一二三四五六七';

  const $ = (s) => document.querySelector(s);
  const root    = $('#idHomeBornAnim');
  const scenes  = root.querySelectorAll('.scene');
  const tabs    = root.querySelectorAll('[data-go]');
  const caption = $('#idCaption');
  const walker  = $('#idWalker');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0, elapsed = 0, last = null;
  let paused = false, autoPlay = true;

  /* ---------- 建立七朵蓮花 ---------- */
  const lotuses = STEPS.map((p) => {
    const img = document.createElement('img');
    img.src = 'images/lotus-step.webp';
    img.alt = '';
    img.className = 'step-lotus';
    Object.assign(img.style, { left: p.x + '%', top: p.y + '%', width: p.w + '%', zIndex: p.y > 80 ? 2 : 1 });
    $('#idStepLotus').appendChild(img);
    return img;
  });

  /* 太子站在蓮花上的腳底位置：由蓮花底部往上約 0.2 倍蓮花寬度 */
  const footOf = (p) => ({ x: p.x, y: p.y - p.w * 0.2 });

  /* ---------- 第二幕：依時間計算太子位置與蓮花開合 ---------- */
  function drawSteps(t) {
    const raw = (t - STEP_START) / STEP_TIME;                 // 目前走到第幾步
    const i = Math.min(Math.max(Math.floor(raw), 0), STEPS.length - 1);
    const k = raw < 0 ? 0 : Math.min((raw - i) * STEP_TIME / HOP_TIME, 1);

    // 轉換：太子要踏上的那一朵先綻放（淡入＋彈出）
    lotuses.forEach((el, n) => el.classList.toggle('is-bloom', raw >= 0 && n <= i));

    const to = footOf(STEPS[i]);
    const from = i === 0 ? { x: to.x - 4, y: to.y - 8 } : footOf(STEPS[i - 1]);
    const ease = reduceMotion ? 1 : k * k * (3 - 2 * k);      // 起步與落地放慢
    const hop = reduceMotion ? 0 : Math.sin(Math.PI * k) * 8; // 跳躍弧線高度(%)

    walker.style.left = from.x + (to.x - from.x) * ease + '%';
    walker.style.top  = from.y + (to.y - from.y) * ease - hop + '%';
    walker.style.rotate = Math.sin(Math.PI * k) * (i % 2 ? -5 : 5) + 'deg';
    walker.style.opacity = Math.min(Math.max((t - 500) / 700, 0), 1);  // 太子淡入

    const text = raw < 0 ? SCENES[1].name : `${SCENES[1].name}・第${NUMS[i]}步`;
    if (caption.textContent !== text) caption.textContent = text;
  }

  /* ---------- 切換場景（淡入淡出由 CSS 的 .is-active 處理） ---------- */
  function go(index) {
    current = (index + SCENES.length) % SCENES.length;
    elapsed = 0;

    scenes.forEach((el, n) => {
      const on = n === current;
      el.classList.remove('is-active');
      if (on) {
        void el.offsetWidth;            // 強制重排，讓幕內動畫從頭播放
        el.classList.add('is-active');
      }
    });
    tabs.forEach((b, n) => {
      b.classList.toggle('is-on', n === current);
      b.setAttribute('aria-current', n === current);
    });
    caption.textContent = SCENES[current].name;
    if (current === 1) drawSteps(paused ? SCENES[1].duration : 0);  // 暫停中直接顯示走完七步
  }

  /* ---------- 主迴圈 ---------- */
  function tick(now) {
    const dt = last === null ? 0 : Math.min(now - last, 100);  // 分頁切回時不跳幕
    last = now;
    if (!paused) {
      elapsed += dt;
      if (current === 1) drawSteps(elapsed);
      if (autoPlay && elapsed >= SCENES[current].duration) go(current + 1);
    }
    requestAnimationFrame(tick);
  }

  tabs.forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));

  const pauseBtn = $('#idBtnPause');
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    document.body.classList.toggle('is-paused', paused);
    pauseBtn.textContent = paused ? '播放動畫' : '暫停動畫';
    pauseBtn.setAttribute('aria-pressed', paused);
  });

  /* ---------- 飄落花瓣與金色光點 ---------- */
  function scatter(host, count, setup) {
    for (let n = 0; n < count; n++) {
      const el = document.createElement('i');
      setup(el.style, n);
      host.appendChild(el);
    }
  }
  scatter($('#idPetals'), 18, (s, n) => {
    s.left = (n * 37 % 100) + 8 + '%';
    s.animationDuration = 9 + (n % 5) * 2 + 's';
    s.animationDelay = -(n * 1.7) + 's';
    s.scale = 0.6 + (n % 4) * 0.2;
  });
  scatter($('#idSparks'), 16, (s, n) => {
    s.left = 15 + (n * 43 % 70) + '%';
    s.top = 10 + (n * 29 % 65) + '%';
    s.animationDelay = -(n * 0.6) + 's';
    s.scale = 0.5 + (n % 3) * 0.3;
  });

  /* ---------- 對話框（文字與連結請依實際內容替換） ---------- */
  const TEXT = {
    ritual:  ['配合儀軌浴佛', '此處串接完整儀軌流程頁面。'],
    simple:  ['單純浴佛', '此處串接簡易浴佛流程頁面。'],
    about:   ['浴佛簡介', '浴佛節紀念釋迦牟尼佛的誕生，漢傳佛教於農曆四月初八舉行浴佛。'],
    meaning: ['浴佛意義', '以香湯灌沐太子像，同時提醒自己洗滌內心的煩惱，長養清淨與慈悲。'],
    settings:['設定', '']
  };
  const dialog = $('#idDialog');
  document.querySelectorAll('[data-dialog]').forEach((b) => b.addEventListener('click', () => {
    const [title, text] = TEXT[b.dataset.dialog];
    $('#idDialogTitle').textContent = title;
    $('#idDialogText').textContent = text;
    $('#idSettings').hidden = b.dataset.dialog !== 'settings';
    dialog.showModal();
  }));
  $('#idOptPetals').addEventListener('change', (e) => { $('#idPetals').hidden = !e.target.checked; });
  $('#idOptAuto').addEventListener('change', (e) => { autoPlay = e.target.checked; });

  go(0);
  requestAnimationFrame(tick);
})();
