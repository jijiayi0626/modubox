/* ==========================================================================
   LeiBox 复刻 · 总览页交互
   - 组件库：网格 / 列表视图、分类筛选、实时搜索、⌘K 聚焦
   - 六框架源码：标签切换、复制代码、语法着色
   - CountryMenu 实机：深色 / 自动轮播 / 重置；「复制给 AI 提示词」与「下载 ZIP」
   - 五种导航：内嵌 iframe、开 / 合按钮、在新标签打开
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* -------------------------------------------------------------------------
     1. 复制工具
     ------------------------------------------------------------------------- */
  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (_) { /* fallthrough */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); ta.remove(); return ok;
    } catch (_) { return false; }
  }

  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-copy]');
    if (!btn) return;
    const src = $(btn.dataset.copy);
    if (!src) return;
    const ok = await copyText(src.textContent.trim());
    const label = btn.textContent;
    btn.textContent = ok ? '已复制 ✓' : '复制失败';
    btn.classList.toggle('done', ok);
    clearTimeout(btn._t);
    btn._t = setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1600);
  });

  /* -------------------------------------------------------------------------
     2. 组件库
     ------------------------------------------------------------------------- */
  const CATEGORIES = [
    { key: 'all', zh: '全部', en: 'All', count: 122 },
    { key: 'navigation', zh: '菜单与导航', en: 'Menu & Navigation', count: 21 },
    { key: 'liquid-glass', zh: '液态玻璃', en: 'Liquid Glass', count: 22 },
    { key: 'input', zh: '按钮与输入', en: 'Buttons & Input', count: 16 },
    { key: 'media', zh: '图集与轮播', en: 'Gallery & Carousel', count: 10 },
    { key: 'cards', zh: '卡片', en: 'Cards', count: 15 },
    { key: 'text', zh: '文字', en: 'Text', count: 3 },
    { key: 'feedback', zh: '提示与状态', en: 'Feedback & Status', count: 9 },
    { key: 'layout', zh: '拖拽与编辑', en: 'Drag & Edit', count: 6 },
    { key: 'hero', zh: '页面与转场', en: 'Pages & Transitions', count: 8 },
    { key: 'background', zh: '背景与物体', en: 'Backdrop & Objects', count: 13 },
  ];
  const CAT_ZH = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.zh]));

  const state = { items: [], view: 'grid', cat: 'all', q: '' };

  function highlightCard(it) {
    // 只有这个名字被“点名”的组件会高亮；其它用目录数据
    return it.slug === 'country-menu';
  }

  function renderLib() {
    const lib = $('#lib');
    if (!lib) return;
    const q = state.q.trim().toLowerCase();
    const list = state.items.filter((it) => {
      if (state.cat !== 'all' && it.category !== state.cat) return false;
      if (!q) return true;
      const hay = [it.slug, it.name.zh, it.name.en, it.description.zh, it.description.en, it.category, CAT_ZH[it.category] || ''].join(' ').toLowerCase();
      return hay.includes(q);
    });

    lib.dataset.view = state.view;
    $('#lib-count').innerHTML = `显示 <b>${list.length}</b> / ${state.items.length} 个组件` + (state.cat !== 'all' ? ` · ${esc(CAT_ZH[state.cat])}` : '') + (q ? ` · 搜索「${esc(state.q.trim())}」` : '');
    $('#empty').hidden = list.length > 0;

    lib.innerHTML = list.map((it) => {
      const fw = it.frameworks.length >= 6 ? '6 框架' : it.frameworks.join(' / ');
      return `
      <a class="card" href="#country" data-slug="${esc(it.slug)}" ${highlightCard(it) ? 'aria-label="地标语言切换菜单（本页有实机）"' : ''}>
        <div class="thumb"><img loading="lazy" src="${esc(it.thumb)}" alt="" width="480" height="360"><span class="badge">${esc(CAT_ZH[it.category] || it.category)}</span></div>
        <div class="info">
          <p class="name"><span class="zh">${esc(it.name.zh)}</span><span class="en">${esc(it.name.en)}</span><span class="fw">${esc(fw)}</span><code class="slug">${esc(it.slug)}</code></p>
          <p class="text">${esc(it.description.zh)}</p>
        </div>
      </a>`;
    }).join('');
  }

  function initLibrary() {
    const lib = $('#lib');
    if (!lib) return;

    // 分类 chips
    const cats = $('#cats');
    cats.innerHTML = CATEGORIES.map((c) =>
      `<button type="button" class="cat" role="tab" data-cat="${c.key}" aria-selected="${c.key === 'all'}">${esc(c.zh)}<span>${c.count}</span></button>`
    ).join('');
    cats.addEventListener('click', (e) => {
      const b = e.target.closest('.cat'); if (!b) return;
      state.cat = b.dataset.cat;
      $$('.cat', cats).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      renderLib();
    });

    // 视图切换
    $$('.view-switch .vs').forEach((b) => b.addEventListener('click', () => {
      state.view = b.dataset.view;
      $$('.view-switch .vs').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      renderLib();
    }));

    // 搜索
    const q = $('#q');
    let t;
    q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state.q = q.value; renderLib(); }, 80); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); q.focus(); q.select(); }
      if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
    });

    // 点击卡片：country-menu 直接滚到实机；其余打开原站文档
    lib.addEventListener('click', (e) => {
      const a = e.target.closest('.card'); if (!a) return;
      if (a.dataset.slug !== 'country-menu') {
        e.preventDefault();
        window.open('https://leibox.pantoria.cn/docs/animations/' + encodeURIComponent(a.dataset.slug), '_blank', 'noopener');
      }
    });

    const loadCatalog = () => window.__CATALOG ? Promise.resolve(window.__CATALOG) : fetch('assets/catalog.json').then((r) => r.json());
    loadCatalog().then((d) => {
      state.items = d.items || [];
      renderLib();
    }).catch(() => { lib.innerHTML = '<p class="empty">组件目录加载失败（请通过本地 HTTP 服务打开本页）。</p>'; });
  }

  /* -------------------------------------------------------------------------
     3. CountryMenu 实机控制
     ------------------------------------------------------------------------- */
  function initCountry() {
    const frame = $('#cm-frame');
    if (!frame) return;
    const dark = $('#cm-dark'), loop = $('#cm-loop'), reset = $('#cm-reset');
    const base = 'country-menu.html?preview=1';
    const params = new URLSearchParams(location.search);
    const st = { dark: params.get('dark') === '1', loop: params.get('loop') === '1', lang: params.get('lang') || '' };

    function src() {
      const q = new URLSearchParams({ preview: '1' });
      if (st.dark) q.set('dark', '1');
      if (st.loop) q.set('loop', '1');
      if (st.lang) q.set('lang', st.lang);
      return 'country-menu.html?' + q.toString();
    }
    function sync() {
      dark.setAttribute('aria-pressed', String(st.dark));
      loop.setAttribute('aria-pressed', String(st.loop));
      if (frame.getAttribute('src') !== src()) frame.setAttribute('src', src());
    }
    dark.addEventListener('click', () => { st.dark = !st.dark; sync(); });
    loop.addEventListener('click', () => { st.loop = !st.loop; sync(); });
    reset.addEventListener('click', () => { st.dark = false; st.loop = false; st.lang = ''; sync(); });
    sync();
  }

  /* -------------------------------------------------------------------------
     4. 六框架源码
     ------------------------------------------------------------------------- */
  const FW_ORDER = ['react', 'vue', 'svelte', 'solid', 'preact', 'vanilla'];
  const FW_LABEL = { react: 'React', vue: 'Vue', svelte: 'Svelte', solid: 'Solid', preact: 'Preact', vanilla: 'Vanilla' };

  // 极简语法着色：逐词扫描（注释 / 字符串 / 标签 / 关键字），避免复杂正则误伤
  const TOKEN = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(<\/?[A-Za-z][\w.$-]*)|(\b(?:import|from|export|default|function|const|let|var|return|useEffect|useRef|useState|onMount|onCleanup|onMounted|onBeforeUnmount|watch|defineProps|createEffect|class|if|else|new|await|async|type|interface)\b)/gm;
  function paint(code) {
    return code.replace(TOKEN, (m, c, s, t, k) => {
      if (c) return `<span class="tk-c">${esc(c)}</span>`;
      if (s) return `<span class="tk-s">${esc(s)}</span>`;
      if (t) return `<span class="tk-t">${esc(t)}</span>`;
      if (k) return `<span class="tk-k">${esc(k)}</span>`;
      return esc(m);
    });
  }

  function initSource() {
    const tabs = $('#fw-tabs');
    if (!tabs) return;
    let data = null, cur = 'react';

    function show(fw) {
      cur = fw;
      const d = data[fw];
      $$('.fw-tab', tabs).forEach((b) => { const on = b.dataset.fw === fw; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      $('#fw-install').textContent = d.install;
      $('#fw-code').innerHTML = paint(d.code, fw);
      $('#fw-usage').innerHTML = paint(d.usage, fw);
      $('#fw-filelist').innerHTML = d.files.map((f) => `<li><code>${esc(f.name)}</code><span>${f.lines} 行</span></li>`).join('');
      const total = d.files.reduce((a, f) => a + f.lines, 0);
      $('#fw-files').textContent = `${d.files.length} 个文件`;
      $('#fw-lines').textContent = `入口 ${d.code.split('\n').length} 行 · 包内共 ${total} 行`;
    }

    const loadSnippets = () => window.__FW_SNIPPETS ? Promise.resolve(window.__FW_SNIPPETS) : fetch('assets/fw-snippets.json').then((r) => r.json());
    loadSnippets().then((d) => {
      data = d;
      tabs.innerHTML = FW_ORDER.map((fw) => `<button type="button" class="fw-tab" role="tab" data-fw="${fw}" aria-selected="${fw === cur}" tabindex="${fw === cur ? 0 : -1}">${FW_LABEL[fw]}</button>`).join('');
      tabs.addEventListener('click', (e) => { const b = e.target.closest('.fw-tab'); if (b) show(b.dataset.fw); });
      tabs.addEventListener('keydown', (e) => {
        const i = FW_ORDER.indexOf(cur);
        if (e.key === 'ArrowRight') { e.preventDefault(); const n = FW_ORDER[(i + 1) % FW_ORDER.length]; show(n); $(`.fw-tab[data-fw="${n}"]`, tabs).focus(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); const n = FW_ORDER[(i - 1 + FW_ORDER.length) % FW_ORDER.length]; show(n); $(`.fw-tab[data-fw="${n}"]`, tabs).focus(); }
      });
      show(cur);
    }).catch(() => { tabs.innerHTML = '<span class="muted small" style="padding:10px">源码片段加载失败</span>'; });

    const copyBtn = $('#copy-code');
    copyBtn.addEventListener('click', async () => {
      if (!data) return;
      const d = data[cur];
      const ok = await copyText(`${d.install}\n\n${d.code}\n\n// Usage\n${d.usage}`);
      const label = copyBtn.textContent;
      copyBtn.textContent = ok ? '已复制 ✓' : '复制失败';
      clearTimeout(copyBtn._t); copyBtn._t = setTimeout(() => { copyBtn.textContent = label; }, 1500);
    });
  }

  /* -------------------------------------------------------------------------
     5. 五种导航
     ------------------------------------------------------------------------- */
  const NAVS = [
    { slug: 'morphing-menu', zh: '双栏变形菜单', en: 'Morphing Menu', file: 'nav-morphing-menu', note: '点右上角菜单：左侧圆形“眼睛”放大变形，右栏滑入白色面板；菜单项里还有一层 Collections 子面板。' },
    { slug: 'side-push', zh: '侧推导航', en: 'Side Push', file: 'nav-side-push', note: '点右上角 Menu：整页向右推开，左侧露出黑色菜单，链接逐条从下往上顶出来。' },
    { slug: 'expanding-pill', zh: '胶囊展开导航', en: 'Expanding Pill', file: 'nav-expanding-pill', note: '点顶部胶囊：它自己向下拉伸成一张竖向抽屉菜单，圆心附近的书包图片跟着退到两侧。' },
    { slug: 'bottom-bar', zh: '底部伸展菜单', en: 'Bottom Bar', file: 'nav-bottom-bar', note: '点底部中间的圆点：一条窄条向上展开成浅色托盘，里面有主链接、次要链接和下载按钮。' },
    { slug: 'push-down-drawer', zh: '下推式抽屉', en: 'Push-Down Drawer', file: 'nav-push-down-drawer', note: '点右上角按钮：黑色抽屉从顶部向下压出来，主视觉图被整体推低，三列链接 + 语言切换。' },
  ];

  function initNavs() {
    const grid = $('#navs-grid');
    if (!grid) return;
    grid.innerHTML = NAVS.map((n, i) => `
      <article class="nav-card${i === 0 ? ' wide' : ''}">
        <div class="nav-shot"><iframe src="assets/nav/${n.file}.html" title="${esc(n.zh)} · ${esc(n.en)}" loading="lazy"></iframe></div>
        <div class="nav-meta">
          <div>
            <h3>${esc(n.zh)}<span class="en">${esc(n.en)}</span></h3>
            <p>${esc(n.note)}</p>
          </div>
          <div class="nav-actions">
            <button type="button" data-nav-toggle="${i}">打开 / 关闭</button>
            <a href="assets/nav/${n.file}.html" target="_blank" rel="noreferrer">单页打开 ↗</a>
          </div>
        </div>
      </article>`).join('');

    grid.addEventListener('click', (e) => {
      const b = e.target.closest('[data-nav-toggle]');
      if (!b) return;
      const frame = b.closest('.nav-card').querySelector('iframe');
      try { frame.contentWindow.__navSetOpen?.(true); frame.focus(); } catch (_) { /* 跨源也不会发生 */ }
    });
  }

  /* -------------------------------------------------------------------------
     6. 「复制给 AI」提示词 + 下载 ZIP
     ------------------------------------------------------------------------- */
  const CM_PROMPT = `请高保真复刻 LeiBox 的「地标语言切换菜单」（Landmark Language Menu / CountryMenu），并接入到我的项目里。

【它是什么】
一张 232px 宽的圆角卡片菜单（MCP / 反馈 / 关注 三行，外加 主题、列数、语言 三个设置项）。右下角是一个「语言 · Language」选择器：
- 收起时只显示当前语言的名字 + 地球图标（宽度 = 文字宽 + 40，高 28）；
- 展开后是 148×232 的列表，含 7 种语言（English / Deutsch / Español / Português / Türkçe / 日本語 / 中文），带悬停高亮与勾选。

【切换语言时的联动】
1. 菜单里所有文字「逐字翻转」：旧文字先向上翻走（约 240ms，旋转 + 模糊），新文字逐字错峰落下（约 460ms，每字延迟 17ms）；
2. 卡片轻微缩放 0.982 → 1.005 → 1（720ms）；每一行上移 3px 错峰回落；
3. 背景里的小图标（星星、圆环、月亮、气泡、点、线）各自做一次小幅度位移/旋转/缩放（Web Animations API，cubic-bezier(.45,0,.2,1)）；
4. 地球图标旋转 360°（约 1.5s）；
5. 最酷的一步：卡片顶部的「地标」——一幅 124px 高的小风景——旧地标退场（约 0.56s），新地标从分隔线升起（约 2.25s 后停留、退场），每个语言对应一座：en 纽约天际线+自由女神、de 新天鹅堡、es 圣家堂、pt 基督像、tr 清真寺+热气球+渡船、ja 富士山+鸟居+樱花、zh 宝塔+灯笼+青山；
6. 在列表里悬停某个语言，地标会先「预演」那一个。

【关键实现细节】
- 地标层 .cm-land 必须是 .cm-menu 卡片内部的最前子节点，z-index: -1，靠卡片的 isolation: isolate 让它落在内容之下、卡片背景之上；直接放在卡片外面会被卡片底色整块盖住。
- 地标外层用多层 mask-image 做渐隐：横向从左透明渐入；纵向底部 8% 内淡出；右上有一团径向光晕。
- 地标由多层图片组成（部分层是 SVG 雪碧图），每层带 kind：rise / spin / float / fall / cross / lay / birds / petals / sea，按 kind 做不同的入场与循环动画；rAF 驱动，img.decode() 完成后再显示，防止闪烁。
- 数据：assets/country-lands.json，7 个语言、每语言 6–10 层 data URL。
- 文字翻转用一个 Word 组件：容器 width 过渡 .42s；旧层 data-out、新层 data-new，用 --i 做每字错峰；900ms 后移除旧层。
- 尊重 prefers-reduced-motion：无动画、直接切换地标。

【交互】
- 点击选择器展开/收起；点击语言选中并切换；ESC 关闭；上下方向键浏览、Enter 选择。
- 设置项里「主题」切换整张卡片深浅色，「列数」在两列/三列之间切换。
- 支持选项：{ first: 'zh', dark, loop, preview, onLanguageChange, onThemeChange, onColumnsChange }。

【交付】
请给出可运行的 HTML/CSS/JS（或按我的框架：React / Vue / Svelte / Solid / Preact / Vanilla 之一），包含完整地标素材说明；地标素材可以用占位 SVG 或 CSS 画面替代，但交互与动效（逐字翻转、地标升起、悬停预演）必须完整。`;

  async function buildZip() {
    // 极小的“仅存储”ZIP 打包器（无依赖）
    const enc = new TextEncoder();
    const files = [
      { name: 'country-menu/README.md', data: enc.encode('# 地标语言切换菜单（复刻）\n\n双击 index.html 即可预览。\n\n- country-menu.html  演示页（?lang=de&dark=1&loop=1&preview=1）\n- country-menu.css   样式\n- country-menu.js    组件逻辑\n- assets/country-lands-data.js  七语言地标图层（script 全局变量，file:// 也能用）\n- assets/country-lands.json     同上（JSON 版）\n- assets/fw-snippets.json       六框架入口源码片段\n') },
      { name: 'country-menu/country-menu.html', data: enc.encode((await fetchText('country-menu.html')).replace(/\?v=[\w]+/g, '')) },
      { name: 'country-menu/country-menu.css', data: enc.encode(await fetchText('country-menu.css')) },
      { name: 'country-menu/country-menu.js', data: enc.encode(await fetchText('country-menu.js')) },
      { name: 'country-menu/assets/country-lands.json', data: enc.encode(await fetchText('assets/country-lands.json')) },
      { name: 'country-menu/assets/country-lands-data.js', data: enc.encode(await fetchText('assets/country-lands-data.js')) },
      { name: 'country-menu/assets/fw-snippets.json', data: enc.encode(await fetchText('assets/fw-snippets.json')) },
      { name: 'country-menu/PROMPT.md', data: enc.encode(CM_PROMPT) },
    ];
    return makeZip(files);
  }

  async function fetchText(url) {
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error(url + ' → ' + r.status);
    return r.text();
  }

  function crc32(buf) {
    let c, crc = 0xFFFFFFFF;
    if (!crc32.T) { crc32.T = new Uint32Array(256); for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc32.T[n] = c >>> 0; } }
    for (let i = 0; i < buf.length; i++) crc = crc32.T[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function makeZip(files) {
    const enc = new TextEncoder();
    const chunks = [], central = [];
    let offset = 0;
    const u16 = (n) => [n & 255, (n >>> 8) & 255];
    const u32 = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    for (const f of files) {
      const name = enc.encode(f.name), size = f.data.length, crc = crc32(f.data);
      const local = new Uint8Array([0x50, 0x4b, 3, 4, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), 0, 0].concat([...name]));
      chunks.push(local, f.data);
      central.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(offset), ...name]));
      offset += local.length + size;
    }
    const cdSize = central.reduce((a, c) => a + c.length, 0);
    const eocd = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cdSize), ...u32(offset), 0, 0]);
    return new Blob([...chunks, ...central, eocd], { type: 'application/zip' });
  }

  function initCopyAi() {
    const btn = $('#copy-prompt'), zip = $('#dl-zip'), menu = $('#ai-menu'), prev = $('#prompt-preview');
    if (!btn) return;
    if (prev) prev.textContent = CM_PROMPT;

    let usageData = null;
    (window.__FW_SNIPPETS ? Promise.resolve(window.__FW_SNIPPETS) : fetch('assets/fw-snippets.json').then((r) => r.ok ? r.json() : null)).then((d) => { usageData = d; }).catch(() => {});

    btn.addEventListener('click', () => { menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); });
    menu.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      const act = b.dataset.act;
      let text = CM_PROMPT;
      if (act === 'usage' && usageData) {
        text = `// 六框架入口（来自 country-menu 组件包）\n` + FW_ORDER.map((k) => `### ${FW_LABEL[k]}（${usageData[k].entry}）\n${usageData[k].usage}`).join('\n\n');
      } else if (act === 'files' && usageData) {
        text = FW_ORDER.map((k) => `${FW_LABEL[k]}：` + usageData[k].files.map((f) => `${f.name}（${f.lines} 行）`).join('、')).join('\n');
      }
      const ok = await copyText(text);
      const t = b.textContent; b.textContent = ok ? '已复制 ✓' : '复制失败';
      setTimeout(() => { b.textContent = t; menu.hidden = true; }, 900);
    });
    document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.ai-card')) menu.hidden = true; });

    let busy = false;
    zip.addEventListener('click', async () => {
      if (busy) return; busy = true;
      const t = zip.textContent, label = '打包中…'; zip.textContent = label;
      try {
        const blob = await buildZip();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'leibox-country-menu.zip'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        zip.textContent = '已下载 ✓';
      } catch (err) {
        console.error(err); zip.textContent = '打包失败';
      }
      setTimeout(() => { zip.textContent = t; busy = false; }, 1400);
    });
  }

  /* ------------------------------------------------------------------------- */
  initLibrary();
  initCountry();
  initSource();
  initNavs();
  initCopyAi();
})();
