/* The 784 squares. One canvas, one array, and no other place that draws them.
   A layout is a list of 784 squares { x, y, s, c, o }: left, top, side in CSS px, colour [r, g, b], outline or not. */
(function () {
  "use strict";
  const N = 784, DARK = [12, 12, 11], OFF = [34, 33, 30], WARM = [255, 244, 224];
  const canvas = document.getElementById("grid"), ctx = canvas.getContext("2d", { alpha: false });
  const mix = (a, b, t) => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const clamp = v => Math.max(0, Math.min(1, v));
  const steps = (t, n) => Math.floor(t * n + 1e-6) / n;                    // the display has no in-between values
  let now = null, run = null, over = null, W = 0, H = 0, dpr = 1;

  function size() {
    dpr = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  }
  function paint(c2, list, k, extra) {
    const w = c2.canvas.width, h = c2.canvas.height;
    c2.fillStyle = "rgb(12,12,11)"; c2.fillRect(0, 0, w, h); c2.save();
    if (list.clip) { const r = list.clip; c2.beginPath(); c2.rect(Math.round(r.x * k), Math.round(r.y * k), Math.round(r.S * k), Math.round(r.S * k)); c2.clip(); }
    for (const bright of [false, true]) for (const q of list) {              // lit squares fly above the dark ones
      if ((q.c[0] + q.c[1] + q.c[2] > 130) !== bright) continue;
      const x = Math.round(q.x * k), y = Math.round(q.y * k), s = Math.max(1, Math.round(q.s * k));
      const col = `rgb(${q.c[0] | 0},${q.c[1] | 0},${q.c[2] | 0})`;
      if (q.o) { const t = Math.max(1, Math.round(s / 12)); c2.strokeStyle = col; c2.lineWidth = t; c2.strokeRect(x + t / 2, y + t / 2, s - t, s - t); }
      else { c2.fillStyle = col; c2.fillRect(x, y, s, s); }
    }
    if (extra) extra(c2, k);
    c2.restore();
  }
  const draw = () => paint(ctx, now, dpr, over);

  /* A square goes along the grid: first sideways, then up or down, cell by cell. */
  function between(a, b, t, unit) {
    if (t <= 0) return a;
    if (t >= 1) return b;
    const dx = b.x - a.x, dy = b.y - a.y, whole = Math.abs(dx) + Math.abs(dy) || 1, share = Math.abs(dx) / whole;
    const px = share ? clamp(t / share) : 1, py = share < 1 ? clamp((t - share) / (1 - share)) : 0;
    const snap = (d, p) => p >= 1 ? d : Math.trunc(d * p / unit) * unit, q = steps(t, 6);
    return { x: a.x + snap(dx, px), y: a.y + snap(dy, py), s: a.s + (b.s - a.s) * steps(clamp(t * 3), 6), c: mix(a.c, b.c, q), o: t < .5 ? a.o : b.o };
  }

  window.GRID = {
    N, DARK, OFF, WARM, mix, hex, clamp, steps, between, size, paint,
    clock: () => performance.now(),                                          // the tests replace it to look at the middle of a move
    get now() { return now; }, get busy() { return !!run; },
    /* Draw this at once */
    set(list, extra) { GRID.stop(); now = list; over = extra || null; draw(); },
    /* Move there. wait(i) from 0 to 1 says which squares start late. */
    to(list, { ms = 1100, unit = 16, wait = i => (i % 28 + (i / 28 | 0)) / 54, extra = null, done } = {}) {
      GRID.stop();
      const from = now, t0 = GRID.clock(), late = .45; over = null;
      const end = () => { cancelAnimationFrame(run.raf); run = null; now = list; over = extra; draw(); done && done(); };
      const tick = () => {
        const t = (GRID.clock() - t0) / ms;
        if (t >= 1) return end();
        now = list.map((b, i) => between(from[i], b, clamp((t - wait(i) * late) / (1 - late)), unit)); now.clip = from.clip || list.clip;
        draw(); run.raf = requestAnimationFrame(tick);
      };
      run = { raf: 0, end }; tick();
    },
    /* Any other timed change of the squares */
    play(ms, frame, done) {
      GRID.stop();
      const t0 = GRID.clock();
      const end = () => { cancelAnimationFrame(run.raf); run = null; frame(1); done && done(); };
      const tick = () => { const t = (GRID.clock() - t0) / ms; if (t >= 1) return end(); frame(Math.max(0, t)); run.raf = requestAnimationFrame(tick); };
      run = { raf: 0, end }; tick();
    },
    show(list, extra) { now = list; over = extra || null; draw(); },         // for frames inside play()
    finish() { if (run) run.end(); },
    stop() { if (run) { cancelAnimationFrame(run.raf); run = null; } }
  };
})();
