/* ModuBox · 23 件液态玻璃组件（自研交互与视觉） */
(function (global) {
  'use strict';
  const M = global.ModuDemos;
  const GLASS = {};
  const NS = 'http://www.w3.org/2000/svg';

  function backdrop(stage, dark) {
    stage.innerHTML = `<div class="lg-backdrop${dark ? ' dark' : ''}">
      <div class="lg-blob" style="width:340px;height:340px;left:6%;top:8%;background:#8b9dff"></div>
      <div class="lg-blob" style="width:300px;height:300px;right:8%;top:14%;background:#ff9ed2;animation-delay:-5s"></div>
      <div class="lg-blob" style="width:320px;height:320px;left:30%;bottom:-8%;background:#7ef0d4;animation-delay:-9s"></div>
    </div><div class="lg-wrap" style="${dark ? 'color:#fff' : ''}"></div>`;
    return stage.querySelector('.lg-wrap');
  }
  function toastMsg(host, text) {
    const t = host.querySelector('.lg-mini-toast');
    if (t) t.remove();
    const n = host.closest('.demo-stage').querySelector('.lg-toast-float');
    if (!n) return;
    n.textContent = text;
    n.style.opacity = '1'; n.style.transform = 'translate(-50%,0)';
    clearTimeout(n._t);
    n._t = setTimeout(() => { n.style.opacity = '0'; n.style.transform = 'translate(-50%,10px)'; }, 2200);
  }
  function addFloatToast(stage) {
    if (stage.querySelector('.lg-toast-float')) return;
    stage.appendChild(Object.assign(document.createElement('div'), {
      className: 'lg-toast-float',
      style: 'position:absolute;left:50%;bottom:56px;transform:translate(-50%,10px);padding:9px 18px;border-radius:999px;background:rgba(25,28,40,.88);color:#fff;font-size:12px;backdrop-filter:blur(10px);opacity:0;transition:all .3s;pointer-events:none;z-index:60;'
    }));
  }

  // 1. 玻璃分段标签：透镜滑动并折射
  GLASS['liquid-glass-tabs'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const tabs = ['概览', '组件', '源码', '收藏'];
    const box = k.h(`<div class="lg-panel lg-tabs" role="tablist">${tabs.map((t, i) => `<button class="lg-tab" role="tab" aria-selected="${i === 0}" data-i="${i}">${t}</button>`).join('')}<div class="lg-lens"></div></div><p style="font-size:13px;opacity:.7;margin:0">点标签试试：透镜会在选项之间弹性滑动</p>`);
    wrap.appendChild(box);
    const lens = box.querySelector('.lg-lens');
    const btns = [...box.querySelectorAll('.lg-tab')];
    let cur = btns[0];
    const sx = k.spring((x) => { lens.style.transform = `translateX(${x}px)`; }, { stiffness: 420, damping: 23 });
    const sw = k.spring((w) => { lens.style.width = w + 'px'; }, { stiffness: 420, damping: 23 });
    function move(b, instant) {
      btns.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      sx.to(b.offsetLeft, instant); sw.to(b.offsetWidth, instant);
      lens.animate([{ transform: `translateX(${b.offsetLeft}px) scale(1.12,.88)` }, { transform: `translateX(${b.offsetLeft}px) scale(1,1)` }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
      cur = b;
    }
    btns.forEach((b) => b.addEventListener('click', () => move(b)));
    box.addEventListener('keydown', (e) => {
      const i = btns.indexOf(cur);
      if (e.key === 'ArrowRight') { e.preventDefault(); move(btns[(i + 1) % btns.length]); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); move(btns[(i - 1 + btns.length) % btns.length]); }
    });
    requestAnimationFrame(() => move(btns[0], true));
  };

  // 2. 玻璃下拉菜单
  GLASS['liquid-glass-dropdown-menu'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    addFloatToast(stage);
    const opts = ['复制链接', '重命名', '添加星标', '移到文件夹', '导出 SVG'];
    const root = k.h(`<div style="position:relative;display:flex;flex-direction:column;align-items:center">
      <button class="lg-btn" aria-expanded="false">打开菜单 <span style="font-size:12px">▾</span></button>
      <div class="lg-panel lg-menu-list" style="position:absolute;top:60px;opacity:0;transform:translateY(-8px) scale(.96);pointer-events:none;transform-origin:top center;transition:all .32s cubic-bezier(.34,1.56,.64,1)">
        ${opts.map((o, i) => `<button class="lg-menu-item" data-i="${i}"><span>${o}</span><span class="kbd">⌘${i + 1}</span></button>`).join('')}
      </div></div>`);
    wrap.appendChild(root);
    const btn = root.querySelector('.lg-btn'), list = root.querySelector('.lg-menu-list');
    let open = false;
    function setOpen(v) {
      open = v;
      btn.setAttribute('aria-expanded', String(v));
      list.style.opacity = v ? '1' : '0';
      list.style.transform = v ? 'translateY(0) scale(1)' : 'translateY(-8px) scale(.96)';
      list.style.pointerEvents = v ? 'auto' : 'none';
    }
    btn.addEventListener('click', () => setOpen(!open));
    root.querySelectorAll('.lg-menu-item').forEach((it) => it.addEventListener('click', () => { setOpen(false); toastMsg(root, '已选择：' + it.querySelector('span').textContent); }));
    document.addEventListener('pointerdown', (e) => { if (open && !root.contains(e.target)) setOpen(false); });
  };

  // 3. 玻璃气泡浮层
  GLASS['liquid-glass-popover'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const root = k.h(`<div style="position:relative">
      <button class="lg-btn tint" aria-expanded="true">点击切换浮层</button>
      <div class="lg-panel" style="position:absolute;left:50%;bottom:64px;width:248px;transform:translateX(-50%);padding:18px;transition:all .3s cubic-bezier(.34,1.56,.64,1)">
        <div style="font-weight:650;font-size:14px;margin-bottom:6px">快捷提醒</div>
        <p style="margin:0 0 12px;font-size:12px;opacity:.75;line-height:1.5">点上方铃铛，十分钟后提醒你回来继续看组件。</p>
        <div style="display:flex;gap:8px;justify-content:flex-end"><button class="mini-btn" data-act="later">10 分钟后</button><button class="mini-btn accent" data-act="ok">好的</button></div>
      </div></div>`);
    wrap.appendChild(root);
    const pop = root.querySelector('.lg-panel'), btn = root.querySelector('.lg-btn');
    let open = true;
    function setOpen(v) {
      open = v; btn.setAttribute('aria-expanded', String(v));
      pop.style.opacity = v ? '1' : '0';
      pop.style.transform = v ? 'translateX(-50%) translateY(0) scale(1)' : 'translateX(-50%) translateY(12px) scale(.94)';
      pop.style.pointerEvents = v ? 'auto' : 'none';
    }
    btn.addEventListener('click', () => setOpen(!open));
    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => { btn.textContent = b.dataset.act === 'ok' ? '✓ 已设好提醒' : '10 分钟后提醒你'; setOpen(false); setTimeout(() => { btn.textContent = '点击切换浮层'; setOpen(true); }, 2600); }));
  };

  // 4. 玻璃菜单
  GLASS['liquid-glass-menu'] = (stage, meta, k) => {
    const wrap = backdrop(stage, true);
    wrap.classList.add('lg-dark');
    const items = [['⌘', '新窗口'], ['⇧', '复制样式'], ['⌥', '固定到侧边栏'], ['↵', '打开详情']];
    const box = k.h(`<div class="lg-panel lg-menu-list">${items.map((it, i) => `<button class="lg-menu-item" data-i="${i}"><span>${it[1]}</span><span class="kbd">${it[0]}</span></button>`).join('')}</div><p style="font-size:12px;color:rgba(255,255,255,.65);margin:0">悬停高亮 · 点击执行动作</p>`);
    wrap.appendChild(box);
    const status = box.querySelector('p');
    box.querySelectorAll('.lg-menu-item').forEach((b) => b.addEventListener('click', () => {
      status.textContent = '已执行：' + b.firstElementChild.textContent;
      b.animate([{ transform: 'scale(.96)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }));
  };

  // 5. 玻璃折射导航：胶囊透镜跟随悬停与点击
  GLASS['liquid-glass-navigation'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const nav = k.h(`<nav class="lg-panel lg-tabs">${['首页', '探索', '作品', '关于'].map((t, i) => `<button class="lg-tab" data-i="${i}" aria-selected="${i === 0}">${t}</button>`).join('')}<div class="lg-lens"></div></nav>`);
    wrap.appendChild(nav);
    const lens = nav.querySelector('.lg-lens'), btns = [...nav.querySelectorAll('.lg-tab')];
    let cur = btns[0];
    const sx = k.spring((x) => { lens.style.transform = `translateX(${x}px)`; }, { stiffness: 380, damping: 25 });
    const sw = k.spring((w) => { lens.style.width = w + 'px'; }, { stiffness: 380, damping: 25 });
    const pos = (b) => { sx.to(b.offsetLeft); sw.to(b.offsetWidth); };
    btns.forEach((b) => {
      b.addEventListener('pointerenter', () => pos(b));
      b.addEventListener('click', () => { cur = b; btns.forEach((x) => x.setAttribute('aria-selected', String(x === b))); pos(b); });
    });
    nav.addEventListener('pointerleave', () => pos(cur));
    requestAnimationFrame(() => { sx.to(cur.offsetLeft, true); sw.to(cur.offsetWidth, true); });
  };

  // 6. 玻璃按钮
  GLASS['liquid-glass-button'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const btn = k.h('<button class="lg-btn tint" style="font-size:17px;padding:16px 34px">开始体验 ✨</button>');
    wrap.appendChild(btn);
    const label = k.h('<p style="font-size:12px;opacity:.7;margin:0">按下去有弹簧回弹</p>');
    wrap.appendChild(label);
    btn.addEventListener('click', () => {
      btn.textContent = '✓ 已触发';
      btn.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      setTimeout(() => { btn.textContent = '开始体验 ✨'; }, 1200);
    });
  };

  // 7. 玻璃操作按钮：点击展开一排动作
  GLASS['liquid-glass-action-button'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const root = k.h(`<div style="display:flex;align-items:center;gap:10px">
      <button class="lg-btn tint" aria-expanded="false">＋ 新建</button>
      <div style="display:flex;gap:8px;overflow:hidden;max-width:0;opacity:0;transition:max-width .45s cubic-bezier(.22,1,.36,1),opacity .35s">
        ${['文档', '表格', '画布'].map((t) => `<button class="lg-btn" style="padding:10px 16px;min-height:42px;font-size:13px">${t}</button>`).join('')}
      </div></div><p style="font-size:12px;opacity:.7;margin:0">点「＋ 新建」展开快捷动作</p>`);
    wrap.appendChild(root);
    const main = root.querySelector('.lg-btn'), list = root.querySelector('div > div');
    let open = false;
    function set(v) {
      open = v; main.setAttribute('aria-expanded', String(v)); main.innerHTML = v ? '✕ 收起' : '＋ 新建';
      list.style.maxWidth = v ? '340px' : '0px'; list.style.opacity = v ? '1' : '0';
    }
    main.addEventListener('click', () => set(!open));
    list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => { root.querySelector('p').textContent = '已新建：' + b.textContent; }));
  };

  // 8. 玻璃滑动确认
  GLASS['liquid-glass-slide-to-confirm'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const track = k.h(`<div style="position:relative;width:300px;height:62px;border-radius:999px;background:rgba(255,255,255,.38);backdrop-filter:blur(14px);box-shadow:inset 0 2px 6px rgba(20,30,70,.12),0 10px 30px rgba(40,50,100,.12);border:1px solid rgba(255,255,255,.7);display:flex;align-items:center;padding:5px;touch-action:none">
      <span class="sl-label" style="position:absolute;left:72px;font-size:13px;font-weight:600;opacity:.65">向右滑动确认</span>
      <div class="sl-handle" style="width:52px;height:52px;border-radius:50%;background:linear-gradient(145deg,#fff,#eef2ff);box-shadow:0 4px 14px rgba(0,0,0,.18),inset 0 1px 1px #fff;display:grid;place-items:center;font-weight:700;color:#5c6cff;cursor:grab">→</div>
    </div>`);
    wrap.appendChild(track);
    const handle = track.querySelector('.sl-handle'), label = track.querySelector('.sl-label');
    let x = 0, dragging = false, startX = 0, confirmed = false;
    const max = 300 - 10 - 52;
    const springX = k.spring((v) => { x = v; handle.style.transform = `translateX(${v}px)`; label.style.opacity = String(Math.max(0, 1 - v / 140)); }, { stiffness: 380, damping: 22 });
    function apply(v) { springX.stop(); x = k.clamp(v, 0, max); handle.style.transform = `translateX(${x}px)`; label.style.opacity = String(Math.max(0, 1 - x / 140)); }
    handle.addEventListener('pointerdown', (e) => { if (confirmed) return; dragging = true; startX = e.clientX - x; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointermove', (e) => { if (!dragging || confirmed) return; apply(e.clientX - startX); });
    handle.addEventListener('pointerup', () => {
      if (!dragging || confirmed) return; dragging = false;
      if (x >= max * 0.72) { confirmed = true; springX.to(max); label.textContent = '✓ 已确认'; label.style.left = '88px'; label.style.opacity = '1'; label.style.color = '#16a34a'; handle.textContent = '✓'; handle.style.color = '#16a34a'; }
      else springX.to(0);
    });
    handle.addEventListener('dblclick', () => { confirmed = false; label.textContent = '向右滑动确认'; label.style.left = '72px'; label.style.color = ''; handle.textContent = '→'; handle.style.color = '#5c6cff'; springX.to(0); });
    handle.tabIndex = 0;
    handle.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && !confirmed) { apply(x + 30); if (x >= max * 0.72) handle.dispatchEvent(new Event('pointerup')); } });
  };

  // 9. 玻璃滑块
  GLASS['liquid-glass-slider'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const root = k.h(`<div style="text-align:center"><div style="font-size:28px;font-weight:700;margin-bottom:10px" class="val">64%</div><div class="lg-slider" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="64"><div class="track"><div class="fill"></div></div><div class="thumb"></div></div></div>`);
    wrap.appendChild(root);
    const sl = root.querySelector('.lg-slider'), fill = root.querySelector('.fill'), thumb = root.querySelector('.thumb'), val = root.querySelector('.val');
    let p = 64, drag = false;
    const render = () => { fill.style.width = p + '%'; thumb.style.left = p + '%'; val.textContent = Math.round(p) + '%'; sl.setAttribute('aria-valuenow', String(Math.round(p))); };
    const fromEvent = (e) => { const r = sl.getBoundingClientRect(); p = k.clamp((e.clientX - r.left) / r.width * 100, 0, 100); render(); };
    sl.addEventListener('pointerdown', (e) => { drag = true; sl.setPointerCapture(e.pointerId); fromEvent(e); });
    sl.addEventListener('pointermove', (e) => { if (drag) fromEvent(e); });
    sl.addEventListener('pointerup', () => { drag = false; });
    sl.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { p = k.clamp(p + 5, 0, 100); render(); } if (e.key === 'ArrowLeft') { p = k.clamp(p - 5, 0, 100); render(); } });
    render();
  };

  // 10. 玻璃开关
  GLASS['liquid-glass-switch'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const box = k.h(`<div style="display:flex;align-items:center;gap:16px" class="lg-panel"><button class="lg-switch" role="switch" aria-checked="true" aria-label="开关"><div class="knob"></div></button><span class="st" style="font-size:14px;font-weight:600">已开启</span></div>`);
    wrap.appendChild(box);
    const sw = box.querySelector('.lg-switch'), st = box.querySelector('.st');
    sw.addEventListener('click', () => { const on = sw.getAttribute('aria-checked') !== 'true'; sw.setAttribute('aria-checked', String(on)); st.textContent = on ? '已开启' : '已关闭'; });
  };

  // 11. 玻璃复选框
  GLASS['liquid-glass-checkbox'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const labels = ['把动效做得轻一点', '默认支持键盘操作', '尊重减少动态效果'];
    const box = k.h(`<div class="lg-panel" style="display:flex;flex-direction:column;gap:12px">${labels.map((t, i) => `<label style="display:flex;align-items:center;gap:12px;cursor:pointer;font-size:14px"><button class="cb" role="checkbox" aria-checked="${i < 2}" style="width:28px;height:28px;border-radius:10px;border:1px solid rgba(255,255,255,.85);background:${i < 2 ? 'linear-gradient(135deg,#5c7cfa,#8b5cf6)' : 'rgba(255,255,255,.45)'};display:grid;place-items:center;transition:all .3s cubic-bezier(.34,1.56,.64,1)"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7" style="stroke-dasharray:20;stroke-dashoffset:${i < 2 ? 0 : 20};transition:stroke-dashoffset .28s"/></svg></button><span>${t}</span></label>`).join('')}</div>`);
    wrap.appendChild(box);
    box.querySelectorAll('.cb').forEach((cb) => cb.addEventListener('click', () => {
      const on = cb.getAttribute('aria-checked') !== 'true';
      cb.setAttribute('aria-checked', String(on));
      cb.style.background = on ? 'linear-gradient(135deg,#5c7cfa,#8b5cf6)' : 'rgba(255,255,255,.45)';
      cb.querySelector('path').style.strokeDashoffset = on ? '0' : '20';
    }));
  };

  // 12. 玻璃选择器
  GLASS['liquid-glass-select'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const items = ['React', 'Vue', 'Svelte', 'Solid', 'Preact', 'Vanilla JS'];
    const root = k.h(`<div style="position:relative;width:250px">
      <button class="lg-btn" style="width:100%;justify-content:space-between" aria-expanded="false"><span>React</span><span>▾</span></button>
      <div class="lg-panel lg-menu-list" style="position:absolute;top:60px;left:0;right:0;opacity:0;pointer-events:none;transform:translateY(-8px);transition:all .28s cubic-bezier(.34,1.56,.64,1)">${items.map((t, i) => `<button class="lg-menu-item" data-v="${t}"><span>${t}</span><span>${i === 0 ? '✓' : ''}</span></button>`).join('')}</div>
    </div>`);
    wrap.appendChild(root);
    const btn = root.querySelector('.lg-btn'), list = root.querySelector('.lg-menu-list');
    let open = false;
    const set = (v) => { open = v; btn.setAttribute('aria-expanded', String(v)); list.style.opacity = v ? '1' : '0'; list.style.transform = v ? 'translateY(0)' : 'translateY(-8px)'; list.style.pointerEvents = v ? 'auto' : 'none'; };
    btn.addEventListener('click', () => set(!open));
    list.querySelectorAll('.lg-menu-item').forEach((it) => it.addEventListener('click', () => {
      btn.querySelector('span').textContent = it.dataset.v;
      list.querySelectorAll('.lg-menu-item span:last-child').forEach((s) => s.textContent = '');
      it.querySelector('span:last-child').textContent = '✓'; set(false);
    }));
  };

  // 13. 玻璃按钮组
  GLASS['liquid-glass-button-group'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const opts = ['网格', '列表', '瀑布流'];
    const box = k.h(`<div class="lg-panel lg-tabs">${opts.map((t, i) => `<button class="lg-tab" aria-selected="${i === 0}">${t}</button>`).join('')}<div class="lg-lens"></div></div>`);
    wrap.appendChild(box);
    const btns = [...box.querySelectorAll('.lg-tab')], lens = box.querySelector('.lg-lens');
    const sx = k.spring((x) => { lens.style.transform = `translateX(${x}px)`; }, { stiffness: 420, damping: 24 });
    const sw = k.spring((w) => { lens.style.width = w + 'px'; }, { stiffness: 420, damping: 24 });
    function pick(i) { btns.forEach((b, j) => b.setAttribute('aria-selected', String(i === j))); sx.to(btns[i].offsetLeft); sw.to(btns[i].offsetWidth); }
    btns.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    requestAnimationFrame(() => pick(0));
  };

  // 14. 玻璃搜索框
  GLASS['liquid-glass-search'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const data = ['地标语言切换菜单', '液态玻璃开关', '字符雨背景', '黑胶唱片书架', '弹性图片对比'];
    const box = k.h(`<div style="width:300px"><div class="lg-input-wrap"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input class="lg-field" placeholder="搜索组件…" value="玻璃"/></div><div class="lg-panel" style="margin-top:10px;padding:8px;border-radius:20px"></div></div>`);
    wrap.appendChild(box);
    const inp = box.querySelector('input'), list = box.querySelector('.lg-panel');
    function render() {
      const q = inp.value.trim();
      const hits = data.filter((x) => x.includes(q));
      list.innerHTML = (hits.length ? hits : ['没有找到「' + q + '」']).map((x) => `<div style="padding:8px 10px;font-size:13px;border-radius:10px">${x}</div>`).join('');
    }
    inp.addEventListener('input', render); render();
  };

  // 15. 玻璃输入框
  GLASS['liquid-glass-input'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const box = k.h(`<div style="width:280px"><label style="display:block;font-size:12px;font-weight:600;margin:0 0 6px 4px;opacity:.75">你的邮箱</label><input class="lg-field" style="width:100%" value="hello@modubox.design" placeholder="输入邮箱地址"/><p style="font-size:12px;margin:8px 0 0 4px;opacity:.65">聚焦时边框会出现柔和光晕</p></div>`);
    wrap.appendChild(box);
  };

  // 16. 玻璃滚轮日期
  GLASS['liquid-glass-date-reel'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const cols = [Array.from({ length: 12 }, (_, i) => `${i + 1} 月`), Array.from({ length: 31 }, (_, i) => `${i + 1} 日`), Array.from({ length: 8 }, (_, i) => `${2024 + i} 年`)];
    const box = k.h(`<div class="lg-panel" style="display:flex;gap:10px;padding:14px;height:180px;position:relative">
      <div style="position:absolute;left:12px;right:12px;top:64px;height:44px;border-radius:14px;background:rgba(255,255,255,.5);pointer-events:none;box-shadow:inset 0 0 0 1px rgba(255,255,255,.8)"></div>
      ${cols.map((list, c) => `<div class="reel" tabindex="0" style="height:164px;overflow:hidden;position:relative;flex:1;scroll-snap-type:y mandatory"><div class="inner">${list.map((t) => `<div class="cell" style="height:44px;display:grid;place-items:center;font-size:14px;font-weight:600;color:#1d2230;transition:opacity .2s">${t}</div>`).join('')}</div></div>`).join('')}
    </div>`);
    wrap.appendChild(box);
    box.querySelectorAll('.reel').forEach((r, c) => {
      const inner = r.querySelector('.inner');
      const pads = document.createElement('div');
      pads.style.height = '44px'; inner.before(pads); inner.after(pads.cloneNode());
      let idx = c === 0 ? 5 : (c === 1 ? 19 : 2);
      let y = -idx * 44;
      const sy = k.spring((v) => { y = v; inner.style.transform = `translateY(${v}px)`; }, { stiffness: 320, damping: 24 });
      sy.to(y, true);
      const go = (n) => { idx = k.clamp(n, 0, cols[c].length - 1); sy.to(-idx * 44); };
      r.addEventListener('wheel', (e) => { e.preventDefault(); go(idx + (e.deltaY > 0 ? 1 : -1)); }, { passive: false });
      let sy0 = 0, iy = 0, down = false;
      r.addEventListener('pointerdown', (e) => { down = true; sy0 = e.clientY; iy = y; sy.stop(); });
      window.addEventListener('pointermove', (e) => { if (!down) return; const ny = k.clamp(iy + e.clientY - sy0, -(cols[c].length - 1) * 44, 0); inner.style.transform = `translateY(${ny}px)`; });
      window.addEventListener('pointerup', (e) => { if (!down) return; down = false; const curY = iy + (e.clientY - sy0); idx = Math.round(-curY / 44); idx = k.clamp(idx, 0, cols[c].length - 1); sy.to(-idx * 44); });
      r.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); go(idx + 1); } if (e.key === 'ArrowUp') { e.preventDefault(); go(idx - 1); } });
    });
  };

  // 17. 流动玻璃徽章
  GLASS['liquid-glass-badge'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const box = k.h(`<div style="display:flex;flex-direction:column;align-items:center;gap:14px"><span class="lg-badge">✦ ModuBox Pro · 流光玻璃</span><div style="display:flex;gap:8px"><button class="mini-btn" data-s="0">极光</button><button class="mini-btn" data-s="1">珊瑚</button><button class="mini-btn" data-s="2">薄荷</button></div></div>`);
    wrap.appendChild(box);
    const b = box.querySelector('.lg-badge');
    const grads = [
      'linear-gradient(120deg, rgba(255,255,255,.7), rgba(170,200,255,.45), rgba(255,180,230,.55), rgba(255,255,255,.7))',
      'linear-gradient(120deg, rgba(255,255,255,.7), rgba(255,170,130,.5), rgba(255,110,160,.5), rgba(255,255,255,.7))',
      'linear-gradient(120deg, rgba(255,255,255,.7), rgba(130,245,205,.5), rgba(120,210,255,.5), rgba(255,255,255,.7))'
    ];
    box.querySelectorAll('.mini-btn').forEach((btn) => btn.addEventListener('click', () => { b.style.backgroundImage = grads[+btn.dataset.s]; }));
  };

  // 18. 玻璃消息通知
  GLASS['liquid-glass-toast'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const area = k.h('<div style="position:absolute;right:20px;top:20px;display:flex;flex-direction:column;gap:10px;z-index:20"></div>');
    stage.appendChild(area);
    const types = [['success', '✓ 已保存到工作区', '#22c55e'], ['info', 'ℹ 有新的组件更新', '#3b82f6'], ['warn', '! 存储空间快满了', '#f59e0b']];
    wrap.appendChild(k.h(`<div style="display:flex;gap:10px">${types.map((t, i) => `<button class="lg-btn" style="font-size:13px;padding:10px 18px" data-i="${i}">${t[1].slice(0, 2)} 通知</button>`).join('')}</div>`));
    function push(kind, text, color) {
      const n = k.h(`<div class="lg-panel" style="padding:13px 18px;border-radius:20px;display:flex;align-items:center;gap:10px;font-size:13px;min-width:220px;background:rgba(255,255,255,.68)"><span style="color:${color};font-weight:800">${text.slice(0, 1)}</span><span>${text.slice(2)}</span><button style="margin-left:auto;border:0;background:none;opacity:.5">✕</button></div>`);
      n.style.transition = 'all .4s cubic-bezier(.34,1.56,.64,1)';
      n.style.opacity = '0'; n.style.transform = 'translateX(40px)';
      area.prepend(n);
      requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = '1'; n.style.transform = 'translateX(0)'; }));
      const kill = () => { n.style.opacity = '0'; n.style.transform = 'translateX(30px)'; setTimeout(() => n.remove(), 350); };
      n.querySelector('button').addEventListener('click', kill);
      setTimeout(kill, 3600);
    }
    wrap.querySelectorAll('.lg-btn').forEach((b) => b.addEventListener('click', () => { const t = types[+b.dataset.i]; push(t[0], t[1], t[2]); }));
    setTimeout(() => push('success', types[0][1], types[0][2]), 250);
  };

  // 19. 折射玻璃卡片
  GLASS['liquid-glass-card'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const card = k.h(`<div class="lg-panel lg-card" style="position:relative;overflow:hidden"><div class="art-dot"></div><h3>折射玻璃卡片</h3><p>移动鼠标看看光斑跟着你走，卡片还会轻微 3D 倾斜。</p></div>`);
    wrap.appendChild(card);
    const glow = k.h('<div style="position:absolute;width:160px;height:160px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.85),transparent 70%);pointer-events:none;opacity:0"></div>');
    card.appendChild(glow);
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.transform = `perspective(700px) rotateY(${(px - 0.5) * 18}deg) rotateX(${(0.5 - py) * 18}deg)`;
      glow.style.opacity = '1'; glow.style.left = (e.clientX - r.left - 80) + 'px'; glow.style.top = (e.clientY - r.top - 80) + 'px';
    });
    card.addEventListener('pointerleave', () => { card.style.transform = 'perspective(700px) rotateY(0) rotateX(0)'; glow.style.opacity = '0'; });
  };

  // 20. 玻璃对话框
  GLASS['liquid-glass-dialog'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const btn = k.h('<button class="lg-btn tint">打开玻璃对话框</button>');
    const dlg = k.h(`<dialog class="lg-panel" style="border:1px solid rgba(255,255,255,.8);width:320px;color:#1a1f2e;background:linear-gradient(145deg,rgba(255,255,255,.85),rgba(255,255,255,.62))"><h3 style="margin:0 0 8px">确认删除这个项目？</h3><p style="font-size:13px;opacity:.75;margin:0 0 18px">这是原生 &lt;dialog&gt; 配合毛玻璃效果实现的，支持 Esc 关闭。</p><div style="display:flex;justify-content:flex-end;gap:8px"><button class="mini-btn" data-c>取消</button><button class="mini-btn accent" data-ok>确认</button></div></dialog>`);
    stage.append(dlg, btn); wrap.appendChild(btn);
    btn.addEventListener('click', () => dlg.showModal());
    dlg.querySelector('[data-c]').addEventListener('click', () => dlg.close());
    dlg.querySelector('[data-ok]').addEventListener('click', () => { btn.textContent = '已确认 ✓'; dlg.close(); setTimeout(() => { btn.textContent = '打开玻璃对话框'; }, 1600); });
    setTimeout(() => { if (!dlg.open) dlg.showModal(); }, 300);
  };

  // 21. 玻璃手风琴
  GLASS['liquid-glass-accordion'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const items = [['什么是液态玻璃？', '用 backdrop-filter、内阴影高光与弹性位移模拟真实玻璃透镜的质感。'], ['支持哪些交互？', '点击、键盘上下左右切换、悬停高亮，全部开箱可用。'], ['能直接用在我的项目吗？', '纯 CSS 加几十行原生 JS，复制即走。']];
    const acc = k.h(`<div class="lg-acc">${items.map((it, i) => `<div class="lg-acc-item lg-panel${i === 0 ? ' open' : ''}" style="padding:0"><button class="lg-acc-head" aria-expanded="${i === 0}"><span>${it[0]}</span><span class="ic">${i === 0 ? '−' : '+'}</span></button><div class="lg-acc-body"><p>${it[1]}</p></div></div>`).join('')}</div>`);
    wrap.appendChild(acc);
    acc.querySelectorAll('.lg-acc-item').forEach((it) => it.querySelector('.lg-acc-head').addEventListener('click', () => {
      const open = !it.classList.contains('open');
      acc.querySelectorAll('.lg-acc-item').forEach((o) => { o.classList.remove('open'); o.querySelector('.lg-acc-head').setAttribute('aria-expanded', 'false'); o.querySelector('.ic').textContent = '+'; });
      if (open) { it.classList.add('open'); it.querySelector('.lg-acc-head').setAttribute('aria-expanded', 'true'); it.querySelector('.ic').textContent = '−'; }
    }));
  };

  // 22. 玻璃波浪转场
  GLASS['liquid-glass-sweep'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const views = ['准备发送 · 点击按钮触发波浪', '已送达 ✨ 再来一次波浪试试'];
    let v = 0;
    const label = k.h(`<h2 style="position:relative;z-index:3;margin:0;font-size:24px;color:#1d2235">${views[0]}</h2>`);
    const btn = k.h('<button class="lg-btn tint" style="position:relative;z-index:3;margin-top:22px">触发波浪转场</button>');
    wrap.append(label, btn);
    const wave = k.h('<div style="position:absolute;inset:0;background:linear-gradient(135deg,#6c8cff,#b06cff,#ff85c8);clip-path:circle(0% at 50% 100%);pointer-events:none;z-index:2"></div>');
    stage.insertBefore(wave, wrap);
    btn.addEventListener('click', () => {
      wave.animate([{ clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(150% at 50% 100%)' }], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
      setTimeout(() => {
        v = 1 - v; label.textContent = views[v]; label.style.color = v ? '#fff' : '#1d2235';
        wave.style.background = v ? 'linear-gradient(135deg,#141830,#2b2350)' : 'linear-gradient(135deg,#6c8cff,#b06cff,#ff85c8)';
      }, 590);
    });
  };

  // 23. 昼夜光带切换
  GLASS['liquid-glass-theme-toggle'] = (stage, meta, k) => {
    const wrap = backdrop(stage);
    const box = k.h(`<div style="display:flex;flex-direction:column;align-items:center;gap:16px"><button class="lg-btn" aria-pressed="false" style="width:76px;height:76px;border-radius:50%;padding:0;font-size:32px">☀️</button><p style="margin:0;font-size:13px;color:#1f2538" class="cap">点击切换昼 / 夜光带</p></div>`);
    wrap.appendChild(box);
    const btn = box.querySelector('button'), cap = box.querySelector('.cap'), bd = stage.querySelector('.lg-backdrop');
    btn.addEventListener('click', () => {
      const dark = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(dark));
      btn.textContent = dark ? '🌙' : '☀️';
      bd.classList.toggle('dark', dark);
      btn.classList.toggle('dark', dark);
      cap.textContent = dark ? '夜间模式 · 深色玻璃质感' : '日间模式 · 通透浅色玻璃';
      cap.style.color = dark ? '#e6eaff' : '#1f2538';
      btn.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], { duration: 500, easing: 'ease-out' });
    });
  };

  M.defineMap(GLASS);
})(window);
