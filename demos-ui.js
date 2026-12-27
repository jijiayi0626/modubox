/* ModuBox · 自研演示：导航扩展 / 按钮与输入 / 提示与状态（33 个） */
(function (global) {
  'use strict';
  const R = global.ModuDemos;

  // ---------------- 导航扩展 ----------------
  R.define('orbit-not-found', (stage, meta, k) => {
    const slugs = ['liquid-glass-tabs', 'pixel-toggle', 'country-menu', 'metaball-menu', 'glass-folder', 'otp-verification', 'image-accordion', 'dot-matrix-trio'];
    stage.className = 'demo-stage orbit-stage';
    stage.innerHTML = `<div class="orbit-center"><b>404</b><span>悬停暂停轨道 · 点卡片打开组件</span></div>`;
    const items = slugs.map((s, i) => {
      const el = k.h(`<button class="orbit-item" data-s="${s}">${s.replace(/-/g, ' ').slice(0, 18)}</button>`);
      el.addEventListener('click', () => { location.href = s + '.html'; });
      stage.appendChild(el);
      return el;
    });
    let angle = 0, speed = 0.32, targetSpeed = 0.32, last = performance.now();
    items.forEach((el) => {
      el.addEventListener('pointerenter', () => { targetSpeed = 0.015; });
      el.addEventListener('pointerleave', () => { targetSpeed = 0.32; });
    });
    function tick(now) {
      const dt = Math.min(0.04, (now - last) / 1000); last = now;
      speed += (targetSpeed - speed) * 0.08;
      angle += speed * dt;
      const W = stage.clientWidth, H = stage.clientHeight, rx = Math.min(W * 0.38, 190), ry = Math.min(H * 0.34, 118);
      items.forEach((el, i) => {
        const a = angle + i * (Math.PI * 2 / items.length);
        const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        const sc = 0.88 + (Math.sin(a) + 1) * 0.12;
        el.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
        el.style.zIndex = String(10 + Math.round(Math.sin(a) * 5));
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  R.define('metaball-menu', (stage, meta, k) => {
    stage.style.background = '#f4f5fa';
    const icons = ['home', 'grid', 'music', 'mail'];
    const wrap = k.h(`<div class="meta-wrap"><div class="meta-bar">${icons.map((ic, i) => `<button class="meta-btn${i === 0 ? ' active' : ''}" data-i="${i}" aria-label="菜单${i + 1}">${k.ico(ic, 22, true)}</button>`).join('')}</div></div>`);
    stage.appendChild(wrap);
    const btns = [...wrap.querySelectorAll('.meta-btn')];
    let cur = 0;
    function select(i) {
      cur = i;
      btns.forEach((b, j) => { b.classList.toggle('active', j === i); b.style.transform = j === i ? 'translateY(-26px) scale(1.28)' : 'translateY(0) scale(1)'; });
    }
    btns.forEach((b, i) => b.addEventListener('click', () => select(i)));
    const iv = setInterval(() => select((cur + 1) % btns.length), 1500);
    k.onCleanup(() => clearInterval(iv));
  });

  R.define('genie-menu', (stage, meta, k) => {
    const wrap = k.h(`<div style="position:relative;width:300px;height:260px;display:flex;align-items:flex-end;justify-content:center">
      <div class="genie-panel"><h4 style="margin:0 0 10px;font-size:14px">快捷工具箱</h4><div style="display:flex;flex-direction:column;gap:6px"><button class="mini-btn" style="background:#2a3046;color:#fff;border:0;justify-content:flex-start">⚡ 每日设计灵感</button><button class="mini-btn" style="background:#2a3046;color:#fff;border:0;justify-content:flex-start">◈ 配色方案生成</button><button class="mini-btn" style="background:#2a3046;color:#fff;border:0;justify-content:flex-start">▣ 组件一键打包</button></div></div>
      <button class="genie-icon" aria-expanded="false">${k.ico('spark', 28)}</button></div>`);
    stage.appendChild(wrap);
    const p = wrap.querySelector('.genie-panel'), b = wrap.querySelector('.genie-icon');
    function toggle(force) { const o = typeof force === 'boolean' ? force : !p.classList.contains('open'); p.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); b.style.transform = o ? 'rotate(45deg)' : ''; }
    b.addEventListener('click', () => toggle());
    p.querySelectorAll('.mini-btn').forEach((x) => x.addEventListener('click', () => toggle(false)));
    setTimeout(() => toggle(true), 80);
  });

  R.define('knoll-morph-menu', (stage, meta, k) => {
    const icons = ['brush', 'grid', 'drop', 'sun', 'spark', 'book', 'heart', 'moon', 'bolt'];
    const colors = ['#ffffff', '#ffe4e6', '#e0e7ff', '#dcfce7', '#fef3c7', '#f3e8ff', '#e0f2fe', '#fce7f3', '#ecfccb'];
    const fg = ['#e11d48', '#4f46e5', '#0891b2', '#d97706', '#7c3aed', '#059669', '#db2777', '#1d4ed8', '#16a34a'];
    const grid = k.h(`<div><div class="knoll-grid">${icons.map((ic, i) => `<button class="knoll-tile" style="background:${colors[i]};color:${fg[i]};--rot:${(i % 3 - 1) * 9}deg">${k.ico(ic, 26, true)}</button>`).join('')}</div><div style="text-align:center;margin-top:14px"><button class="mini-btn">切换平铺 / 松散形变</button></div></div>`);
    stage.appendChild(grid);
    const g = grid.querySelector('.knoll-grid');
    grid.querySelector('.mini-btn').addEventListener('click', () => g.classList.toggle('loose'));
    g.querySelectorAll('.knoll-tile').forEach((t) => t.addEventListener('click', () => { t.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(15deg)' }, { transform: 'scale(1)' }], { duration: 420 }); }));
    setTimeout(() => g.classList.add('loose'), 120);
  });

  R.define('stacked-metadata', (stage, meta, k) => {
    const data = [['版本', 'v2.4.0'], ['更新', '2 分钟前'], ['状态', '稳定版'], ['大小', '14.2 KB']];
    const box = k.h(`<div class="st-meta">${data.map((d, i) => `<div class="st-chip" style="z-index:${10 - i}"><span style="opacity:.6">${d[0]}</span><span>${d[1]}</span></div>`).join('')}</div>`);
    stage.appendChild(box);
    const chips = [...box.querySelectorAll('.st-chip')];
    let open = false, active = 0;
    function layout() {
      chips.forEach((c, i) => {
        if (open) { c.style.transform = `translateY(${i * 48}px)`; c.style.background = i === active ? '#1d2233' : '#fff'; c.style.color = i === active ? '#fff' : '#1d2233'; }
        else { c.style.transform = `translate(${i * 6}px, ${i * 22}px) rotate(${(i - 1.5) * 2.5}deg) scale(${1 - i * 0.02})`; c.style.background = i === active ? '#eef1ff' : '#fff'; c.style.color = '#1d2233'; }
      });
    }
    chips.forEach((c, i) => {
      c.addEventListener('pointerenter', () => { open = true; active = i; layout(); });
      c.addEventListener('click', () => { active = i; layout(); });
    });
    box.addEventListener('pointerleave', () => { open = false; layout(); });
    box.addEventListener('click', () => { open = !open; layout(); });
    layout();
  });

  R.define('fluid-tooltip', (stage, meta, k) => {
    const items = [['home', '首页'], ['grid', '探索'], ['music', '音乐'], ['mail', '消息'], ['gear', '设置']];
    const box = k.h(`<div class="ft-bar"><div class="ft-capsule"><span class="ft-txt">首页</span></div>${items.map((it, i) => `<button class="ft-item${i === 0 ? ' on' : ''}" data-i="${i}" title="${it[1]}">${k.ico(it[0], 19, true)}</button>`).join('')}</div>`);
    stage.appendChild(box);
    const cap = box.querySelector('.ft-capsule'), txt = box.querySelector('.ft-txt'), btns = [...box.querySelectorAll('.ft-item')];
    function hover(i) {
      const b = btns[i];
      txt.textContent = items[i][1];
      txt.style.width = items[i][1].length * 13 + 'px'; txt.style.transition = 'width .35s';
      cap.style.left = '8px'; // recalc below relative to bar
      const x = b.offsetLeft - 8, extra = 34 + items[i][1].length * 12;
      cap.style.left = (b.offsetLeft + b.offsetWidth / 2 - extra / 2) + 'px';
      cap.style.width = extra + 'px';
      btns.forEach((x, j) => x.classList.toggle('on', j === i));
    }
    btns.forEach((b, i) => { b.addEventListener('pointerenter', () => hover(i)); b.addEventListener('click', () => hover(i)); });
    box.addEventListener('pointerleave', () => { const b = btns[0]; cap.style.left = (b.offsetLeft) + 'px'; cap.style.width = (b.offsetWidth + 16) + 'px'; txt.style.width = '0px'; btns.forEach((x) => x.classList.remove('on')); });
    setTimeout(() => hover(1), 80);
  });

  R.define('soft-action-wheel', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle,#fff5fb,#eef2ff)';
    const icons = ['flame', 'spark', 'brush', 'music', 'heart', 'bolt', 'star'];
    const wrap = k.h(`<div class="rad-wrap">${icons.map((ic) => `<button class="rad-item" style="background:rgba(255,255,255,.85);color:#6366f1;backdrop-filter:blur(8px);box-shadow:0 0 24px rgba(129,140,248,.35)">${k.ico(ic, 22, true)}</button>`).join('')}<button class="rad-center" aria-expanded="true" style="background:linear-gradient(135deg,#818cf8,#c084fc)">${k.ico('spark', 24)}</button></div>`);
    stage.appendChild(wrap);
    const center = wrap.querySelector('.rad-center'), items = [...wrap.querySelectorAll('.rad-item')];
    let open = true;
    function set(v, instant) {
      open = v; center.setAttribute('aria-expanded', String(v));
      center.style.transform = v ? 'rotate(135deg)' : 'rotate(0deg)';
      items.forEach((it, i) => {
        const a = -Math.PI / 2 + i * (Math.PI * 2 / items.length);
        if (instant) it.style.transition = 'none';
        it.style.opacity = v ? '1' : '0';
        it.style.transform = v ? `translate(${Math.cos(a) * 94}px, ${Math.sin(a) * 94}px) scale(1)` : 'translate(0,0) scale(.3)';
        if (instant) requestAnimationFrame(() => { it.style.transition = ''; });
      });
    }
    center.addEventListener('click', () => set(!open));
    items.forEach((it) => it.addEventListener('click', () => { center.style.background = '#ec4899'; }));
    set(true, true);
  });

  R.define('staggered-radial-menu', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle,#f6f7ff,#e8ebfa)';
    const icons = ['sun', 'leaf', 'music', 'mail', 'flame', 'star'];
    const wrap = k.h(`<div class="rad-wrap">${icons.map((ic, i) => `<button class="rad-item" style="color:#1e293b;transition-delay:${i * 35}ms">${k.ico(ic, 21, true)}</button>`).join('')}<button class="rad-center" aria-expanded="true">${k.ico('spark', 24)}</button></div>`);
    stage.appendChild(wrap);
    const center = wrap.querySelector('.rad-center'), items = [...wrap.querySelectorAll('.rad-item')];
    let open = true;
    function set(v) {
      open = v; center.setAttribute('aria-expanded', String(v));
      center.style.transform = v ? 'rotate(90deg)' : 'rotate(0deg)';
      items.forEach((it, i) => {
        const a = -Math.PI * 0.98 + i * (Math.PI * 0.98 / (items.length - 1)) * 1.95;
        it.style.transitionDelay = (v ? i * 30 : (items.length - i) * 20) + 'ms';
        it.style.opacity = v ? '1' : '0';
        it.style.transform = v ? `translate(${Math.cos(a) * 104}px, ${Math.sin(a) * 104}px) scale(1)` : 'translate(0,0) scale(.3)';
      });
    }
    center.addEventListener('click', () => set(!open));
    items.forEach((it) => it.addEventListener('click', () => it.style.background = '#eef2ff'));
    set(true);
  });

  R.define('glass-tab-menu', (stage, meta, k) => {
    const tabs = ['概览', '组件', '主题'];
    const menus = [['快速预览', '实时渲染'], ['全部组件', '122 个'], ['浅色', '深色']];
    const wrap = k.h(`<div style="position:relative"><div style="display:flex;gap:8px">${tabs.map((t, i) => `<button class="mini-btn" data-i="${i}" style="padding:10px 20px">${t} ▾</button>`).join('')}</div><div class="ui-card" style="position:absolute;top:56px;left:0;width:200px;padding:10px;display:none"></div></div>`);
    stage.appendChild(wrap);
    const pop = wrap.querySelector('.ui-card');
    wrap.querySelectorAll('.mini-btn').forEach((b, i) => b.addEventListener('click', () => {
      if (pop.dataset.i === String(i) && pop.style.display !== 'none') { pop.style.display = 'none'; return; }
      pop.dataset.i = String(i);
      pop.innerHTML = menus[i].map((m) => `<button class="bl-item" style="width:100%;margin-bottom:4px">${m}</button>`).join('');
      pop.style.display = 'block';
      pop.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
      pop.querySelectorAll('button').forEach((x) => x.addEventListener('click', () => { b.textContent = x.textContent + ' ✓'; pop.style.display = 'none'; }));
    }));
    setTimeout(() => wrap.querySelector('.mini-btn').click(), 80);
  });

  R.define('sailing-toc', (stage, meta, k) => {
    const secs = [['intro', '起航'], ['wind', '顺风加速'], ['reef', '绕过暗礁'], ['port', '抵达港口']];
    const box = k.h(`<div class="sail-box"><div class="sail-side"><span class="sail-boat">⛵</span>${secs.map((s, i) => `<span class="sail-toc${i === 0 ? ' on' : ''}" data-t="${s[0]}">${s[1]}</span>`).join('')}</div><div class="sail-body">${secs.map((s) => `<h4 id="s-${s[0]}">${s[1]}</h4><p>${'风吹过帆面，目录里的小帆船会顺着你的阅读位置一路前行。'.repeat(3)}</p>`).join('')}</div></div>`);
    stage.appendChild(box);
    const side = box.querySelector('.sail-side'), boat = box.querySelector('.sail-boat'), body = box.querySelector('.sail-body');
    const links = [...side.querySelectorAll('.sail-toc')];
    function mark(id) {
      links.forEach((l) => l.classList.toggle('on', l.dataset.t === id));
      const active = side.querySelector('.sail-toc.on');
      boat.style.top = (active.offsetTop + 8) + 'px';
    }
    links.forEach((l) => l.addEventListener('click', () => {
      const t = box.querySelector('#s-' + l.dataset.t);
      body.scrollTo({ top: t.offsetTop - 14, behavior: 'smooth' });
      mark(l.dataset.t);
    }));
    body.addEventListener('scroll', () => {
      let cur = secs[0][0];
      secs.forEach((s) => { const t = box.querySelector('#s-' + s[0]); if (t.offsetTop - body.scrollTop < 80) cur = s[0]; });
      mark(cur);
    });
    requestAnimationFrame(() => mark('intro'));
  });

  // ---------------- 按钮与输入 ----------------
  R.define('github-cat', (stage, meta, k) => {
    const zone = k.h(`<div class="cat-zone"><button class="cat-run"><span style="display:inline-flex;vertical-align:middle;margin-right:6px">${k.ico('cat', 20, true)}</span>来抓我呀</button><div style="position:absolute;bottom:12px;width:100%;text-align:center;font-size:12px;color:#8891ad" class="cap">鼠标靠近它会逃跑，点到了有惊喜</div></div>`);
    stage.appendChild(zone);
    const cat = zone.querySelector('.cat-run'), cap = zone.querySelector('.cap');
    let catches = 0;
    zone.addEventListener('pointermove', (e) => {
      const zr = zone.getBoundingClientRect(), cr = cat.getBoundingClientRect();
      const cx = cr.left - zr.left + cr.width / 2, cy = cr.top - zr.top + cr.height / 2;
      const dx = e.clientX - zr.left - cx, dy = e.clientY - zr.top - cy, d = Math.hypot(dx, dy);
      if (d < 105 && !cat.dataset.caught) {
        const maxX = zr.width - cr.width - 20, maxY = zr.height - cr.height - 20;
        let nx = k.clamp(cx - dx * 1.8 - cr.width / 2, 16, maxX), ny = k.clamp(cy - dy * 1.8 - cr.height / 2, 16, maxY);
        if (Math.hypot(nx + cr.width / 2 - (e.clientX - zr.left), ny + cr.height / 2 - (e.clientY - zr.top)) < 90) { nx = (cx < zr.width / 2) ? maxX : 16; ny = 30 + (nx % 90); }
        cat.style.left = nx + 'px'; cat.style.top = ny + 'px';
      }
    });
    cat.addEventListener('click', () => {
      catches++; cat.dataset.caught = '1';
      cat.textContent = '♥ 喵~ 抓到我啦';
      cat.style.left = ((zone.clientWidth - cat.offsetWidth) / 2) + 'px'; cat.style.top = '92px';
      cap.textContent = `抓到 ${catches} 次！`;
      setTimeout(() => { delete cat.dataset.caught; cat.innerHTML = k.ico('cat', 20, true) + ' 继续来抓我'; }, 1600);
    });
  });

  R.define('window-shade-theme', (stage, meta, k) => {
    const box = k.h(`<div class="ws-body"><div class="ws-sky"><div style="position:absolute;left:34px;top:60px;font-size:38px">🌙</div><div style="position:absolute;right:30px;top:95px;color:#fff;font-size:12px">✦ ✧ ✦</div><div class="ws-shade"><div class="ws-handle"></div></div></div></div>`);
    stage.appendChild(box);
    const shade = box.querySelector('.ws-shade'), moon = shade.previousElementSibling;
    let hgt = 76, dragging = false, sy = 0, sh = 76;
    const apply = (p) => { hgt = k.clamp(p, 6, 94); shade.style.height = hgt + '%'; };
    shade.addEventListener('pointerdown', (e) => { dragging = true; sy = e.clientY; sh = hgt; shade.setPointerCapture(e.pointerId); });
    shade.addEventListener('pointermove', (e) => { if (dragging) apply(sh + (e.clientY - sy) / shade.parentElement.clientHeight * 100); });
    shade.addEventListener('pointerup', () => { dragging = false; apply(hgt < 45 ? 6 : 76); });
    shade.addEventListener('dblclick', () => apply(hgt < 45 ? 76 : 6));
  });

  R.define('liquid-call-cta', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle at 50% 35%, #fdf2f8, #eef2ff)';
    const btn = k.h('<button class="lc-btn"><span class="blob"></span><span class="t">预约 1 对 1 演示 →</span></button>');
    stage.appendChild(btn);
    btn.addEventListener('pointermove', (e) => { const r = btn.getBoundingClientRect(); const b = btn.querySelector('.blob'); b.style.left = (e.clientX - r.left) + 'px'; b.style.top = (e.clientY - r.top) + 'px'; });
    btn.addEventListener('click', () => { btn.classList.toggle('fill'); btn.querySelector('.t').textContent = btn.classList.contains('fill') ? '✓ 已为你预留席位' : '预约 1 对 1 演示 →'; });
  });

  R.define('status-picker', (stage, meta, k) => {
    const st = [['在线', '#22c55e'], ['忙碌', '#ef4444'], ['勿扰', '#f59e0b'], ['离开', '#94a3b8']];
    const wrap = k.h(`<div style="position:relative;width:320px;height:200px;display:flex;align-items:center;padding-left:28px"><div class="sp-ava" style="background:linear-gradient(135deg,#5b6cff,#a855f7);color:#fff">${k.ico('cat', 46, true)}<span class="sp-dot"></span></div><div class="ui-card sp-menu" style="left:150px;width:150px;padding:8px">${st.map((s, i) => `<button class="bl-item" style="background:${i === 0 ? '#eef1ff' : 'none'};width:100%" data-i="${i}"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${s[1]};margin-right:8px"></span>${s[0]}</button>`).join('')}</div></div>`);
    stage.appendChild(wrap);
    const dot = wrap.querySelector('.sp-dot');
    wrap.querySelectorAll('.sp-menu button').forEach((b) => b.addEventListener('click', () => {
      const s = st[+b.dataset.i]; dot.style.background = s[1];
      wrap.querySelectorAll('.sp-menu button').forEach((x) => x.style.background = 'none');
      b.style.background = '#eef1ff';
    }));
  });

  R.define('focus-switch', (stage, meta, k) => {
    const box = k.h(`<div class="px-box"><div class="px-room"><span class="emo" style="color:#fde047">${k.ico('sun', 56, true)}</span></div><button class="mini-btn" style="margin-top:14px;width:100%">进入专注模式</button></div>`);
    stage.appendChild(box);
    const btn = box.querySelector('button'), emo = box.querySelector('.emo');
    btn.addEventListener('click', () => {
      const on = box.classList.toggle('dark');
      emo.innerHTML = k.ico(on ? 'moon' : 'sun', 56, true); emo.style.color = on ? '#a5b4fc' : '#fde047';
      btn.textContent = on ? '已专注 · 点击退出' : '进入专注模式';
    });
  });

  R.define('blister-dropdown', (stage, meta, k) => {
    const wrap = k.h(`<div class="bl-wrap"><div class="bl-pop open">${['柔雾蓝', '樱花粉', '薄荷绿', '落日橘'].map((t, i) => `<button class="bl-item" data-c="${['#5b8cff', '#f472b6', '#34d399', '#fb923c'][i]}">● ${t}</button>`).join('')}</div><button class="mini-btn" style="padding:14px 26px;font-size:15px;border-radius:999px;color:#5b8cff">● 柔雾蓝 ▾</button></div>`);
    stage.appendChild(wrap);
    const pop = wrap.querySelector('.bl-pop'), btn = wrap.querySelector('.mini-btn');
    btn.addEventListener('click', () => pop.classList.toggle('open'));
    pop.querySelectorAll('.bl-item').forEach((b) => b.addEventListener('click', () => { btn.textContent = b.textContent + ' ▾'; btn.style.color = b.dataset.c; pop.classList.remove('open'); }));
  });

  R.define('pixel-toggle', (stage, meta, k) => {
    const box = k.h(`<div class="px-box" style="background:#f3f5ff;color:#222"><div class="px-room" style="background:linear-gradient(#7dd3fc,#bae6fd)"><span class="ic" style="color:#f59e0b">${k.ico('sun', 56, true)}</span></div><button class="mini-btn" style="margin-top:14px;width:100%">切换日 / 夜</button></div>`);
    stage.appendChild(box);
    const btn = box.querySelector('button'), room = box.querySelector('.px-room'), icon = room.querySelector('.ic');
    btn.addEventListener('click', () => {
      const dark = box.classList.toggle('dark');
      box.style.background = dark ? '#141726' : '#f3f5ff'; box.style.color = dark ? '#fff' : '#222';
      room.style.background = dark ? 'linear-gradient(#0f172a,#1e1b4b)' : 'linear-gradient(#7dd3fc,#bae6fd)';
      icon.innerHTML = k.ico(dark ? 'moon' : 'sun', 56, true); icon.style.color = dark ? '#c7d2fe' : '#f59e0b';
    });
  });

  R.define('tactile-push-button', (stage, meta, k) => {
    stage.style.background = '#eef1f8';
    const box = k.h(`<div style="text-align:center"><button class="tac-btn">按压我</button><p style="font-size:13px;color:#68708c;margin:22px 0 0">已按压 <b class="cnt">0</b> 次</p></div>`);
    stage.appendChild(box);
    const b = box.querySelector('.tac-btn'), cnt = box.querySelector('.cnt');
    let n = 0;
    b.addEventListener('click', () => { cnt.textContent = String(++n); b.animate([{ filter: 'brightness(1.2)' }, { filter: 'brightness(1)' }], { duration: 250 }); });
  });

  R.define('folded-emoji-scroll', (stage, meta, k) => {
    const shapes = [['星', '#f59e0b'], ['心', '#ef4444'], ['火', '#f97316'], ['叶', '#10b981'], ['月', '#6366f1'], ['阳', '#eab308'], ['闪', '#8b5cf6'], ['花', '#ec4899'], ['书', '#0ea5e9'], ['琴', '#14b8a6'], ['包', '#a855f7'], ['旗', '#f43f5e']];
    const icons = ['star', 'heart', 'flame', 'leaf', 'moon', 'sun', 'bolt', 'spark', 'book', 'music', 'grid', 'flag'];
    const box = k.h(`<div class="fe-strip"><div class="preview" style="padding:8px 12px;background:#f4f6fb;border-radius:12px;margin-bottom:10px;font-size:13px;display:flex;align-items:center;gap:6px">挑一个图形标签 👇</div><div class="fe-grid" style="grid-template-columns:repeat(6,1fr)">${icons.map((ic, i) => `<button class="fe-e" data-n="${shapes[i][0]}" style="color:${shapes[i][1]};display:grid;place-items:center">${k.ico(ic, 22, true)}</button>`).join('')}</div></div>`);
    stage.appendChild(box);
    const prev = box.querySelector('.preview');
    box.querySelectorAll('.fe-e').forEach((b) => b.addEventListener('click', () => { prev.textContent = '已插入：' + b.dataset.n + ' 标签'; }));
  });

  R.define('galaxy-effort-slider', (stage, meta, k) => {
    const card = k.h(`<div class="sl-card" style="background:transparent"><div class="sl-card" style="background:rgba(20,24,41,.86)"><div style="font-size:13px;opacity:.75;margin-bottom:6px">灵感密度 · <b class="v">45%</b></div><input type="range" min="0" max="100" value="45" class="sl-range"/><p style="font-size:11px;opacity:.6;margin:10px 0 0">拖动滑块，星云的粒子数量与转速都会跟着变</p></div></div>`);
    stage.appendChild(card);
    stage.style.background = '#090c1a';
    const loop = k.canvasLoop(stage, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(9,12,26,.22)'; ctx.fillRect(0, 0, w, h);
      const t = performance.now() / 1000 * (0.2 + p / 45), N = Math.round(40 + p * 3.2);
      for (let i = 0; i < N; i++) {
        const a = i * 2.399 + t, r = (i / N) * Math.min(w, h) * 0.42;
        const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r * 0.72;
        ctx.fillStyle = `hsla(${230 + (i % 60)},90%,72%,.8)`;
        ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 0.8, 0, 7); ctx.fill();
      }
    });
    let p = 45;
    const range = card.querySelector('input'), val = card.querySelector('.v');
    range.addEventListener('input', () => { p = +range.value; val.textContent = p + '%'; });
    k.onCleanup(loop.stop);
  });

  R.define('reasoning-effort-slider', (stage, meta, k) => {
    const card = k.h(`<div class="sl-card"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px"><span>模型思考强度</span><b style="color:#a5b4fc" class="lv">中 · 32 步推理</b></div><input type="range" min="1" max="4" value="2" step="1" class="sl-range"/><div style="display:flex;justify-content:space-between;font-size:10px;opacity:.55;margin:6px 0 14px"><span>轻量</span><span>均衡</span><span>深入</span><span>极限</span></div><div class="steps" style="font-size:12px;background:rgba(255,255,255,.06);border-radius:14px;padding:12px;min-height:70px;line-height:1.7;color:#cbd5e1"></div></div>`);
    stage.appendChild(card);
    stage.style.background = '#0b0e1c';
    const range = card.querySelector('input'), lv = card.querySelector('.lv'), steps = card.querySelector('.steps');
    const info = [['轻量 · 4 步推理', '直接给出结论，适合简单问答与改写。'], ['均衡 · 32 步推理', '先拆解问题 → 检查边界条件 → 组织答案。'], ['深入 · 128 步推理', '多路径推演并自我纠错，适合复杂架构设计。'], ['极限 · 512 步推理', '深度树状搜索，几乎榨干模型全部推理预算。']];
    const render = () => { const i = +range.value - 1; lv.textContent = info[i][0]; steps.textContent = info[i][1]; };
    range.addEventListener('input', render); render();
  });

  R.define('deep-agent-composer', (stage, meta, k) => {
    const box = k.h(`<div class="dc-box"><div class="dc-log"><div class="dc-msg a">你好，我是你的组件助手。问我点什么吧！</div></div><div style="display:flex;align-items:center;gap:6px"><input class="mini-btn" style="flex:1;border-radius:14px;text-align:left;cursor:text;padding:10px 12px" placeholder="输入消息，Enter 发送"/><button class="mini-btn primary" style="border-radius:14px;padding:10px 14px">发送 ↑</button></div></div>`);
    stage.appendChild(box);
    const inp = box.querySelector('input'), log = box.querySelector('.dc-log'), btn = box.querySelector('button');
    function send() {
      const t = inp.value.trim(); if (!t) return;
      inp.value = '';
      log.insertAdjacentHTML('beforeend', `<div class="dc-msg u"></div>`);
      log.lastElementChild.textContent = t;
      const reply = k.h('<div class="dc-msg a">正在思考…</div>');
      log.appendChild(reply); log.scrollTop = log.scrollHeight;
      const full = '已收到「' + t + '」。我可以帮你挑组件、改配色，或者直接生成可用的代码。';
      let i = 0;
      const timer = setInterval(() => { reply.textContent = full.slice(0, ++i); log.scrollTop = log.scrollHeight; if (i >= full.length) clearInterval(timer); }, 28);
      k.onCleanup(() => clearInterval(timer));
    }
    btn.addEventListener('click', send);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  });

  R.define('otp-verification', (stage, meta, k) => {
    const box = k.h(`<div class="ui-card" style="text-align:center"><h3 style="margin:0 0 6px;font-size:17px">输入 6 位验证码</h3><p style="margin:0 0 18px;font-size:12px;color:#7b839e">提示：输入 <b>123456</b> 试试（支持粘贴整串）</p><div class="otp-row">${Array.from({ length: 6 }, () => '<input class="otp-in" maxlength="1" inputmode="numeric"/>').join('')}</div><p class="st" style="font-size:13px;margin:16px 0 0;color:#6c8cff">等待输入…</p></div>`);
    stage.appendChild(box);
    const ins = [...box.querySelectorAll('.otp-in')], st = box.querySelector('.st'), card = box.querySelector('.ui-card');
    function check() {
      const code = ins.map((x) => x.value).join('');
      if (code.length < 6) { st.textContent = `已输入 ${code.length}/6 位`; st.style.color = '#6c8cff'; return; }
      if (code === '123456') { st.textContent = '✓ 验证通过！'; st.style.color = '#16a34a'; ins.forEach((x) => x.style.borderColor = '#22c55e'); }
      else { st.textContent = '✕ 验证码不对，换个 123456 试试'; st.style.color = '#ef4444'; card.animate([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], { duration: 280 }); }
    }
    ins.forEach((inp, i) => {
      inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); if (inp.value && i < 5) ins[i + 1].focus(); check(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Backspace' && !inp.value && i > 0) ins[i - 1].focus(); });
      inp.addEventListener('paste', (e) => { e.preventDefault(); const d = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); d.split('').forEach((ch, j) => { if (ins[j]) ins[j].value = ch; }); ins[Math.min(d.length, 5)].focus(); check(); });
    });
  });

  // ---------------- 提示与状态 ----------------
  R.define('dot-status', (stage, meta, k) => {
    const modes = ['待机呼吸', '正在工作', '任务完成', '异常提醒'];
    const box = k.h(`<div class="ui-card" style="text-align:center"><canvas width="220" height="130" style="width:220px;height:130px"></canvas><div style="font-size:14px;font-weight:600;margin:8px 0 10px" class="m">${modes[0]}</div><button class="mini-btn">切换状态</button></div>`);
    stage.appendChild(box);
    const c = box.querySelector('canvas'), ctx = c.getContext('2d'), label = box.querySelector('.m');
    let mode = 0;
    box.querySelector('button').addEventListener('click', () => { mode = (mode + 1) % modes.length; label.textContent = modes[mode]; });
    const colors = ['#64748b', '#4f6bff', '#22c55e', '#f43f5e'];
    function draw(now) {
      const t = now / 1000; ctx.clearRect(0, 0, 220, 130);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 11; x++) {
        const px = 16 + x * 18.8, py = 14 + y * 20.4;
        let a = 0.25;
        if (mode === 0) a = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + (x + y) * 0.4));
        else if (mode === 1) a = 0.2 + 0.8 * Math.max(0, Math.sin(t * 5 - x * 0.7 + y * 0.3));
        else if (mode === 2) a = 0.9;
        else a = ((x * 3 + y + Math.floor(t * 4)) % 5 === 0) ? 1 : 0.25;
        ctx.fillStyle = colors[mode]; ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(px, py, 4, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1; requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });

  R.define('thinking-orb', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle,#1e2440,#0c0f1d)';
    let energy = 1, targetE = 1, drag = false;
    const N = 520, pts = Array.from({ length: N }, (_, i) => { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996; return [Math.cos(th) * r, y, Math.sin(th) * r]; });
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h); energy += (targetE - energy) * 0.05;
      const R = Math.min(w, h) * 0.24, rot = t * (0.5 + energy * 0.7);
      pts.forEach((p, i) => {
        let [x, y, z] = p;
        const n = Math.sin(x * 4 + t * 2) * Math.cos(y * 4 + t * 1.6) * 0.16 * energy;
        const rr = R * (1 + n);
        const rx = (x * Math.cos(rot) - z * Math.sin(rot)) * rr, rz = (x * Math.sin(rot) + z * Math.cos(rot)) * rr;
        const s = 300 / (300 + rz);
        ctx.fillStyle = `hsla(${210 + z * 50},95%,${62 + z * 20}%,${0.55 + (rz / R + 1) * 0.2})`;
        ctx.beginPath(); ctx.arc(w / 2 + rx * s, h / 2 + y * rr * s, 1.5 * s * (0.8 + energy * 0.3), 0, 7); ctx.fill();
      });
    });
    k.onCleanup(loop.stop);
    loop.cvs.style.touchAction = 'none';
    loop.cvs.addEventListener('pointerdown', (e) => { drag = true; targetE = 2.6; });
    window.addEventListener('pointerup', () => { drag = false; targetE = 1; });
  });

  R.define('distortion-waves', (stage, meta, k) => {
    stage.style.background = '#0f1424';
    const c1 = k.h('<div style="position:absolute;inset:0;background:linear-gradient(135deg,#5b6cff,#a855f7,#ec4899);display:grid;place-items:center;color:#fff;font-size:26px;font-weight:700;letter-spacing:.05em">VIEW A</div>');
    const c2 = k.h('<div style="position:absolute;inset:0;background:linear-gradient(135deg,#06b6d4,#10b981,#a3e635);display:grid;place-items:center;color:#0b1f1a;font-size:26px;font-weight:800;letter-spacing:.05em">VIEW B</div>');
    stage.append(c1, c2);
    stage.insertAdjacentHTML('beforeend', '<div class="stage-tools clean-hide" style="position:fixed"><button class="mini-btn">折射波浪切换</button></div>');
    stage.querySelector('button').addEventListener('click', () => {
      const top = c1.style.zIndex !== '2' ? c1 : c2, bot = top === c1 ? c2 : c1;
      bot.style.zIndex = '2'; top.style.zIndex = '3';
      top.animate([{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 100% 12%, 100% 88%, 0 100%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 0%)' }], { duration: 750, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
    });
  });

  R.define('border-beam', (stage, meta, k) => {
    stage.style.background = '#0b0e18';
    const colors = ['#6c8cff', '#ff5ca8', '#2dd4bf', '#f59e0b'];
    let i = 0;
    const box = k.h(`<div class="bbeam-card" style="--bc:${colors[0]}"><div class="bbeam-in"><div style="font-size:12px;color:#94a3b8">BEAM UI</div><h3 style="margin:8px 0">流光描边卡片</h3><p style="font-size:13px;color:#94a3b8;margin:0 0 14px">点击切换光束颜色</p><span style="color:#6c8cff;font-weight:700;font-size:14px">Pro Plan ✦</span></div></div>`);
    stage.appendChild(box);
    box.addEventListener('click', () => { i = (i + 1) % colors.length; box.style.setProperty('--bc', colors[i]); box.querySelector('span').style.color = colors[i]; });
  });

  R.define('thinking-orbs', (stage, meta, k) => {
    stage.style.background = '#101424';
    const hues = [220, 290, 165];
    const row = k.h(`<div style="text-align:center"><div class="orbs-row">${hues.map((h) => `<div class="orb-s" style="background:radial-gradient(circle at 35% 35%, #fff, hsl(${h},85%,62%), hsl(${h + 30},85%,38%));box-shadow:0 0 40px hsla(${h},85%,62%,.45)"></div>`).join('')}</div><p style="color:#cbd5e1;font-size:12px;margin-top:24px">点击切换思考节奏：<b class="spd">专注</b></p></div>`);
    stage.appendChild(row);
    const names = ['专注', '疾速', '慢思考'];
    let i = 0;
    row.addEventListener('click', () => {
      i = (i + 1) % 3; row.querySelector('.spd').textContent = names[i];
      const d = [0.7, 0.35, 2.6][i];
      row.querySelectorAll('.orb-s').forEach((o) => { o.style.animationDuration = d + 's'; o.style.transform = `scale(${[1, 1.15, 0.9][i]})`; });
    });
  });

  R.define('bot-avatars', (stage, meta, k) => {
    const bgs = ['#eef2ff', '#fdf2f8', '#ecfdf5'];
    const faces = k.h(`<div style="display:flex;gap:18px">${bgs.map((b, i) => `<div class="bot-face" style="background:${b}" data-i="${i}"><svg width="44" height="36" viewBox="0 0 44 36"><rect class="eye" x="7" y="10" width="8" height="11" rx="4" fill="#1e2433"/><rect class="eye" x="29" y="10" width="8" height="11" rx="4" fill="#1e2433"/><rect class="mouth" x="15" y="27" width="14" height="4" rx="2" fill="#1e2433"/></svg></div>`).join('')}</div>`);
    stage.appendChild(faces);
    const cards = [...faces.querySelectorAll('.bot-face')];
    cards.forEach((c, i) => c.addEventListener('click', () => {
      const m = c.querySelector('.mouth');
      m.setAttribute('height', '8'); m.setAttribute('rx', '4'); m.setAttribute('y', '25');
      c.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], { duration: 400 });
      setTimeout(() => { m.setAttribute('height', '4'); m.setAttribute('y', '27'); }, 1400);
    }));
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      const dx = k.clamp((e.clientX - (r.left + r.width / 2)) / 40, -4, 4), dy = k.clamp((e.clientY - (r.top + r.height / 2)) / 50, -3, 3);
      faces.querySelectorAll('.eye').forEach((eye) => { eye.setAttribute('transform', `translate(${dx},${dy})`); });
    });
  });

  R.define('liquid-metal', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle at 50% 40%, #f8fafc, #cbd5e1)';
    const wrap = k.h('<div style="position:relative;width:260px;height:240px;filter:url(#mb-goo) contrast(1.05)"></div>');
    stage.appendChild(wrap);
    const blobs = Array.from({ length: 6 }, (_, i) => {
      const b = k.h(`<div style="position:absolute;width:${i === 0 ? 116 : 76}px;height:${i === 0 ? 116 : 76}px;border-radius:50%;background:radial-gradient(circle at 32% 28%, #ffffff 0%, #e2e8f0 22%, #94a3b8 50%, #475569 72%, #f8fafc 100%);box-shadow:inset -6px -8px 14px rgba(15,23,42,.35);margin:-58px 0 0 -58px;left:130px;top:120px"></div>`);
      wrap.appendChild(b); return b;
    });
    let px = 0, py = 0;
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); px = e.clientX - r.left - r.width / 2; py = e.clientY - r.top - r.height / 2; });
    function tick(t) {
      const s = t / 1000;
      blobs.forEach((b, i) => {
        if (i === 0) { b.style.transform = `translate(${px * 0.25}px,${py * 0.25}px)`; return; }
        const a = s * (0.8 + i * 0.15) + i * 1.05, rad = 48 + Math.sin(s * 2 + i) * 24 + Math.abs(px) * 0.04;
        b.style.transform = `translate(${Math.cos(a) * rad + px * 0.35}px, ${Math.sin(a) * rad + py * 0.35}px)`;
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  R.define('transfer-glow', (stage, meta, k) => {
    stage.style.background = '#0c1224';
    const card = k.h(`<div style="position:relative;padding:26px;width:270px;border-radius:26px;background:linear-gradient(145deg,#182242,#10172e);color:#fff;box-shadow:0 20px 50px rgba(0,0,0,.4);overflow:hidden;text-align:center"><div class="glow" style="position:absolute;left:50%;top:40%;width:180px;height:180px;margin:-90px;border-radius:50%;background:radial-gradient(circle,rgba(52,211,153,.45),transparent 70%);opacity:.2;transition:all .8s"></div><div style="font-size:12px;color:#94a3b8;position:relative">账户转账</div><div style="font-size:34px;font-weight:800;margin:10px 0 16px;position:relative">¥ 2,580.00</div><button class="mini-btn accent" style="position:relative;width:100%;background:linear-gradient(90deg,#10b981,#06b6d4);border:0">立即转出</button></div>`);
    stage.appendChild(card);
    card.querySelector('button').addEventListener('click', () => {
      card.querySelector('.glow').style.opacity = '1'; card.querySelector('.glow').style.transform = 'scale(1.6)';
      card.querySelector('button').textContent = '✓ 转账已到账';
      card.animate([{ boxShadow: '0 0 0 rgba(16,185,129,0)' }, { boxShadow: '0 0 60px rgba(16,185,129,.45)' }], { duration: 900, fill: 'forwards' });
    });
  });

  R.define('thinking-particles', (stage, meta, k) => {
    stage.style.background = '#0e1222';
    const label = k.h('<div style="position:absolute;bottom:22px;color:#cbd5e1;font-size:13px">点击切换形态：<b class="s">汇聚</b></div>');
    stage.appendChild(label);
    const names = ['汇聚', '扩散', '波浪', '螺旋'];
    let mode = 0;
    stage.addEventListener('click', () => { mode = (mode + 1) % 4; label.querySelector('.s').textContent = names[mode]; });
    const N = 700, cur = Array.from({ length: N }, () => [Math.random(), Math.random()]);
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = 'rgba(14,18,34,.25)'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < N; i++) {
        const p = i / N * Math.PI * 2, r = Math.min(w, h) * 0.3;
        let tx = w / 2, ty = h / 2;
        if (mode === 0) { tx += Math.cos(p + t * 0.6) * r * (0.5 + 0.5 * Math.sin(p * 3 + t)); ty += Math.sin(p * 5 + t) * r * 0.6; }
        else if (mode === 1) { tx += Math.cos(p) * r * (0.3 + (i % 7) * 0.1); ty += Math.sin(p) * r * (0.3 + (i % 7) * 0.1); }
        else if (mode === 2) { tx = (i / N) * w * 0.8 + w * 0.1; ty = h / 2 + Math.sin(tx * 0.04 + t * 3) * 55; }
        else { const a = p * 3 + t, rr = (i / N) * r * 1.2; tx += Math.cos(a) * rr; ty += Math.sin(a) * rr; }
        cur[i][0] += (tx - cur[i][0] * w) * 0; // keep normalized target below
        const cx = cur[i][0] * w, cy = cur[i][1] * h;
        cur[i][0] += (tx / w - cur[i][0]) * 0.06;
        cur[i][1] += (ty / h - cur[i][1]) * 0.06;
        ctx.fillStyle = `hsla(${240 + i % 70},90%,72%,.85)`;
        ctx.fillRect(cur[i][0] * w, cur[i][1] * h, 2.2, 2.2);
      }
    });
    k.onCleanup(loop.stop);
  });

  R.define('ai-generating', (stage, meta, k) => {
    const box = k.h(`<div class="ui-card" style="padding:20px"><canvas width="240" height="180" style="display:block"></canvas></div>`);
    stage.appendChild(box);
    const ctx = box.querySelector('canvas').getContext('2d');
    function draw(now) {
      const t = now / 1000; ctx.clearRect(0, 0, 240, 180);
      for (let y = 0; y < 15; y++) for (let x = 0; x < 20; x++) {
        const d = Math.hypot(x - 9.5, y - 7);
        const v = 0.5 + 0.5 * Math.sin(t * 4 - d * 0.9);
        ctx.fillStyle = `rgba(79,107,255,${0.12 + v * 0.88})`;
        ctx.beginPath(); ctx.arc(8 + x * 11.8, 8 + y * 11.6, 1.5 + v * 2.4, 0, 7); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
})(window);
