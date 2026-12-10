// Theme toggle, phone menu and reveal on scroll.
(function () {
  var bar = document.querySelector('header.bar');
  var theme = document.querySelector('.theme');
  function label() { if (theme) theme.setAttribute('aria-label', document.documentElement.classList.contains('dark') ? 'Use light theme' : 'Use dark theme'); }
  if (theme) { label(); theme.addEventListener('click', function () { window.__toggleTheme(); label(); }); }
  var menu = document.querySelector('.menu');
  if (menu && bar) {
    function setOpen(open) { bar.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close menu' : 'Menu'); }
    menu.addEventListener('click', function () { setOpen(!bar.classList.contains('open')); });
    bar.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('open')) { setOpen(false); menu.focus(); } });
  }
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { items.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
