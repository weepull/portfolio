// Shared mock runtime: theme, smooth scroll, cursor, clock, nav, switcher, content renderers.
(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem('vp-theme');
  const forced = root.dataset.forceTheme;
  root.dataset.theme = saved || forced || 'cream';
})();

const VP = {};
VP.mocks = [
  ['index.html', 'Gallery'],
  ['01-rack-focus.html', '01 · Rack Focus'],
  ['02-onion-skin.html', '02 · Onion Skin'],
  ['03-timecode.html', '03 · Timecode'],
  ['04-darkroom.html', '04 · Darkroom'],
  ['05-network.html', '05 · Network'],
];
VP.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
VP.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
VP.lerp = (a, b, t) => a + (b - a) * t;
VP.smooth = (a, b, v) => { const t = VP.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
VP.rand = (seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647)(20260);

VP.toggleTheme = () => {
  const next = document.documentElement.dataset.theme === 'red' ? 'cream' : 'red';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('vp-theme', next);
  window.dispatchEvent(new CustomEvent('vp-theme', { detail: next }));
};
VP.css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

VP.nav = (active = '') => {
  const el = document.createElement('nav');
  el.className = 'nav';
  const links = ['Work', 'About', 'Experience', 'Contact'];
  el.innerHTML = `
    <div class="pills">${links.map((l, i) => `<a class="pill ${l === active || (!active && i === 0) ? 'on' : ''}" href="#${l.toLowerCase()}" data-cursor="go">${l}</a>`).join('')}</div>
    <a class="brand" href="#top"><i>${'<b></b>'.repeat(9)}</i><span>Vipul<small>Parmar</small></span></a>
    <div class="nav-r"><span class="clock">MUM --:--</span><a class="cta" href="#contact" data-cursor="hi">Let’s talk <svg width="38" height="10" viewBox="0 0 38 10"><path d="M0 5h36M32 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></a></div>`;
  document.body.prepend(el);
};

VP.mockbar = () => {
  const file = location.pathname.split('/').pop() || 'index.html';
  const i = Math.max(0, VP.mocks.findIndex(m => m[0] === file));
  const prev = VP.mocks[(i - 1 + VP.mocks.length) % VP.mocks.length];
  const next = VP.mocks[(i + 1) % VP.mocks.length];
  const bar = document.createElement('div');
  bar.className = 'mockbar';
  bar.innerHTML = `<a href="${prev[0]}" title="${prev[1]}">←</a><a href="index.html" class="now">${VP.mocks[i][1]}</a><a href="${next[0]}" title="${next[1]}">→</a><button class="sw" title="Toggle palette (T)"><i></i><i></i> palette</button>`;
  bar.querySelector('button').onclick = VP.toggleTheme;
  document.body.append(bar);
  addEventListener('keydown', e => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 't' || e.key === 'T') VP.toggleTheme();
    if (e.key === 'ArrowRight' && e.altKey) location.href = next[0];
    if (e.key === 'ArrowLeft' && e.altKey) location.href = prev[0];
  });
};

VP.clock = () => {
  const f = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const tick = () => document.querySelectorAll('.clock').forEach(c => (c.textContent = 'Mumbai ' + f.format(new Date())));
  tick(); setInterval(tick, 1000);
};

VP.cursor = () => {
  if (matchMedia('(hover: none)').matches) return;
  document.documentElement.classList.add('has-cursor');
  const dot = document.createElement('div'); dot.className = 'cur';
  const ring = document.createElement('div'); ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
  document.body.append(dot, ring);
  VP.mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  let rx = VP.mouse.x, ry = VP.mouse.y;
  addEventListener('pointermove', e => {
    VP.mouse.x = e.clientX; VP.mouse.y = e.clientY;
    dot.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    const t = e.target.closest && e.target.closest('[data-cursor]');
    ring.classList.toggle('big', !!t);
    ring.firstChild.textContent = t ? t.dataset.cursor : '';
  });
  (function loop() {
    rx += (VP.mouse.x - rx) * 0.18; ry += (VP.mouse.y - ry) * 0.18;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    requestAnimationFrame(loop);
  })();
};

VP.scroll = () => {
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (VP.reduced || !window.Lenis) return;
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  window.__lenis = VP.lenis = lenis;
  if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
  if (window.gsap) { gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  else (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : document.querySelector(id);
    if (target === null) return;
    e.preventDefault();
    lenis.scrollTo(target, { duration: 1.8, easing: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
  }));
};
VP.velocity = () => (VP.lenis ? VP.lenis.velocity : 0);

// Split text nodes into word spans (keeps inline elements like <em>)
VP.splitWords = (el) => {
  const walk = (node) => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(document.createTextNode(part));
          else { const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return el.querySelectorAll('.w');
};
VP.splitChars = (el) => {
  const text = el.textContent; el.textContent = '';
  return [...text].map(ch => { const s = document.createElement('span'); s.className = 'w'; s.textContent = ch === ' ' ? ' ' : ch; el.append(s); return s; });
};

VP.init = (opts = {}) => {
  if (!opts.noNav) VP.nav(opts.active);
  VP.mockbar(); VP.clock(); VP.cursor(); VP.scroll();
};
