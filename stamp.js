// Stamps each closed ticket once as it scrolls into view.
// Without JS, or with reduced motion, the stamps are simply already there.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var stamps = document.querySelectorAll('.ticket .stamp');
  if (!stamps.length) return;

  // Stamps already on screen at load stay put; only the ones below the fold get stamped.
  var fold = window.innerHeight;
  var pending = [];
  stamps.forEach(function (s) {
    if (s.getBoundingClientRect().top > fold * 0.9) pending.push(s);
  });
  if (!pending.length) return;

  document.documentElement.classList.add('can-stamp');
  // Only the pending ones start hidden.
  stamps.forEach(function (s) { if (pending.indexOf(s) === -1) s.classList.add('set'); });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var s = e.target;
      s.classList.add('down');
      var t = s.closest('.ticket');
      if (t) t.classList.add('hit');
      io.unobserve(s);
    });
  }, { rootMargin: '0px 0px -30% 0px', threshold: 0.6 });

  pending.forEach(function (s) { io.observe(s); });
})();
