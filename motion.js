/* Eclat motion: Lenis smooth scroll + GSAP ScrollTrigger.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (navm && navm.open) navm.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    const navm = document.getElementById('navm');
    if (navm) navm.addEventListener('toggle', () => (navm.open ? lenis.stop() : lenis.start()));
  }

  const split = (el, cls) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="${cls}">${w}</span>`).join(' ');
  };
  const scrub = (trigger, start, end) => ({ trigger, start, end, scrub: true });

  // hero: headline rises word by word, loaf opens upward, then drifts as you leave
  const h1 = document.querySelector('.hero h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.hero h1 .w > span', { yPercent: 115, duration: 1.2, stagger: 0.08 })
    .from('.hero .frame', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.out' }, 0.1)
    .from('.hero .frame > img', { scale: 1.25, duration: 1.8, ease: 'expo.out' }, 0.1)
    .from(['.hero .lead', '.hero .actions', '.hero__note'], { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.5);
  gsap.to('.hero .frame > img', { yPercent: 8, scale: 1.1, ease: 'none', scrollTrigger: scrub('.hero', 'top top', 'bottom top') });
  gsap.to('.hero__text', { yPercent: -10, opacity: 0.3, ease: 'none', scrollTrigger: scrub('.hero', 'top top', 'bottom top') });

  // breads: heading lifts, loaves slide in one after another
  gsap.from('.breads .head > *', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.breads', start: 'top 75%' } });
  gsap.from('.rail li', { x: 90, opacity: 0, stagger: 0.07, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.rail', start: 'top 85%' } });

  // statement: words light up as you read; the one real number counts up
  const say = document.querySelector('.band .statement');
  split(say, 'word');
  gsap.to('.statement .word', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: scrub('.band', 'top 65%', 'center 40%') });
  gsap.from('.band .statement + p', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.band .statement + p', start: 'top 90%' } });
  gsap.from('.figures > div', { y: 50, opacity: 0, stagger: 0.14, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.figures', start: 'top 88%' } });
  const hundred = [...document.querySelectorAll('.figures dd')].find((d) => /^\d+\+$/.test(d.textContent.trim()));
  if (hundred) {
    const n = parseInt(hundred.textContent, 10);
    const o = { v: 0 };
    gsap.to(o, { v: n, duration: 1.8, ease: 'power2.out', snap: { v: 1 }, scrollTrigger: { trigger: hundred, start: 'top 90%', once: true }, onUpdate: () => { hundred.textContent = o.v + '+'; } });
  }

  // signature scene: the window onto the bench opens to the full frame as you scroll
  const mm = gsap.matchMedia();
  mm.add('(min-width: 60.01rem)', () => {
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.made .photo', start: 'center center', end: '+=90%', pin: true, scrub: 0.8, anticipatePin: 1 },
    })
      .fromTo('.made .frame', { clipPath: 'inset(22% 26% 22% 26%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
      .fromTo('.made .frame > img', { scale: 1.6 }, { scale: 1, duration: 1 }, 0);
  });
  mm.add('(max-width: 60rem)', () => {
    const st = scrub('.made .photo', 'top 90%', 'center 45%');
    gsap.fromTo('.made .frame', { clipPath: 'inset(18% 14% 18% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: st });
    gsap.fromTo('.made .frame > img', { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: st });
  });
  gsap.from('.made__grid h2', { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.made__grid', start: 'top 80%' } });
  gsap.utils.toArray('.nots li').forEach((li) => {
    gsap.from(li, { y: 36, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 90%' } });
  });

  // menu heading
  gsap.from('.menu .head > *', { y: 40, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.menu', start: 'top 75%' } });

  // delivery band and visit
  gsap.from('.field h2, .field .tel, .field__side > *', { y: 50, opacity: 0, stagger: 0.1, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.field', start: 'top 75%' } });
  gsap.to('.visit .frame', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.visit .frame', start: 'top 85%' } });
  gsap.fromTo('.visit .frame > img', { yPercent: -8, scale: 1.2 }, { yPercent: 4, scale: 1.04, ease: 'none', scrollTrigger: scrub('.visit', 'top bottom', 'bottom top') });
  gsap.from('.visit__text > *', { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.visit__text', start: 'top 80%' } });
  gsap.from('.footer__brand .word', { yPercent: 100, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.footer', start: 'top 90%' } });

  // refresh after layout changes
  document.querySelectorAll('[role="tab"]').forEach((t) => t.addEventListener('click', () => setTimeout(() => ScrollTrigger.refresh(), 50)));
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }); });
  addEventListener('load', () => ScrollTrigger.refresh());
})();
