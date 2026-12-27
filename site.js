/* ==========================================================================
   ModuBox · 总览页交互
   - 组件库：网格 / 列表视图、分类筛选（按目录数据动态统计）、搜索、⌘K 聚焦
   - 组件卡片：有实机的滚动到对应演示；其余弹出详情并支持「复制给 AI 的提示词」
   - 六框架源码：标签切换、复制代码、语法着色
   - CountryMenu 实机：深色 / 自动轮播 / 重置；「复制给 AI 提示词」与「下载 ZIP」
   - 实用组件：侧边栏、Toast、确认框、标签页的内嵌演示
   - 十种导航：内嵌 iframe、开 / 合按钮、在新标签打开
   - 左侧目录侧边栏：分类跳转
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
  // 分类元数据（按目录数据里实际出现的分类统计）
  const CAT_META = {
    navigation: ['菜单与导航', 'Menu & Navigation'],
    input: ['按钮与输入', 'Buttons & Input'],
    cards: ['卡片', 'Cards'],
    feedback: ['提示与状态', 'Feedback & Status'],
    media: ['图集与轮播', 'Gallery & Carousel'],
    layout: ['拖拽与编辑', 'Drag & Edit'],
    background: ['背景与物体', 'Backdrop & Objects'],
    hero: ['页面与转场', 'Pages & Transitions'],
    text: ['文字', 'Text'],
    cursor: ['光标', 'Cursor'],
    collaboration: ['协作', 'Collaboration'],
    data: ['数据', 'Data'],
    files: ['文件', 'Files'],
    scroll: ['滚动', 'Scroll'],
  };
  const CAT_ORDER = Object.keys(CAT_META);
  const catZh = (key) => (CAT_META[key] ? CAT_META[key][0] : key);

  // 在页面下方还有完整大舞台的组件，可在弹窗里一键跳过去
  const FEATURED_ANCHORS = { 'country-menu': '#country' };
  for (const ns of ['morphing-menu','bouncy-bar','layered-drawer','side-push','bottom-bar','serif-drawer','diagonal-slide','expanding-pill','page-drop','push-down-drawer']) {
    FEATURED_ANCHORS['nav-' + ns] = '#navs';
  }

  function demoFrameUrl(slug) {
    if (slug === 'country-menu') return 'country-menu.html?preview=1&v=20261227d';
    if (slug.startsWith('nav-')) return 'assets/nav/' + encodeURIComponent(slug) + '.html?open=1&v=20261227d';
    return 'demos/' + encodeURIComponent(slug) + '.html';
  }
  function standaloneUrl(slug) { return 'demos/' + encodeURIComponent(slug) + '.html'; }

  const state = { items: [], view: 'grid', cat: 'all', q: '', categories: [] };

  function computeCategories(items) {
    const counts = {};
    items.forEach((it) => { counts[it.category] = (counts[it.category] || 0) + 1; });
    const keys = CAT_ORDER.filter((k) => counts[k]).concat(Object.keys(counts).filter((k) => !CAT_META[k]));
    return [{ key: 'all', zh: '全部', en: 'All', count: items.length }].concat(
      keys.map((k) => ({ key: k, zh: catZh(k), en: (CAT_META[k] || [k, k])[1], count: counts[k] }))
    );
  }

  function renderLib() {
    const lib = $('#lib');
    if (!lib) return;
    const q = state.q.trim().toLowerCase();
    const list = state.items.filter((it) => {
      if (state.cat !== 'all' && it.category !== state.cat) return false;
      if (!q) return true;
      const hay = [it.slug, it.name.zh, it.name.en, it.description.zh, it.description.en, it.category, catZh(it.category)].join(' ').toLowerCase();
      return hay.includes(q);
    });

    lib.dataset.view = state.view;
    $('#lib-count').innerHTML = `显示 <b>${list.length}</b> / ${state.items.length} 个组件` + (state.cat !== 'all' ? ` · ${esc(catZh(state.cat))}` : '') + (q ? ` · 搜索「${esc(state.q.trim())}」` : '');
    $('#empty').hidden = list.length > 0;

    lib.innerHTML = list.map((it) => {
      const fw = it.slug === 'country-menu' ? '6 框架' : '原生 JS';
      const href = standaloneUrl(it.slug);
      return `
      <a class="card" href="${esc(href)}" data-slug="${esc(it.slug)}" aria-label="${esc(it.name.zh)}：点击打开实时交互演示">
        <div class="thumb"><img loading="lazy" src="${esc(it.thumb)}" alt="" width="480" height="360"><span class="badge">${esc(catZh(it.category))} · 可交互</span></div>
        <div class="info">
          <p class="name"><span class="zh">${esc(it.name.zh)}</span><span class="en">${esc(it.name.en)}</span><span class="fw">${esc(fw)}</span><code class="slug">${esc(it.slug)}</code></p>
          <p class="text">${esc(it.description.zh)}</p>
        </div>
      </a>`;
    }).join('');
  }

  function componentPrompt(it) {
    const url = location.origin && location.protocol !== 'file:' ? location.origin + '/' + demoFrameUrl(it.slug) : ('demos/' + it.slug + '.html');
    return [
      `请帮我实现 ModuBox 组件库中的「${it.name.zh}」（${it.name.en} / ${it.slug}），做成可直接运行的前端组件。`,
      '',
      `交互说明：${it.description.zh}`,
      `英文描述：${it.description.en}`,
      `分类：${catZh(it.category)}（${it.category}）`,
      `交互关键词：${(it.interactions || []).join(' / ') || 'click'}`,
      `参考演示地址：${url}`,
      '',
      '要求：支持键盘操作与 prefers-reduced-motion；给出 HTML/CSS/JS 最小可运行实现，或按我指定的框架（React / Vue / Svelte / Solid / Preact / Vanilla）封装。',
    ].join('\n');
  }

  let compDialogReady = false;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { const d = $('#comp-dialog'); if (d && d.open) { e.preventDefault(); d.close(); } }
  });
  window.addEventListener('message', (e) => {
    if (e.data === 'modubox-escape') { const d = $('#comp-dialog'); if (d && d.open) d.close(); }
  });

  function showCompDialog(it) {
    const dialog = $('#comp-dialog');
    if (!dialog || !it) return;
    const frame = $('#comp-frame');
    const src = demoFrameUrl(it.slug);
    $('#comp-kicker').textContent = '实时交互演示 · ' + catZh(it.category);
    $('#comp-title').textContent = it.name.zh;
    $('#comp-en').textContent = it.name.en + ' · ' + it.slug;
    $('#comp-desc').textContent = it.description.zh;
    $('#comp-cat').textContent = catZh(it.category);
    $('#comp-fw').textContent = it.slug === 'country-menu' ? 'Vanilla + 六框架封装' : '原生 JavaScript 自研实现';
    $('#comp-act').textContent = '交互：' + ((it.interactions || []).slice(0, 5).join(' · ') || 'click');
    $('#comp-open').setAttribute('href', standaloneUrl(it.slug));
    const jump = $('#comp-jump');
    const anchor = FEATURED_ANCHORS[it.slug];
    jump.hidden = !anchor;
    if (anchor) jump.setAttribute('href', anchor);

    dialog._src = src;
    frame.setAttribute('src', src);
    if (!compDialogReady) {
      compDialogReady = true;
      dialog.querySelectorAll('[data-comp-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => { frame.setAttribute('src', 'about:blank'); });
      $('#comp-replay').addEventListener('click', () => { frame.setAttribute('src', 'about:blank'); setTimeout(() => frame.setAttribute('src', dialog._src || src), 30); });
      $('#comp-copy').addEventListener('click', async () => {
        const btn = $('#comp-copy'); const label = btn.textContent;
        const ok = await copyText(componentPrompt(dialog._item || {}));
        btn.textContent = ok ? '已复制 ✓' : '复制失败';
        setTimeout(() => { btn.textContent = label; }, 1500);
      });
    }
    dialog._item = it;
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', '');
  }

  function initLibrary() {
    const lib = $('#lib');
    if (!lib) return;

    // 分类 chips（等目录加载后按真实条目生成）
    const cats = $('#cats');
    function paintCats() {
      cats.innerHTML = state.categories.map((c) =>
        `<button type="button" class="cat" role="tab" data-cat="${esc(c.key)}" aria-selected="${c.key === state.cat}">${esc(c.zh)}<span>${c.count}</span></button>`
      ).join('');
    }
    function selectCat(key) {
      state.cat = state.categories.some((c) => c.key === key) ? key : 'all';
      $$('.cat', cats).forEach((x) => x.setAttribute('aria-selected', String(x.dataset.cat === state.cat)));
      renderLib();
    }
    cats.addEventListener('click', (e) => {
      const b = e.target.closest('.cat'); if (!b) return;
      selectCat(b.dataset.cat);
    });

    // 侧边栏里的「组件分类」：点击 = 切到那个分类并滚到组件库
    const msbCats = $('#msb-cats');
    if (msbCats) {
      document.addEventListener('click', (e) => {
        const a = e.target.closest('[data-cat-jump]');
        if (a) selectCat(a.dataset.catJump);
      });
    }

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

    // 点击任意卡片打开实时演示弹窗；Ctrl/Cmd 点击则原生在新标签打开独立页
    lib.addEventListener('click', (e) => {
      const a = e.target.closest('.card'); if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const it = state.items.find((x) => x.slug === a.dataset.slug);
      if (it) showCompDialog(it);
    });

    const loadCatalog = () => window.__CATALOG ? Promise.resolve(window.__CATALOG) : fetch('assets/catalog.json').then((r) => r.json());
    loadCatalog().then((d) => {
      state.items = d.items || [];
      state.categories = computeCategories(state.items);
      paintCats();
      renderLib();
      if (msbCats) {
        msbCats.innerHTML = state.categories.filter((c) => c.key !== 'all').map((c, i) =>
          `<li class="msb-item" style="--i:${i + 12}"><a href="#library" data-cat-jump="${esc(c.key)}"><svg class="msb-ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/></svg>${esc(c.zh)}<span class="msb-hint">${c.count}</span></a></li>`
        ).join('');
      }
    }).catch(() => { lib.innerHTML = '<p class="empty">组件目录加载失败（请通过本地 HTTP 服务打开本页）。</p>'; });
  }

  /* -------------------------------------------------------------------------
     3. CountryMenu 实机控制
     ------------------------------------------------------------------------- */
  function initCountry() {
    const frame = $('#cm-frame');
    if (!frame) return;
    const dark = $('#cm-dark'), loop = $('#cm-loop'), reset = $('#cm-reset');
    const base = 'country-menu.html?preview=1&v=20261227d';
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
     5. 十种导航
     ------------------------------------------------------------------------- */
  const NAVS = [
    { slug: 'morphing-menu', zh: '双栏变形菜单', en: 'Morphing Menu', file: 'nav-morphing-menu', note: '点右上角菜单：左侧圆形“眼睛”放大变形，右栏滑入白色面板；菜单项里还有一层 Collections 子面板。' },
    { slug: 'bouncy-bar', zh: '回弹导航条', en: 'Bouncy Bar', file: 'nav-bouncy-bar', note: '点顶部居中的导航条：它像胶囊一样回弹展开，露出五条链接；悬停「Our story」时右侧的照片会切换。' },
    { slug: 'layered-drawer', zh: '叠色下拉导航', en: 'Layered Drawer', file: 'nav-layered-drawer', note: '点左上角菜单：五条蓝色色带依次从导航条下面落下铺满全屏，再展开分组链接。' },
    { slug: 'side-push', zh: '侧推导航', en: 'Side Push', file: 'nav-side-push', note: '点右上角 Menu：整页向右推开，左侧露出黑色菜单，链接逐条从下往上顶出来。' },
    { slug: 'bottom-bar', zh: '底部伸展菜单', en: 'Bottom Bar', file: 'nav-bottom-bar', note: '点底部中间的圆点：一条窄条向上展开成浅色托盘，里面有主链接、次要链接和下载按钮。' },
    { slug: 'serif-drawer', zh: '衬线侧抽屉', en: 'Serif Drawer', file: 'nav-serif-drawer', note: '点左上角 Menu：山景照片失焦变暗，衬线字体的链接一条条浮现，底部还有客服与政策入口。' },
    { slug: 'diagonal-slide', zh: '斜切导航', en: 'Diagonal Slide', file: 'nav-diagonal-slide', note: '点右上角 Menu：深色菜单斜切着滑入，右侧链接悬停时左侧换一张作品图。' },
    { slug: 'expanding-pill', zh: '胶囊展开导航', en: 'Expanding Pill', file: 'nav-expanding-pill', note: '点顶部胶囊：它自己向下拉伸成一张竖向抽屉菜单，圆心附近的书包图片跟着退到两侧。' },
    { slug: 'page-drop', zh: '整页下沉导航', en: 'Page Drop', file: 'nav-page-drop', note: '点顶部「Our Selection」：整张首页缩小沉到底部，露出四张房源卡片；再点缩小的页面回到原样。' },
    { slug: 'push-down-drawer', zh: '下推式抽屉', en: 'Push-Down Drawer', file: 'nav-push-down-drawer', note: '点右上角按钮：黑色抽屉从顶部向下压出来，主视觉图被整体推低，三列链接 + 语言切换。' },
  ];

  function initNavs() {
    const grid = $('#navs-grid');
    if (!grid) return;
    grid.innerHTML = NAVS.map((n, i) => `
      <article class="nav-card${i === 0 ? ' wide' : ''}" id="nav-${esc(n.slug)}">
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
     5b. 实用组件（侧边栏 / Toast / 确认框 / 标签页）
     ------------------------------------------------------------------------- */
  const UTILS = [
    { slug: 'sidebar', zh: '左侧滑出侧边栏', en: 'Sidebar Drawer', file: 'sidebar.html', wide: true,
      note: '只做左侧、从左往右弹出：遮罩、焦点陷阱、搜索过滤、分组折叠、深浅主题、左边缘右滑。本站左上角「目录」用的就是它。',
      tags: ['从左往右弹出', '焦点陷阱', '搜索过滤', '本站正在使用'] },
    { slug: 'toast', zh: '轻提示 Toast', en: 'Toast', file: 'toast.html',
      note: '右上角滑入的小通知：自动消失，悬停暂停倒计时，最多堆 4 条，可带「撤销」操作。',
      tags: ['自动消失', '悬停暂停', 'aria-live'] },
    { slug: 'modal', zh: '确认对话框', en: 'Modal Dialog', file: 'modal.html',
      note: '原生 dialog 的 showModal()：自带焦点陷阱与 Esc，补上动效、遮罩关闭与危险操作二次确认。',
      tags: ['危险确认', '表单弹窗', '焦点归还'] },
    { slug: 'tabs', zh: '标签页 Tabs', en: 'Tabs', file: 'tabs.html',
      note: '会滑动的白色指示块：切换时 transform + width 一起过渡，键盘 ← → 切换，ARIA tablist。',
      tags: ['键盘可达', '滑动指示块'] },
  ];

  function initUtils() {
    const grid = $('#utils-grid');
    if (!grid) return;
    grid.innerHTML = UTILS.map((u) => `
      <article class="nav-card util-card${u.wide ? ' wide' : ''}" id="util-${esc(u.slug)}">
        <div class="nav-shot"><iframe src="${esc(u.file)}" title="${esc(u.zh)} · ${esc(u.en)}" loading="lazy"></iframe></div>
        <div class="nav-meta">
          <div>
            <h3>${esc(u.zh)}<span class="en">${esc(u.en)}</span></h3>
            <p>${esc(u.note)}</p>
            <p class="util-tags">${u.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</p>
          </div>
          <div class="nav-actions">
            ${u.slug === 'sidebar' ? '<button type="button" data-open-site-sidebar>打开本站侧边栏</button>' : ''}
            <a href="${esc(u.file)}" target="_blank" rel="noreferrer">单页打开 ↗</a>
          </div>
        </div>
      </article>`).join('');

    grid.addEventListener('click', (e) => {
      if (!e.target.closest('[data-open-site-sidebar]')) return;
      const panel = document.querySelector('.msb[data-msb="site"]');
      panel?.__msb?.open();
    });
    // 侧边栏里的「实用组件」条目：滚动并轻微高亮对应卡片
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-practical-jump]');
      if (!a) return;
      const card = document.getElementById('util-' + a.dataset.practicalJump);
      if (!card) return;
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 1400);
    });
  }

  /* -------------------------------------------------------------------------
     6. 「复制给 AI」提示词 + 下载 ZIP
     ------------------------------------------------------------------------- */
  const CM_PROMPT = `请高保真实现一个「地标语言切换菜单」（Landmark Language Menu / CountryMenu），并接入到我的项目里。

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
      { name: 'country-menu/README.md', data: enc.encode('# 地标语言切换菜单（ModuBox）\n\n双击 index.html 即可预览。\n\n- country-menu.html  演示页（?lang=de&dark=1&loop=1&preview=1）\n- country-menu.css   样式\n- country-menu.js    组件逻辑\n- assets/country-lands-data.js  七语言地标图层（script 全局变量，file:// 也能用）\n- assets/country-lands.json     同上（JSON 版）\n- assets/fw-snippets.json       六框架入口源码片段\n') },
      { name: 'country-menu/country-menu.html', data: enc.encode((await fetchText('country-menu.html')).replace(/\?v=[\w]+/g, '')) },
      { name: 'country-menu/country-menu.css', data: enc.encode(await fetchText('country-menu.css')) },
      { name: 'country-menu/country-menu.js', data: enc.encode(await fetchText('country-menu.js')) },
      { name: 'country-menu/assets/country-lands.json', data: enc.encode(JSON.stringify(window.COUNTRY_LANDS || {})) },
      { name: 'country-menu/assets/country-lands-data.js', data: enc.encode(await fetchText('assets/country-lands-data.js')) },
      { name: 'country-menu/assets/fw-snippets.json', data: enc.encode(JSON.stringify(window.__FW_SNIPPETS || {}, null, 2)) },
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
        const a = document.createElement('a'); a.href = url; a.download = 'modubox-country-menu.zip'; document.body.appendChild(a); a.click(); a.remove();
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
  initUtils();
  initNavs();
  initCopyAi();
})();
