// Scroll drives the page. One rAF per scroll frame writes a few CSS variables.
// With reduced motion, nothing moves: the page reads top to bottom and the numbers are final.
(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const meter = document.getElementById('meter');
  const meterBox = meter.parentElement;

  if (!reduced) root.classList.add('fx');

  // thesis: split into words; screen readers get the sentence once
  const words = document.querySelector('.words');
  const HOT = new Set(['product', 'process,', 'scales']);
  if (!reduced) {
    const text = words.textContent.trim();
    words.innerHTML = `<span class="sr">${text}</span><span aria-hidden="true">${text.split(/\s+/).map(w => `<span class="w${HOT.has(w) ? ' hot' : ''}">${w}</span>`).join(' ')}</span>`;
  }
  const W = $('.w', words);
  const say = document.querySelector('.say');

  // story: vertical scroll walks the track sideways
  const story = document.querySelector('.story');
  const track = story.querySelector('.track');
  const road = story.querySelector('.road');
  let extra = 0;
  const layout = () => {
    if (reduced) return;
    extra = Math.max(0, track.scrollWidth - innerWidth);
    story.style.height = `${innerHeight + extra}px`;
  };

  const cards = $('.card');
  const fixes = $('.fixes li');
  const table = document.querySelector('.table');

  // numbers count up the first time their card lands
  const fmt = (v, to) => to >= 1000 ? Math.round(v).toLocaleString('en-US') : (to < 10 && v % 1 ? v.toFixed(1) : String(Math.round(v)));
  const nums = $('.num[data-to]');
  if (!reduced && 'IntersectionObserver' in window) {
    nums.forEach(n => {
      n.dataset.final = n.textContent;
      const from = +(n.dataset.from || 0), to = +n.dataset.to;
      n.textContent = (n.dataset.pre || '') + fmt(from, to) + (n.dataset.suf || '');
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const n = e.target, from = +(n.dataset.from || 0), to = +n.dataset.to, t0 = performance.now(), dur = 1100;
      const step = t => {
        const p = clamp((t - t0) / dur), ease = 1 - Math.pow(1 - p, 3);
        n.textContent = p < 1 ? (n.dataset.pre || '') + fmt(from + (to - from) * ease, to) + (n.dataset.suf || '') : n.dataset.final;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: .5 });
    nums.forEach(n => io.observe(n));
  }

  let lastSp = 0, walkTimer;
  const frame = () => {
    ticking = false;
    const vh = innerHeight, y = scrollY;
    const max = root.scrollHeight - vh;
    const pct = Math.round(clamp(y / max) * 100);
    meter.textContent = pct;
    meterBox.classList.toggle('full', pct >= 100);
    if (reduced) return;

    root.style.setProperty('--h', clamp(y / (vh * .9)).toFixed(3));

    // thesis
    const sr = say.getBoundingClientRect();
    const sp = clamp(-sr.top / (sr.height - vh) * 1.15);
    const lit = Math.round(sp * W.length);
    W.forEach((w, i) => w.classList.toggle('on', i < lit));

    // story
    const tr = story.getBoundingClientRect();
    const p = extra ? clamp(-tr.top / extra) : 0;
    track.style.transform = `translate3d(${-p * extra}px,0,0)`;
    road.style.setProperty('--sp', p.toFixed(4));
    if (Math.abs(p - lastSp) > .0005) {
      story.classList.add('walking');
      clearTimeout(walkTimer);
      walkTimer = setTimeout(() => story.classList.remove('walking'), 140);
    }
    lastSp = p;

    // deck: a card shrinks back as the next one slides over it
    for (let i = 0; i < cards.length - 1; i++) {
      const a = cards[i].getBoundingClientRect(), b = cards[i + 1].getBoundingClientRect();
      cards[i].style.setProperty('--cov', clamp(1 - (b.top - a.top) / a.height).toFixed(3));
    }

    // broken: struck out on the way past
    fixes.forEach(li => {
      const r = li.getBoundingClientRect();
      li.style.setProperty('--k', clamp((vh * .78 - r.top) / (vh * .38)).toFixed(3));
    });

    // photos straighten
    const t = table.getBoundingClientRect();
    table.style.setProperty('--k', clamp((vh * .92 - t.top) / (vh * .6)).toFixed(3));
  };

  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { layout(); onScroll(); });
  layout();
  frame();
  document.fonts?.ready.then(() => { layout(); frame(); });
  addEventListener('load', () => { layout(); frame(); });
})();

// stories: any [data-tale] opens its <dialog>; Esc, the × and a click outside close it
(() => {
  let opener = null;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tale]');
    if (b) {
      const d = document.getElementById(b.dataset.tale);
      if (d && d.showModal) { opener = b; d.showModal(); }
      return;
    }
    const d = e.target.closest('dialog.tale');
    if (e.target.closest('.tale-x') || (d && e.target === d && !inside(d, e))) d?.close();
  });
  const inside = (d, e) => { const r = d.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; };
  document.querySelectorAll('dialog.tale').forEach(d => d.addEventListener('close', () => { opener?.focus({ preventScroll: true }); opener = null; }));
})();
