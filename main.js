/* Numéro WhatsApp de Clinéo, format international sans + ni espaces (ex. 2126XXXXXXXX).
   Laisser vide pour masquer le bouton WhatsApp. */
const WHATSAPP = '';

(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* WhatsApp */
  if (WHATSAPP) {
    $$('[data-wa]').forEach((a) => {
      a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Bonjour Clinéo, je souhaite parler du site de mon cabinet.')}`;
      a.hidden = false;
    });
  }

  /* Split titles into words */
  $$('[data-split]').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const wi = document.createElement('span'); wi.className = 'wi';
            wi.style.setProperty('--i', i++); wi.textContent = part;
            w.appendChild(wi); frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  });

  /* Manifesto words */
  const scrub = $('[data-scrub]');
  let scrubWords = [];
  if (scrub) {
    scrub.innerHTML = scrub.textContent.trim().split(/\s+/).map((w) => `<span class="sw">${w}</span>`).join(' ');
    scrubWords = $$('.sw', scrub);
  }

  /* Intro then hero */
  const start = () => {
    root.classList.add('is-loaded');
    setTimeout(() => $$('.hero [data-split], .hero [data-reveal]').forEach((el) => el.classList.add('is-in')), reduce ? 0 : 450);
  };
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true })))]),
    new Promise((r) => setTimeout(r, 1400)),
  ]).then(() => setTimeout(start, reduce ? 0 : 700));

  /* Reveal on scroll */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  $$('[data-reveal], [data-split]').forEach((el) => { if (!el.closest('.hero')) io.observe(el); });

  /* Smooth scroll */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (ev) => {
      const id = a.getAttribute('href');
      const target = id === '#top' ? document.body : $(id);
      if (!target) return;
      ev.preventDefault();
      if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: -60 });
      else window.scrollTo({ top: id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - 60, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* FAQ */
  $$('[data-faq] .q').forEach((q) => {
    const btn = $('.q__btn', q);
    btn.addEventListener('click', () => {
      const open = !q.classList.contains('is-open');
      $$('[data-faq] .q.is-open').forEach((o) => { if (o !== q) { o.classList.remove('is-open'); $('.q__btn', o).setAttribute('aria-expanded', 'false'); } });
      q.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Magnetic buttons */
  if (finePointer && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      const span = $('span', el);
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.16}px, ${dy * 0.26}px)`;
        if (span) span.style.transform = `translate(${dx * 0.07}px, ${dy * 0.1}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; if (span) span.style.transform = ''; });
    });
  }

  /* Scroll effects */
  const header = $('[data-header]');
  const mbar = $('[data-mbar]');
  const hero = $('.hero');
  const contact = $('#contact');
  const steps = $('[data-method] .method__steps');
  const parallax = $$('[data-parallax]').map((el) => ({ el, k: parseFloat(el.dataset.parallax) || 0.05 }));
  let lastY = window.scrollY, ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      if (y > lastY + 4 && y > 200) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 200) header.classList.remove('is-hidden');
    }
    if (mbar && hero) {
      const contactVisible = contact && contact.getBoundingClientRect().top < vh;
      mbar.classList.toggle('is-on', y > hero.offsetHeight * 0.6 && !contactVisible);
    }
    lastY = y;
    if (reduce) return;

    parallax.forEach(({ el, k }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.translate = `0 ${(-(r.top + r.height / 2 - vh / 2) * k).toFixed(1)}px`;
    });
    if (scrubWords.length) {
      const r = scrub.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = Math.round(p * scrubWords.length);
      scrubWords.forEach((w, idx) => w.classList.toggle('on', idx < n));
    }
    if (steps) {
      const r = steps.getBoundingClientRect();
      steps.style.setProperty('--p', Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height)).toFixed(3));
    }
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  const yr = $('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
