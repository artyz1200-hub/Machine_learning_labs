/* What the 784 squares mean in each scene. A layout is a pure function of the step and the area. */
(function () {
  "use strict";
  const { $, $$, scene, facts } = DECK, { N, OFF, WARM, mix, hex, clamp, between } = GRID;
  const col = i => i % 28, row = i => i / 28 | 0;
  const gap = u => Math.max(1, Math.round(u / 9));
  const all = f => Array.from({ length: N }, (_, i) => f(i));
  /* A picture on the plain 28 × 28 grid. v: brightness 0 to 255 */
  const picture = (v, a, c) => all(i => ({ x: a.x + col(i) * a.u, y: a.y + row(i) * a.u, s: a.u - gap(a.u), c: mix(OFF, c, v[i] / 255), o: false }));
  const show = (sc, s, o, opt = {}) => {
    const list = sc.layout(s, DECK.area), extra = sc.extra ? sc.extra(s, DECK.area) : null, done = () => { DECK.showLabels(true); opt.done && opt.done(); };
    if (o.animate) GRID.to(list, Object.assign({ unit: DECK.area.u, extra }, opt, { done })); else { GRID.set(list, extra); done(); }
  };

  /* 1. One pixel becomes 784 */
  const one = {
    steps: 2,
    layout(s, a) {
      if (s) return picture(DATA.seven, a, WARM);
      const side = Math.round(Math.min(a.w, a.h) / 18);
      return all(() => ({ x: Math.round((a.w - side) / 2), y: Math.round((a.h - side) / 2), s: side, c: WARM, o: false }));
    },
    enter(s, o) { DECK.labels(); show(one, s, o, { ms: s ? 1700 : 900, wait: s ? i => (27 - row(i)) / 27 : undefined }); }
  };
  scene(1, one);

  /* 3. Noise gathers into a digit. Every square of the noisy picture gets a place in the clean one:
     squares of about the same brightness are paired, near ones first. Both ends are the saved pictures. */
  const teal = hex(facts.denoise.color);
  const pairs = DATA.denoise.map(d => {
    const to = Array(N), dark = i => d.noisy[i] < 40 && d.output[i] < 40, rest = all(i => i).filter(i => !dark(i) || (to[i] = i, false));
    const a = [...rest].sort((p, q) => d.noisy[q] - d.noisy[p]), b = [...rest].sort((p, q) => d.output[q] - d.output[p]);
    for (let k = 0; k < a.length; k += 40) {
      const free = b.slice(k, k + 40);
      for (const i of a.slice(k, k + 40)) {
        let best = 0, len = 1e9;
        free.forEach((j, n) => { const l = Math.abs(col(i) - col(j)) + Math.abs(row(i) - row(j)); if (l < len) { len = l; best = n; } });
        to[i] = free.splice(best, 1)[0];
      }
    }
    return to;
  });
  let digit = 3, mixed = 0;
  const LAST = DATA.denoise.length - 1, shown = s => s === 2 ? LAST : digit;       // step 2 is always about the last digit
  const cleaning = (p, a, n) => {
    const d = DATA.denoise[n], to = pairs[n], start = picture(d.noisy, a, teal), end = picture(d.output, a, teal);
    return start.map((q, i) => between(q, end[to[i]], clamp((p - (i * 37 % N) / N * .4) / .6), a.u));
  };
  const slide = p => { mixed = p; const r = $("#mix"); r.value = Math.round(p * 100); r.style.setProperty("--p", p * 100 + "%"); r.setAttribute("aria-valuetext", p <= 0 ? "Noisy input" : p >= 1 ? "Model output" : "Visual transition"); };
  /* A line around the original digit */
  const around = a => (c, k) => {
    const on = (x, y) => x >= 0 && y >= 0 && x < 28 && y < 28 && DATA.denoise[LAST].clean[y * 28 + x] > 127, t = Math.max(2, Math.round(a.u * k / 9));
    c.fillStyle = "rgb(255,244,224)";
    for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) if (on(x, y)) {
      const X = Math.round((a.x + x * a.u) * k), Y = Math.round((a.y + y * a.u) * k), U = Math.round(a.u * k);
      if (!on(x, y - 1)) c.fillRect(X - t, Y - t, U + t, t);
      if (!on(x, y + 1)) c.fillRect(X - t, Y + U - t, U + t, t);
      if (!on(x - 1, y)) c.fillRect(X - t, Y - t, t, U + t);
      if (!on(x + 1, y)) c.fillRect(X + U - t, Y - t, t, U + t);
    }
  };
  const clean = {
    steps: 3,
    layout(s, a) { return cleaning(s ? 1 : 0, a, shown(s)); },
    extra: (s, a) => s === 2 ? around(a) : null,
    print: [1, 2],
    mark(s) { $$("#digits button").forEach((b, i) => b.setAttribute("aria-pressed", i === shown(s))); },
    enter(s, o) {
      DECK.labels();
      if (o.entering) digit = 3;
      clean.mark(s);
      if (s === 1 && o.animate && o.from === 0) {
        const p0 = mixed < 1 ? mixed : 0;
        return GRID.play(3200, t => { slide(p0 + (1 - p0) * t); GRID.show(cleaning(mixed, DECK.area, digit)); });
      }
      slide(s ? 1 : 0); show(clean, s, o);
    }
  };
  scene(3, clean);
  DATA.denoise.forEach((d, i) => {
    const b = document.createElement("button"), name = "72104149"[i];                    // titles of the same eight digits in the classifier notebook, cell 13
    b.type = "button"; b.textContent = name; b.setAttribute("aria-label", `Test digit ${i + 1}: ${name}`); b.setAttribute("aria-pressed", i === digit);
    b.onclick = () => { GRID.finish(); digit = i; if (DECK.step === 2) return DECK.go(DECK.at, 1, true); clean.mark(DECK.step); const list = cleaning(mixed, DECK.area, i); DECK.calm ? GRID.set(list) : GRID.to(list, { ms: 500, unit: DECK.area.u }); };
    $("#digits").append(b);
  });
  $("#mix").addEventListener("input", e => { GRID.stop(); slide(e.target.value / 100); GRID.set(cleaning(mixed, DECK.area, shown(DECK.step)), clean.extra(DECK.step, DECK.area)); });

  /* 5. Every square is a photo */
  const green = hex(facts.cbir.color), saved = facts.cbir.facts.searches.rows, wrong = facts.cbir.facts.wrong.value;
  const seat = (r, k) => (r * 6 + k) * 131 % N + (r * 6 + k > 5 ? 0 : 58);                                         // where the 30 photos of the saved searches sit in the grid
  const owner = new Map(saved.flatMap((q, r) => DATA.colours[r].map((c, k) => [seat(r, k), [r, k, hex(c)]])));
  let query = 0;
  const places = a => { const far = d => a.x + 6 * a.u + d * 17 * a.u; return { far, top: k => a.y + (k - 1) * 4 * a.u, big: 5 * a.u, small: 3 * a.u }; };
  const search = {
    steps: 3, print: [1, 2],
    layout(s, a) {
      const p = places(a), h = a.u / 2;
      if (s === 2) return all(i => ({ x: a.x + col(i) * a.u, y: a.y + row(i) * a.u, s: a.u - gap(a.u), c: i < wrong ? green : OFF, o: false }));
      if (s === 0) return all(i => { const m = Math.round(a.u * (owner.has(i) ? .06 : .22)); return { x: a.x + col(i) * a.u + m, y: a.y + row(i) * a.u + m, s: a.u - 2 * m, c: owner.has(i) ? owner.get(i)[2] : [58, 56, 51], o: false }; });
      return all(i => {
        const own = owner.get(i);
        if (own && own[0] === query) return own[1] ? { x: Math.round(p.far(saved[query].dist[own[1] - 1])), y: p.top(own[1]), s: p.small, c: own[2], o: false } : { x: a.x, y: a.y + 7 * a.u, s: p.big, c: own[2], o: false };
        return { x: a.x + (i % 56) * h, y: a.y + 21 * a.u + (i / 56 | 0) * h, s: h - Math.max(1, Math.round(h / 6)), c: own ? own[2] : [58, 56, 51], o: false };
      });
    },
    /* thin frames keep dark photos visible, and lines mark the distance */
    extra: (s, a) => s === 2 ? null : s === 0 ? (c, k) => {
      const t = c.lineWidth = Math.max(2, Math.round(a.u * k / 8)); c.strokeStyle = facts.cbir.color;
      saved.forEach((q, r) => { const i = seat(r, 0); c.strokeRect(Math.round((a.x + col(i) * a.u) * k) - t / 2, Math.round((a.y + row(i) * a.u) * k) - t / 2, Math.round(a.u * k) + t / 2, Math.round(a.u * k) + t / 2); });
    } : (c, k) => {
      const p = places(a), q = saved[query];
      c.fillStyle = "rgb(74,71,64)";
      for (const d of [0, .5, 1]) c.fillRect(Math.round(p.far(d) * k), Math.round(a.y * k), Math.max(1, Math.round(k)), Math.round(19 * a.u * k));
      c.lineWidth = Math.max(2, Math.round(a.u * k / 12)); c.strokeStyle = facts.cbir.color;
      const frame = (x, y, w) => c.strokeRect(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(w * k));
      frame(a.x, a.y + 7 * a.u, p.big);
      q.dist.forEach((d, n) => frame(Math.round(p.far(d)), p.top(n + 1), p.small));
    },
    marks(s, a) {
      if (s !== 1) return [];
      const p = places(a), q = saved[query];
      return [[`query: ${q.query}`, a.x, a.y + 12.9 * a.u], ...q.dist.map((d, n) => [`${q.found[n]}  ${d.toFixed(2)}`, p.far(d) - a.u * .5, p.top(n + 1) + p.small / 2, "", "-100%"]), ...[0, .5, 1].map(d => [String(d), p.far(d) + 6, a.y + 19.6 * a.u, "axis"])];
    },
    choose(n) { query = n; $$("#queries button").forEach((b, i) => b.setAttribute("aria-pressed", DECK.step === 1 && i === n)); },
    enter(s, o) { search.choose(query); DECK.labels(search.marks(s, DECK.area)); show(search, s, o, { ms: s === 1 ? 1500 : 1200 }); }
  };
  scene(5, search);
  saved.forEach((q, i) => {
    const b = document.createElement("button"), dot = document.createElement("span"), same = saved.filter(x => x.query === q.query).length > 1;
    dot.className = "dot"; dot.style.background = DATA.colours[i][0]; b.type = "button";
    b.append(dot, q.query + (same ? " " + (saved.slice(0, i + 1).filter(x => x.query === q.query).length) : ""));
    b.onclick = () => { GRID.finish(); query = i; DECK.go(DECK.at, 1, true); };
    $("#queries").append(b);
  });
  $("#screens").textContent = Math.round(facts.cbir.facts.slots.value / N);
})();

/* Scenes 2, 4, 6 to 10 */
(function () {
  "use strict";
  const { $, $$, scene, facts } = DECK, { N, OFF, WARM, mix, hex, steps } = GRID;
  const col = i => i % 28, row = i => i / 28 | 0, gap = u => Math.max(1, Math.round(u / 9));
  const all = f => Array.from({ length: N }, (_, i) => f(i));
  const cell = (i, a, c, o) => ({ x: a.x + col(i) * a.u, y: a.y + row(i) * a.u, s: a.u - gap(a.u), c, o: !!o });
  const val = (p, k) => facts[p].facts[k].value;
  const show = (sc, s, o, opt = {}) => {
    const a = DECK.area, list = sc.layout(s, a), extra = sc.extra ? sc.extra(s, a) : null, done = () => DECK.showLabels(true);
    DECK.labels(sc.marks ? sc.marks(s, a) : []);
    if (o.animate) GRID.to(list, Object.assign({ unit: a.u, extra }, opt, { done })); else { GRID.set(list, extra); done(); }
  };

  /* 2. The model gets numbers. z = 2 shows the middle of the picture, two times larger */
  const yellow = hex(facts.mnist.color), right = Math.round(N * val("mnist", "accuracy") / 100);
  const zoomed = (z, light, a) => {
    const list = all(i => ({ x: a.x + Math.round((col(i) * z - 16 * (z - 1)) * a.u), y: a.y + Math.round((row(i) * z - 14 * (z - 1)) * a.u), s: Math.round(a.u * z) - gap(a.u * z), c: mix(OFF, yellow, light * DATA.seven[i] / 255), o: false }));
    list.clip = { x: a.x, y: a.y, S: a.S }; return list;
  };
  const numbers = (z, a) => (c, k) => {
    const U = a.u * z, f = Math.max(11, Math.floor((U - 2) / 1.91 / 11) * 11);
    c.font = `${f * k}px Departure`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgb(255,244,224)";
    all(i => c.fillText(DATA.seven[i], (a.x + (col(i) * z - 16 * (z - 1) + z / 2) * a.u - gap(U) / 2) * k, (a.y + (row(i) * z - 14 * (z - 1) + z / 2) * a.u) * k));
  };
  const see = {
    steps: 3, print: [1, 2],
    layout: (s, a) => s === 0 ? zoomed(2, 0, a) : all(i => cell(i, a, s === 1 ? mix(OFF, yellow, DATA.seven[i] / 255) : i < right ? yellow : OFF)),
    extra: (s, a) => s ? null : numbers(2, a),
    enter(s, o) {
      if (s === 1 && o.animate && o.from === 0) {
        DECK.labels();
        const a = DECK.area;
        return GRID.play(1800, t => { if (t >= 1) return GRID.show(see.layout(1, a)); const z = 2 - steps(t, 8), q = steps(t, 4); GRID.show(zoomed(z, q, a), t < .5 ? numbers(z, a) : null); });
      }
      show(see, s, o);
    }
  };
  scene(2, see);

  /* 4. Nothing to show yet: outlines only */
  const pink = mix([12, 12, 11], hex(facts.fashion.color), .8);
  const empty = { layout: (s, a) => all(i => cell(i, a, pink, true)), enter(s, o) { show(empty, s, o); } };
  scene(4, empty);

  /* 6. Squares become letters, then mistakes */
  const LETTERS = {
    I: "1 1 1 1 1 1 1", L: "1000 1000 1000 1000 1000 1000 1111", O: "0110 1001 1001 1001 1001 1001 0110", V: "1001 1001 1001 1001 1001 0110 0110",
    E: "1111 1000 1000 1110 1000 1000 1111", D: "1110 1001 1001 1001 1001 1001 1110", T: "11111 00100 00100 00100 00100 00100 00100", H: "1001 1001 1001 1111 1001 1001 1001",
    S: "0111 1000 1000 0110 0001 0001 1110", M: "10001 11011 10101 10101 10001 10001 10001", "!": "1 1 1 1 1 0 1", " ": "0 0 0 0 0 0 0"
  };
  const words = new Set();
  const lines = val("sentiment", "sample").toUpperCase().replace(" THIS ", "\nTHIS\n").split("\n");
  lines.forEach((line, n) => { let x = 0; for (const l of line) { const g = LETTERS[l].split(" "); g.forEach((r, y) => [...r].forEach((b, k) => { if (b === "1") words.add((1 + n * 9 + y) * 28 + x + k); })); x += g[0].length + 1; } });
  const orange = hex(facts.sentiment.color), sides = [["RoBERTa", "roberta_wrong", 0, .55], ["Qwen", "qwen_wrong", 16, 1]];
  const block = new Map();
  for (const [, k, x, light] of sides) { const n = val("sentiment", k), w = Math.round(Math.sqrt(n)); for (let i = 0; i < n; i++) block.set((22 - (i / w | 0)) * 28 + x + i % w, light); }
  const read = {
    steps: 3, print: [1, 2],
    layout: (s, a) => all(i => cell(i, a, s === 0 ? (words.has(i) ? orange : OFF) : block.has(i) ? mix(OFF, orange, block.get(i)) : OFF)),
    marks: (s, a) => s === 0 ? [] : sides.map(([name, k, x]) => { const n = val("sentiment", k); return [`${name}: ${n}`, a.x + x * a.u, a.y + (22 - Math.sqrt(n)) * a.u, "tagged"]; }),
    enter(s, o) { show(read, s, o); }
  };
  scene(6, read);

  /* 7. A race. One lane has 8 rows of 28 squares, one square is one answer */
  const blue = hex(facts.llm.color), LANE = 224, SPEED = 8;
  const runners = [["T5-small", "t5_s"], ["Qwen2.5-0.5B", "qwen_s"], ["TinyLlama-1.1B", "llama_s"]].map(([name, k]) => ({ name, sec: val("llm", k) }));
  const total = runners[0].sec * LANE, trap = facts.llm.facts.trap;
  const pitch = a => Math.floor(a.S / 31);
  const lanes = (lit, a) => all(i => {
    const lane = i / LANE | 0, k = i % LANE, u = pitch(a), h = u / 2;
    if (lane > 2) { const j = i - 3 * LANE; return { x: a.x + Math.round(j % 56 * h), y: a.y + Math.round((60 + (j / 56 | 0)) * h), s: Math.max(1, Math.floor(h) - 1), c: OFF, o: false }; }
    return { x: a.x + (k / 8 | 0) * u, y: a.y + (2 + lane * 10 + k % 8) * u, s: u - gap(u), c: k < lit[lane] ? blue : OFF, o: false };
  });
  const done = t => runners.map(r => Math.floor(t * total / r.sec + 1e-6));
  const race = {
    steps: 3, print: [1, 2],
    layout: (s, a) => lanes(s === 0 ? [0, 0, 0] : s === 1 ? done(1) : runners.map(r => trap.correct.includes(r.name) ? LANE : 0), a),
    marks: (s, a) => runners.flatMap((r, n) => {
      const u = pitch(a), y = a.y + (n * 10 + .9) * u, ok = trap.correct.includes(r.name), t = trap.answers[r.name];
      if (s < 2) return [[r.name + (s ? `: ${r.sec.toFixed(2)} s per answer, ${done(1)[n]} answers` : ""), a.x, y]];
      return [[`${r.name}: ${ok ? "right, it said" : "wrong, it said"}`, a.x, y], [`“${t}”`, a.x + u, a.y + (n * 10 + 6) * u, "tagged quote"]];
    }),
    enter(s, o) {
      if (s === 1 && o.animate && o.from === 0) {
        const a = DECK.area; DECK.labels(race.marks(0, a)); DECK.showLabels(true);
        return GRID.play(total / SPEED * 1000, t => GRID.show(lanes(done(t), a)), () => { DECK.labels(race.marks(1, a)); DECK.showLabels(true); });
      }
      show(race, s, o);
    }
  };
  scene(7, race);
  $(".race").textContent = Math.round(total);

  /* 8 and 9. Six blocks of 10 × 13 squares, and 4 squares between them */
  const keys = Object.keys(facts), short = { mnist: "Digits", denoise: "Denoise", fashion: "Clothes", cbir: "Search", sentiment: "Reviews", llm: "Answers" };
  const inside = (x, y, x0, y0, w, h) => x >= x0 && y >= y0 && x < x0 + w && y < y0 + h;
  const icon = {                                                             // brightness of the square x, y in each block
    mnist: (x, y) => inside(x, y, 2, 2, 6, 2) || (y > 3 && y < 11 && x >= 6 - (y - 4 >> 1) && x <= 7 - (y - 4 >> 1)) ? 1 : 0,
    denoise: (x, y) => { const ring = inside(x, y, 2, 2, 6, 9) && !inside(x, y, 4, 4, 2, 5); return x > 4 ? +ring : (x * 73 + y * 151 + x * y * 31) % 7 < (ring ? 6 : 2) ? .8 : 0; },
    fashion: () => null,
    cbir: (x, y) => inside(x, y, 1, 5, 3, 3) ? 1 : y % 2 === 0 && y > 1 && y < 11 && x === [6, 7, 8, 8, 8][y / 2 - 1] ? .8 : 0,
    sentiment: (x, y) => inside(x, y, 0, 5, 5, 5) ? .55 : inside(x, y, 6, 6, 4, 4) ? 1 : 0,
    llm: (x, y) => [[2, 1], [6, 5], [10, 10]].some(([r, w]) => (y === r || y === r - 1) && x < w) ? 1 : 0
  };
  const spot = (n, a) => { const p = Math.floor(a.S / 32); return { p, x: a.x + (n % 3) * 11 * p, y: a.y + (n / 3 | 0) * 16 * p, w: 10 * p, h: 13 * p }; };
  const six = paint => a => all(i => {
    const n = i / 130 | 0;
    if (n > 5) { const k = i - 780, r = spot(k > 1 ? 3 : 0, a); return { x: r.x + (10 + 11 * (k % 2)) * r.p + Math.round(r.p / 4), y: r.y + 6 * r.p + Math.round(r.p / 4), s: Math.floor(r.p / 2), c: WARM, o: false }; }
    const x = i % 130 % 10, y = i % 130 / 10 | 0, r = spot(n, a);
    return Object.assign({ x: r.x + x * r.p, y: r.y + y * r.p, s: r.p - gap(r.p) }, paint(keys[n], x, y));
  });
  const names = (a, text) => keys.map((k, n) => { const r = spot(n, a); return [text(k), r.x, r.y + r.h + r.p]; });
  let chosen = 0;
  const map = {
    layout: (s, a) => six((k, x, y) => { const v = icon[k](x, y), c = hex(facts[k].color); return v === null ? { c: mix([12, 12, 11], c, .8), o: true } : { c: mix(mix(OFF, c, .12), c, v), o: false }; })(a),
    extra: (s, a) => (c, k) => { const r = spot(chosen, a), t = Math.max(2, Math.round(3 * k)); c.strokeStyle = "rgb(255,244,224)"; c.lineWidth = t; c.strokeRect(Math.round((r.x - 5) * k), Math.round((r.y - 5) * k), Math.round((r.w + 8) * k), Math.round((r.h + 8) * k)); },
    marks: (s, a) => names(a, k => short[k]),
    choose(n) {
      chosen = n;
      $$("article").forEach(e => e.classList.toggle("on", e.dataset.card === keys[n]));
      $$("#spots button").forEach((b, i) => b.setAttribute("aria-pressed", i === n));
    },
    enter(s, o) {
      map.choose(chosen);
      $$("#spots button").forEach((b, n) => { const r = spot(n, DECK.area); Object.assign(b.style, { left: r.x + "px", top: r.y + "px", width: r.w + "px", height: r.h + 1.8 * r.p + "px" }); });
      show(map, s, o);
    }
  };
  scene(8, map);
  keys.forEach((k, n) => {
    const card = $(`[data-card=${k}]`), link = document.createElement("a"), p = document.createElement("p"), b = document.createElement("button");
    card.style.setProperty("--hue", facts[k].color); $("h3", card).textContent = facts[k].name; $(".ask", card).textContent = facts[k].question;
    link.href = `${DATA.facts.repo.url}/tree/main/${facts[k].link}`; link.textContent = "Open the folder"; link.target = "_blank"; link.rel = "noopener"; p.append(link); card.append(p);
    b.type = "button"; b.setAttribute("aria-label", facts[k].name); b.style.background = "none";
    b.onclick = () => { GRID.finish(); map.choose(n); GRID.set(map.layout(0, DECK.area), map.extra(0, DECK.area)); };
    $("#spots").append(b);
  });

  const word = { measured: "measured", preliminary: "first try", "not started": "not started" };
  const honest = {
    layout: (s, a) => six(k => { const c = hex(facts[k].color), st = facts[k].status; return st === "measured" ? { c, o: false } : { c: mix([12, 12, 11], c, st === "preliminary" ? .85 : .6), o: true }; })(a),
    marks: (s, a) => names(a, k => word[facts[k].status]),
    enter(s, o) { show(honest, s, o); }
  };
  scene(9, honest);

  /* 10. The light parts of a QR code are squares. Squares that are left over, and a few new cells, make the light frame */
  const size = DATA.qr.length, side = size + 8, dark = (x, y) => x >= 4 && y >= 4 && x < size + 4 && y < size + 4 && DATA.qr[y - 4][x - 4] === "1";
  const light = [], frame = [];
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (!dark(x, y)) (x >= 4 && y >= 4 && x < size + 4 && y < size + 4 ? light : frame).push([x, y]);
  const seats = light.concat(frame);
  const code = a => { const p = Math.floor(a.S / side); return { p, x: a.x + Math.floor((a.S - p * side) / 2), y: a.y + Math.floor((a.S - p * side) / 2) }; };
  const end = {
    steps: 2,
    layout: (s, a) => { const q = code(a); return all(i => ({ x: q.x + seats[i][0] * q.p, y: q.y + seats[i][1] * q.p, s: q.p, c: WARM, o: false })); },
    extra: (s, a) => (c, k) => { const q = code(a), at = v => Math.round(v * k); c.fillStyle = "rgb(255,244,224)"; for (const [x, y] of seats) c.fillRect(at(q.x + x * q.p), at(q.y + y * q.p), at(q.x + (x + 1) * q.p) - at(q.x + x * q.p), at(q.y + (y + 1) * q.p) - at(q.y + y * q.p)); },
    enter(s, o) { show(end, s, o, { ms: 1600 }); }
  };
  scene(10, end);
  const repo = $(".repo"); repo.href = DATA.facts.repo.url; repo.textContent = DATA.facts.repo.url.replace("https://", "");
  $("#author").textContent = DATA.facts.repo.author;
  for (const [k, v] of Object.entries(DATA.facts.credits)) { const t = document.createElement("dt"), d = document.createElement("dd"); t.textContent = k; d.textContent = " " + v; $("#credits").append(t, d); }
})();
