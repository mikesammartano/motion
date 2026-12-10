// Runs in <head> before paint. Follows the device theme unless a choice is saved in localStorage "theme" ("light" or "dark").
(function () {
  var root = document.documentElement, m = window.matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { var v = localStorage.getItem('theme'); return v === 'light' || v === 'dark' ? v : null; } catch (e) { return null; } }
  function apply() { var t = saved() || (m.matches ? 'dark' : 'light'); root.classList.toggle('dark', t === 'dark'); root.classList.toggle('light', t === 'light'); }
  root.classList.add('js'); apply();
  try { m.addEventListener('change', apply); } catch (e) {}
  window.__toggleTheme = function () {
    var next = root.classList.contains('dark') ? 'light' : 'dark';
    try { localStorage.setItem('theme', next); } catch (e) {}
    apply(); return next;
  };
})();
