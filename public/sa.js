/* Anonymous, cookie-free usage counts, the same kind sammartano.science keeps for itself (see its privacy page).
   Sends small events to https://sammartano.science/api/event: the page, the site you came from (its name only), a short
   campaign tag from the link (utm_source or ref, utm_campaign), screen size class, light or dark, time on the page in
   rounded buckets, page speed, and which App Store button or app link was used. No cookies, no storage, no ids.
   Nothing at all when the browser sends Do Not Track or Global Privacy Control. Never throws. */
(function () {
  try {
    var nv = navigator, w = window, d = document, loc = location;
    if (w.__sa || nv.doNotTrack === '1' || w.doNotTrack === '1' || nv.globalPrivacyControl === true) return;
    var URL_ = 'https://sammartano.science/api/event', sent = 0, CAP = 30, path = loc.pathname;
    var APPS = { '6834808276': 'topos', '6841200152': 'geos', '6845228850': 'motion' };
    var SITES = { 'topos.sammartano.science': 'topos', 'geos.sammartano.science': 'geos', 'motion.sammartano.science': 'motion' };
    function theme() { var h = d.documentElement, t = h.getAttribute('data-theme') || ''; if (t === 'dark' || t === 'light') return t;
      if (h.classList.contains('dark')) return 'dark'; if (h.classList.contains('light')) return 'light';
      try { return w.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch (e) { return ''; } }
    function refHost() { try { var u = new URL(d.referrer); return u.host && u.host !== loc.host ? u.host : ''; } catch (e) { return ''; } }
    function tag(k) { try { var v = new URLSearchParams(loc.search).get(k); v = v ? v.toLowerCase() : ''; return /^[a-z0-9._-]{1,30}$/.test(v) ? v : ''; } catch (e) { return ''; } }
    function entry() { try { return !d.referrer || new URL(d.referrer).origin !== loc.origin; } catch (e) { return true; } }
    function send(e, o) {
      try {
        o = o || {}; if (sent >= CAP) return; sent++;
        var b = { e: e, p: path, w: w.innerWidth || 0, t: theme() };
        if (e === 'pageview') { b.r = refHost(); var s = tag('utm_source') || tag('ref'), c = tag('utm_campaign'); if (s) b.s = s; if (c) b.c = c; if (entry()) b.x = 1; }
        if (typeof o.n === 'number' && isFinite(o.n)) b.n = Math.round(o.n);
        if (o.l) b.l = String(o.l).slice(0, 40);
        var body = JSON.stringify(b);
        if (nv.sendBeacon && nv.sendBeacon(URL_, new Blob([body], { type: 'text/plain' }))) return;
        fetch(URL_, { method: 'POST', body: body, keepalive: true, credentials: 'omit', mode: 'cors', headers: { 'content-type': 'text/plain' } }).catch(function () {});
      } catch (e) {}
    }
    w.__sa = send;
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', function () { send('pageview'); }, { once: true }); else send('pageview');

    // engaged after 10 s of visible time; visible seconds (bucketed) and page speed once, when the page is left
    var vis = 0, since = d.visibilityState === 'visible' ? Date.now() : 0, engaged = 0, left = 0, V = {};
    function total() { return vis + (since ? Date.now() - since : 0); }
    function bucket(s) { var B = [3, 5, 10, 20, 30, 60, 120, 180, 300, 600, 900, 1800]; for (var i = 0; i < B.length; i++) if (s <= B[i]) return B[i]; return 1800; }
    (function tick() { if (!engaged && total() >= 10000) { engaged = 1; send('engaged', { n: 10 }); } if (!engaged) setTimeout(tick, 1000); })();
    try { var P = w.PerformanceObserver, T = P && P.supportedEntryTypes || [];
      if (T.indexOf('largest-contentful-paint') >= 0 && d.visibilityState === 'visible') new P(function (l) { var a = l.getEntries(); if (a.length) V.LCP = a[a.length - 1].startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      if (T.indexOf('layout-shift') >= 0) { V.CLS = 0; new P(function (l) { l.getEntries().forEach(function (e) { if (!e.hadRecentInput) V.CLS += e.value; }); }).observe({ type: 'layout-shift', buffered: true }); }
    } catch (e) {}
    function leave() {
      if (since) { vis += Date.now() - since; since = 0; }
      if (left) return; left = 1;
      if (typeof V.LCP === 'number') send('vitals', { l: 'LCP', n: V.LCP }); if (typeof V.CLS === 'number') send('vitals', { l: 'CLS', n: V.CLS * 1000 });
      var s = Math.round(vis / 1000); if (s >= 3) send('time', { n: bucket(s) });
    }
    d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'hidden') leave(); else if (!since) since = Date.now(); });
    w.addEventListener('pagehide', leave);

    // which App Store button (and which app), a sibling app's site, or another site
    d.addEventListener('click', function (ev) {
      try {
        var a = ev.target.closest && ev.target.closest('a[href]'); if (!a || a.host === loc.host || !/^https?:$/.test(a.protocol)) return;
        if (a.hostname === 'apps.apple.com') { var m = a.pathname.match(/id(\d+)/), id = m && APPS[m[1]]; if (id) { send('apps', { l: 'store:' + id + (/platform=mac/.test(a.search) ? ':mac' : '') }); return; } }
        if (SITES[a.hostname]) { send('apps', { l: 'site:' + SITES[a.hostname] }); return; }
        send('outbound', { l: a.hostname.replace(/^www\./, '') });
      } catch (e) {}
    }, true);
  } catch (e) {}
})();
