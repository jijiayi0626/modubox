/* ModuBox · 自研演示：背景 / Hero 物体 / 文字 / 光标 / 数据与文件协作（25 个） */
(function (global) {
  'use strict';
  const R = global.ModuDemos;

  // ---------------- 背景 ----------------
  R.define('aurora-christmas-tree', (stage, meta, k) => {
    stage.style.background = '#04101f';
    const N = 900;
    const pts = Array.from({ length: N }, (_, i) => { const t = i / N, y = t * 220 - 110, rad = (1 - t) * 88; const a = Math.random() * Math.PI * 2; return [Math.cos(a) * rad, y, Math.sin(a) * rad, i % 9 === 0]; });
    let rotY = 0, rotX = 0, targetX = 0, targetY = 0, down = false, sx = 0, sy = 0;
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = 'rgba(4,16,31,.45)'; ctx.fillRect(0, 0, w, h);
      // aurora ribbons
      for (let b = 0; b < 3; b++) {
        const g = ctx.createLinearGradient(0, 0, w, h * 0.4);
        g.addColorStop(0, 'rgba(16,185,129,0)'); g.addColorStop(0.5, b === 1 ? 'rgba(168,85,247,.18)' : 'rgba(52,211,153,.2)'); g.addColorStop(1, 'rgba(16,185,129,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(0, h * 0.3);
        for (let x = 0; x <= w; x += 16) ctx.lineTo(x, h * 0.18 + Math.sin(x * 0.012 + t * 0.7 + b * 2) * 28 + b * 22);
        for (let x = w; x >= 0; x -= 16) ctx.lineTo(x, h * 0.3 + Math.sin(x * 0.012 + t * 0.7 + b * 2) * 24 + b * 20);
        ctx.fill();
      }
      rotY += down ? 0 : 0.012; rotX += (targetX - rotX) * 0.06; rotY += (targetY - rotY) * 0.06;
      pts.forEach(([px, py, pz, star]) => {
        const a = rotY + (star ? t * 0.2 : 0);
        const x = px * Math.cos(a) - pz * Math.sin(a), z = px * Math.sin(a) + pz * Math.cos(a);
        const y = py * Math.cos(rotX) - z * Math.sin(rotX);
        const tw = star ? (0.4 + 0.6 * Math.abs(Math.sin(t * 4 + px))) : 0.85;
        ctx.fillStyle = star ? `rgba(253,224,71,${tw})` : `rgba(52,211,153,${0.35 + tw * 0.5})`;
        ctx.beginPath(); ctx.arc(w / 2 + x, h / 2 + y * 0.78, star ? 2.2 : 1.2, 0, 7); ctx.fill();
      });
      ctx.fillStyle = '#fde047'; ctx.font = '24px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', w / 2, h / 2 - 92);
    });
    k.onCleanup(loop.stop);
    loop.cvs.style.touchAction = 'none';
    loop.cvs.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sy = e.clientY; });
    window.addEventListener('pointermove', (e) => { if (down) { targetY += (e.clientX - sx) * 0.01; targetX = k.clamp(targetX + (e.clientY - sy) * 0.005, -0.5, 0.5); sx = e.clientX; sy = e.clientY; } });
    window.addEventListener('pointerup', () => down = false);
  });

  R.define('ascii-sharks', (stage, meta, k) => {
    stage.style.background = '#061826';
    const chars = '·.~≈-:';
    let mx = -999, my = -999;
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = '#061826'; ctx.fillRect(0, 0, w, h);
      ctx.font = '12px monospace'; ctx.fillStyle = 'rgba(56,189,248,.28)';
      for (let y = 16; y < h; y += 18) {
        let row = '';
        for (let x = 0; x < w / 7.2; x++) row += chars[Math.floor((Math.sin(x * 0.4 + t * 2 + y * 0.2) + 1) * 3) % chars.length];
        ctx.fillText(row, 0, y);
      }
      // fish school
      for (let i = 0; i < 26; i++) {
        const fx = ((t * 45 + i * 37) % (w + 60)) - 30, fy = h * 0.65 + Math.sin(t * 2 + i) * 24 + (i % 5) * 12;
        ctx.fillStyle = '#7dd3fc'; ctx.fillText('><>', fx, fy);
      }
      // shark chases pointer if active else swims across
      const sx = mx > 0 ? mx - 20 : ((t * 70) % (w + 160)) - 80, sy = mx > 0 ? my : h * 0.42 + Math.sin(t) * 20;
      ctx.font = 'bold 16px monospace'; ctx.fillStyle = '#e2f4ff';
      ctx.fillText('\/¯¯¯\_<~~~', sx, sy - 12);
      ctx.fillText('<◢███████■≡=', sx - 14, sy + 4);
    });
    k.onCleanup(loop.stop);
    loop.cvs.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  });

  R.define('particle-texture-trio', (stage, meta, k) => {
    stage.style.background = '#0b1020';
    const modes = ['波浪纹理', '星点网格', '旋转漩涡'];
    let m = 0;
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = 'rgba(11,16,32,.35)'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#a5b4fc';
      for (let y = 0; y < 22; y++) for (let x = 0; x < 32; x++) {
        const gx = (x + 0.5) * w / 32, gy = (y + 0.5) * h / 22;
        let px = gx, py = gy;
        if (m === 0) py += Math.sin(gx * 0.04 + t * 3 + y * 0.2) * 12;
        else if (m === 1) { const s = 1 + 0.6 * Math.sin(gx * 0.05 + t * 2) * Math.cos(gy * 0.06 + t * 2); px += (gx - w / 2) * (s - 1) * 0.2; py += (gy - h / 2) * (s - 1) * 0.2; }
        else { const dx = gx - w / 2, dy = gy - h / 2, a = 0.4 * Math.sin(Math.hypot(dx, dy) * 0.03 - t * 2); px = w / 2 + dx * Math.cos(a) - dy * Math.sin(a); py = h / 2 + dx * Math.sin(a) + dy * Math.cos(a); }
        ctx.beginPath(); ctx.arc(px, py, 2, 0, 7); ctx.fill();
      }
    });
    k.onCleanup(loop.stop);
    stage.insertAdjacentHTML('beforeend', `<div class="stage-tools clean-hide">${modes.map((t, i) => `<button class="mini-btn" data-i="${i}">${t}</button>`).join('')}</div>`);
    stage.querySelectorAll('.stage-tools button').forEach((b) => b.addEventListener('click', () => { m = +b.dataset.i; }));
    setTimeout(() => { m = 2; }, 200);
  });

  R.define('dot-matrix-trio', (stage, meta, k) => {
    stage.style.background = '#f5f7fc';
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = '#f5f7fc'; ctx.fillRect(0, 0, w, h);
      const panels = [w * 0.25, w * 0.5, w * 0.75];
      panels.forEach((cx, p) => {
        for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
          const dx = x * 10, dy = y * 10, d = Math.hypot(dx, dy);
          let r = 1.5;
          if (p === 0) r = 1 + 2.2 * Math.abs(Math.sin(d * 0.12 - t * 4));
          else if (p === 1) { const a = t + d * 0.04; r = 1 + 2 * (0.5 + 0.5 * Math.sin(a * 3 - x * y * 0.03)); }
          else r = 1 + 2.4 * Math.max(0, Math.sin(x * 0.5 + t * 2) * Math.cos(y * 0.5 - t * 2));
          ctx.fillStyle = ['#4f6bff', '#8b5cf6', '#06b6d4'][p];
          ctx.beginPath(); ctx.arc(cx + dx, h / 2 + dy, r, 0, 7); ctx.fill();
        }
      });
    });
    k.onCleanup(loop.stop);
  });

  R.define('blue-fluted-glass', (stage, meta, k) => {
    stage.style.background = '#0b2a6f';
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) {
        const g = ctx.createRadialGradient(w * (0.3 + 0.2 * Math.sin(t * 0.6 + i)), h * (0.4 + 0.2 * Math.cos(t * 0.5 + i)), 10, w / 2, h / 2, w * 0.6);
        g.addColorStop(0, ['#60a5fa', '#38bdf8', '#818cf8'][i % 3]); g.addColorStop(1, 'rgba(29,78,216,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      }
      // fluted glass ribs
      for (let x = 0; x < w; x += 10) {
        const lg = ctx.createLinearGradient(x, 0, x + 10, 0);
        lg.addColorStop(0, 'rgba(255,255,255,.04)'); lg.addColorStop(0.3, 'rgba(255,255,255,.38)'); lg.addColorStop(0.55, 'rgba(8,30,90,.22)'); lg.addColorStop(1, 'rgba(255,255,255,.05)');
        ctx.fillStyle = lg; ctx.fillRect(x, 0, 10, h);
      }
    });
    k.onCleanup(loop.stop);
  });

  R.define('cosmic-panels', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle at 50% 45%, #1e1b4b, #060714)';
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      for (let r = 0; r < 4; r++) {
        const rad = 38 + r * 26;
        ctx.strokeStyle = 'rgba(129,140,248,.28)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.stroke();
        const a = t * (0.9 - r * 0.16) + r * 2;
        ctx.fillStyle = ['#fbbf24', '#60a5fa', '#f472b6', '#34d399'][r];
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.72, 5 - r * 0.7, 0, 7); ctx.fill();
      }
      for (let i = 0; i < 80; i++) {
        const x = (i * 53.7) % w, y = (i * 97.3) % h;
        ctx.fillStyle = `rgba(255,255,255,${0.2 + 0.6 * Math.abs(Math.sin(t * 1.5 + i))})`;
        ctx.fillRect(x, y, 1.6, 1.6);
      }
    });
    k.onCleanup(loop.stop);
  });

  R.define('glyph-rain', (stage, meta, k) => {
    stage.style.background = '#020b06';
    const chars = 'アイウエオカキクケコサシスセソ01ABCDEF*+<>#';
    const drops = Array.from({ length: 60 }, (_, i) => ({ x: i * 11, y: Math.random() * 400, v: 3 + Math.random() * 5 }));
    let mx = -999;
    const loop = k.canvasLoop(stage, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(2,11,6,.16)'; ctx.fillRect(0, 0, w, h);
      ctx.font = '14px monospace';
      drops.forEach((d, i) => {
        if (d.x > mx - 40 && d.x < mx + 40) d.y -= 8;
        d.y += d.v;
        if (d.y > h) { d.y = -20; d.v = 3 + Math.random() * 5; }
        for (let j = 0; j < 8; j++) {
          ctx.fillStyle = j === 0 ? '#bbf7d0' : `rgba(34,197,94,${0.9 - j * 0.11})`;
          ctx.fillText(chars[Math.floor(Math.random() * chars.length)], d.x, d.y - j * 15);
        }
      });
    });
    k.onCleanup(loop.stop);
    loop.cvs.addEventListener('pointermove', (e) => { mx = e.clientX - stage.getBoundingClientRect().left; });
  });

  // ---------------- Hero / 物体 ----------------
  R.define('retro-computer-cord', (stage, meta, k) => {
    stage.style.background = 'linear-gradient(#f6f3ec,#e8e3d7)';
    const box = k.h(`<div style="position:relative;width:360px;height:280px">
      <div style="position:absolute;left:40px;top:26px;width:150px;height:126px;border-radius:20px;background:linear-gradient(145deg,#efe8d8,#cfc4ab);box-shadow:0 18px 34px rgba(60,50,20,.2);padding:16px">
        <div style="width:100%;height:74px;border-radius:10px;background:radial-gradient(circle,#2f4f3e,#13291d);display:grid;place-items:center;color:#7ef0a4;font-family:monospace;font-size:12px">C:\\&gt;_ READY</div>
      </div><div style="position:absolute;left:36px;top:152px;width:158px;height:18px;border-radius:5px;background:#d9cfb8"></div></div>`);
    stage.appendChild(box);
    const loop = k.canvasLoop(stage, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      // verlet rope from back of computer to plug
      if (!nodes.length) for (let i = 0; i < 24; i++) nodes.push({ x: 190 + i * 6, y: 110 + i * 5, ox: 190 + i * 6, oy: 110 + i * 5 });
      const ax = 190, ay = 110;
      nodes[0].x = ax; nodes[0].y = ay;
      if (!down) { nodes[N - 1].x += (210 - nodes[N - 1].x) * 0.06; nodes[N - 1].y += (222 - nodes[N - 1].y) * 0.06; }
      nodes.forEach((n, i) => { if (i === 0 || i === N - 1) return; const vx = (n.x - n.ox) * 0.97, vy = (n.y - n.oy) * 0.97; n.ox = n.x; n.oy = n.y; n.x += vx; n.y += vy + 0.45; });
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < N - 1; i++) {
          const a = nodes[i], b = nodes[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, diff = (d - 10) / d;
          if (i !== 0) { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; }
          b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5;
        }
        nodes[0].x = ax; nodes[0].y = ay;
        if (!down) { nodes[N - 1].x += (210 - nodes[N - 1].x) * 0.12; nodes[N - 1].y += (222 - nodes[N - 1].y) * 0.12; }
      }
      ctx.strokeStyle = '#2d2a26'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
      nodes.forEach((n, i) => i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)); ctx.stroke();
      const end = nodes[N - 1];
      ctx.save(); ctx.translate(end.x, end.y); ctx.fillStyle = '#3d3934'; ctx.beginPath(); ctx.roundRect(-10, -8, 22, 16, 4); ctx.fill(); ctx.fillStyle = '#d1d5db'; ctx.fillRect(12, -5, 6, 3); ctx.fillRect(12, 2, 6, 3); ctx.restore();
    });
    k.onCleanup(loop.stop);
    loop.cvs.style.touchAction = 'none';
    const N = 24, nodes = [];
    let down = false;
    loop.cvs.addEventListener('pointerdown', (e) => { const r = loop.cvs.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (Math.hypot(x - nodes[N - 1].x, y - nodes[N - 1].y) < 40 || nodes.length === 0) down = true; });
    loop.cvs.addEventListener('pointermove', (e) => { if (!down || nodes.length === 0) return; const r = loop.cvs.getBoundingClientRect(); nodes[N - 1].x = e.clientX - r.left; nodes[N - 1].y = e.clientY - r.top; });
    window.addEventListener('pointerup', () => down = false);
  });

  R.define('multi-cursor-builder', (stage, meta, k) => {
    stage.style.background = '#fafbff';
    const colors = [['Mia', '#6366f1'], ['Leo', '#ec4899'], ['Kai', '#10b981']];
    const box = k.h(`<div style="position:relative;width:340px;height:250px;background:#fff;border-radius:20px;border:1px solid #e2e8f0;box-shadow:0 16px 40px rgba(20,25,50,.08);overflow:hidden"><div class="cvs-grid" style="position:absolute;inset:0;background-image:radial-gradient(#cbd5e1 1px,transparent 1px);background-size:18px 18px"></div>${colors.map((c, i) => `<div class="cur" style="position:absolute;left:60px;top:80px;color:${c[1]};font-size:11px;font-weight:700;transition:left .12s linear,top .12s linear"><svg width="18" height="22" viewBox="0 0 18 22"><path d="M1 1l16 10-7 2-3 7z" fill="${c[1]}"/></svg><span style="background:${c[1]};color:#fff;padding:2px 6px;border-radius:8px;margin-left:4px">${c[0]}</span></div>`).join('')}</div>`);
    stage.appendChild(box);
    const curs = [...box.querySelectorAll('.cur')];
    function anim() {
      const t = Date.now() / 1000;
      curs.forEach((c, i) => {
        const x = 170 + Math.cos(t * (0.7 + i * 0.2) + i * 2) * (95 - i * 15), y = 125 + Math.sin(t * (1 + i * 0.3) + i) * 65;
        c.style.left = x + 'px'; c.style.top = y + 'px';
      });
      requestAnimationFrame(anim);
    }
    requestAnimationFrame(anim);
  });

  R.define('matcha-powder-reveal', (stage, meta, k) => {
    stage.style.background = 'linear-gradient(145deg,#ecfccb,#d9f99d)';
    const box = k.h(`<div class="mt-box"><div style="width:180px;height:180px;margin:0 auto 14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#84cc16,#3f6212);display:grid;place-items:center;color:#fff;font-size:22px;font-weight:800;box-shadow:0 20px 40px rgba(63,98,18,.3)" class="disc">MATCHA</div><input type="range" min="0" max="100" value="62" class="sl-range" style="width:260px;accent-color:#4d7c0f"/><div style="font-size:12px;color:#365314;margin-top:6px">拖动进度，揭开抹茶粉末</div></div>`);
    stage.appendChild(box);
    const loop = k.canvasLoop(stage, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const p = val / 100, cx = w / 2, cy = h / 2 - 28;
      for (let i = 0; i < 420; i++) {
        const seed = (i * 73.17) % 100 / 100;
        if (seed < p) {
          const a = i * 2.4 + p * 2, d = 40 + (p - seed) * 220;
          ctx.fillStyle = `rgba(101,163,13,${Math.max(0, 1 - (p - seed) * 1.4)})`;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, 2 + seed * 3, 0, 7); ctx.fill();
        } else {
          const a = i * 2.399, d = Math.sqrt(seed) * 95;
          ctx.fillStyle = '#65a30d';
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8, 2.4, 0, 7); ctx.fill();
        }
      }
    });
    k.onCleanup(loop.stop);
    let val = 62;
    const range = box.querySelector('input');
    range.addEventListener('input', () => { val = +range.value; });
  });

  R.define('ascii-object', (stage, meta, k) => {
    stage.style.background = '#0b0f19';
    let px = 0, py = 0;
    const ramp = ' .:-=+*#%@';
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.fillStyle = '#0b0f19'; ctx.fillRect(0, 0, w, h);
      ctx.font = 'bold 13px monospace'; ctx.textAlign = 'left';
      const cw = 10, ch = 17, cols = Math.floor(w / cw), rows = Math.floor(h / ch);
      const zbuf = new Array(cols * rows).fill(0), out = new Array(cols * rows).fill(' ');
      const A = t * 0.9 + py, B = t * 0.6 + px;
      const R1 = 1.0, R2 = 0.48;
      for (let th = 0; th < 6.283; th += 0.04) for (let ph = 0; ph < 6.283; ph += 0.022) {
        const cx = (R1 + R2 * Math.cos(th)), cy = R2 * Math.sin(th);
        const x = cx * Math.cos(ph), y = cx * Math.sin(ph), z = cy;
        const y1 = y * Math.cos(A) - z * Math.sin(A), z1 = y * Math.sin(A) + z * Math.cos(A);
        const x2 = x * Math.cos(B) + z1 * Math.sin(B), z2 = -x * Math.sin(B) + z1 * Math.cos(B);
        const y3 = y1 * Math.cos(0.5) - z2 * Math.sin(0.5), z3 = y1 * Math.sin(0.5) + z2 * Math.cos(0.5);
        const ooz = 1 / (z3 + 3.4);
        const sx = Math.floor(cols / 2 + (30 * ooz * x2) * (cols / 34)), sy = Math.floor(rows / 2 - (30 * ooz * y3) * (rows / 20));
        if (sx < 0 || sx >= cols || sy < 0 || sy >= rows) continue;
        const idx = sy * cols + sx;
        if (ooz > zbuf[idx]) {
          zbuf[idx] = ooz;
          const lum = Math.max(0, Math.min(1, (z3 + 1.8) / 3.4));
          out[idx] = ramp[Math.floor(lum * 9)];
        }
      }
      ctx.fillStyle = '#67e8f9';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const chx = out[r * cols + c]; if (chx !== ' ') ctx.fillText(chx, 4 + c * cw, 20 + r * ch);
      }
    });
    k.onCleanup(loop.stop);
    loop.cvs.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); px = (e.clientX - r.left - r.width / 2) / 90; py = (e.clientY - r.top - r.height / 2) / 90; });
  });

  R.define('glass-object', (stage, meta, k) => {
    const wrap = k.h('<div style="position:relative;width:240px;height:240px;display:grid;place-items:center"></div>');
    stage.appendChild(wrap);
    stage.style.background = 'linear-gradient(135deg,#fce7f3,#e0e7ff,#cffafe)';
    const ball = k.h(`<div style="width:180px;height:180px;border-radius:50%;background:radial-gradient(circle at 32% 26%, rgba(255,255,255,.95) 0%, rgba(255,255,255,.4) 18%, rgba(139,92,246,.22) 48%, rgba(59,130,246,.35) 72%, rgba(255,255,255,.7) 100%);backdrop-filter:blur(6px);box-shadow:inset -14px -18px 32px rgba(99,102,241,.32), inset 8px 10px 20px rgba(255,255,255,.8), 0 34px 50px rgba(90,90,180,.25);border:1px solid rgba(255,255,255,.85);display:grid;place-items:center;transition:transform .18s ease-out"><div style="width:110px;height:110px;border-radius:50%;border:12px solid rgba(255,255,255,.35)"></div></div>`);
    wrap.appendChild(ball);
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); ball.style.transform = `perspective(600px) rotateY(${(e.clientX - r.left - r.width / 2) / 8}deg) rotateX(${-(e.clientY - r.top - r.height / 2) / 8}deg)`; });
  });

  R.define('particle-object', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle,#1c2140,#080a16)';
    let mode = 0, mx = 0;
    const shapes = [
      Array.from({ length: 900 }, (_, i) => { const u = (i / 900) * 2 - 1, r = Math.sqrt(1 - u * u), a = i * 2.399; return [Math.cos(a) * r, u, Math.sin(a) * r]; }),
      Array.from({ length: 900 }, (_, i) => { const u = i * 0.18, v = i * 1.9; return [(1 + 0.42 * Math.cos(v)) * Math.cos(u), 0.42 * Math.sin(v), (1 + 0.42 * Math.cos(v)) * Math.sin(u)]; }),
      Array.from({ length: 900 }, (_, i) => { const s = 0.85; return [((i * 37) % 11 - 5) / 5 * s, ((i * 53) % 11 - 5) / 5 * s, ((i * 71) % 11 - 5) / 5 * s]; }),
    ];
    const cur = shapes[0].map((p) => p.slice());
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      const R = Math.min(w, h) * 0.28, target = shapes[mode], rot = t * 0.5 + mx;
      for (let i = 0; i < cur.length; i++) {
        for (let j = 0; j < 3; j++) cur[i][j] += (target[i][j] - cur[i][j]) * 0.05;
        const [x, y, z] = cur[i];
        const rx = (x * Math.cos(rot) - z * Math.sin(rot)) * R, rz = (x * Math.sin(rot) + z * Math.cos(rot)) * R;
        ctx.fillStyle = `hsla(${260 + y * 40},90%,72%,.85)`;
        ctx.beginPath(); ctx.arc(w / 2 + rx, h / 2 + y * R, 1.6, 0, 7); ctx.fill();
      }
    });
    k.onCleanup(loop.stop);
    stage.addEventListener('pointermove', (e) => { mx = (e.clientX - stage.getBoundingClientRect().left - stage.clientWidth / 2) / 120; });
    stage.addEventListener('click', () => { mode = (mode + 1) % 3; });
  });

  R.define('liquid-object', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle at 50% 35%,#fff1f2,#ffe4e6)';
    const wrap = k.h('<div style="position:relative;width:250px;height:250px;filter:url(#mb-goo)"></div>');
    stage.appendChild(wrap);
    const cols = ['#fb7185', '#f43f5e', '#fb923c', '#e879f9'];
    const blobs = Array.from({ length: 7 }, (_, i) => {
      const s = i === 0 ? 112 : 62 + (i % 3) * 12;
      const b = k.h(`<div style="position:absolute;width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;left:125px;top:125px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fda4af,${cols[i % cols.length]})"></div>`);
      wrap.appendChild(b); return b;
    });
    let mx = 0, my = 0;
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); mx = e.clientX - r.left - r.width / 2; my = e.clientY - r.top - r.height / 2; });
    (function tick(now) {
      const t = now / 1000;
      blobs.forEach((b, i) => {
        if (i === 0) { b.style.transform = `translate(${mx * 0.35}px,${my * 0.35}px)`; return; }
        const a = t * (1.1 + i * 0.12) + i, rad = 38 + Math.sin(t * 2.3 + i) * 22;
        b.style.transform = `translate(${Math.cos(a) * rad + mx * 0.3}px,${Math.sin(a) * rad + my * 0.3}px)`;
      });
      requestAnimationFrame(tick);
    })(performance.now());
  });

  // ---------------- 文字 ----------------
  R.define('selection-flower', (stage, meta, k) => {
    stage.style.background = 'radial-gradient(circle,#fdf2f8,#f5f3ff)';
    const box = k.h(`<div class="txt-card"><p id="sel-p">选中这段话里的任意几个字，文字周围就会开出一朵小花。试着用鼠标划一下「春天」或者「花开」，也可以点下面的按钮一键演示。</p><button class="mini-btn" style="user-select:none">一键选中演示</button></div>`);
    stage.appendChild(box);
    const p = box.querySelector('#sel-p');
    function bloom() {
      const sel = window.getSelection();
      if (!sel.rangeCount || sel.isCollapsed) return;
      const r = sel.getRangeAt(0).getBoundingClientRect();
      document.querySelectorAll('.sel-flower').forEach((f) => f.remove());
      const fl = k.h(`<svg class="sel-flower" width="96" height="96" viewBox="0 0 100 100" style="left:${r.left + r.width / 2}px;top:${r.top - 6}px"><g>${Array.from({ length: 8 }, (_, i) => `<ellipse cx="50" cy="24" rx="12" ry="20" fill="${i % 2 ? '#f472b6' : '#c084fc'}" opacity=".88" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="12" fill="#fde047"/></g></svg>`);
      document.body.appendChild(fl);
      fl.animate([{ transform: 'translate(-50%,-100%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-100%) scale(1.15)', opacity: 1 }, { transform: 'translate(-50%,-100%) scale(1)', opacity: 1 }], { duration: 600, easing: 'ease-out' });
    }
    document.addEventListener('mouseup', () => setTimeout(bloom, 10));
    document.addEventListener('keyup', (e) => { if (e.shiftKey) bloom(); });
    box.querySelector('button').addEventListener('click', () => {
      const range = document.createRange(); range.setStart(p.firstChild, 24); range.setEnd(p.firstChild, 32);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range); bloom();
    });
  });

  R.define('inline-text-morph', (stage, meta, k) => {
    stage.style.background = 'linear-gradient(135deg,#f8fafc,#eef2ff)';
    const words = ['有温度', '会呼吸', '会跳舞', '很丝滑'];
    let i = 0;
    const box = k.h(`<div class="morph-sentence"><span>让界面</span><span class="morph-slot"><span class="morph-word">${words[0]}</span></span><span>一点点</span></div>`);
    stage.appendChild(box);
    const wordEl = box.querySelector('.morph-word');
    function next() {
      i = (i + 1) % words.length;
      wordEl.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
        wordEl.textContent = words[i];
        wordEl.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
      };
    }
    box.addEventListener('click', next);
    const iv = setInterval(next, 2200); k.onCleanup(() => clearInterval(iv));
  });

  R.define('notes-text-color', (stage, meta, k) => {
    stage.style.background = '#f4f5f9';
    const box = k.h(`<div class="txt-card"><p id="np">选一段文字，下方色板就会给它染上颜色。做笔记的时候重点要足够醒目。</p><div class="swatches" style="display:flex;gap:10px;user-select:none">${[['none', '原色', '#cbd5e1'], ['hl', '荧光黄', '#fde047'], ['pink', '莓果粉', '#f9a8d4'], ['blue', '天空蓝', '#93c5fd'], ['green', '薄荷绿', '#86efac']].map((s) => `<button class="mini-btn" data-c="${s[0]}" style="background:${s[2]};border-radius:50%;width:34px;height:34px;padding:0;font-size:0" title="${s[1]}">.</button>`).join('')}</div><button class="mini-btn accent" style="margin-top:12px;font-size:12px" data-auto>选中并染色</button></div>`);
    stage.appendChild(box);
    const p = box.querySelector('#np');
    function color(c) {
      const sel = window.getSelection();
      if (!sel.rangeCount || sel.isCollapsed || !p.contains(sel.anchorNode)) return;
      const span = document.createElement('span');
      const bg = { hl: '#fde047', pink: '#f9a8d4', blue: '#93c5fd', green: '#86efac', none: 'transparent' }[c];
      span.style.backgroundColor = bg; span.style.borderRadius = '4px'; span.style.padding = '0 3px';
      try { sel.getRangeAt(0).surroundContents(span); } catch (_) {}
      sel.removeAllRanges();
    }
    box.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => color(b.dataset.c)));
    box.querySelector('[data-auto]').addEventListener('click', () => {
      const range = document.createRange(); range.setStart(p.firstChild, 0); range.setEnd(p.firstChild, 7);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range); color('hl');
    });
    setTimeout(() => box.querySelector('[data-auto]').click(), 200);
  });

  // ---------------- 光标 ----------------
  R.define('asciify', (stage, meta, k) => {
    const box = k.h(`<div class="lens-box"><canvas width="360" height="250" style="width:100%;height:100%;display:block"></canvas></div>`);
    stage.appendChild(box);
    const c = box.querySelector('canvas'), ctx = c.getContext('2d');
    let mx = 180, my = 125;
    box.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); mx = (e.clientX - r.left) * (360 / r.width); my = (e.clientY - r.top) * (250 / r.height); });
    function draw(t) {
      ctx.fillStyle = '#0b0f19'; ctx.fillRect(0, 0, 360, 250);
      ctx.font = '10px monospace';
      for (let y = 10; y < 250; y += 10) for (let x = 8; x < 360; x += 7) {
        const d = Math.hypot(x - mx, y - my);
        if (d < 62) {
          const v = (Math.sin(x * 0.05 + t / 500) + Math.cos(y * 0.06 - t / 600) + 2) / 4;
          ctx.fillStyle = `hsl(${200 + v * 100},90%,68%)`;
          ctx.fillText(' .:-=+*#%@'[Math.floor(v * 9)], x, y);
        } else ctx.fillRect(x, y, 1.2, 1.2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx, my, 62, 0, 7); ctx.stroke();
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });

  R.define('frost', (stage, meta, k) => {
    const box = k.h(`<div class="lens-box" style="background:#7c3aed"><img src="${k.artURI('frost-bg2', 'sun', 720, 500)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"/><canvas width="360" height="250" style="position:absolute;inset:0;width:100%;height:100%"></canvas><div style="position:absolute;bottom:10px;width:100%;text-align:center;font-size:11px;color:#475569;pointer-events:none">移动鼠标擦开冰霜玻璃</div></div>`);
    stage.appendChild(box);
    const c = box.querySelector('canvas'), ctx = c.getContext('2d');
    ctx.fillStyle = 'rgba(232,241,255,.92)'; ctx.fillRect(0, 0, 360, 250);
    ctx.globalCompositeOperation = 'destination-out';
    function wipe(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r || 30, 0, 7); ctx.fill(); }
    wipe(140, 120, 40); wipe(182, 112, 42); wipe(218, 130, 36); wipe(170, 142, 34);
    box.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); wipe((e.clientX - r.left) * (360 / r.width), (e.clientY - r.top) * (250 / r.height), 28); });
  });

  R.define('glass', (stage, meta, k) => {
    const bg = k.h(`<div class="lens-box" style="background:#f8fafc;display:flex;flex-wrap:wrap;padding:20px;gap:6px;align-content:space-between"><div style="width:100%;font-size:15px;font-weight:800;color:#1e293b">ModuBox · 光学放大透镜 · 移动鼠标折射细节</div>${Array.from({ length: 40 }, (_, i) => `<div style="width:30px;height:24px;border-radius:6px;background:hsl(${220 + i * 4},70%,${60 + (i % 3) * 10}%);font-size:10px;color:#fff;display:grid;place-items:center">${i}</div>`).join('')}</div>`);
    stage.appendChild(bg);
    const lens = k.h(`<div class="lens-circle" style="backdrop-filter:blur(1px) saturate(1.4) contrast(1.12);-webkit-backdrop-filter:blur(1px) saturate(1.4);background:radial-gradient(circle at 35% 30%, rgba(255,255,255,.55), rgba(255,255,255,.08) 55%, rgba(120,140,255,.2));box-shadow:inset 0 2px 6px rgba(255,255,255,.95), inset 0 -6px 12px rgba(80,100,200,.25), 0 16px 32px rgba(30,40,90,.2);border:1px solid rgba(255,255,255,.9)"></div>`);
    bg.appendChild(lens);
    bg.addEventListener('pointermove', (e) => { const r = bg.getBoundingClientRect(); lens.style.left = (e.clientX - r.left) + 'px'; lens.style.top = (e.clientY - r.top) + 'px'; });
  });

  // ---------------- 数据 / 文件 / 协作 / 滚动 ----------------
  R.define('hammerhead-chart', (stage, meta, k) => {
    stage.style.background = 'linear-gradient(180deg,#f8fafc,#eff6ff)';
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#e2e8f0'; for (let y = 40; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.strokeStyle = '#6366f1'; ctx.lineWidth = 3; ctx.beginPath();
      for (let x = 0; x <= w; x += 8) { const y = h * 0.62 + Math.sin(x * 0.025) * 36 + Math.sin(x * 0.07 + 1) * 14 - x * 0.12; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
      const sx = (t * 60) % (w + 60) - 30, sy = h * 0.62 + Math.sin(sx * 0.025) * 36 + Math.sin(sx * 0.07 + 1) * 14 - sx * 0.12 - 14;
      // hammerhead shark icon on path
      ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(6, -8); ctx.lineTo(-4, -4); ctx.lineTo(-18, -11); ctx.lineTo(-13, 0); ctx.lineTo(-18, 11); ctx.lineTo(-4, 4); ctx.lineTo(6, 8); ctx.closePath(); ctx.fill();
      ctx.fillRect(14, -8, 3, 16); ctx.restore();
      ctx.fillStyle = '#4f46e5'; ctx.font = 'bold 12px sans-serif'; ctx.fillText('追踪价格路径', sx - 30, sy - 24);
    });
    k.onCleanup(loop.stop);
  });

  R.define('glass-folder', (stage, meta, k) => {
    const sc = k.h(`<div class="gf-scene"><div class="gf-back" style="position:absolute;bottom:0;left:25px"></div><div class="gf-doc" style="top:34px;z-index:1;transform:rotate(-3deg)">📄 设计规范.pdf</div><div class="gf-doc" style="top:42px;z-index:1;transform:rotate(2deg)">🎨 组件皮肤.fig</div><div class="gf-back" style="position:absolute;bottom:0;left:25px;z-index:2"></div><div class="gf-front" style="position:absolute;left:25px;right:auto;width:210px;z-index:3">设计资料夹 · 悬停展开</div></div>`);
    // simplify z-order cleanly
    stage.innerHTML = '';
    const clean = k.h(`<div class="gf-scene"><div class="gf-back"></div><div class="gf-doc" style="top:34px;z-index:1">📄 设计规范.pdf</div><div class="gf-doc" style="top:42px;z-index:1">🎨 组件皮肤.fig</div><div class="gf-front" style="position:absolute;left:25px;bottom:0;width:210px;z-index:3">设计资料夹 · 点击展开</div></div>`);
    stage.appendChild(clean);
    clean.querySelector('.gf-back').style.position = 'absolute'; clean.querySelector('.gf-back').style.bottom = '0';
    clean.querySelectorAll('.gf-doc').forEach((d, i) => { d.style.position = 'absolute'; d.style.left = '40px'; d.style.width = '180px'; d.style.zIndex = String(1 + i); });
    const front = clean.querySelector('.gf-front'), docs = clean.querySelectorAll('.gf-doc');
    let open = false;
    function set(v) {
      open = v;
      front.style.transform = v ? 'rotateX(38deg) translateY(10px)' : 'rotateX(0)';
      docs.forEach((d, i) => { d.style.transform = v ? `translateY(${-22 - i * 16}px) rotate(${(i ? 1 : -1) * 6}deg)` : `rotate(${(i ? 1 : -1) * 2}deg)`; d.style.zIndex = v ? '4' : String(i + 1); });
    }
    clean.addEventListener('pointerenter', () => set(true));
    clean.addEventListener('pointerleave', () => set(false));
    clean.addEventListener('click', () => set(!open));
    setTimeout(() => set(true), 300);
  });

  R.define('share-invite', (stage, meta, k) => {
    const card = k.h(`<div class="ci-card"><h4 style="margin:0 0 4px">邀请成员一起协作</h4><p style="margin:0 0 14px;font-size:12px;color:#7a829c">朋友会收到一封带有编辑权限的邮件</p><div style="display:flex;gap:8px"><input class="mini-btn em" style="flex:1;border-radius:12px;text-align:left;cursor:text" placeholder="name@example.com" value="friend@modu.design"/><button class="mini-btn primary send" style="border-radius:12px">邀请</button></div><div class="list" style="margin-top:12px;font-size:12px;color:#555;display:flex;flex-direction:column;gap:6px"></div></div>`);
    stage.appendChild(card);
    const list = card.querySelector('.list'), em = card.querySelector('.em');
    card.querySelector('.send').addEventListener('click', () => {
      const v = em.value.trim(); if (!v) return;
      list.insertAdjacentHTML('beforeend', `<div style="padding:7px 10px;background:#f4f6fb;border-radius:10px;display:flex;justify-content:space-between"><span>${v.replace(/[<>&"]/g, '')}</span><b style="color:#16a34a">已邀请 ✓</b></div>`);
      em.value = '';
    });
  });

  R.define('bouncy-access', (stage, meta, k) => {
    const wrap = k.h(`<div style="position:relative;width:300px;display:flex;justify-content:center"><button class="mini-btn primary go" style="padding:12px 24px;font-size:14px">申请内测访问</button><div class="pnl" style="width:270px;background:#fff;border-radius:22px;padding:18px;box-shadow:0 20px 46px rgba(20,25,50,.18);display:none"><h4 style="margin:0 0 10px">申请访问资格</h4><input class="mini-btn" style="width:100%;border-radius:10px;text-align:left;margin-bottom:10px" placeholder="你的名字"/><button class="mini-btn accent ok" style="width:100%">提交申请</button></div></div>`);
    stage.appendChild(wrap);
    const go = wrap.querySelector('.go'), pnl = wrap.querySelector('.pnl');
    go.addEventListener('click', () => { go.style.display = 'none'; pnl.style.display = 'block'; pnl.animate([{ transform: 'scale(.5,.2)', opacity: 0 }, { transform: 'scale(1.06,.96)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' }); });
    setTimeout(() => go.click(), 80);
    pnl.querySelector('.ok').addEventListener('click', () => { pnl.innerHTML = '<h4 style="margin:0;text-align:center;color:#16a34a">✓ 已加入候补名单</h4>'; setTimeout(() => { pnl.style.display = 'none'; go.style.display = 'inline-flex'; }, 2000); });
  });

  R.define('particle-scroll', (stage, meta, k) => {
    stage.style.background = '#e8ecfa';
    const scroller = k.h(`<div style="width:310px;height:280px;overflow-y:auto;border-radius:22px;background:transparent;border:2px solid rgba(17,23,44,.08);position:relative;z-index:4;scrollbar-width:none;box-shadow:0 20px 44px rgba(20,30,60,.18)"><div style="height:950px;position:relative"></div></div>`);
    stage.appendChild(scroller);
    const loop = k.canvasLoop(stage, (ctx, w, h, t) => {
      const r = scroller.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const clipLeft = r.left - sr.left, clipTop = r.top - sr.top;
      ctx.clearRect(0, 0, w, h);
      ctx.save(); ctx.beginPath(); ctx.rect(clipLeft, clipTop, r.width, r.height); ctx.clip();
      ctx.fillStyle = '#11172c'; ctx.fillRect(clipLeft, clipTop, r.width, r.height);
      const p = scroller.scrollTop / 650;
      for (let i = 0; i < 560; i++) {
        const a = i * 0.05 + p * 4, rad = 24 + (i % 50) * 1.15 + p * 36;
        const x = clipLeft + r.width / 2 + Math.cos(a) * rad * (1 + p * 0.25), y = clipTop + r.height / 2 + 14 + Math.sin(a) * rad * 0.78;
        ctx.fillStyle = `hsla(${245 + p * 70},85%,70%,.88)`; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill();
      }
      ctx.restore();
    });
    k.onCleanup(loop.stop);
    loop.cvs.style.pointerEvents = 'none'; loop.cvs.style.zIndex = '2';
    const tag = k.h('<div style="position:absolute;z-index:5;left:50%;top:18px;transform:translateX(-50%);background:rgba(255,255,255,.9);padding:5px 12px;border-radius:99px;font-size:11px;color:#4338ca;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.2)">↓ 滚动外框里的深色面板试试</div>');
    stage.appendChild(tag);
  });
})(window);
