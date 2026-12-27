/* ModuBox Demo Engine · 核心工具与挂载器（自研，无外部依赖） */
(function (global) {
  'use strict';

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && window.parent !== window) window.parent.postMessage('modubox-escape', '*');
  });
  const params = new URLSearchParams(location.search);
  if (params.get('clean') === '1') document.documentElement.classList.add('clean-mode');


  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    heart: '<path d="M12 20.5s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 6.7a4.5 4.5 0 0 1 8 3.3c0 5.7-8 10.5-8 10.5z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    gear: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
    spark: '<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    flame: '<path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5.5.5 1.5 1.5 2 2.5 2 0-2.5-1-4.5 0-6.5z"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    leaf: '<path d="M20 4C11 4 5 8 5 15a5 5 0 0 0 5 5c7 0 10-7 10-16z"/><path d="M5 20 16 9"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>',
    brush: '<path d="m14 10 7-7-3-3-7 7"/><path d="M11 7c-3 0-6 2-6 5s-2 4-2 4 4 0 5-1 4-1 5-4z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    book: '<path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z"/><path d="M20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z"/>',
    flag: '<path d="M5 21V4m0 0h13l-3 5 3 5H5"/>',
    cat: '<path d="M4 11 5 4l5 4h4l5-4 1 7a7 7 0 0 1-8 7 7 7 0 0 1-8-7z"/><circle cx="9" cy="13" r=".8" fill="currentColor"/><circle cx="15" cy="13" r=".8" fill="currentColor"/>'
  };
  function ico(name, size = 22, strokeOnly = false) {
    const body = ICONS[name] || ICONS.star;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${strokeOnly ? 'none' : (['music','gear','sun','leaf'].includes(name) ? 'none' : 'currentColor')}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle">${body}</svg>`;
  }

  function h(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // 弹簧动画：damped harmonic oscillator，返回可更新的 setter
  function spring(onUpdate, opts = {}) {
    const k = opts.stiffness || 360;
    const d = opts.damping || 24;
    let x = opts.value || 0, v = 0, target = x, raf = 0, last = 0;
    function step(now) {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
      last = now;
      const a = -k * (x - target) - d * v;
      v += a * dt;
      x += v * dt;
      onUpdate(x, v);
      if (Math.abs(x - target) < 0.002 && Math.abs(v) < 0.002) { x = target; v = 0; onUpdate(x, 0); raf = 0; return; }
      raf = requestAnimationFrame(step);
    }
    return {
      to(next, immediate) {
        target = next;
        if (immediate) { x = target; v = 0; onUpdate(x, 0); return; }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
      },
      get value() { return x; },
      stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    };
  }

  // 滑动的放大透镜（用于分段标签 / 导航 / 按钮组）
  function attachLens(lens, getTarget) {
    let cx = 0, cw = 0;
    const sx = spring((x) => { lens.style.transform = `translateX(${x}px)`; });
    const sw = spring((w) => { lens.style.width = Math.max(10, w) + 'px'; });
    function move(el, immediate) {
      if (!el) return;
      cx = el.offsetLeft; cw = el.offsetWidth;
      sx.to(cx, immediate); sw.to(cw, immediate);
    }
    if (getTarget) {
      const cur = getTarget();
      if (cur) move(cur, true);
      window.addEventListener('resize', () => move(getTarget(), true));
    }
    return { move, refresh: () => { if (getTarget()) move(getTarget(), true); } };
  }

  // 注入 SVG 滤镜（黏球 goo 与折射）
  function svgDefs() {
    if (document.getElementById('mb-svg-defs')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'mb-svg-defs';
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;pointer-events:none';
    svg.innerHTML = `<defs>
      <filter id="mb-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
      <filter id="mb-goo-sm"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -7"/></filter>
    </defs>`;
    document.body.appendChild(svg);
  }

  // 程序化 SVG 艺术插画（零外部图片）
  const PALETTES = [
    ['#5b6cff', '#a855f7', '#f472b6', '#fde68a'],
    ['#0ea5e9', '#22d3ee', '#a7f3d0', '#0f172a'],
    ['#f97316', '#fb7185', '#fde047', '#fff7ed'],
    ['#10b981', '#34d399', '#99f6e4', '#052e2b'],
    ['#8b5cf6', '#ec4899', '#c4b5fd', '#1e1b4b'],
    ['#f43f5e', '#fb923c', '#fecdd3', '#450a0a'],
    ['#1e293b', '#475569', '#94a3b8', '#f8fafc'],
    ['#d97706', '#92400e', '#fcd34d', '#fffbeb'],
  ];
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < String(str).length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function artURI(seedStr, style, w = 480, h = 360, text = '') {
    const seed = hashStr(seedStr);
    const r = rng(seed);
    const pal = PALETTES[seed % PALETTES.length];
    const id = 'g' + seed.toString(36);
    style = style || ['mountain', 'wave', 'geo', 'sun', 'lines', 'mesh'][seed % 6];
    let body = '';
    if (style === 'mountain') {
      body += `<circle cx="${w * (0.25 + r() * 0.5)}" cy="${h * 0.34}" r="${h * 0.16}" fill="${pal[3]}" opacity=".9"/>`;
      for (let i = 0; i < 4; i++) {
        const y = h * (0.42 + i * 0.13), amp = h * (0.1 + r() * 0.12);
        body += `<path d="M0 ${h} V${y} Q${w * 0.25} ${y - amp} ${w * 0.5} ${y + amp * 0.3} T${w} ${y - amp * 0.4} V${h}Z" fill="${pal[(i + 1) % 3]}" opacity="${0.55 + i * 0.14}"/>`;
      }
    } else if (style === 'wave') {
      for (let i = 0; i < 9; i++) {
        const yy = h * (0.15 + i * 0.09), off = r() * 60;
        body += `<path d="M-20 ${yy} C ${w * 0.3} ${yy - 70 + off}, ${w * 0.6} ${yy + 70 - off}, ${w + 20} ${yy}" stroke="${pal[i % 3]}" stroke-width="${14 - i}" fill="none" opacity=".85" stroke-linecap="round"/>`;
      }
    } else if (style === 'geo') {
      for (let i = 0; i < 6; i++) {
        const x = r() * w, y = r() * h, rad = 30 + r() * 90;
        body += i % 2 ? `<circle cx="${x}" cy="${y}" r="${rad}" fill="${pal[i % 3]}" opacity=".78"/>` : `<rect x="${x - rad / 2}" y="${y - rad / 2}" width="${rad}" height="${rad}" rx="${rad * 0.28}" transform="rotate(${r() * 60 - 30} ${x} ${y})" fill="${pal[i % 3]}" opacity=".8"/>`;
      }
    } else if (style === 'sun') {
      body += `<circle cx="${w / 2}" cy="${h * 0.52}" r="${h * 0.3}" fill="${pal[3]}"/>`;
      for (let i = 0; i < 12; i++) {
        const yy = h * 0.52 + i * 10;
        body += `<rect x="${w / 2 - h * 0.31}" y="${yy}" width="${h * 0.62}" height="${3 + i * 0.8}" fill="${pal[0]}"/>`;
      }
    } else if (style === 'lines') {
      for (let i = 0; i < 18; i++) {
        const x = (i + 0.5) * w / 18;
        body += `<line x1="${x}" y1="0" x2="${x + (r() * 60 - 30)}" y2="${h}" stroke="${pal[i % 3]}" stroke-width="${3 + r() * 10}" opacity=".65" stroke-linecap="round"/>`;
      }
    } else {
      body += `<circle cx="${w * 0.3}" cy="${h * 0.4}" r="${h * 0.5}" fill="${pal[0]}" opacity=".65"/><circle cx="${w * 0.72}" cy="${h * 0.62}" r="${h * 0.42}" fill="${pal[1]}" opacity=".55"/><circle cx="${w * 0.5}" cy="${h * 0.25}" r="${h * 0.3}" fill="${pal[2]}" opacity=".6"/>`;
    }
    const label = text ? `<text x="28" y="${h - 30}" font-family="sans-serif" font-weight="700" font-size="24" fill="${style === 'sun' || style === 'geo' ? pal[0] : pal[3]}" letter-spacing="1">${esc(text)}</text>` : '';
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>${body}${label}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function canvasLoop(stage, draw) {
    const cvs = h(`<canvas style="position:absolute;inset:0;width:100%;height:100%;display:block"></canvas>`);
    stage.prepend(cvs);
    const ctx = cvs.getContext('2d');
    let w = 0, hgt = 0, raf = 0, alive = true;
    function resize() {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; hgt = r.height;
      cvs.width = Math.round(w * dpr); cvs.height = Math.round(hgt * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    let t0 = performance.now();
    function frame(now) {
      if (!alive) return;
      draw(ctx, w, hgt, (now - t0) / 1000, now);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return { cvs, ctx, get w() { return w; }, get h() { return hgt; }, stop() { alive = false; cancelAnimationFrame(raf); } };
  }

  const REGISTRY = Object.create(null);
  const CLEANUPS = [];

  function onCleanup(fn) { CLEANUPS.push(fn); }

  function mountStage(stage) {
    const slug = stage.dataset.slug || params.get('slug');
    const meta = global.__DEMO_META || {};
    stage.dataset.slug = slug || '';
    svgDefs();
    if (REGISTRY[slug]) {
      try {
        REGISTRY[slug](stage, meta, { h, esc, clamp, lerp, spring, attachLens, artURI, canvasLoop, onCleanup, rng, hashStr, ico });
        stage.dataset.mounted = '1';
      } catch (err) {
        stage.dataset.error = String(err && err.message || err);
        console.error('[ModuDemos]', slug, err);
      }
    }
  }

  function boot() {
    const stage = document.getElementById('demo-stage');
    if (stage) mountStage(stage);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  global.ModuDemos = { define: (slug, fn) => { REGISTRY[slug] = fn; }, defineMap: (map) => Object.assign(REGISTRY, map), REGISTRY };
})(window);
