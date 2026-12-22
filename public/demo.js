// Motion Lab: a ball to throw on the landing page, in the app's own terms: the path coloured from slow to fast, dots at equal
// times, arrows for velocity, and a speed graph that moves the ball when it is dragged. Real units and g = 9.8 m/s2, no air
// drag. The hoop is 3.05 m up and 4.6 m away, a free throw. It is a drawing, not a video; the app measures real video.
(() => {
  const $ = (id) => document.getElementById(id), cv = $('court'), gc = $('graph'); if (!cv) return;
  const c = cv.getContext('2d'), g = gc.getContext('2d');
  const G = 9.8, BR = 0.12, X0 = 0, Y0 = 2.1, HX = 4.6, HY = 3.05, RR = 0.23, BX = HX + RR + 0.15, DT = 1 / 480, REC = 8; // one saved frame every 8 steps: 60 a second
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const angle = $('angle'), speed = $('speed'), time = $('time');
  let track = [], vmax = 1, t = 0, playing = false, view = 'path', aim = null, scored = false, visible = true, then = 0, dirty = true;

  // the flight: gravity, the floor, the backboard and the two edges of the rim
  function throwBall() {
    const a = +angle.value * Math.PI / 180, v = +speed.value; let x = X0, y = Y0, vx = v * Math.cos(a), vy = v * Math.sin(a), hits = 0; track = []; scored = false;
    for (let i = 0; i < 480 * 4; i++) {
      if (i % REC === 0) track.push({ x, y, vx, vy, s: Math.hypot(vx, vy) });
      const py = y; vy -= G * DT; x += vx * DT; y += vy * DT;
      if (y < BR && vy < 0) { if (++hits > 1) break; y = BR; vy = -vy * 0.72; vx *= 0.85; }
      if (x + BR > BX && x < BX && y > 2.9 && y < 3.98 && vx > 0) { x = BX - BR; vx = -vx * 0.6; }
      for (const ex of [HX - RR, HX + RR]) { const dx = x - ex, dy = y - HY, d = Math.hypot(dx, dy); if (d < BR && d > 0) { const nx = dx / d, ny = dy / d, vn = vx * nx + vy * ny; x = ex + nx * BR; y = HY + ny * BR; if (vn < 0) { vx -= 1.6 * vn * nx; vy -= 1.6 * vn * ny; } } }
      if (py >= HY && y < HY && Math.abs(x - HX) < RR) { scored = true; vx *= 0.12; vy *= 0.6; } // through the ring: the net takes most of its speed
      if (x > 7.5 || x < -2) break;
    }
    vmax = Math.max(...track.map((p) => p.s)); time.max = String(dur().toFixed(2)); dirty = true;
  }
  const dur = () => (track.length - 1) / 60;
  const at = (s) => { const f = Math.min(track.length - 1, Math.max(0, s * 60)), i = Math.floor(f), k = f - i, a = track[i], b = track[Math.min(track.length - 1, i + 1)], m = (n) => a[n] + (b[n] - a[n]) * k; return { x: m('x'), y: m('y'), vx: m('vx'), vy: m('vy'), s: m('s') }; };
  // slow to fast: the app's blue, green, yellow, orange, red
  const RAMP = [[10, 98, 255], [38, 178, 214], [64, 200, 100], [255, 214, 10], [255, 149, 0], [255, 59, 48]];
  const hue = (s) => { const f = Math.min(0.9999, Math.max(0, (s - vmax * 0.3) / (vmax * 0.7))) * 5, i = Math.floor(f), k = f - i; return `rgb(${RAMP[i].map((v, j) => Math.round(v + (RAMP[i + 1][j] - v) * k)).join()})`; };
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  function fit(el, ctx) { const d = Math.min(devicePixelRatio || 1, 2), w = el.clientWidth, h = el.clientHeight; if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); } ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h); return [w, h]; }

  let S = 1, OX = 0, OY = 0, TOP = 4.9; const X = (x) => OX + x * S, Y = (y) => OY - y * S;
  function drawCourt() {
    const [w, h] = fit(cv, c), ink = css('--ink'), soft = css('--ink-3'), line = css('--line-2');
    if (!aim) TOP = Math.max(4.9, ...track.map((p) => p.y + 0.4)); // a high throw makes the court smaller, so the ball stays in view
    S = Math.min(w / 6.9, h / (TOP + 0.45)); OX = (w - 5.6 * S) / 2 + 0.35 * S; OY = h - Math.max(30, 0.42 * S);
    c.lineCap = 'round'; c.lineJoin = 'round';
    // height marks, so the picture can be read as a measurement
    c.font = '500 11px Inter, sans-serif'; c.textBaseline = 'middle';
    for (let m = 1; m <= Math.max(4, TOP - 0.6); m++) { c.strokeStyle = line; c.globalAlpha = 0.5; c.lineWidth = 1; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(40, Y(m)); c.lineTo(w - 16, Y(m)); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; c.fillStyle = soft; c.fillText(m + ' m', 14, Y(m)); }
    c.strokeStyle = line; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(w, Y(0)); c.stroke();
    // post, board, rim and net
    c.strokeStyle = soft; c.lineWidth = Math.max(3, 0.07 * S); c.beginPath(); c.moveTo(X(BX + 0.55), Y(0)); c.lineTo(X(BX + 0.55), Y(3)); c.lineTo(X(BX + 0.05), Y(3.35)); c.stroke();
    c.strokeStyle = ink; c.lineWidth = Math.max(3, 0.05 * S); c.beginPath(); c.moveTo(X(BX + 0.02), Y(2.9)); c.lineTo(X(BX + 0.02), Y(3.98)); c.stroke();
    c.strokeStyle = soft; c.lineWidth = 1; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(X(HX - RR + i * RR / 2), Y(HY)); c.lineTo(X(HX - RR * 0.55 + i * RR * 0.275), Y(HY - 0.42)); c.stroke(); }
    c.strokeStyle = '#ff6b2c'; c.lineWidth = Math.max(3, 0.045 * S); c.beginPath(); c.moveTo(X(HX - RR), Y(HY)); c.lineTo(X(BX), Y(HY)); c.stroke();
    if (aim) { // the arrow being pulled: its direction and length are the throw
      const a = +angle.value * Math.PI / 180, l = +speed.value * 0.16, ex = X(X0 + Math.cos(a) * l), ey = Y(Y0 + Math.sin(a) * l); arrow(X(X0), Y(Y0), ex, ey, css('--blue'), 3);
      c.fillStyle = ink; c.font = '600 13px Inter, sans-serif'; c.fillText(speed.value + ' m/s at ' + angle.value + '°', Math.min(ex + 14, w - 130), ey - 8);
    } else {
      const n = Math.floor(t * 60 + 1e-6), full = playing ? n : track.length - 1;
      if (view === 'path') { for (let i = 1; i <= full; i++) { const a = track[i - 1], b = track[i]; c.globalAlpha = i <= n ? 1 : 0.28; c.lineCap = i <= n ? 'round' : 'butt'; c.strokeStyle = hue(b.s); c.lineWidth = Math.max(4, 0.085 * S); c.beginPath(); c.moveTo(X(a.x), Y(a.y)); c.lineTo(X(b.x), Y(b.y)); c.stroke(); } }
      else for (let i = 0; i <= full; i += 6) { const p = track[i]; c.globalAlpha = i <= n ? 1 : 0.22; if (view === 'arrows') arrow(X(p.x), Y(p.y), X(p.x + p.vx * 0.07), Y(p.y + p.vy * 0.07), hue(p.s), 2.5); c.fillStyle = hue(p.s); c.beginPath(); c.arc(X(p.x), Y(p.y), view === 'dots' ? 5 : 3.5, 0, 7); c.fill(); }
      c.globalAlpha = 1; c.lineCap = 'round';
    }
    const p = aim ? { x: X0, y: Y0 } : at(t), r = Math.max(9, BR * S), bx = X(p.x), by = Y(p.y), gr = c.createRadialGradient(bx - r * 0.35, by - r * 0.4, r * 0.1, bx, by, r);
    gr.addColorStop(0, '#ffb072'); gr.addColorStop(0.55, '#e8732c'); gr.addColorStop(1, '#a5430f'); c.fillStyle = gr; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill();
    c.strokeStyle = 'rgb(60 20 0 / 0.55)'; c.lineWidth = 1.2; c.save(); c.beginPath(); c.arc(bx, by, r, 0, 7); c.clip(); c.translate(bx, by); c.rotate(p.x * 1.6); c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.moveTo(r * 1.35 + r, 0); c.arc(r * 1.35, 0, r, 0, 7); c.moveTo(-r * 1.35 + r, 0); c.arc(-r * 1.35, 0, r, 0, 7); c.stroke(); c.restore();
    if (!playing && !aim) { c.strokeStyle = css('--blue'); c.lineWidth = 2.5; c.beginPath(); c.arc(bx, by, r + 6, 0, 7); c.stroke(); }
  }
  function arrow(x0, y0, x1, y1, col, lw) { const a = Math.atan2(y1 - y0, x1 - x0), k = 5 + lw * 1.6; c.strokeStyle = c.fillStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(a) * k * 0.7, y1 - Math.sin(a) * k * 0.7); c.stroke(); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - k * Math.cos(a - 0.45), y1 - k * Math.sin(a - 0.45)); c.lineTo(x1 - k * Math.cos(a + 0.45), y1 - k * Math.sin(a + 0.45)); c.fill(); }

  const PL = 30, PR = 10, PT = 12, PB = 22;
  function drawGraph() {
    const [w, h] = fit(gc, g), soft = css('--ink-3'), line = css('--line-2'), top = Math.ceil(vmax / 2) * 2, gx = (s) => PL + s / dur() * (w - PL - PR), gy = (v) => h - PB - v / top * (h - PT - PB), n = Math.floor(t * 60 + 1e-6);
    g.font = '500 11px Inter, sans-serif'; g.textBaseline = 'middle'; g.lineCap = 'round';
    for (let v = 0; v <= top; v += top > 8 ? 4 : 2) { g.strokeStyle = line; g.globalAlpha = 0.6; g.lineWidth = 1; g.beginPath(); g.moveTo(PL, gy(v)); g.lineTo(w - PR, gy(v)); g.stroke(); g.globalAlpha = 1; g.fillStyle = soft; g.textAlign = 'right'; g.fillText(v, PL - 8, gy(v)); }
    g.textAlign = 'center'; for (let s = 0; s <= dur(); s += 0.5) g.fillText(s.toFixed(1), gx(s), h - 9);
    if (aim) return;
    for (let i = 1; i < track.length; i++) { g.globalAlpha = i <= n ? 1 : playing ? 0 : 0.28; g.strokeStyle = hue(track[i].s); g.lineWidth = 3; g.lineCap = i <= n ? 'round' : 'butt'; g.beginPath(); g.moveTo(gx((i - 1) / 60), gy(track[i - 1].s)); g.lineTo(gx(i / 60), gy(track[i].s)); g.stroke(); }
    g.globalAlpha = 1; const p = at(t); g.strokeStyle = css('--ink'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(gx(t), PT - 4); g.lineTo(gx(t), h - PB); g.stroke();
    g.fillStyle = hue(p.s); g.beginPath(); g.arc(gx(t), gy(p.s), 6, 0, 7); g.fill(); g.strokeStyle = css('--card'); g.lineWidth = 2; g.stroke();
  }
  function say() {
    const p = at(t), prev = at(Math.max(0, t - 0.05)); time.value = String(t.toFixed(2)); time.setAttribute('aria-valuetext', t.toFixed(2) + ' seconds, ' + p.s.toFixed(1) + ' meters per second');
    $('rTime').textContent = t.toFixed(2) + ' s'; $('rSpeed').textContent = p.s.toFixed(1) + ' m/s'; $('rHeight').textContent = p.y.toFixed(2) + ' m';
    // the app's "What happened here?": one plain line for this moment
    let what = p.vy > 0.6 ? 'Going up, and slowing down.' : p.vy < -0.6 ? 'Falling, and speeding up.' : 'The highest point. It is slowest here.';
    if (prev.vy < -1 && p.vy > 0) what = 'A bounce. It loses some speed.'; else if (t >= dur() - 0.01) what = scored ? 'In! Drag the graph to go back through it.' : 'Missed. Drag from the ball to throw again.';
    $('what').textContent = aim ? 'Let go to throw.' : what;
  }
  function draw() { drawCourt(); drawGraph(); say(); dirty = false; }
  const go = () => { throwBall(); if (reduce) { t = dur(); playing = false; } else { t = 0; playing = true; } $('hint').classList.add('gone'); dirty = true; };
  function label() { $('angleV').textContent = angle.value + '°'; $('speedV').textContent = (+speed.value).toFixed(1) + ' m/s'; }

  $('throw').addEventListener('click', go);
  document.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { view = b.dataset.view; document.querySelectorAll('[data-view]').forEach((o) => o.setAttribute('aria-pressed', String(o === b))); dirty = true; }));
  [angle, speed].forEach((r) => { r.addEventListener('input', () => { aim = aim || 'slider'; label(); dirty = true; }); r.addEventListener('change', () => { aim = null; go(); }); });
  time.addEventListener('input', () => { playing = false; t = Math.min(dur(), +time.value); dirty = true; });
  // pull from the ball: the arrow points where it will go
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - OX) / S, (OY - (e.clientY - r.top)) / S]; };
  const pull = (e) => { const [x, y] = pos(e), dx = x - X0, dy = y - Y0, d = Math.hypot(dx, dy); if (d < 0.15) return; angle.value = String(Math.round(Math.min(80, Math.max(20, Math.atan2(dy, Math.max(0.01, dx)) * 180 / Math.PI)))); speed.value = String(Math.min(10, Math.max(4, d / 0.16)).toFixed(1)); label(); dirty = true; };
  cv.addEventListener('pointerdown', (e) => { const [x, y] = pos(e); if (Math.hypot(x - X0, y - Y0) > (e.pointerType === 'mouse' ? 3 : 1.2)) return; aim = 'pull'; playing = false; try { cv.setPointerCapture(e.pointerId); } catch {} pull(e); dirty = true; });
  cv.addEventListener('pointermove', (e) => { if (aim === 'pull') pull(e); });
  cv.addEventListener('pointerup', () => { if (aim === 'pull') { aim = null; go(); } });
  cv.addEventListener('pointercancel', () => { if (aim === 'pull') { aim = null; dirty = true; } });
  cv.addEventListener('touchstart', (e) => { const p = e.touches[0], [x, y] = pos(p); if (Math.hypot(x - X0, y - Y0) <= 1.2) e.preventDefault(); }, { passive: false }); // near the ball a drag aims; anywhere else it scrolls the page

  function frame(now) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - then) / 1000 || 0); then = now; if (!visible) return;
    if (playing) { t += dt; if (t >= dur()) { t = dur(); playing = false; } dirty = true; }
    if (dirty) draw();
  }
  let seen = false;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible && !seen && !reduce) { seen = true; t = 0; playing = true; } }, { threshold: 0.2 }).observe(cv);
  new ResizeObserver(() => { dirty = true; }).observe(cv);
  document.addEventListener('themechange', () => { dirty = true; });
  if (document.fonts) document.fonts.ready.then(() => { dirty = true; });
  label(); throwBall(); if (reduce) t = 0.62; requestAnimationFrame(frame);
})();
