/* ==========================================================================
   ModuBox · 左侧滑出侧边栏（Sidebar Drawer）
   用法：给 <aside class="msb" data-msb="site"> 即可；触发器写 data-msb-open="site"。
   支持：点击遮罩 / ESC 关闭、焦点陷阱与归还、搜索过滤、分组折叠、
         主题切换（data-msb-theme）、左边缘右滑拉出、?open=1 自动展开。
   ========================================================================== */
(() => {
  'use strict';
  if (window.__moduSidebar) return;

  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  function setup(panel) {
    if (panel.__msb) return panel.__msb;
    const name = panel.dataset.msb || 'default';
    let scrim = panel.dataset.msbScrim ? document.querySelector(panel.dataset.msbScrim) : document.querySelector(`.msb-scrim[data-msb-scrim="${name}"]`);
    if (!scrim) {
      scrim = document.createElement('div');
      scrim.className = 'msb-scrim';
      scrim.dataset.msbScrim = name;
      document.body.appendChild(scrim);
    }

    let open = false;
    let lastFocus = null;
    let timers = [];

    function focusables() {
      return Array.from(panel.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null && !el.closest('[hidden]'));
    }

    function openSidebar() {
      if (open) return;
      open = true;
      lastFocus = document.activeElement;
      panel.classList.add('is-open');
      scrim.classList.add('is-open');
      panel.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('msb-lock');
      document.body.classList.add('msb-lock');
      document.addEventListener('keydown', onKey, true);
      timers.push(setTimeout(() => {
        if (!open) return;
        const target = panel.querySelector('[data-msb-initial-focus]') || panel;
        if (target && target.focus) target.focus({ preventScroll: true });
      }, 120));
      // 只展开时重放错峰入场（重开也能看到）
      panel.dispatchEvent(new CustomEvent('msb:open', { bubbles: true }));
    }

    function closeSidebar(restore = true) {
      if (!open) return;
      open = false;
      panel.classList.remove('is-open');
      scrim.classList.remove('is-open');
      panel.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('msb-lock');
      document.body.classList.remove('msb-lock');
      document.removeEventListener('keydown', onKey, true);
      timers.forEach(clearTimeout); timers = [];
      if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      panel.dispatchEvent(new CustomEvent('msb:close', { bubbles: true }));
    }

    function toggle() { open ? closeSidebar() : openSidebar(); }

    function onKey(event) {
      if (!open) return;
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeSidebar(); return; }
      if (event.key === 'Tab') {
        const list = focusables();
        if (!list.length) { event.preventDefault(); panel.focus({ preventScroll: true }); return; }
        const first = list[0], last = list[list.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === panel || !panel.contains(active))) {
          event.preventDefault(); last.focus({ preventScroll: true });
        } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
          event.preventDefault(); first.focus({ preventScroll: true });
        }
      }
    }

    /* ---- 搜索过滤 ---- */
    const search = panel.querySelector('[data-msb-search]');
    const empty = panel.querySelector('[data-msb-empty]');
    function filter() {
      const q = (search?.value || '').trim().toLowerCase();
      const groups = Array.from(panel.querySelectorAll('.msb-group'));
      let shown = 0;
      groups.forEach((group) => {
        const items = Array.from(group.querySelectorAll('.msb-item'));
        let visible = 0;
        items.forEach((item) => {
          const hit = !q || item.textContent.toLowerCase().includes(q);
          item.classList.toggle('is-hidden', !hit);
          if (hit) visible++;
        });
        group.classList.toggle('is-hidden', visible === 0);
        if (q) {
          if (visible && !group.classList.contains('is-open')) { group.classList.add('is-open'); group.dataset.reopen = '1'; }
          const btn = group.querySelector('.msb-group-btn');
          if (btn) btn.setAttribute('aria-expanded', 'true');
        } else if (group.dataset.reopen === '1') {
          group.classList.remove('is-open'); group.dataset.reopen = '';
          const btn = group.querySelector('.msb-group-btn');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
        if (visible) shown += visible;
      });
      if (empty) empty.hidden = !(q && shown === 0);
    }
    if (search) {
      search.addEventListener('input', filter);
      search.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && search.value) { e.stopPropagation(); search.value = ''; filter(); }
        if (e.key === 'Enter') {
          const firstHit = panel.querySelector('.msb-item:not(.is-hidden) a[href]');
          if (firstHit && (search.value || '').trim()) { e.preventDefault(); firstHit.click(); }
        }
      });
    }

    /* ---- 分组折叠 ---- */
    panel.querySelectorAll('.msb-group-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.closest('.msb-group');
        const next = !group.classList.contains('is-open');
        group.classList.toggle('is-open', next);
        btn.setAttribute('aria-expanded', String(next));
      });
    });

    /* ---- 主题切换 ---- */
    panel.querySelectorAll('[data-msb-theme]').forEach((btn) => {
      const sync = () => {
        const dark = panel.classList.contains('msb-dark');
        btn.setAttribute('aria-pressed', String(dark));
        btn.setAttribute('aria-label', dark ? '切换到浅色' : '切换到深色');
        const label = btn.querySelector('span');
        if (label) label.textContent = dark ? '浅色' : '深色';
      };
      btn.addEventListener('click', () => { panel.classList.toggle('msb-dark'); scrim.classList.toggle('msb-dark'); sync(); });
      sync();
    });

    /* ---- 链接点击后自动收起 ---- */
    panel.querySelectorAll('a[href]').forEach((a) => {
      a.addEventListener('click', () => {
        // 同页锚点：等跳转发生后再关，避免焦点回跳影响滚动
        setTimeout(() => closeSidebar(false), 30);
      });
    });

    /* ---- 全局委托：打开 / 关闭 ---- */
    document.addEventListener('click', (e) => {
      const opener = e.target.closest(`[data-msb-open="${name}"]`);
      if (opener) { e.preventDefault(); toggle(); return; }
      if (e.target.closest(`[data-msb-close="${name}"]`) || e.target.closest('[data-msb-close]')) { e.preventDefault(); closeSidebar(); return; }
      if (e.target === scrim) closeSidebar();
    });
    scrim.addEventListener('click', () => closeSidebar());

    /* ---- 左边缘 24px 内右滑打开 ---- */
    let touchStart = null;
    document.addEventListener('pointerdown', (e) => {
      if (open || e.pointerType === 'mouse') return;
      if (e.clientX <= 24) touchStart = { x: e.clientX, y: e.clientY, id: e.pointerId };
    }, { passive: true });
    document.addEventListener('pointermove', (e) => {
      if (!touchStart || e.pointerId !== touchStart.id) return;
      const dx = e.clientX - touchStart.x, dy = Math.abs(e.clientY - touchStart.y);
      if (dx > 56 && dy < 70) { touchStart = null; openSidebar(); }
    }, { passive: true });
    document.addEventListener('pointerup', () => { touchStart = null; }, { passive: true });
    document.addEventListener('pointercancel', () => { touchStart = null; }, { passive: true });

    const api = { open: openSidebar, close: closeSidebar, toggle, get isOpen() { return open; }, el: panel, scrim };
    panel.__msb = api;
    panel.setAttribute('aria-hidden', 'true');
    panel.addEventListener('transitionend', () => {}, { passive: true });

    // 深链：?open=1 或 data-msb-autoopen
    const params = new URLSearchParams(location.search);
    if (panel.hasAttribute('data-msb-autoopen') || params.get('open') === '1') setTimeout(openSidebar, 260);
    return api;
  }

  function autoInit() {
    document.querySelectorAll('.msb[data-msb]').forEach(setup);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit);
  else autoInit();

  window.__moduSidebar = autoInit;
})();
