(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();
  if (!reduced && hasIO) root.classList.add('motion');

  /* ---------- Nav + scroll progress ---------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.getElementById('nav-links');
  const bar = document.querySelector('.progress');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', scrollY > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
    links.classList.toggle('is-open', !open);
  });
  links.addEventListener('click', (e) => {
    if (e.target.closest('a') && links.classList.contains('is-open')) toggle.click();
  });

  if (hasIO) {
    const navLinks = [...links.querySelectorAll('a[href^="#"]')];
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('is-active', a.hash === '#' + en.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => { const s = document.querySelector(a.hash); if (s) spy.observe(s); });
  }

  /* ---------- Cursor-aware buttons and glowing cards ---------- */
  if (fine) {
    document.querySelectorAll('.btn').forEach((b) => {
      b.addEventListener('pointerenter', (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', e.clientX - r.left + 'px');
        b.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    });
    document.querySelectorAll('.glow').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--gx', e.clientX - r.left + 'px');
        c.style.setProperty('--gy', e.clientY - r.top + 'px');
      }, { passive: true });
    });
  }

  /* ---------- Copy email ---------- */
  const toast = document.querySelector('.toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  };
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {
        const ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        ta.remove();
      }
      const label = btn.querySelector('[data-copy-label]');
      if (ok) {
        const before = label.textContent;
        label.textContent = 'Copied';
        showToast('Email address copied');
        document.dispatchEvent(new CustomEvent('px:burst', { detail: { el: btn } }));
        setTimeout(() => { label.textContent = before; }, 2000);
      } else {
        showToast('Copy failed. The address is ' + text);
      }
    });
  });

  /* ---------- Screenshot lightbox (native <dialog>) ---------- */
  const box = document.querySelector('.lightbox');
  if (box && box.showModal) {
    const img = box.querySelector('img');
    const cap = box.querySelector('.lightbox__cap');
    let set = [], i = 0;
    const show = () => { const el = set[i]; img.src = el.src; img.alt = el.alt; cap.textContent = el.alt + (set.length > 1 ? `  ·  ${i + 1} / ${set.length}` : ''); };
    const step = (d) => { i = (i + d + set.length) % set.length; show(); };
    document.querySelectorAll('[data-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        set = [...document.querySelectorAll(`[data-lightbox="${btn.dataset.lightbox}"]`)]
          .sort((a, b) => a.dataset.index - b.dataset.index).map((b) => b.querySelector('img'));
        i = +btn.dataset.index;
        box.classList.toggle('is-single', set.length < 2);
        show();
        box.showModal();
      });
    });
    box.querySelector('.lightbox__prev').addEventListener('click', () => step(-1));
    box.querySelector('.lightbox__next').addEventListener('click', () => step(1));
    box.querySelector('.lightbox__close').addEventListener('click', () => box.close());
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  /* ---------- Reveal on scroll + counters ---------- */
  if (!reduced && hasIO) {
    const els = document.querySelectorAll('.head, .case, .tile, .steps li, .skills div, .about__intro, .contact .wrap > *, .numbers');
    els.forEach((el) => {
      el.classList.add('reveal');
      const sibs = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 80 + 'ms';
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        en.target.addEventListener('transitionend', () => { en.target.style.transitionDelay = ''; }, { once: true });
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((el) => io.observe(el));

    const fmt = new Intl.NumberFormat('en-US');
    const counters = document.querySelectorAll('[data-count]');
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        const el = en.target, end = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now(), dur = 1400;
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
          el.textContent = fmt.format(Math.round(end * e)) + (k === 1 ? suf : '');
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => cio.observe(c));
  }

  /* ---------- The pixel skull ----------
     Every pixel of the 32×32 logo is its own block on a spring. They fly in on
     load, scatter away from the cursor and snap back home. */
  const cv = document.querySelector('.altar__skull');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const src = new Image();
  src.src = 'assets/skull-px.png';
  src.onload = () => {
    const N = 32;
    const off = document.createElement('canvas');
    off.width = off.height = N;
    const octx = off.getContext('2d');
    octx.drawImage(src, 0, 0, N, N);
    const data = octx.getImageData(0, 0, N, N).data;

    let size = 0, cell = 0, dpr = 1;
    const blocks = [];
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const k = (y * N + x) * 4;
        if (data[k + 3] < 10) continue;
        const r = data[k], g = data[k + 1], b = data[k + 2];
        const ang = Math.random() * Math.PI * 2, d = 18 + Math.random() * 30;
        blocks.push({ hx: x, hy: y, x: reduced ? x : x + Math.cos(ang) * d, y: reduced ? y : y + Math.sin(ang) * d, vx: 0, vy: 0, r, g, b, bright: r + g + b > 400, ph: Math.random() * 6.28 });
      }
    }

    const fit = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      size = r.width;
      cv.width = cv.height = Math.round(size * dpr);
      cell = (size * dpr) / (N + 8);   // 4 cells of margin each side so blocks can fly out
    };
    fit();
    addEventListener('resize', fit);

    const ptr = { x: -999, y: -999, on: false };
    const host = document.querySelector('.altar');
    host.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * (N + 8) - 4;
      ptr.y = ((e.clientY - r.top) / r.height) * (N + 8) - 4;
      ptr.on = true;
    }, { passive: true });
    host.addEventListener('pointerleave', () => { ptr.on = false; ptr.x = ptr.y = -999; });

    const draw = (t) => {
      const time = t / 1000;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const R = 6.5;
      for (const p of blocks) {
        // gentle breathing so it never looks frozen
        const bx = p.hx + Math.sin(time * 1.6 + p.hy * 0.25) * 0.08;
        const by = p.hy + Math.cos(time * 1.3 + p.hx * 0.2) * 0.08;
        let fx = (bx - p.x) * 0.06, fy = (by - p.y) * 0.06;
        if (ptr.on) {
          const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy) || 0.001;
          if (d < R) { const f = (1 - d / R) * 1.4; fx += (dx / d) * f; fy += (dy / d) * f; }
        }
        p.vx = (p.vx + fx) * 0.82; p.vy = (p.vy + fy) * 0.82;
        p.x += p.vx; p.y += p.vy;

        const off = Math.min(1, Math.hypot(p.x - p.hx, p.y - p.hy) / 4);
        // displaced blocks heat up toward the brand red
        const r = p.r + (255 - p.r) * off, g = p.g + (70 - p.g) * off, b = p.b + (50 - p.b) * off;
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        const s = cell * (1 - off * 0.25);
        ctx.fillRect(Math.round((p.x + 4) * cell + (cell - s) / 2), Math.round((p.y + 4) * cell + (cell - s) / 2), Math.ceil(s), Math.ceil(s));
      }
    };

    draw(0);
    if (reduced) return;
    let raf = 0, running = false;
    const loop = (t) => { draw(t); raf = requestAnimationFrame(loop); };
    const start = () => { if (!running) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    if (hasIO) new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop())).observe(cv);
    else start();
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  };
})();
