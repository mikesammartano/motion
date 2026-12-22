// Theme: follows the device unless the reader picks light or dark with the header button. The choice is kept in
// localStorage "theme" ("light" or "dark"); picking the device's own theme forgets it. Loaded in <head> before paint,
// so there is no flash. Sets html.dark (demo.js reads it) and html[data-theme].
(function () {
  var KEY = 'theme', root = document.documentElement, m = matchMedia('(prefers-color-scheme: dark)'), pref = 'system';
  root.classList.add('js');
  function read() {
    try {
      var v = localStorage.getItem(KEY);
      if (v !== 'light' && v !== 'dark') {
        var old = localStorage.getItem('ss-theme');
        if (old === 'light' || old === 'dark') { v = old; localStorage.setItem(KEY, v); }
        localStorage.removeItem('ss-theme');
      }
      return v === 'light' || v === 'dark' ? v : 'system';
    } catch (e) { return 'system'; }
  }
  function apply() {
    var dark = pref === 'dark' || (pref === 'system' && m.matches);
    root.classList.toggle('dark', dark); root.dataset.theme = dark ? 'dark' : 'light';
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) metas[i].setAttribute('content', pref === 'system' ? (/dark/.test(metas[i].media) ? '#050506' : '#ffffff') : (dark ? '#050506' : '#ffffff'));
  }
  function changed() { document.dispatchEvent(new Event('themechange')); }
  pref = read(); apply();
  try { m.addEventListener('change', function () { if (pref === 'system') { apply(); changed(); } }); } catch (e) {}
  addEventListener('storage', function (e) { if (e.key === KEY) { pref = read(); apply(); changed(); } });
  window.__setTheme = function (p) {
    pref = p === 'light' || p === 'dark' ? p : 'system'; if (pref === (m.matches ? 'dark' : 'light')) pref = 'system';
    try { if (pref === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, pref); } catch (e) {}
    apply(); changed();
  };
})();
