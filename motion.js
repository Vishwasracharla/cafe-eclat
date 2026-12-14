/* Café Éclat: the menu tabs always work; everything below the reduced-motion check is the scroll show. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  let lenis = null;

  /* ---------- menu tabs (always) ---------- */
  const menu = $('.menu');
  const tabsEl = $('.tabs');
  const panels = $$('.mp');
  if (menu && tabsEl && panels.length) {
    menu.classList.add('has-tabs');
    const btns = panels.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab'; b.setAttribute('role', 'tab'); b.textContent = p.dataset.name;
      b.id = `tab-${i}`; b.setAttribute('aria-controls', `mp-${i}`); b.setAttribute('aria-selected', 'false'); b.tabIndex = -1;
      p.id = `mp-${i}`; p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
      tabsEl.appendChild(b); return b;
    });
    const showTab = (n, animate) => {
      btns.forEach((b, i) => { b.setAttribute('aria-selected', String(i === n)); b.tabIndex = i === n ? 0 : -1; });
      panels.forEach((p, i) => { p.hidden = i !== n; });
      if (animate && window.gsap && !reduce) gsap.fromTo($$('.ml li, .mp__sec h3', panels[n]), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.02, ease: 'power3.out', clearProps: 'transform,opacity' });
      if (window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 60);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => showTab(i, true));
      b.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
        showTab(n, true); btns[n].focus();
      });
    });
    showTab(0, false);
  }

  /* ---------- scroll show ---------- */
  if (reduce || !hasGsap) return;
  const root = document.documentElement;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  const mnav = $('#mnav');
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : $(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: id === '#top' ? 0 : -70, duration: 1.6, force: true });
    }));
    if (mnav) {
      mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
      document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) mnav.open = false; });
    }
  }

  // split headings into words (mask reveal) and the manifesto into dim words
  $$('.split').forEach((h) => {
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
  });
  const mani = $('#mani');
  if (mani) mani.innerHTML = mani.textContent.trim().split(/\s+/).map((w) => `<span class="mw">${w}</span>`).join(' ');
  gsap.set('.split .w > span, .hero__word i, .foot__word i', { y: 0, yPercent: 115 });

  gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  $$('.split').forEach((h) => {
    gsap.to($$('.w > span', h), { yPercent: 0, duration: 1.2, ease: 'power4.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  /* ----- preloader (a burst of rays) then hero intro ----- */
  const small = () => innerWidth < 992;
  const n = { v: 0 };
  const numEl = $('#preN');
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__word i', { yPercent: 0, duration: 1.3, stagger: 0.09 }, 0)
      .fromTo('.hero__café', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 0.3)
      .fromTo('.hero__rays', { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 0.85, duration: 2.2, ease: 'expo.out' }, 0)
      .fromTo('.arch', { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 28px 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 999px 999px 28px 28px)', duration: 1.5, ease: 'expo.out' }, 0.1)
      .fromTo('.arch img', { scale: 1.5 }, { scale: 1.05, duration: 2, ease: 'power3.out' }, 0.1)
      .fromTo('.orb', { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 1.2, stagger: 0.15, ease: 'back.out(1.6)' }, 0.5)
      .fromTo('.badge', { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.8)
      .fromTo(['.hero__sub', '.hero__hint'], { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.9);
    tl.call(() => { $('.arch').style.clipPath = 'none'; });
  };
  const done = () => {
    if (lenis) lenis.start();
    $('.pre').style.display = 'none';
    ScrollTrigger.refresh();
  };
  gsap.fromTo('.pre__rays', { scale: 0.3, rotation: 0 }, { scale: 1, rotation: 90, duration: 3.2, ease: 'power2.out' });
  gsap.fromTo('.pre__logo', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.8)' });
  const pre = gsap.timeline({ onComplete: done });
  pre.to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { numEl.textContent = Math.round(n.v); } })
    .to('.pre__core', { opacity: 0, scale: 1.4, duration: 0.5, ease: 'power2.in' })
    .to('.pre__rays', { opacity: 0, duration: 0.4 }, '<')
    .to('.pre__half--t', { yPercent: -101, duration: 1, ease: 'expo.inOut' }, '>-0.05')
    .to('.pre__half--b', { yPercent: 101, duration: 1, ease: 'expo.inOut' }, '<')
    .call(heroIntro, null, '<0.25');

  /* ----- hero: the arch opens until the cup fills the screen ----- */
  const arch = $('.arch');
  const stage = $('.hero__stage');
  const cover = () => Math.max(innerWidth / arch.offsetWidth, innerHeight / arch.offsetHeight) * 1.04;
  const dy = () => stage.offsetHeight / 2 - (arch.offsetTop + arch.offsetHeight / 2) + 0;
  const hero = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 1 : 1.25)), pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true },
  });
  hero.fromTo('.hero__word i', { yPercent: 0 }, { yPercent: -125, stagger: 0.05, duration: 0.5, immediateRender: false }, 0)
    .fromTo('.hero__café', { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, 0)
    .fromTo('.hero__rays', { rotation: 0, scale: 1 }, { rotation: 70, scale: 1.3, duration: 1, immediateRender: false }, 0)
    .fromTo('.orb--a', { x: 0, y: 0, scale: 1 }, { x: () => -innerWidth * 0.55, y: -90, scale: 0.5, duration: 0.7, immediateRender: false }, 0)
    .fromTo('.orb--b', { x: 0, y: 0, scale: 1 }, { x: () => innerWidth * 0.55, y: -60, scale: 0.5, duration: 0.7, immediateRender: false }, 0)
    .fromTo(['.badge', '.hero__sub', '.hero__hint'], { opacity: 1 }, { opacity: 0, duration: 0.3, immediateRender: false }, 0)
    .to(arch, { scale: cover, y: dy, borderRadius: 0, duration: 1 }, 0.05)
    .to('.arch__veil', { opacity: 1, duration: 0.4 }, 0.6)
    .fromTo('.arch__line', { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4 }, 0.7)
    .to({}, { duration: 0.35 });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const qa = gsap.quickTo('.orb--a', 'xPercent', { duration: 0.8 }), qb = gsap.quickTo('.orb--b', 'xPercent', { duration: 0.8 });
    addEventListener('pointermove', (e) => { const k = e.clientX / innerWidth - 0.5; qa(k * -22); qb(k * 26); });
    const cur = $('.cursor');
    const mx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' }), my = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });
    addEventListener('pointermove', (e) => { mx(e.clientX); my(e.clientY); });
    $$('a, button, summary').forEach((el) => { el.addEventListener('pointerenter', () => cur.classList.add('is-big')); el.addEventListener('pointerleave', () => cur.classList.remove('is-big')); });
    $$('.btn--big, .nav__cta').forEach((b) => {
      const bx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }), by = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.3); by((e.clientY - r.top - r.height / 2) * 0.4); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
    });
  }

  /* ----- ticker: drifts, speeds up with scroll ----- */
  const track = $('.ticker__track');
  let tx = 0, boost = 0;
  ScrollTrigger.create({ onUpdate: (s) => { boost = gsap.utils.clamp(-16, 16, s.getVelocity() / 130); } });
  gsap.ticker.add(() => {
    boost *= 0.92; tx -= 0.8 + Math.abs(boost);
    const half = track.scrollWidth / 2;
    if (tx <= -half) tx += half;
    gsap.set(track, { x: tx });
  });

  /* ----- manifesto ----- */
  gsap.fromTo('.mw', { opacity: 0.14 }, { opacity: 1, ease: 'none', stagger: 0.12, scrollTrigger: { trigger: '.mani__text', start: 'top 82%', end: 'bottom 52%', scrub: true } });

  /* ----- signature 1: three days. A dial fills, the days count up, the list lights in turn ----- */
  const arc = $('.dial__arc'), dialN = $('#dialN');
  const rows = $$('.time__list li');
  const dn = { v: 0 };
  gsap.set(arc, { strokeDashoffset: 553 });
  dialN.textContent = '0';
  gsap.set(rows, { opacity: 0.25, x: -20 });
  gsap.set('.time__ph', { clipPath: 'inset(0 100% 0 0 round 20px)' });
  const timeTl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.time', start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.6), pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
  });
  timeTl.to(arc, { strokeDashoffset: 0, duration: 3 }, 0)
    .to(dn, { v: 3, duration: 3, onUpdate: () => { dialN.textContent = String(Math.round(dn.v)); } }, 0)
    .to('.dial', { rotation: 360, duration: 3 }, 0)
    .to('.dial__n', { rotation: -360, duration: 3 }, 0)
    .to('.time__ph', { clipPath: 'inset(0 0% 0 0 round 20px)', duration: 1.4 }, 0.2);
  rows.forEach((r, i) => timeTl.to(r, { opacity: 1, x: 0, duration: 0.5 }, 0.3 + i * 0.7));
  timeTl.to({}, { duration: 0.4 });

  /* ----- the counter: horizontal reel ----- */
  const reel = $('.reel'), rtrack = $('.reel__track');
  reel.classList.add('is-pinned');
  const dist = () => Math.max(0, rtrack.scrollWidth - innerWidth + 24);
  const panelsEls = $$('.panel');
  const rn = $('#reelN');
  const slide = gsap.to(rtrack, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: { trigger: reel, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: (s) => { rn.textContent = String(Math.min(panelsEls.length, Math.round(s.progress * (panelsEls.length - 1)) + 1)).padStart(2, '0'); } },
  });
  panelsEls.forEach((p) => {
    gsap.fromTo($('img', p), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true } });
    gsap.fromTo(p, { rotation: 2.5, y: 30 }, { rotation: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left 105%', end: 'left 60%', scrub: true } });
  });

  /* ----- signature 2: under the lamp. A pool of light travels over the plates ----- */
  const lstage = $('.lamp__stage'), dark = $('.lamp__dark');
  const dishes = $$('.dish');
  const nameEl = $('#lampName'), priceEl = $('#lampPrice');
  const lamp = { x: 0, y: 0 };
  let manual = 0, active = -1;
  const centers = () => dishes.map((d) => ({ x: d.offsetLeft + d.offsetWidth / 2, y: d.offsetTop + d.offsetHeight / 2 }));
  const paint = () => {
    const w = lstage.offsetWidth, h = lstage.offsetHeight;
    lstage.style.setProperty('--lx', lamp.x + 'px'); lstage.style.setProperty('--lt', lamp.y + 'px');
    lstage.style.setProperty('--lx2', lamp.x + 'px'); lstage.style.setProperty('--lt2', lamp.y + 'px');
    const r = Math.min(w / (small() ? 1.9 : 2.4), 420);
    lstage.style.setProperty('--lr', r + 'px'); lstage.style.setProperty('--lr2', r * 0.9 + 'px');
    const c = centers(); let best = 0, bd = 1e9;
    c.forEach((p, i) => { const dd = (p.x - lamp.x) ** 2 + (p.y - lamp.y) ** 2; if (dd < bd) { bd = dd; best = i; } });
    if (best !== active) {
      active = best; nameEl.textContent = dishes[best].dataset.name; priceEl.textContent = dishes[best].dataset.price;
      dishes.forEach((d, i) => d.classList.toggle('is-lit', i === best));
    }
  };
  const c0 = centers(); lamp.x = c0[0].x; lamp.y = c0[0].y; paint();
  const lampTl = gsap.timeline({
    defaults: { ease: 'power1.inOut' },
    scrollTrigger: { trigger: '.lamp', start: 'top top', end: () => '+=' + Math.round(innerHeight * (small() ? 2.4 : 2.2)), pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
      onRefresh: () => { const c = centers(); if (c[0]) { lamp.x = c[0].x; lamp.y = c[0].y; paint(); } } },
    onUpdate: () => { if (Date.now() - manual > 900) paint(); },
  });
  dishes.forEach((_, i) => {
    if (i === 0) return;
    lampTl.to(lamp, { x: () => centers()[i].x, y: () => centers()[i].y, duration: 1 }).to({}, { duration: 0.25 });
  });
  lampTl.to({}, { duration: 0.2 });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    lstage.addEventListener('pointermove', (e) => {
      const r = lstage.getBoundingClientRect(); manual = Date.now();
      gsap.to(lamp, { x: e.clientX - r.left, y: e.clientY - r.top, duration: 0.35, overwrite: 'auto', onUpdate: paint });
    });
  }
  gsap.from(dishes, { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.lamp', start: 'top 70%' } });

  /* ----- loaves + menu ----- */
  $$('.loaves li').forEach((li) => gsap.from(li, { y: 34, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 94%' } }));
  gsap.from('.nevers li', { scale: 0.6, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'back.out(2)', scrollTrigger: { trigger: '.nevers', start: 'top 92%' } });
  gsap.from('.menu__lead, .tabs', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.menu__lead', start: 'top 90%' } });
  gsap.from($$('.mp:not([hidden]) .ml li'), { y: 24, opacity: 0, duration: 0.8, stagger: 0.03, ease: 'power3.out', scrollTrigger: { trigger: '.panels', start: 'top 85%' } });

  /* ----- visit + footer ----- */
  gsap.from('.visit__col > *, .facts > div', { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 85%' } });
  gsap.to('.foot__word i', { yPercent: 0, duration: 1.3, stagger: 0.08, ease: 'power4.out', scrollTrigger: { trigger: '.foot__word', start: 'top 92%' } });
  gsap.fromTo('.foot__rays', { rotation: 0 }, { rotation: 120, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  const refresh = () => ScrollTrigger.refresh();
  addEventListener('load', refresh);
  $$('img').forEach((i) => { if (!i.complete) i.addEventListener('load', refresh, { once: true }); });
})();
