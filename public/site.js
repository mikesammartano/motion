// The same file on all six app sites: the theme button, the phone menu, the header's hairline and the one-time rise.
(function () {
  var root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // One button in the header, and one in the phone menu that says what it does in words (data-label).
  [].forEach.call(window.__setTheme ? document.querySelectorAll('[data-theme-toggle]') : [], function (tb) {
    var sync = function () {
      var to = root.classList.contains('dark') ? 'light' : 'dark';
      if (tb.hasAttribute('data-label')) tb.textContent = to === 'light' ? 'Light mode' : 'Dark mode'; else tb.setAttribute('aria-label', 'Switch to ' + to + ' mode');
    };
    sync(); document.addEventListener('themechange', sync);
    tb.addEventListener('click', function () {
      var next = root.classList.contains('dark') ? 'light' : 'dark';
      if (document.startViewTransition && !reduce) document.startViewTransition(function () { window.__setTheme(next); }); else window.__setTheme(next);
    });
  });
  var bar = document.querySelector('.bar'), menu = bar.querySelector('.menu'), main = document.getElementById('main'), foot = document.querySelector('.foot');
  function open(o) { bar.classList.toggle('open', o); menu.setAttribute('aria-expanded', String(o)); menu.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); root.style.overflow = o ? 'hidden' : ''; main.inert = foot.inert = o; }
  menu.addEventListener('click', function () { open(!bar.classList.contains('open')); });
  bar.querySelector('.nav').addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { open(false); menu.focus(); } });
  matchMedia('(min-width: 900px)').addEventListener('change', function (e) { if (e.matches) open(false); });
  function line() { root.classList.toggle('scrolled', scrollY > 8); } addEventListener('scroll', line, { passive: true }); line();
  var parts = [].slice.call(document.querySelectorAll('.rise'));
  if (!('IntersectionObserver' in window) || reduce) parts.forEach(function (p) { p.classList.add('in'); });
  else { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' }); parts.forEach(function (p) { io.observe(p); }); }
})();
