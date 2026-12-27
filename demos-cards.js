/* ModuBox · 自研演示：卡片 / 拖拽布局 / 图集与媒体（30 个） */
(function (global) {
  'use strict';
  const R = global.ModuDemos;

  // ---------------- 卡片 ----------------
  R.define('glass-badge-upgrade', (stage, meta, k) => {
    const card = k.h(`<div class="up-card"><span class="up-badge">✦ Free 版</span><h3 style="margin:16px 0 6px;font-size:20px">解锁全部进阶动效</h3><p style="font-size:13px;color:#6b7280;margin:0 0 18px;line-height:1.6">无限组件下载、商业授权与专属更新通道。</p><button class="mini-btn primary" style="width:100%">升级到 Pro</button></div>`);
    stage.appendChild(card);
    card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); card.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 14}deg) rotateX(${((0.5 - (e.clientY - r.top) / r.height)) * 14}deg)`; });
    card.addEventListener('pointerleave', () => card.style.transform = '');
    card.querySelector('button').addEventListener('click', () => { card.querySelector('.up-badge').textContent = '✦ Pro 已解锁'; card.querySelector('button').textContent = '欢迎加入 Pro ✓'; });
  });

  R.define('belief-card-deck', (stage, meta, k) => {
    const quotes = [['「少即是多」', '去掉多余装饰，只留下动作本身。', '#eef2ff'], ['「动效要有来处」', '每一次位移都应该像物理世界一样自然。', '#fdf2f8'], ['「手感先于炫技」', '被摸到的那一刻，就知道对不对。', '#ecfdf5']];
    const deck = k.h(`<div class="deck">${quotes.map((q, i) => `<div class="deck-card" style="background:${q[2]}"><div style="font-size:11px;opacity:.55">BELIEF 0${i + 1}</div><div><h3 style="margin:0 0 8px;font-size:21px">${q[0]}</h3><p style="font-size:12px;line-height:1.6;margin:0;color:#555">${q[1]}</p></div><div style="font-size:11px;opacity:.5">拖动甩走 · 循环轮换</div></div>`).join('')}</div>`);
    stage.appendChild(deck);
    let order = [0, 1, 2];
    function layout() {
      [...deck.children].forEach((card, idx) => {
        const pos = order.indexOf(idx);
        card.style.transform = `translate(${pos * 8}px, ${-pos * 10}px) scale(${1 - pos * 0.05}) rotate(${(pos - 1) * 2}deg)`;
        card.style.zIndex = String(10 - pos);
      });
    }
    function throwTop() { const top = order.pop(); order.unshift(top); layout(); }
    layout();
    [...deck.children].forEach((card) => {
      let sx = 0, sy = 0, down = false;
      card.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); });
      card.addEventListener('pointermove', (e) => { if (!down || order[order.length - 1] !== [...deck.children].indexOf(card)) return; const dx = e.clientX - sx, dy = e.clientY - sy; card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx * 0.08}deg)`; });
      card.addEventListener('pointerup', (e) => { if (!down) return; down = false; if (Math.abs(e.clientX - sx) > 60) throwTop(); else layout(); });
    });
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') throwTop(); });
  });

  R.define('optical-glass-cards', (stage, meta, k) => {
    const box = k.h(`<div class="poster-row" style="perspective:900px">${[0, 1, 2].map((i) => `<div class="poster" style="height:160px;background:linear-gradient(135deg,${['#60a5fa,#c084fc', '#34d399,#a3e635', '#fb7185,#f59e0b'][i]});color:#fff;position:relative"><div style="font-size:26px;font-weight:800;opacity:.9">${['01', '02', '03'][i]}</div><div style="font-size:11px;letter-spacing:.12em">OPTICAL</div></div>`).join('')}</div>`);
    stage.appendChild(box);
    box.querySelectorAll('.poster').forEach((p, i) => {
      setInterval(() => { if (!p.matches(':hover')) p.style.transform = `rotateY(${Math.sin(Date.now() / 900 + i) * 10}deg)`; }, 50);
      p.addEventListener('pointermove', (e) => { const r = p.getBoundingClientRect(); p.style.transform = `rotateY(${((e.clientX - r.left) / r.width - 0.5) * 40}deg) rotateX(${((0.5 - (e.clientY - r.top) / r.height)) * 40}deg) translateZ(20px)`; });
      p.addEventListener('pointerleave', () => { p.style.transform = ''; });
    });
  });

  R.define('perforated-stamp-cards', (stage, meta, k) => {
    const row = k.h(`<div class="stamp-row">${[0, 1, 2].map((i) => `<div class="stamp" style="transform:rotate(${(i - 1) * 5}deg)"><img src="${k.artURI('stamp' + i, 'mountain', 200, 240)}" style="width:100%;height:80%;object-fit:cover;display:block"/><div style="font-size:10px;display:flex;justify-content:space-between;margin-top:5px;color:#444"><span>MODUBOX</span><b>¥${[3, 6, 12][i]}</b></div></div>`).join('')}</div>`);
    stage.appendChild(row);
  });

  R.define('elemental-card-carousel', (stage, meta, k) => {
    const els = [['火', '#ef4444', '#f97316'], ['水', '#0ea5e9', '#38bdf8'], ['风', '#10b981', '#34d399'], ['土', '#d97706', '#a16207'], ['雷', '#8b5cf6', '#c084fc']];
    const st = k.h(`<div><div class="el-stage">${els.map((e, i) => `<div class="el-card" data-i="${i}" style="background:linear-gradient(160deg,${e[1]},${e[2]});transition:none"><div style="font-size:44px;font-weight:900;line-height:1">${e[0]}</div><div style="margin-top:8px;font-size:11px;font-weight:700;letter-spacing:.08em">${e[0]} ELEMENT</div></div>`).join('')}</div><div style="text-align:center;margin-top:12px"><button class="mini-btn">←</button> <button class="mini-btn">→</button></div></div>`);
    stage.appendChild(st);
    const cards = [...st.querySelectorAll('.el-card')];
    let cur = 0;
    function render(instant) {
      cards.forEach((c, i) => {
        if (instant) c.style.transition = 'none'; else c.style.transition = '';
        let off = (i - cur + els.length) % els.length; if (off > 2) off -= els.length;
        c.style.transform = `translateX(${off * 74}px) translateZ(${-Math.abs(off) * 120}px) rotateY(${-off * 32}deg)`;
        c.style.opacity = Math.abs(off) > 1 ? '0' : (off === 0 ? '1' : '0.72');
        c.style.zIndex = String(10 - Math.abs(off));
      });
    }
    const btns = st.querySelectorAll('.mini-btn');
    btns[0].addEventListener('click', () => { cur = (cur + els.length - 1) % els.length; render(false); });
    btns[1].addEventListener('click', () => { cur = (cur + 1) % els.length; render(false); });
    cards.forEach((c, i) => c.addEventListener('click', () => { cur = i; render(false); }));
    render(true);
  });

  R.define('image-dust-disintegration', (stage, meta, k) => {
    stage.style.background = '#0f1324';
    const wrap = k.h(`<div class="dust-wrap"><img src="${k.artURI('dust-art', 'mountain', 540, 400)}" style="width:100%;height:100%;object-fit:cover"/><div style="position:absolute;bottom:10px;left:0;right:0;text-align:center;color:#fff;font-size:12px;text-shadow:0 1px 6px #000">点击画面：化作尘埃 / 重新凝聚</div></div>`);
    stage.appendChild(wrap);
    let gone = false, timer = 0;
    const img = wrap.querySelector('img');
    wrap.addEventListener('click', () => {
      gone = !gone;
      clearInterval(timer);
      if (gone) {
        img.style.transition = 'opacity .12s'; img.style.opacity = '0';
        timer = setInterval(() => {
          wrap.style.backgroundImage = 'none';
          const bits = [];
          for (let i = 0; i < 18; i++) bits.push(`${(Math.random() * 90 + 5).toFixed(1)}% ${(Math.random() * 90 + 5).toFixed(1)}%`);
          img.style.maskImage = `radial-gradient(circle at ${bits.join('), radial-gradient(circle at ')}, transparent 2.2px, black 3px)`;
          img.style.opacity = '0.9';
        }, 90);
        setTimeout(() => { clearInterval(timer); img.style.transition = 'all .6s'; img.style.filter = 'blur(4px)'; img.style.transform = 'scale(1.06)'; img.style.opacity = '0'; }, 700);
      } else {
        img.style.transition = 'all .8s cubic-bezier(.22,1,.36,1)';
        img.style.maskImage = 'none'; img.style.opacity = '1'; img.style.filter = 'none'; img.style.transform = 'none';
      }
    });
  });

  R.define('glass-ripple-onboarding', (stage, meta, k) => {
    const box = k.h(`<div class="rip-stage">${[90, 160, 230, 310].map((s, i) => `<div class="rip-ring" style="width:${s}px;height:${s}px;animation-delay:-${i}s"></div>`).join('')}<div class="lg-panel" style="text-align:center;padding:18px 24px;background:rgba(255,255,255,.6)"><b style="font-size:15px" class="t">连接你的灵感</b><div style="display:flex;gap:6px;justify-content:center;margin-top:12px">${['开始', '下一步', '完成'].map((s, i) => `<button class="mini-btn" data-s="${s}" style="padding:6px 12px;font-size:12px">${s}</button>`).join('')}</div></div></div>`);
    stage.appendChild(box);
    box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      box.querySelector('.t').textContent = b.dataset.s === '完成' ? '✨ 一切就绪' : '下一步：' + b.dataset.s;
      box.querySelectorAll('.rip-ring').forEach((r) => { r.animate([{ transform: 'scale(.75)' }, { transform: 'scale(1.08)' }], { duration: 700, easing: 'ease-out' }); });
    }));
  });

  R.define('card-swap', (stage, meta, k) => {
    const srcs = [k.artURI('swap1', 'geo', 400, 520, 'PARIS'), k.artURI('swap2', 'wave', 400, 520, 'TOKYO'), k.artURI('swap3', 'sun', 400, 520, 'LISBON')];
    const deck = k.h(`<div class="deck">${srcs.map((s, i) => `<div class="deck-card" style="padding:10px 10px 14px;background:#fff"><img src="${s}" style="width:100%;height:82%;object-fit:cover;border-radius:14px"/><div style="display:flex;justify-content:space-between;font-size:11px;color:#666;padding:4px 6px 0"><span>旅拍 #${i + 1}</span><span>向左拖甩走</span></div></div>`).join('')}</div>`);
    stage.appendChild(deck);
    let order = [0, 1, 2];
    function layout() {
      [...deck.children].forEach((card, idx) => {
        const pos = order.indexOf(idx);
        card.style.transform = `translate(${pos * 7}px,${-pos * 9}px) rotate(${(pos - 1) * 3}deg)`; card.style.zIndex = 10 - pos;
      });
    }
    [...deck.children].forEach((card, idx) => {
      card.addEventListener('click', () => { if (order[order.length - 1] === idx) { order.unshift(order.pop()); layout(); } });
    });
    stage.addEventListener('wheel', (e) => { e.preventDefault(); order.unshift(order.pop()); layout(); }, { passive: false });
    layout();
  });

  R.define('shader-flood', (stage, meta, k) => {
    const card = k.h(`<div class="flood-card"><div class="flood-fill"></div><div class="txt" style="position:relative;z-index:1;padding:24px;height:100%;display:flex;flex-direction:column;justify-content:space-between;transition:color .35s"><div style="font-size:12px;opacity:.7">HOVER ME</div><div><h3 style="margin:0 0 6px;font-size:20px">液体注入卡片</h3><p style="margin:0;font-size:12px;opacity:.75">把指针放进来，颜色从指尖漫上来</p></div></div></div>`);
    stage.appendChild(card);
    const fill = card.querySelector('.flood-fill'), txt = card.querySelector('.txt');
    card.addEventListener('pointerenter', (e) => { const r = card.getBoundingClientRect(); fill.style.left = (e.clientX - r.left) + 'px'; fill.style.top = (e.clientY - r.top) + 'px'; fill.style.transform = 'scale(1)'; txt.style.color = '#fff'; });
    card.addEventListener('pointerleave', () => { fill.style.transform = 'scale(0)'; txt.style.color = ''; });
    setTimeout(() => card.dispatchEvent(new PointerEvent('pointerenter', { clientX: card.getBoundingClientRect().left + 120, clientY: card.getBoundingClientRect().top + 100 })), 350);
  });

  R.define('ink-spread-carousel', (stage, meta, k) => {
    const arts = [k.artURI('ink1', 'mountain', 560, 400, '01 山雾'), k.artURI('ink2', 'wave', 560, 400, '02 海流'), k.artURI('ink3', 'sun', 560, 400, '03 落日')];
    const box = k.h(`<div><div class="ink-wrap"><img class="ink-top" src="${arts[0]}"/><img class="ink-base" style="display:none" src=""/></div><div style="text-align:center;margin-top:14px"><button class="mini-btn primary">滴入墨水 · 下一张</button></div></div>`);
    stage.appendChild(box);
    const top = box.querySelector('.ink-top');
    let idx = 0, busy = false;
    box.querySelector('button').addEventListener('click', () => {
      if (busy) return; busy = true;
      idx = (idx + 1) % arts.length;
      top.style.transition = 'opacity .55s ease-in, filter .55s, transform .6s';
      top.style.filter = 'blur(12px) contrast(2)'; top.style.transform = 'scale(1.14)'; top.style.opacity = '0';
      setTimeout(() => { top.src = arts[idx]; top.style.transition = 'opacity .6s ease-out, filter .6s, transform .7s'; top.style.filter = 'blur(0) contrast(1)'; top.style.transform = 'scale(1)'; top.style.opacity = '1'; setTimeout(() => busy = false, 600); }, 560);
    });
    setTimeout(() => box.querySelector('button').click(), 350);
  });

  R.define('ai-brand-cover-cards', (stage, meta, k) => {
    const uris = [k.artURI('brandcov1', 'mesh', 240, 360), k.artURI('brandcov2', 'lines', 240, 360), k.artURI('brandcov3', 'geo', 240, 360)];
    const names = ['NOVA', 'ORBIT', 'LUMEN'];
    const row = k.h(`<div class="poster-row">${uris.map((u, i) => `<div class="poster" style="height:160px;width:110px;padding:0;background-image:url('${u}');background-size:cover;color:#fff;display:flex;align-items:flex-end;padding:12px"><b style="font-size:12px;text-shadow:0 2px 8px rgba(0,0,0,.6)">${names[i]}</b></div>`).join('')}</div>`);
    stage.appendChild(row);
    row.querySelectorAll('.poster').forEach((p) => {
      p.addEventListener('pointermove', (e) => { const r = p.getBoundingClientRect(); p.style.transform = `translateY(-12px) scale(1.08) rotate(${(e.clientX - r.left - r.width / 2) * 0.15}deg)`; });
      p.addEventListener('pointerleave', () => p.style.transform = '');
    });
  });

  R.define('gradient-ring-cards', (stage, meta, k) => {
    const st = k.h('<div class="ring-stage"><div class="ring-inner"></div></div>');
    stage.appendChild(st);
    const inner = st.querySelector('.ring-inner');
    const cards = Array.from({ length: 6 }, (_, i) => {
      const u = k.artURI('ring' + i, 'geo', 240, 320);
      const c = k.h(`<div class="ring-card" style="background-image:url('${u}');background-size:cover;display:flex;align-items:flex-end;padding:12px;color:#fff;font-weight:700;font-size:13px;text-shadow:0 1px 6px rgba(0,0,0,.5)">CARD 0${i + 1}</div>`);
      inner.appendChild(c); return c;
    });
    let rot = 20;
    const place = () => cards.forEach((c, i) => c.style.transform = `rotateY(${rot + i * 60}deg) translateZ(150px)`);
    st.addEventListener('pointermove', (e) => { if (e.buttons) { rot += e.movementX * 0.5; place(); } });
    place();
    setInterval(() => { rot += 0.45; place(); }, 32);
  });

  R.define('brand-poster-cards', (stage, meta, k) => {
    const posters = [['MODU', '#181c2b', '#fff', '几何与秩序'], ['BOLD', '#ff4d6d', '#fff', '大胆去表达'], ['SOFT', '#e0e7ff', '#1e293b', '温柔有力量']];
    const row = k.h(`<div class="poster-row">${posters.map((p) => `<div class="poster" style="background:${p[1]};color:${p[2]}"><b style="font-size:20px;letter-spacing:-.04em">${p[0]}</b><div style="font-size:11px;line-height:1.4">${p[3]}</div></div>`).join('')}</div>`);
    stage.appendChild(row);
  });

  R.define('crumpled-paper', (stage, meta, k) => {
    const p = k.h(`<div><div class="crumple-paper" id="cp">揉皱的纸团，悬停时展开成平整的信笺。<br><br>“好的想法值得被慢慢抚平。”<br><span style="font-size:11px;opacity:.6">— 鼠标放上来试试</span></div></div>`);
    stage.appendChild(p);
    const el = p.querySelector('.crumple-paper');
    el.animate([{ transform: 'scale(0.7) rotate(8deg)', filter: 'contrast(1.5) brightness(.92)' }], { duration: 1 });
    el.style.transform = 'scale(.86) rotate(5deg)';
    el.style.backgroundImage = 'repeating-linear-gradient(38deg, rgba(0,0,0,.06) 0 2px, transparent 2px 14px), linear-gradient(135deg,#fffdf7,#ebe5d6)';
    el.addEventListener('pointerenter', () => { el.style.transform = 'scale(1) rotate(0deg)'; el.style.backgroundImage = 'linear-gradient(135deg,#fffdf7,#f6f2e8)'; });
    el.addEventListener('pointerleave', () => { el.style.transform = 'scale(.86) rotate(5deg)'; el.style.backgroundImage = 'repeating-linear-gradient(38deg, rgba(0,0,0,.06) 0 2px, transparent 2px 14px), linear-gradient(135deg,#fffdf7,#ebe5d6)'; });
  });

  R.define('gradient-cover-wall', (stage, meta, k) => {
    const wall = k.h(`<div style="display:grid;grid-template-columns:repeat(4,68px);gap:8px">${Array.from({ length: 12 }, (_, i) => { const u = k.artURI('wall' + i, 'mesh', 160, 200); return `<div class="wc" style="height:86px;border-radius:12px;background-image:url('${u}');background-size:cover;transition:transform .25s"></div>`; }).join('')}</div>`);
    stage.appendChild(wall);
    const cells = [...wall.querySelectorAll('.wc')];
    stage.addEventListener('pointermove', (e) => {
      cells.forEach((c) => { const cc = c.getBoundingClientRect(); const d = Math.hypot(cc.left + 34 - e.clientX, cc.top + 43 - e.clientY); const s = 1 + Math.max(0, 1 - d / 120) * 0.28; c.style.transform = `scale(${s})`; });
    });
    stage.addEventListener('pointerleave', () => cells.forEach((c) => c.style.transform = ''));
  });

  R.define('brand-line-cards', (stage, meta, k) => {
    const cvs = k.h('<canvas width="340" height="240" style="border-radius:24px;background:#111827;box-shadow:0 20px 40px rgba(0,0,0,.25)"></canvas>');
    stage.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    let mx = 170, my = 120;
    cvs.addEventListener('pointermove', (e) => { const r = cvs.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    function draw(t) {
      ctx.fillStyle = '#111827'; ctx.fillRect(0, 0, 340, 240);
      for (let i = 0; i < 26; i++) {
        ctx.beginPath();
        ctx.strokeStyle = `hsla(${225 + i * 3},85%,68%,.7)`; ctx.lineWidth = 1.4;
        for (let x = 0; x <= 340; x += 6) {
          const y0 = 20 + i * 8;
          const d = Math.hypot(x - mx, y0 - my);
          const y = y0 + Math.sin(x * 0.03 + t / 900 + i * 0.2) * 8 + (my - y0) * Math.exp(-d * d / 5000) * 0.6;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });

  // ---------------- 拖拽与布局 ----------------
  R.define('account-burn', (stage, meta, k) => {
    stage.style.background = '#17141f';
    const wrap = k.h(`<div style="text-align:center;position:relative"><div class="bcard" style="width:240px;padding:24px;border-radius:24px;background:linear-gradient(145deg,#2d2640,#1e1a2e);color:#fff;transition:transform .3s, filter .6s, opacity .6s;box-shadow:0 20px 50px rgba(0,0,0,.4)"><div style="font-size:11px;opacity:.6">ACCOUNT PASS</div><h3 style="margin:12px 0">长按销毁这张卡</h3><button class="mini-btn" style="background:#ef4444;color:#fff;border:0;width:100%;position:relative;overflow:hidden"><span class="bar" style="position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,255,255,.25)"></span><span style="position:relative">按住不放</span></button></div><button class="mini-btn restore" style="margin-top:16px;display:none">↺ 恢复账号卡</button></div>`);
    stage.appendChild(wrap);
    const card = wrap.querySelector('.bcard'), btn = wrap.querySelector('.mini-btn'), bar = btn.querySelector('.bar'), rst = wrap.querySelector('.restore');
    let hold = false, t0 = 0, raf = 0;
    function step(now) {
      if (!hold) return;
      const p = Math.min(1, (now - t0) / 1300);
      bar.style.width = p * 100 + '%';
      card.style.filter = `sepia(${p}) saturate(${1 + p * 3}) brightness(${1 - p * 0.5})`;
      card.style.transform = `scale(${1 - p * 0.15}) rotate(${p * 3}deg)`;
      if (p >= 1) { hold = false; card.style.opacity = '0'; card.style.transform = 'scale(.6) translateY(40px)'; bar.style.width = '0'; rst.style.display = 'inline-flex'; return; }
      raf = requestAnimationFrame(step);
    }
    btn.addEventListener('pointerdown', () => { hold = true; t0 = performance.now(); raf = requestAnimationFrame(step); });
    window.addEventListener('pointerup', () => { if (hold) { hold = false; bar.style.width = '0'; card.style.filter = ''; card.style.transform = ''; } });
    rst.addEventListener('click', () => { rst.style.display = 'none'; card.style.opacity = '1'; card.style.filter = ''; card.style.transform = ''; btn.textContent = '按住不放'; });
  });

  R.define('collection-layout-morph', (stage, meta, k) => {
    const names = ['地标语言菜单', '液态玻璃开关', '粒子圣诞树', '黑胶唱片架'];
    const grid = k.h(`<div><div class="morph-grid">${names.map((n, i) => `<div class="morph-tile" style="background:linear-gradient(135deg,${['#6366f1,#a855f7', '#0ea5e9,#22d3ee', '#f59e0b,#ef4444', '#10b981,#34d399'][i]})">${n}</div>`).join('')}</div><div style="text-align:center;margin-top:12px"><button class="mini-btn" data-m="grid">网格</button> <button class="mini-btn" data-m="list">列表</button> <button class="mini-btn" data-m="stack">堆叠</button></div></div>`);
    stage.appendChild(grid);
    const g = grid.querySelector('.morph-grid'), tiles = [...g.querySelectorAll('.morph-tile')];
    grid.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
      const m = b.dataset.m;
      if (m === 'grid') { g.style.gridTemplateColumns = 'repeat(2,1fr)'; tiles.forEach((t) => { t.style.height = '72px'; t.style.transform = ''; }); }
      if (m === 'list') { g.style.gridTemplateColumns = '1fr'; tiles.forEach((t) => { t.style.height = '44px'; t.style.transform = ''; }); }
      if (m === 'stack') { g.style.gridTemplateColumns = '1fr'; tiles.forEach((t, i) => { t.style.height = '52px'; t.style.transform = `translateY(${-i * 26}px) scale(${1 - i * 0.03})`; }); }
    }));
  });

  R.define('bounding-box-resize', (stage, meta, k) => {
    const wrap = k.h(`<div><div class="bbox-wrap"><div class="bbox-rect"><span class="sz">180 × 110</span><div class="bbox-hd"></div></div></div><div style="margin-top:10px;display:flex;gap:10px;align-items:center;justify-content:center;font-size:12px"><label>W <input type="number" value="180" min="50" max="320" class="wi" style="width:62px;padding:4px;border-radius:8px;border:1px solid #ccd3e6"/></label><label>H <input type="number" value="110" min="40" max="220" class="hi" style="width:62px;padding:4px;border-radius:8px;border:1px solid #ccd3e6"/></label></div></div>`);
    stage.appendChild(wrap);
    const rect = wrap.querySelector('.bbox-rect'), sz = wrap.querySelector('.sz'), hd = wrap.querySelector('.bbox-hd'), wi = wrap.querySelector('.wi'), hi = wrap.querySelector('.hi');
    function set(w, h) { w = k.clamp(w, 50, 320); h = k.clamp(h, 40, 220); rect.style.width = w + 'px'; rect.style.height = h + 'px'; wi.value = w; hi.value = h; sz.textContent = `${Math.round(w)} × ${Math.round(h)}`; }
    hd.addEventListener('pointerdown', (e) => {
      e.preventDefault(); hd.setPointerCapture(e.pointerId);
      const sx = e.clientX, sy = e.clientY, w0 = rect.offsetWidth, h0 = rect.offsetHeight;
      const mv = (ev) => set(w0 + ev.clientX - sx, h0 + ev.clientY - sy);
      const up = () => { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up);
    });
    wi.addEventListener('input', () => set(+wi.value || 50, rect.offsetHeight));
    hi.addEventListener('input', () => set(rect.offsetWidth, +hi.value || 40));
  });

  R.define('elastic-panel-resize', (stage, meta, k) => {
    const box = k.h('<div class="er-box"><div class="er-left">40%</div><div class="er-bar"></div><div class="er-right">60%</div></div>');
    stage.appendChild(box);
    const left = box.querySelector('.er-left'), right = box.querySelector('.er-right'), bar = box.querySelector('.er-bar');
    let down = false, sx = 0, sw = 40;
    bar.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sw = left.offsetWidth; bar.setPointerCapture(e.pointerId); });
    bar.addEventListener('pointermove', (e) => { if (!down) return; const w = k.clamp((sw + e.clientX - sx) / 332 * 100, 15, 85); left.style.width = w + '%'; left.textContent = Math.round(w) + '%'; right.textContent = Math.round(100 - w) + '%'; });
    bar.addEventListener('pointerup', () => { down = false; left.style.transition = 'width .4s cubic-bezier(.34,1.56,.64,1)'; setTimeout(() => left.style.transition = '', 420); });
  });

  R.define('velocity-drag', (stage, meta, k) => {
    const strip = k.h(`<div class="vel-strip"><div class="vel-track">${Array.from({ length: 21 }, (_, i) => `<div class="vel-day${i === 7 ? ' sel' : ''}"><div style="font-size:10px;opacity:.6">周${['一', '二', '三', '四', '五', '六', '日'][i % 7]}</div><div style="font-size:20px;font-weight:700">${i + 1}</div></div>`).join('')}</div></div>`);
    stage.appendChild(strip);
    const track = strip.querySelector('.vel-track'), days = [...strip.querySelectorAll('.vel-day')];
    let x = -240, v = 0, down = false, sx = 0, lx = 0;
    const render = () => track.style.transform = `translateX(${x}px)`;
    strip.addEventListener('pointerdown', (e) => { down = true; sx = lx = e.clientX; v = 0; strip.setPointerCapture(e.pointerId); });
    strip.addEventListener('pointermove', (e) => { if (!down) return; v = e.clientX - lx; lx = e.clientX; x = k.clamp(x + v, -900, 0); render(); });
    strip.addEventListener('pointerup', (e) => {
      down = false;
      if (Math.abs(v) < 3) { const d = e.target.closest('.vel-day'); if (d) { days.forEach((x) => x.classList.toggle('sel', x === d)); } }
    });
    function loop() { if (!down && Math.abs(v) > 0.1) { x = k.clamp(x + v, -900, 0); v *= 0.94; render(); } requestAnimationFrame(loop); }
    requestAnimationFrame(loop); render();
  });

  // ---------------- 媒体 ----------------
  R.define('deadwax-vinyl-shelf', (stage, meta, k) => {
    stage.style.background = 'linear-gradient(180deg,#f8fafc 0 72%, #e2e8f0 72% 100%)';
    stage.insertAdjacentHTML('beforeend', '<style>@keyframes mbSpin{to{transform:rotate(360deg)}}.vinyl-grooves{width:118px;height:118px;border-radius:50%;background:repeating-radial-gradient(circle,#151515 0 2px,#2a2a2a 2px 4px);display:grid;place-items:center;animation:mbSpin 3s linear infinite;box-shadow:0 10px 24px rgba(0,0,0,.3)}</style>');
    const wrap = k.h(`<div style="position:relative;width:330px;height:260px"><div class="disc-pos" style="position:absolute;left:106px;top:4px;transition:transform .45s cubic-bezier(.34,1.56,.64,1)"><div class="vinyl-grooves"><div class="lbl" style="width:38px;height:38px;border-radius:50%;background:#f59e0b;border:3px solid #fff"></div></div></div><div style="position:absolute;bottom:26px;left:12px;right:12px;display:flex;gap:10px;border-bottom:10px solid #94a3b8;padding-bottom:0">${[0, 1, 2].map((i) => `<div class="vs-sleeve" data-i="${i}" style="background-image:url('${k.artURI('vinyl' + i, 'geo', 160, 160)}');background-size:cover;height:74px;width:94px;flex:none"></div>`).join('')}</div></div>`);
    stage.appendChild(wrap);
    const discPos = wrap.querySelector('.disc-pos'), sleeves = [...wrap.querySelectorAll('.vs-sleeve')], lbl = wrap.querySelector('.lbl');
    function pick(i) {
      sleeves.forEach((s, j) => s.classList.toggle('sel', j === i));
      discPos.style.transform = `translateX(${(i - 1) * 104}px)`;
      lbl.style.background = ['#f59e0b', '#38bdf8', '#ec4899'][i];
    }
    sleeves.forEach((s, i) => s.addEventListener('click', () => pick(i)));
    pick(0);
  });

  R.define('model-ring-lookbook', (stage, meta, k) => {
    const st = k.h('<div class="ring-stage" style="width:340px"><div class="ring-inner"></div></div>');
    stage.appendChild(st);
    const inner = st.querySelector('.ring-inner');
    const cards = Array.from({ length: 8 }, (_, i) => {
      const c = k.h(`<img class="ring-card" src="${k.artURI('look' + i, 'mountain', 240, 320)}"/>`);
      inner.appendChild(c); return c;
    });
    let rot = 0;
    const place = () => cards.forEach((c, i) => c.style.transform = `rotateY(${rot + i * 45}deg) translateZ(170px)`);
    let down = false, sx = 0;
    st.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', (e) => { if (down) { rot += (e.clientX - sx) * 0.6; sx = e.clientX; place(); } });
    st.addEventListener('pointerup', () => down = false);
    place();
  });

  R.define('upload-tile', (stage, meta, k) => {
    const tile = k.h(`<div style="text-align:center"><div class="ut" style="width:180px;height:150px;border-radius:22px;border:2px dashed #a5b4fc;background:#eef2ff;display:grid;place-items:center;font-size:13px;color:#4f46e5;cursor:pointer;margin:0 auto;transition:all .4s">＋ 点击模拟上传</div><p style="font-size:12px;color:#7c86a8;margin-top:12px">点击后粒子聚合成一张预览图</p></div>`);
    stage.appendChild(tile);
    const box = tile.querySelector('.ut');
    let busy = false;
    box.addEventListener('click', () => {
      if (busy) return; busy = true;
      box.style.borderStyle = 'solid'; box.innerHTML = '<b class="pct">0%</b>';
      let p = 0;
      const t = setInterval(() => {
        p += 20; box.querySelector('.pct').textContent = p + '%';
        box.style.background = `linear-gradient(${p}deg, #6366f1, #a855f7)`; box.style.color = '#fff'; box.style.borderColor = 'transparent';
        if (p >= 100) { clearInterval(t); box.style.backgroundImage = `url("${k.artURI('uploaded', 'mountain', 360, 300)}")`; box.style.backgroundSize = 'cover'; box.innerHTML = ''; busy = false; }
      }, 180);
    });
  });

  R.define('hanging-art-gallery', (stage, meta, k) => {
    const row = k.h(`<div class="hang-row">${[0, 1, 2].map((i) => `<div class="hang-frame"><div class="hang-wire"></div><div style="background:#fff;padding:6px;box-shadow:0 12px 24px rgba(20,25,50,.16);border-radius:4px"><img src="${k.artURI('gal' + i, 'geo', 200, 250)}" style="width:100%;height:88px;object-fit:cover;display:block"/></div><div style="text-align:center;font-size:10px;color:#666;margin-top:6px">展品 0${i + 1}</div></div>`).join('')}</div>`);
    stage.appendChild(row);
    stage.style.background = 'linear-gradient(#f7f5f0,#ece8de)';
    row.querySelectorAll('.hang-frame').forEach((f) => {
      f.addEventListener('pointerenter', () => f.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 1400, easing: 'ease-out' }));
    });
  });

  R.define('voice-glow', (stage, meta, k) => {
    stage.style.background = '#0d1022';
    const box = k.h(`<div style="text-align:center;position:relative;z-index:2"><button class="vg-orb">🎙</button><div class="tm" style="color:#cbd5e1;font-size:13px;margin-top:20px;font-variant-numeric:tabular-nums">点击开始录音</div></div>`);
    stage.appendChild(box);
    const btn = box.querySelector('button'), tm = box.querySelector('.tm');
    let on = false, t0 = 0;
    const loop = k.canvasLoop(stage, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      if (!on) return;
      const sec = (performance.now() - t0) / 1000;
      tm.textContent = `● 正在聆听 ${String(Math.floor(sec)).padStart(2, '0')}:${String(Math.floor(sec % 1 * 100)).padStart(2, '0')}`;
      ctx.strokeStyle = 'rgba(129,140,248,.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = -12; i <= 12; i++) {
        const amp = Math.abs(Math.sin(sec * 6 + i * 0.5)) * (1 - Math.abs(i) / 15) * 40;
        ctx.beginPath(); ctx.moveTo(w / 2 + i * 7, h / 2 - amp - 90); ctx.lineTo(w / 2 + i * 7, h / 2 + amp - 90); ctx.stroke();
      }
    });
    k.onCleanup(loop.stop);
    btn.addEventListener('click', () => { on = !on; btn.classList.toggle('on', on); t0 = performance.now(); if (!on) tm.textContent = '已结束录音 · 再点一次重来'; });
  });

  R.define('image-accordion', (stage, meta, k) => {
    const row = k.h(`<div class="ia-row">${[0, 1, 2, 3].map((i) => `<div class="ia-p${i === 0 ? ' on' : ''}"><img src="${k.artURI('ia' + i, ['mountain', 'wave', 'sun', 'lines'][i], 400, 420)}" class="photo-art"/></div>`).join('')}</div>`);
    stage.appendChild(row);
    row.querySelectorAll('.ia-p').forEach((p) => { p.addEventListener('pointerenter', () => { row.querySelectorAll('.ia-p').forEach((x) => x.classList.toggle('on', x === p)); }); p.addEventListener('click', () => p.classList.toggle('on')); });
  });

  R.define('image-compare', (stage, meta, k) => {
    const box = k.h(`<div class="ic-box"><img src="${k.artURI('before', 'mountain', 600, 420)}" class="photo-art" style="position:absolute;inset:0"/><div class="ic-top" style="position:absolute;inset:0;clip-path:inset(0 50% 0 0)"><img src="${k.artURI('after', 'sun', 600, 420)}" class="photo-art"/><span style="position:absolute;left:12px;top:10px;color:#fff;font-size:11px;text-shadow:0 1px 4px #000">调整后</span></div><div class="ic-handle"><div class="ic-knob">⇄</div></div></div>`);
    stage.appendChild(box);
    const top = box.querySelector('.ic-top'), hd = box.querySelector('.ic-handle');
    let p = 50, down = false;
    function set(v) { p = k.clamp(v, 0, 100); top.style.clipPath = `inset(0 ${100 - p}% 0 0)`; hd.style.left = p + '%'; }
    box.addEventListener('pointerdown', (e) => { down = true; box.setPointerCapture(e.pointerId); const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); });
    box.addEventListener('pointermove', (e) => { if (down) { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); } });
    box.addEventListener('pointerup', () => down = false);
    set(38);
  });

  R.define('album-cover-tunnel', (stage, meta, k) => {
    const st = k.h('<div class="tun-stage"></div>');
    stage.appendChild(st);
    const cards = Array.from({ length: 12 }, (_, i) => {
      const c = k.h(`<img class="tun-card" src="${k.artURI('tun' + i, 'geo', 200, 200)}"/>`);
      st.appendChild(c); return c;
    });
    let z = 0;
    st.addEventListener('wheel', (e) => { e.preventDefault(); z += e.deltaY * 0.4; }, { passive: false });
    st.addEventListener('click', () => z += 180);
    function tick() {
      z += 0.35;
      cards.forEach((c, i) => {
        const depth = ((i * 140 + z) % 1680);
        const scale = 0.12 + (depth / 1680) * 2.1;
        const op = depth < 120 ? depth / 120 : (depth > 1500 ? (1680 - depth) / 180 : 1);
        c.style.transform = `translate(${Math.sin(i * 1.7) * 46 * scale}px, ${Math.cos(i * 2.3) * 30 * scale}px) scale(${scale})`;
        c.style.opacity = String(Math.max(0, op));
      });
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });

  R.define('spider-music-player', (stage, meta, k) => {
    const arts = [0, 1, 2].map((i) => k.artURI('sp-alb' + i, 'sun', 200, 200));
    const web = k.h(`<div class="sp-web"><svg style="position:absolute;inset:0;width:100%;height:100%" class="threads"></svg><div class="sp-card"><img src="${arts[0]}" style="width:90px;height:90px;margin:0 auto 12px;border-radius:14px;display:block" class="art"/><div style="font-weight:700;font-size:14px" class="tr">Silk Threads</div><div style="font-size:11px;color:#94a3b8;margin:3px 0 10px">ModuBox Beats · 拖动拉扯蛛丝</div><div style="display:flex;justify-content:center;gap:12px"><button class="mini-btn" data-d="-1" style="padding:4px 10px">⏮</button><button class="mini-btn" data-d="1" style="padding:4px 10px">⏭</button></div></div></div>`);
    stage.appendChild(web);
    const card = web.querySelector('.sp-card'), svg = web.querySelector('.threads'), tr = web.querySelector('.tr'), art = web.querySelector('.art');
    const tracks = ['Silk Threads', 'Midnight Rain', 'Glass Bloom'];
    let ti = 0, ox = 0, oy = 0, down = false, sx = 0, sy = 0;
    web.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => { ti = (ti + +b.dataset.d + 3) % 3; tr.textContent = tracks[ti]; art.src = arts[ti]; }));
    card.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX - ox; sy = e.clientY - oy; card.setPointerCapture(e.pointerId); });
    card.addEventListener('pointermove', (e) => { if (down) { ox = k.clamp(e.clientX - sx, -90, 90); oy = k.clamp(e.clientY - sy, -70, 70); } });
    card.addEventListener('pointerup', () => down = false);
    const anchors = [[8, 8], [272, 8], [8, 232], [272, 232], [140, 4]];
    function tick() {
      if (!down) { ox += -ox * 0.12; oy += -oy * 0.12; }
      card.style.transform = `translate(${ox}px,${oy}px) rotate(${ox * 0.08}deg)`;
      const W = web.clientWidth, H = web.clientHeight, cx = W / 2 + ox, cy = H / 2 + oy;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.innerHTML = anchors.map((a) => `<line x1="${a[0]}" y1="${a[1]}" x2="${cx + (a[0] - W / 2) * 0.4}" y2="${cy + (a[1] - H / 2) * 0.4}" stroke="rgba(129,140,248,.45)" stroke-width="1.4"/>`).join('');
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
})(window);
