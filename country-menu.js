/* ==========================================================================
   CountryMenu — 原生的地标语言切换菜单
   零依赖、单文件：原地图（地标分层）在 assets/country-lands.json 中按语言存放。
   用法：
     <div id="app"></div>
     <script src="country-menu.js"></script>
     <script>CountryMenu.mount(document.getElementById('app'), { first: 'zh' });</script>
   ========================================================================== */
(function (global) {
  'use strict';

  // ---- 词条：七种语言 × 七个界面词 ----------------------------------------
  const LANGS = ['en', 'de', 'es', 'pt', 'tr', 'ja', 'zh'];
  const LANG_NAMES = {
    en: 'English', de: 'Deutsch', es: 'Español', pt: 'Português',
    tr: 'Türkçe', ja: '日本語', zh: '简体中文',
  };
  const LANG_TAGS = { en: 'en', de: 'de', es: 'es', pt: 'pt', tr: 'tr', ja: 'ja', zh: 'zh-Hans' };
  const WORDS = {
    feedback: { en: 'Feedback', de: 'Feedback', es: 'Comentarios', pt: 'Feedback', tr: 'Geri bildirim', ja: 'フィードバック', zh: '反馈' },
    follow: { en: 'Follow on X', de: 'Auf X folgen', es: 'Síguenos en X', pt: 'Seguir no X', tr: "X'te takip et", ja: 'Xでフォロー', zh: '在 X 上关注' },
    theme: { en: 'Theme', de: 'Theme', es: 'Tema', pt: 'Tema', tr: 'Tema', ja: 'テーマ', zh: '主题' },
    columns: { en: 'Columns', de: 'Spalten', es: 'Columnas', pt: 'Colunas', tr: 'Sütunlar', ja: 'カラム', zh: '列' },
    language: { en: 'Language', de: 'Sprache', es: 'Idioma', pt: 'Idioma', tr: 'Dil', ja: '言語', zh: '语言' },
    pricing: { en: 'Pricing', de: 'Preise', es: 'Precios', pt: 'Preços', tr: 'Fiyatlar', ja: '料金', zh: '定价' },
    login: { en: 'Log in', de: 'Anmelden', es: 'Iniciar sesión', pt: 'Entrar', tr: 'Giriş yap', ja: 'ログイン', zh: '登录' },
  };

  // ---- 图标小动作 ---------------------------------------------------------
  const SOFT = 'cubic-bezier(.45, 0, .2, 1)';
  const MOVES = {
    bar:   { frames: [{ transform: 'none' }, { transform: 'scaleY(.35)', offset: .35 }, { transform: 'scaleY(1.12)', offset: .7 }, { transform: 'none' }], takes: 620, late: 90, step: 70 },
    rays:  { frames: [{ transform: 'none' }, { transform: 'rotate(90deg) scale(.72)', offset: .5 }, { transform: 'rotate(180deg)' }], takes: 950, late: 150 },
    moon:  { frames: [{ transform: 'none' }, { transform: 'rotate(-32deg)', offset: .35 }, { transform: 'rotate(12deg)', offset: .7 }, { transform: 'none' }], takes: 850, late: 190 },
    x:     { frames: [{ transform: 'perspective(60px) rotateY(0deg)' }, { transform: 'perspective(60px) rotateY(360deg)' }], takes: 950, late: 230 },
    bubble:{ frames: [{ transform: 'none' }, { transform: 'rotate(-9deg) scale(1.1)', offset: .3 }, { transform: 'rotate(4deg)', offset: .62 }, { transform: 'none' }], takes: 760, late: 290 },
    dot:   { frames: [{ opacity: 0, transform: 'translateY(2px)' }, { opacity: 1, transform: 'translateY(-1.5px)', offset: .22 }, { opacity: 1, transform: 'none', offset: .4 }, { opacity: 1, transform: 'none', offset: .78 }, { opacity: 0, transform: 'none' }], takes: 1150, late: 340, step: 110 },
    star:  { frames: [{ transform: 'none' }, { transform: 'rotate(90deg) scale(.45)', offset: .42 }, { transform: 'rotate(180deg) scale(1.16)', offset: .78 }, { transform: 'rotate(180deg)' }], takes: 1000, late: 360 },
    ring:  { frames: [{ 'stroke-dashoffset': 0 }, { 'stroke-dashoffset': -57 }], takes: 1000, late: 360 },
    line:  { frames: [{ transform: 'none' }, { transform: 'scaleX(.4)', offset: .4 }, { transform: 'none' }], takes: 640, late: 420, step: 90 },
  };
  function moveIcons(root) {
    return Object.entries(MOVES).flatMap(([name, { frames, takes, late, step = 0 }]) =>
      Array.from(root.querySelectorAll(`[data-move="${name}"]`), (node, i) =>
        node.animate(frames, { duration: takes, delay: late + i * step, easing: SOFT })));
  }

  let uid = 0;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SVG_TAGS = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'defs', 'clipPath', 'mask', 'linearGradient', 'radialGradient', 'stop', 'use']);
  function h(tag, attrs, ...children) {
    // SVG 子元素也必须用 SVG 命名空间创建，否则在 HTML 里只会得到 0×0 的未知元素
    const node = SVG_TAGS.has(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') { if (node instanceof SVGElement) node.setAttribute('class', v); else node.className = v; }
      else if (k === 'text') node.textContent = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') { for (const [sk, sv] of Object.entries(v)) { if (sk.startsWith('--')) node.style.setProperty(sk, sv); else node.style[sk] = sv; } }
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k === 'viewBox' && node instanceof SVGElement) node.setAttributeNS(null, 'viewBox', v);
      else node.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) {
      if (c == null || c === false) continue;
      node.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  // ---- Word：文字改写时逐字翻转 -------------------------------------------
  // 旧文字逐字退场（向上翻转、模糊），新文字逐字进场（从下方弹起），
  // 宽度跟着最新文字平滑过渡。fit=true 时宽度随文字自适应（头部按钮）。
  function createWord({ text: initial, lang: initialLang, late = 0, fit = false }) {
    const el = h('span', { class: 'cm-word', style: { '--late': late + 'ms' } });
    let words = [{ id: 0, text: initial || '', lang: initialLang }];
    let width = 0;

    function render() {
      const last = words[words.length - 1];
      el.replaceChildren(h('span', { class: 'cm-said', text: last.text }));
      for (const word of words) {
        const letters = h('span', {
          class: 'cm-letters',
          lang: LANG_TAGS[word.lang] || undefined,
          'data-out': word !== last ? true : null,
          'data-new': word.id > 0 ? true : null,
          'aria-hidden': 'true',
        });
        [...word.text].forEach((letter, i) => {
          const span = h('span', { style: { '--i': i } });
          span.textContent = letter;
          letters.append(span);
        });
        el.append(letters);
      }
      const lastEl = el.lastElementChild;
      if (fit && lastEl && lastEl.offsetWidth) {
        width = lastEl.offsetWidth;
        el.style.width = width + 'px';
      }
    }
    render();

    let watch = null;
    if (fit) {
      watch = new ResizeObserver(() => {
        const lastEl = el.lastElementChild;
        if (lastEl && lastEl.offsetWidth) {
          width = lastEl.offsetWidth;
          el.style.width = width + 'px';
        }
      });
      watch.observe(el);
    }

    const controller = {
      el,
      set(nextText, nextLang) {
        const last = words[words.length - 1];
        if (nextText === last.text && nextLang === last.lang) return;
        words = [...words, { id: last.id + 1, text: nextText, lang: nextLang }].slice(-2);
        render();
        clearTimeout(controller.timer);
        controller.timer = setTimeout(() => {
          words = words.slice(-1);
          render();
        }, 900);
      },
      destroy() { watch && watch.disconnect(); clearTimeout(controller.timer); },
    };
    return controller;
  }

  // ---- 地球图标：每次切换语言，经线绕球体转一圈 ---------------------------
  const MERIDIANS = [25, -25, 155, 205];
  function meridian(longitude, turn) {
    const angle = ((longitude + turn) * Math.PI) / 180;
    const x = Math.sin(angle);
    return {
      d: `M12 3A${Math.max(.01, Math.abs(x) * 9).toFixed(3)} 9 0 0 ${x > 0 ? 1 : 0} 12 21`,
      near: Math.cos(angle) > 0,
    };
  }
  function createGlobe() {
    const paths = MERIDIANS.map(() => h('path'));
    const svg = h('svg', {
      class: 'cm-globe', width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none',
      stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'aria-hidden': 'true',
    }, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M3 12h18' }), ...paths);
    function paint(turn) {
      MERIDIANS.forEach((lon, i) => {
        const line = meridian(lon, turn);
        paths[i].setAttribute('d', line.d);
        paths[i].setAttribute('opacity', line.near ? '1' : '.28');
      });
    }
    paint(0);
    let frame = 0, start = 0;
    return {
      svg,
      spin() {
        cancelAnimationFrame(frame);
        start = 0;
        const draw = (time) => {
          const t = Math.min(1, (time - (start || (start = time))) / 1500);
          const round = 360 * (t < .3 ? (t * t) / .51 : 1 - Math.pow(1 - t, 3) * (1 - .09 / .51) / .343);
          paint(t < 1 ? round : 0);
          if (t < 1) frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);
      },
      destroy() { cancelAnimationFrame(frame); },
    };
  }

  // ---- LangReel：会卷动的语言选择器 ---------------------------------------
  function createLangReel({ label, getLang, onOver, onPick }) {
    const ROW = 32, PAD = 4;
    let open = false, over = LANGS.indexOf(getLang()), wide = 66;
    const listId = 'cm-list-' + (++uid);

    const nameTexts = LANGS.map(() => null);
    const nameNodes = LANGS.map((code, i) => {
      const text = h('span', null, LANG_NAMES[code]);
      nameTexts[i] = text;
      return h('span', {
        class: 'cm-name', id: `${listId}-${code}`, 'data-lang': code, role: 'option',
        'aria-selected': 'false', lang: LANG_TAGS[code],
      }, text, h('svg', {
        width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
      }, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' })));
    });

    const overBar = h('span', { class: 'cm-over', 'aria-hidden': 'true' });
    const list = h('span', { id: listId, role: 'listbox', 'aria-label': label, class: 'cm-names' }, overBar, ...nameNodes);
    const globe = createGlobe();
    const reel = h('span', {
      class: 'cm-reel', role: 'combobox', tabindex: '0', 'aria-label': label,
      'aria-expanded': 'false', 'aria-haspopup': 'listbox', 'aria-controls': listId,
    }, list, globe.svg);

    function measureWide() {
      const at = LANGS.indexOf(getLang());
      wide = (nameTexts[at] ? nameTexts[at].offsetWidth : 0) + 40;
      if (!open) reel.style.width = wide + 'px';
    }
    function layout() {
      const at = LANGS.indexOf(getLang());
      const height = open ? LANGS.length * ROW + PAD * 2 : 28;
      const shift = open ? 0 : 14 - (at * ROW + ROW / 2 + PAD);
      reel.style.width = open ? '148px' : wide + 'px';
      reel.style.height = height + 'px';
      list.style.transform = `translateY(${shift}px)`;
      overBar.style.transform = `translateY(${over * ROW}px)`;
      reel.toggleAttribute('data-open', open);
      reel.setAttribute('aria-expanded', String(open));
      reel.setAttribute('aria-activedescendant', open ? `${listId}-${LANGS[over]}` : '');
      nameNodes.forEach((n, i) => {
        const on = i === at;
        n.setAttribute('aria-selected', String(on));
        n.toggleAttribute('data-on', on);
      });
      onOver(open && over !== at ? LANGS[over] : null);
    }
    // 点选某种语言：先收起卷轴，再交给外部 onPick（切换语言、地标、逐字翻转）
    function pick(index) {
      open = false;
      over = index;
      layout();
      reel.blur();
      onPick(LANGS[index]);
    }
    function close() { if (!open) return; open = false; layout(); }
    function show(nextOver) { over = nextOver; open = true; layout(); }

    // 交互约定：pointerdown 只负责「展开」与「选中」——
    //   · 收起状态点一下 reel：展开（不再依赖 click；click 会在展开动画把列表
    //     挪到光标下之后才到，一不留神就命中列表项立刻收起）；
    //   · 展开后点击某一项：由该项自己的 pointerdown 完成选择；
    //   · 展开后点 reel 自身（标题/图标区）：忽略，保持展开。
    // 这样同一个手势里不会再出现「刚展开就被 click 命中某行而收起」。
    const insideReel = (event) => event.composedPath().includes(reel);
    const itemFromEvent = (event) => {
      const hit = event.composedPath().find((n) => n instanceof Element && n.classList && n.classList.contains('cm-name'));
      return hit ? LANGS.indexOf(hit.dataset.lang) : -1;
    };

    const away = (event) => { if (open && !insideReel(event)) close(); };
    document.addEventListener('pointerdown', away);
    const onKey = (event) => { if (event.key === 'Escape' && open) { close(); reel.focus({ preventScroll: true }); } };
    document.addEventListener('keydown', onKey);

    reel.addEventListener('pointerdown', (event) => {
      if (event.button != null && event.button !== 0) return;
      if (!insideReel(event)) return;
      // 已经展开时，点列表项 = 选中；点标题/图标区保持展开
      if (open) {
        const item = itemFromEvent(event);
        if (item >= 0) {
          event.preventDefault();
          event.stopPropagation();
          over = item;
          layout();
          pick(item);
          return;
        }
        event.preventDefault();
        return;
      }
      // 收起状态下点 reel：立即展开。
      // 注意这里不再依赖 click：展开动画会把列表移动到光标下，迟到的 click
      // 一旦命中某个 .cm-name 就会把刚展开的列表立刻收回去。
      event.preventDefault();
      reel.focus({ preventScroll: true });
      show(LANGS.indexOf(getLang()));
    });

    reel.addEventListener('click', (event) => {
      event.stopPropagation();
      // 键盘触发的 click（detail === 0）在这里展开/收起的兜底由 keydown 处理
    });

    reel.addEventListener('blur', () => { if (open) close(); });
    reel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { close(); return; }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (!open) show(LANGS.indexOf(getLang()));
        else { over = (over + (event.key === 'ArrowDown' ? 1 : -1) + LANGS.length) % LANGS.length; layout(); }
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (open) pick(over); else show(LANGS.indexOf(getLang()));
      } else if (event.key === 'Tab') close();
    });
    nameNodes.forEach((node, i) => {
      node.addEventListener('pointermove', () => { if (open && over !== i) { over = i; layout(); } });
      // 键盘（Enter/Space）或程序化 .click() 的兜底：只在展开时、且没有指针事件参与时才生效
      node.addEventListener('click', (event) => {
        if (!open || event.detail !== 0) return;
        event.stopPropagation();
        pick(i);
      });
    });

    measureWide();
    layout();
    const watch = new ResizeObserver(() => measureWide());
    if (nameTexts[LANGS.indexOf(getLang())]) watch.observe(nameTexts[LANGS.indexOf(getLang())]);

    return {
      el: reel,
      setLabel(text) { reel.setAttribute('aria-label', text); list.setAttribute('aria-label', text); },
      refresh() { measureWide(); watch.disconnect(); const at = LANGS.indexOf(getLang()); if (nameTexts[at]) watch.observe(nameTexts[at]); layout(); },
      spin() { globe.spin(); },
      close,
      get open() { return open; },
      destroy() { watch.disconnect(); document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', onKey); globe.destroy(); },
    };
  }

  // ---- 主组件 -------------------------------------------------------------
  function CountryMenu(options) {
    options = options || {};
    const {
      first = 'zh', dark = false, preview = false, loop = false, eager = false,
      height = 420, reducedMotion = null,
      onLanguageChange, onColumnsChange, onThemeChange, onAction,
    } = options;

    const state = {
      lang: LANGS.includes(first) ? first : 'zh',
      night: !!dark,
      columns: 3,
      turn: 0,
    };
    let looper = null;
    let moves = [];

    const root = h('div', { class: 'country-menu', 'data-country-menu': true });
    const landHost = h('div', { class: 'cm-land', 'aria-hidden': 'true' });
    const card = h('div', { class: 'cm-menu' });

    const reduced = () => (reducedMotion != null ? !!reducedMotion : window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const stroke18 = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    const icon16 = { ...stroke18, width: 16, height: 16 };
    const icon15 = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': 'true' };

    // 头部
    const pricing = createWord({ text: WORDS.pricing[state.lang], lang: state.lang, late: 150, fit: true });
    const login = createWord({ text: WORDS.login[state.lang], lang: state.lang, late: 170, fit: true });
    const head = h('div', { class: 'cm-head' },
      h('span', null, pricing.el),
      h('span', { class: 'cm-login' }, login.el),
      h('span', { class: 'cm-trigger' }, h('svg', {
        width: 20, height: 20, viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor',
        'stroke-width': 1.75, 'stroke-linecap': 'round', 'aria-hidden': 'true',
      }, h('path', { 'data-move': 'line', d: 'M3.5 7.25h13' }), h('path', { 'data-move': 'line', d: 'M3.5 12.75h13' }))));

    // 三个入口
    const feedbackWord = createWord({ text: WORDS.feedback[state.lang], lang: state.lang, late: 110 });
    const rowMcp = h('button', { type: 'button', class: 'cm-item', 'data-row': true, onclick: () => onAction && onAction('mcp') },
      h('svg', { ...stroke18 },
        h('circle', { 'data-move': 'ring', cx: 12, cy: 12, r: 9, 'stroke-dasharray': '57 0', 'stroke-dashoffset': 0 }),
        h('path', { 'data-move': 'star', d: 'M12 7.5c.4 2.6 1.9 4.1 4.5 4.5-2.6.4-4.1 1.9-4.5 4.5-.4-2.6-1.9-4.1-4.5-4.5 2.6-.4 4.1-1.9 4.5-4.5Z' })),
      h('span', null, 'MCP'));
    const rowFeedback = h('button', { type: 'button', class: 'cm-item', 'data-row': true, onclick: () => onAction && onAction('feedback') },
      h('svg', { ...stroke18, 'data-move': 'bubble' },
        h('path', { d: 'M4 5.5h16v10H9l-5 4z' }),
        ...[8.4, 12, 15.6].map((x) => h('circle', { 'data-move': 'dot', cx: x, cy: 10.5, r: 1.15, fill: 'currentColor', stroke: 'none', opacity: 0 }))),
      feedbackWord.el);
    const rowFollow = h('button', { type: 'button', class: 'cm-item', 'data-row': true, onclick: () => onAction && onAction('follow') },
      h('span', { class: 'cm-mark', 'data-move': 'x' },
        h('svg', { ...icon15 },
          h('path', { d: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z' }))));

    // 设置行
    const themeWord = createWord({ text: WORDS.theme[state.lang], lang: state.lang, late: 60 });
    const themeThumb = h('span', { class: 'cm-thumb', 'aria-hidden': 'true' });
    const lightBtn = h('button', { type: 'button', 'aria-label': 'Light', 'data-mode': 'light', 'aria-pressed': 'true' },
      h('svg', { ...icon16 },
        h('circle', { cx: 12, cy: 12, r: 4 }),
        h('path', { 'data-move': 'rays', d: 'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4' })));
    const darkBtn = h('button', { type: 'button', 'aria-label': 'Dark', 'data-mode': 'dark', 'aria-pressed': 'false' },
      h('svg', { ...icon16, 'data-move': 'moon' },
        h('path', { d: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z' })));
    const themeSeg = h('span', { class: 'cm-seg cm-theme', role: 'group', 'aria-label': 'Theme' }, themeThumb, lightBtn, darkBtn);
    const themeRow = h('div', { class: 'cm-setting', 'data-row': true }, themeWord.el, themeSeg);

    const columnsWord = createWord({ text: WORDS.columns[state.lang], lang: state.lang, late: 35 });
    const bars = (n) => h('svg', { width: n * 4.5 - 2, height: 12, viewBox: `0 0 ${n * 4.5 - 2} 12`, fill: 'currentColor', 'aria-hidden': 'true' },
      Array.from({ length: n }, (_, i) => h('rect', { 'data-move': 'bar', x: i * 4.5, width: 2.5, height: 12, rx: .6 })));
    const colBtns = [2, 3].map((n) => h('button', { type: 'button', 'aria-label': String(n), 'aria-pressed': 'false' }, bars(n)));
    const colThumb = h('span', { class: 'cm-thumb', 'aria-hidden': 'true' });
    const colSeg = h('span', { class: 'cm-seg', role: 'group', 'aria-label': 'Columns' }, colThumb, ...colBtns);
    const colRow = h('div', { class: 'cm-setting', 'data-row': true }, columnsWord.el, colSeg);

    let soon = null;
    const langWord = createWord({ text: WORDS.language[state.lang], lang: state.lang, late: 10 });
    let land = null;
    const reel = createLangReel({
      label: WORDS.language[state.lang],
      getLang: () => state.lang,
      onOver: (code) => { soon = code; if (land) land.hover(code); },
      onPick: (next) => pick(next),
    });
    const langRow = h('div', { class: 'cm-setting', 'data-row': true }, langWord.el, reel.el);

    card.append(head, rowMcp, rowFeedback, rowFollow, h('div', { class: 'cm-rule' }), themeRow, colRow, langRow);

    // ---- 交互 ------------------------------------------------------------
    function syncWords() {
      const say = (key) => WORDS[key][state.lang];
      pricing.set(say('pricing'), state.lang);
      login.set(say('login'), state.lang);
      feedbackWord.set(say('feedback'), state.lang);
      themeWord.set(say('theme'), state.lang);
      columnsWord.set(say('columns'), state.lang);
      langWord.set(say('language'), state.lang);
      reel.setLabel(say('language'));
      themeSeg.setAttribute('aria-label', say('theme'));
      colSeg.setAttribute('aria-label', say('columns'));
    }

    function pick(next) {
      if (!LANGS.includes(next) || next === state.lang) return;
      state.lang = next;
      syncWords();
      state.turn += 1;
      animateTurn();
      reel.spin();
      reel.refresh();
      if (land) land.turnTo(state.lang);
      onLanguageChange && onLanguageChange(state.lang);
    }

    function animateTurn() {
      moves.forEach((m) => m.cancel());
      moves = [];
      if (reduced()) return;
      moves.push(card.animate([
        { transform: 'none' }, { transform: 'scale(.982)', offset: .28 },
        { transform: 'scale(1.005)', offset: .66 }, { transform: 'none' },
      ], { duration: 720, easing: 'ease-in-out' }));
      [...card.querySelectorAll('[data-row]')].reverse().forEach((rowNode, i) => {
        moves.push(rowNode.animate([
          { transform: 'none' }, { transform: 'translateY(-3px)', offset: .38 }, { transform: 'none' },
        ], { duration: 560, delay: 60 + i * 45, easing: 'ease-in-out' }));
      });
      moves.push(...moveIcons(root));
    }

    lightBtn.addEventListener('click', () => {
      if (!state.night) return;
      state.night = false;
      applyTheme();
      onThemeChange && onThemeChange(false);
    });
    darkBtn.addEventListener('click', () => {
      if (state.night) return;
      state.night = true;
      applyTheme();
      onThemeChange && onThemeChange(true);
    });
    function applyTheme() {
      root.toggleAttribute('data-dark', state.night);
      card.toggleAttribute('data-dark', state.night);
      lightBtn.setAttribute('aria-pressed', String(!state.night));
      darkBtn.setAttribute('aria-pressed', String(state.night));
    }
    colBtns.forEach((btn, i) => btn.addEventListener('click', () => {
      const n = i + 2;
      if (state.columns === n) return;
      state.columns = n;
      paintColumns();
      onColumnsChange && onColumnsChange(n);
    }));
    function paintColumns() {
      colBtns.forEach((btn, i) => {
        const on = state.columns === i + 2;
        btn.toggleAttribute('data-on', on);
        btn.setAttribute('aria-pressed', String(on));
      });
      colThumb.style.transform = state.columns === 3 ? 'translateX(100%)' : '';
    }

    // Land 与原始一致：放在卡片内部最前，靠 z-index:-1 退到内容后面
    card.prepend(landHost);
    root.append(head, h('div', { class: 'cm-hang' }, card));
    applyTheme();
    paintColumns();

    const api = {
      el: root,
      setLanguage(next) { if (LANGS.includes(next)) pick(next); },
      get language() { return state.lang; },
      destroy() {
        clearInterval(looper);
        [pricing, login, feedbackWord, themeWord, columnsWord, langWord].forEach((w) => w.destroy());
        reel.destroy();
        if (land) land.destroy();
        moves.forEach((m) => m.cancel());
      },
    };

    const handle = Object.create(api);
    handle.start = () => {
        return loadLands().then((data) => {
          land = createLand(landHost, data, {
            reduced: reduced(),
            stay: preview && !loop,
            eager: true,
            initial: state.lang,
          });
          if (loop && !reduced()) {
            looper = setInterval(() => {
              if (reel.open || !document.contains(root)) return;
              pick(LANGS[(LANGS.indexOf(state.lang) + 1) % LANGS.length]);
            }, 2700);
          }
          return api;
        });
    };
    return handle;
  }

  // ---- 素材：七座地标的分层图（每层是一张 webp 或一张 SVG 雪碧图） ----------
  let landsPromise = null;
  function loadLands() {
    if (landsPromise) return landsPromise;
    const sources = [];
    if (global.COUNTRY_LANDS) sources.push(Promise.resolve(global.COUNTRY_LANDS));
    else sources.push(fetch('assets/country-lands.json').then((r) => {
      if (!r.ok) throw new Error('country-lands.json ' + r.status);
      return r.json();
    }));
    landsPromise = Promise.any(sources).catch(() => ({}));
    return landsPromise;
  }

  // ---- 地标动画 ----------------------------------------------------------
  const STAY = 2.25;   // 停留：预览模式下到点自动退场
  const AWAY = 0.56;   // 退场时长
  const WAIT = 0.1;
  const WIDE = 232, TALL = 124;
  const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const glide = (t) => (t <= 0 ? 0 : 1 - (1 + t * 7.5) * Math.exp(-t * 7.5));
  const chance = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  function paper(node) {
    const canvas = node, sheetNode = canvas.previousElementSibling, pen = canvas.getContext('2d');
    if (!pen || !sheetNode || !sheetNode.complete || !sheetNode.naturalWidth) return null;
    const w = Math.round(WIDE * Math.max(1, Math.min(8, (canvas.getBoundingClientRect().width / WIDE) * devicePixelRatio)));
    if (w && Math.abs(canvas.width / w - 1) > 0.08) {
      canvas.width = w;
      canvas.height = Math.round((w * TALL) / WIDE);
    }
    const sharp = canvas.width / WIDE;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, canvas.width, canvas.height);
    pen.setTransform(sharp, 0, 0, sharp, 0, 0);
    pen.imageSmoothingQuality = 'high';
    return { pen, sheet: sheetNode };
  }

  function run(node, t, leaving) {
    const head = smooth(0, 0.8, t) * 135;
    const tail = leaving < 0 ? -35 : smooth(0, 0.54, leaving) * 135 - 35;
    const mask = head >= 135 && leaving < 0 ? 'none'
      : `linear-gradient(90deg, transparent ${tail.toFixed(2)}%, #000 ${(tail + 35).toFixed(2)}%, #000 ${Math.max(tail + 35, head - 35).toFixed(2)}%, transparent ${Math.max(tail + 35, head).toFixed(2)}%)`;
    node.style.maskImage = mask;
    node.style.setProperty('-webkit-mask-image', mask);
  }

  function pose(parts, nodes, since, leaving) {
    parts.forEach((part, i) => {
      const node = nodes[i];
      if (!node) return;
      const t = since - part.late;
      const out = leaving < 0 ? 0 : Math.pow(smooth(0, 0.44, leaving - Math.max(0, 0.16 - part.late) * 0.7), 1.2);

      if (part.kind === 'rise' || part.kind === 'spin') {
        const down = (1 - glide(t)) * 104 + out * 104;
        node.style.opacity = String(smooth(0, 0.4, t));
        if (part.kind === 'rise') node.style.transform = `translateY(${down.toFixed(3)}%)`;
        else {
          node.style.transformOrigin = `${part.x}px ${part.y}px`;
          node.style.transform = `translateY(${(down * 1.24).toFixed(3)}px) rotate(${(since * part.speed).toFixed(2)}deg)`;
        }
      } else if (part.kind === 'lay') {
        run(node, t, leaving);
      } else if (part.kind === 'float') {
        const phase = since * (1.7 + part.sway * 0.23) + part.sway * 2;
        const y = (1 - smooth(0, 1, t)) * 24 - since * 1.6 + Math.cos(phase) * 1.7 - out * 14;
        const x = Math.sin(phase * 0.64) * 2.2;
        node.style.transform = `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px)`;
        node.style.opacity = String(smooth(0, 0.55, t) * (1 - out));
      } else if (part.kind === 'fall') {
        node.style.transform = `translate(${(-Math.max(0, t) * part.x + Math.sin(since * 3) * 1.5).toFixed(3)}px, ${(Math.max(0, t) * part.y).toFixed(3)}px)`;
        node.style.opacity = String(smooth(0, 0.3, t) * (1 - out));
      } else if (part.kind === 'cross') {
        const u = Math.min(part.climb ? 1 : 1.45, Math.max(0, t) / part.takes);
        node.style.transform = `translate(${(part.from + (part.to - part.from) * u).toFixed(3)}px, ${(Math.sin(since * 5) * part.bob - (part.climb || 0) * u + (part.climb ? out * 130 + (1 - glide(t)) * 130 : 0)).toFixed(3)}px)`;
        node.style.opacity = String(smooth(0, 0.35, t) * (1 - out));
        node.style.clipPath = part.climb ? '' : `inset(0 0 ${(out * 100).toFixed(1)}% 0)`;
      } else if (part.kind === 'birds') {
        const page = paper(node);
        if (!page) return;
        const { pen, sheet: sheetNode } = page, side = sheetNode.naturalWidth / part.frames;
        for (const bird of part.flock) {
          const u = (since - bird.late) / bird.takes;
          if (u <= 0 || u >= 1) continue;
          const f = Math.floor((u * bird.takes * bird.beat + bird.late * 7) % 1 * part.frames);
          const x = bird.from[0] + (bird.to[0] - bird.from[0]) * u;
          const y = bird.from[1] + (bird.to[1] - bird.from[1]) * u - Math.sin(u * Math.PI) * bird.lift;
          pen.globalAlpha = 1 - out;
          pen.drawImage(sheetNode, f * side, 0, side, side, x - bird.size / 2, y - bird.size / 2 - out * 20, bird.size, bird.size);
        }
      } else if (part.kind === 'petals') {
        const page = paper(node);
        if (!page || t <= 0) return;
        const { pen, sheet: sheetNode } = page, side = sheetNode.naturalWidth / part.frames;
        for (let n = 0; n < part.count; n++) {
          const near = chance(n, 1), size = 3.2 + near * near * 5.2, fall = 30 + near * 42, drift = 20 + near * 30;
          const begin = chance(n, 2) * 1.1 - 0.35, own = t - Math.max(0, begin);
          if (own <= 0) continue;
          const x = chance(n, 3) * (WIDE + 60) - drift * own + Math.sin(own * (2.6 + chance(n, 4) * 2) + n) * (2 + near * 3);
          const y = -8 + Math.max(0, -begin) * 210 * chance(n, 5) + fall * own * (1 + own * 0.12) + Math.cos(own * 3.4 + n) * 1.6;
          const f = Math.floor((own * (0.7 + chance(n, 6) * 0.9) + chance(n, 7)) % 1 * part.frames);
          pen.save();
          pen.globalAlpha = smooth(0, 0.4, own) * (1 - out);
          pen.translate(x, y);
          pen.rotate(chance(n, 8) * 6.28 + own * (chance(n, 9) - 0.5) * 3);
          pen.drawImage(sheetNode, f * side, 0, side, side, -size / 2, -size / 2, size, size);
          pen.restore();
        }
      } else {
        // 逐帧动画（海浪、车轮、旋转的风车……）
        const canvas = node, sheetNode = canvas.previousElementSibling, pen = canvas.getContext('2d');
        if (!pen || !sheetNode || !sheetNode.complete || !sheetNode.naturalWidth) return;
        const w = sheetNode.naturalWidth, h2 = sheetNode.naturalHeight / part.frames;
        const f = Math.max(0, since) * 9 % part.frames, a = Math.floor(f), b = (a + 1) % part.frames;
        if (canvas.width !== w) { canvas.width = w; canvas.height = h2; }
        pen.globalAlpha = 1;
        pen.globalCompositeOperation = 'copy';
        pen.drawImage(sheetNode, 0, a * h2, w, h2, 0, 0, w, h2);
        pen.globalCompositeOperation = 'source-over';
        pen.globalAlpha = f - a;
        pen.drawImage(sheetNode, 0, b * h2, w, h2, 0, 0, w, h2);
        run(canvas.parentElement, t, leaving);
      }
    });
  }

  // 造一个地标场景的 DOM（每个语言一份，切换时隐藏旧的、显示新的）
  function buildLand(code, parts) {
    const wrap = h('div', { 'data-land': code });
    for (const part of parts) {
      if (part.kind === 'birds' || part.kind === 'petals') {
        wrap.append(h('span', { class: 'cm-run' }, h('img', { src: part.src, alt: '' }), h('canvas', { 'data-part': '' })));
      } else if (part.kind === 'sea') {
        wrap.append(h('span', { class: 'cm-sea' }, h('img', { src: part.src, alt: '' }), h('canvas', { 'data-part': '', style: { height: part.high + '%' } })));
      } else {
        wrap.append(h('img', { src: part.src, alt: '', 'data-part': '', style: {} }));
      }
    }
    return wrap;
  }

  function createLand(host, data, opts) {
    const { reduced, stay = false, eager = false, initial } = opts;
    const isReduced = typeof reduced === 'function' ? reduced : () => !!reduced;
    const built = new Map();
    let shown = null;      // 正在台上（或正在退场）的地标
    let wanted = null;     // 退场完要升起的地标；null 表示退场后落幕
    let current = initial; // 当前「已选中」的语言（离开列表时回到它）
    let since = 0, leaving = -1, last = 0, frame = 0, live = true;

    function ensure(code) {
      if (built.has(code)) return built.get(code);
      const parts = (data && data[code]) || [];
      const node = buildLand(code, parts);
      node.style.visibility = 'hidden';
      host.append(node);
      const entry = { node, parts, nodes: Array.from(node.querySelectorAll('[data-part]')) };
      built.set(code, entry);
      return entry;
    }

    function only(code) {
      for (const e of built.values()) {
        const on = e.node.dataset.land === code;
        e.node.style.visibility = on ? 'visible' : 'hidden';
      }
    }

    function sleep(code) {
      // 立刻收掉（无动画）
      const entry = ensure(code);
      entry.node.style.visibility = 'hidden';
      for (const part of entry.node.querySelectorAll('img, canvas, span')) {
        for (const key of ['transform', 'opacity', 'clip-path', 'mask-image', '-webkit-mask-image']) part.style.removeProperty(key);
      }
    }

    function mount(code, startAt) {
      const entry = ensure(code);
      // 清掉上一轮残留的位姿，避免新地标第一帧闪出旧位置
      for (const node of entry.nodes) {
        for (const key of ['transform', 'opacity', 'clip-path', 'mask-image', '-webkit-mask-image']) node.style.removeProperty(key);
      }
      shown = code;
      leaving = -1;
      since = startAt != null ? startAt : -WAIT;
      last = 0;
      only(code);
      pose(entry.parts, entry.nodes, since, leaving);
    }

    // 减少动态效果：直接以最终姿态定格
    function still(code) {
      const entry = ensure(code);
      shown = code; wanted = null; leaving = -1; since = 3; last = 0;
      only(code);
      entry.nodes.forEach((node) => {
        if (node.tagName === 'IMG') { node.style.transform = 'none'; node.style.opacity = '1'; }
      });
    }

    function hasLife(entry) {
      return !!entry && entry.parts.some((p) => p.kind !== 'rise' && p.kind !== 'lay');
    }

    function tick(time) {
      frame = 0;
      if (!live || !shown) return;
      const entry = built.get(shown);
      const passed = Math.min(0.05, last ? (time - last) / 1000 : 0);
      last = time;
      since += passed;
      if (leaving < 0 && !stay && since > STAY) leaving = 0;
      if (leaving >= 0) {
        leaving += passed * (wanted ? 2 : 1);
        if (leaving >= AWAY) {
          const next = wanted;
          wanted = null;
          if (next) {
            mount(next, -WAIT);
            last = time;
            frame = requestAnimationFrame(tick);
          } else {
            sleep(shown);
            shown = null; leaving = -1;
          }
          return;
        }
      }
      pose(entry.parts, entry.nodes, since, leaving);
      // 持续在动（漂浮/鸟/花瓣/逐帧/旋转）或还在退场/入场 → 继续跑帧
      if (leaving >= 0 || !stay || hasLife(entry)) frame = requestAnimationFrame(tick);
    }

    function wake() {
      if (!frame && live) { last = 0; frame = requestAnimationFrame(tick); }
    }

    // 升起某个地标：等图片解码完，再从分隔线开始
    function begin(code, from) {
      const entry = ensure(code);
      if (isReduced()) { still(code); return; }
      const asked = performance.now();
      wanted = code;
      Promise.all(Array.from(entry.node.querySelectorAll('img'), (img) => img.decode().catch(() => {}))).then(() => {
        if (!live || performance.now() - asked > 3000) return;
        if (wanted !== code || shown === code) return;
        wanted = null;
        mount(code, from != null ? from : -WAIT);
        wake();
      });
    }

    // 切换语言：旧地标退场 → 新地标从分隔线升起
    function turnTo(code) {
      current = code;
      if (isReduced()) { still(code); return; }
      if (shown === code) { wanted = null; leaving = -1; return; }
      if (!shown) { begin(code); return; }
      wanted = code;
      if (leaving < 0) leaving = 0;
      wake();
    }

    // 语言列表悬停：离开当前语言时，预览那座地标
    function hover(code) {
      if (isReduced()) return;
      if (!code) {
        // 离开列表：若还停在别的语言的地标上（预览中），回到当前已选语言
        if (shown && shown !== current) {
          wanted = current;
          if (!shown) begin(current);
          else { if (leaving < 0) leaving = 0; wake(); }
        }
        return;
      }
      if (shown === code) { wanted = null; leaving = -1; return; }
      wanted = code;
      if (!shown) { begin(code); return; }
      if (leaving < 0) leaving = 0;
      wake();
    }

    if (eager) LANGS.forEach((code) => ensure(code));
    if (isReduced()) {
      still(initial);
    } else if (stay) {
      // 静置预览：不跑入场动画，以最终姿态摆好；切语言时仍走「退场 → 升起」
      mount(initial, 30);
    } else {
      // 默认：初始语言的地标从分隔线升起，停留 STAY 秒后退场
      begin(initial);
    }

    return {
      turnTo,
      hover,
      destroy() {
        live = false;
        cancelAnimationFrame(frame);
        built.forEach((e) => e.node.remove());
      },
    };
  }

  // ---- 入口：根据 ?lang= / ?dark= / ?loop= 等参数直接挂载 -------------------
  function autoMount() {
    const params = new URLSearchParams(location.search);
    const target = document.getElementById('cm-app') || document.querySelector('[data-country-menu-mount]');
    if (!target) return;
    // 演示页默认「地标常驻」（stay），这样打开页面、切换语言都能看到地标；
    // ?preview=0 可恢复原版的「升起 → 停留 2.25s → 退场」节奏。
    const preview = params.has('preview') ? params.get('preview') !== '0' : !params.has('stay');
    const menu = CountryMenu({
      first: params.get('lang') || 'zh',
      dark: params.get('dark') === '1' || params.get('dark') === 'true',
      preview,
      loop: params.has('loop'),
      onLanguageChange: (lang) => { document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang; },
    });
    target.append(menu.el);
    menu.start();
    global.__countryMenu = menu;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoMount);
  else autoMount();

  global.CountryMenu = {
    mount(target, options) {
      const menu = CountryMenu(options);
      target.append(menu.el);
      const ready = menu.start();
      return { el: menu.el, ready, setLanguage: menu.setLanguage, destroy: function () { return ready.then(() => menu.destroy()); } };
    },
    LANGS,
  };
})(window);
