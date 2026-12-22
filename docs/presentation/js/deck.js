/* Scenes, steps, keys, swipes, notes, overview, print. No libraries. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const scenes = [], calm = matchMedia("(prefers-reduced-motion: reduce)");
  let at = -1, step = 0;

  /* The square area for the 784 squares, and the text beside it or below it */
  function area(w, h) {
    const tall = h > w;
    let u, x, y, tx, ty, tw, th;
    if (tall) {
      u = Math.max(8, Math.floor(Math.min((w - 40) / 28, h * .4 / 28))); x = Math.round((w - 28 * u) / 2); y = 20;
      tx = Math.min(x, 24); ty = y + 28 * u + 22; tw = w - 2 * tx; th = h - ty - 52;
    } else {
      u = Math.floor(Math.min((h - 100) / 28, w * .5 / 28)); x = Math.round(w * .045); y = Math.round((h - 28 * u) / 2) - 8;
      tx = x + 28 * u + Math.round(w * .045); ty = y; tw = w - tx - Math.round(w * .04); th = 28 * u;
    }
    return { u, x, y, S: 28 * u, w, h, tall, tx, ty, tw, th };
  }
  function fit() {
    GRID.size();
    const a = D.area = area(innerWidth, innerHeight), st = document.documentElement.style;
    st.setProperty("--tx", a.tx + "px"); st.setProperty("--ty", a.ty + "px"); st.setProperty("--tw", a.tw + "px"); st.setProperty("--th", a.th + "px"); st.setProperty("--gx", a.x - 6 + "px"); st.setProperty("--gs", a.S + "px");
  }

  const D = window.DECK = {
    $, $$, scenes, area: null, facts: DATA.facts.projects,
    get at() { return at; }, get step() { return step; }, get now() { return scenes[at]; }, get calm() { return calm.matches; },
    scene(id, def) { scenes.push(Object.assign({ id, el: $("#s" + id), steps: 1, enter() {}, leave() {} }, def)); },
    fact: key => { const [p, f] = key.split("."); return D.facts[p].facts[f].value; },
    text(key) {
      const [k, f] = key.split("|"), v = D.fact(k);
      if (typeof v === "string") return v;
      return f && f[0] === "%" ? v.toFixed(+f[1]) + "%" : f ? v.toFixed(+f) : v.toLocaleString("en-US");
    },
    /* Labels that belong to squares: [text, x, y, class, align] */
    labels(list) {
      $("#labels").replaceChildren(...(list || []).map(([t, x, y, c, ax]) => { const s = document.createElement("span"); s.textContent = t; s.className = c || ""; s.style.left = x + "px"; s.style.top = y + "px"; s.style.setProperty("--ax", ax || "0"); return s; }));
    },
    showLabels(on) { $("#labels").classList.toggle("on", on); },

    go(i, s, animate) {
      if (i < 0 || i >= scenes.length) return;
      const next = scenes[i], old = scenes[at], entering = next !== old;
      GRID.finish();
      if (old && entering) { old.leave(); old.el.classList.remove("on"); }
      const from = entering ? -1 : step;
      at = i; step = Math.max(0, Math.min(next.steps - 1, s));
      parts(next.el, step);
      next.el.classList.add("on");
      const p = next.el.dataset.project;
      document.documentElement.style.setProperty("--hue", p ? D.facts[p].color : "var(--warm)");
      D.showLabels(false);
      next.enter(step, { animate: animate && !calm.matches && !!GRID.now, entering, from });
      $$("#progress a").forEach((a, k) => { a.classList.toggle("done", k < i); k === i ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current"); });
      const hash = `#${next.id}` + (next.steps > 1 ? `.${step}` : "");
      if (location.hash !== hash) history.replaceState(null, "", hash);
      $("#live").textContent = $$("h1, h2", next.el).filter(e => !e.classList.contains("off")).map(e => e.textContent).join(" ");
      notes();
    },
    next() {
      if (GRID.busy) return GRID.finish();
      if (step < scenes[at].steps - 1) D.go(at, step + 1, true); else if (at < scenes.length - 1) D.go(at + 1, 0, true);
    },
    prev() {
      GRID.finish();
      if (step > 0) D.go(at, step - 1, true); else if (at > 0) D.go(at - 1, scenes[at - 1].steps - 1, true);
    },
    fromHash() {                                                             // #5 is the finished scene, #5.0 its first step
      const m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash), i = m ? scenes.findIndex(s => s.id === +m[1]) : -1;
      if (i < 0) return D.go(0, 0, false);
      D.go(i, m[2] ? +m[2] : scenes[i].steps - 1, false);
    },
    async start() {
      $$("[data-n]").forEach(e => { e.textContent = D.text(e.dataset.n); });
      for (const s of scenes) {
        const p = s.el.dataset.project;
        if (p) $(".kick", s.el).textContent = D.facts[p].folder;
      }
      await document.fonts.ready;
      scenes.sort((a, b) => a.id - b.id);
      fit();
      scenes.forEach((s, i) => {
        const name = s.el.getAttribute("aria-label"), a = document.createElement("a"), b = document.createElement("button"), c = document.createElement("canvas");
        a.href = "#" + s.id; a.setAttribute("aria-label", `Scene ${s.id}: ${name}`); a.onclick = e => { e.preventDefault(); D.go(i, 0, true); };
        $("#progress").append(a);
        b.type = "button"; b.append(c, `${s.id}. ${name}`); b.onclick = () => { sheet(); D.go(i, 0, true); };
        $("#overview").append(b);
      });
      addEventListener("hashchange", D.fromHash);
      let wait = 0;
      addEventListener("resize", () => { cancelAnimationFrame(wait); wait = requestAnimationFrame(() => { if (!D.printing) { GRID.finish(); fit(); D.go(at, step, false); } }); });
      keys(); pointer(); printing(); D.fromHash();
      D.ready = true;
    }
  };
  const parts = (el, s) => $$("[data-step]", el).forEach(e => e.classList.toggle("off", !e.dataset.step.split(" ").includes(String(s))));

  function sheet(id) {
    for (const s of $$(".sheet")) s.hidden = s.id !== id || !s.hidden;
    const open = $(".sheet:not([hidden])");
    if (open && open.id === "overview") {
      $$("button", open).forEach((b, i) => { const c = $("canvas", b), a = area(640, 640); c.width = c.height = 320; const o = { u: 11, x: 6, y: 6, S: 308, w: 320, h: 320 }; GRID.paint(c.getContext("2d", { alpha: false }), scenes[i].layout(scenes[i].steps - 1, Object.assign(a, o)), 1); });
      $$("button", open)[at].focus();
    } else if (open) $("button", open).focus();
  }
  function press(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const own = s => e.target.matches && e.target.matches(s), open = $(".sheet:not([hidden])"), k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "Escape") return open ? sheet() : void ($("#notes").hidden = true);
    if (k === "o") return sheet("overview");
    if (k === "?") return sheet("help");
    if (open) {
      const b = $$("button", open), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[k], n = b[b.indexOf(document.activeElement) + d];
      if (n) { e.preventDefault(); n.focus(); }
      return;
    }
    if (own("input[type=range]") && /^(Arrow|Home|End|Page)/.test(k)) return;
    if (k === " " && own("button, a")) return;
    if (["ArrowRight", "PageDown", " "].includes(k)) { e.preventDefault(); if (!e.repeat) D.next(); }
    else if (["ArrowLeft", "PageUp"].includes(k)) { e.preventDefault(); if (!e.repeat) D.prev(); }
    else if (k === "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
    else if (k === "n") { $("#notes").hidden = !$("#notes").hidden; notes(); }
  }
  function keys() {
    addEventListener("keydown", press);
    $("#ask").onclick = () => sheet("help");
    $("#help button").onclick = () => sheet();
  }
  /* A click goes on, a drag does not. A swipe on a touch screen changes the scene. */
  function pointer() {
    let p = null;
    addEventListener("pointerdown", e => { p = e.isPrimary && e.button === 0 && !e.target.closest("a, button, input, .sheet, #notes") ? { x: e.clientX, y: e.clientY } : null; });
    addEventListener("pointercancel", () => { p = null; });
    addEventListener("pointerup", e => {
      if (!p || !e.isPrimary) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p = null;
      if (Math.hypot(dx, dy) < 8) return e.clientX < innerWidth * .12 ? D.prev() : D.next();
      if (e.pointerType === "touch" && Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) dx < 0 ? D.next() : D.prev();
    });
    // after a mouse click the keys must drive the talk again, not the control
    addEventListener("pointerup", () => setTimeout(() => { const a = document.activeElement; if (a && a.matches("#deck input, #deck button, nav a")) a.blur(); }));
  }
  function notes() {
    const box = $("#notes"); if (box.hidden) return;
    const s = scenes[at], sum = scenes.slice(0, at + 1).reduce((a, x) => a + +x.el.dataset.sec, 0), h = document.createElement("p"), t = document.createElement("p");
    h.className = "cap"; h.textContent = `Scene ${s.id}. About ${s.el.dataset.sec} seconds. Finish by ${sum / 60 | 0}:${String(sum % 60).padStart(2, "0")}.`;
    t.textContent = $(".note", s.el).textContent; box.replaceChildren(h, t);
  }
  function printing() {
    addEventListener("beforeprint", () => {
      if (D.printing) return;
      GRID.finish(); D.printing = true;
      const a = area(1366, 768);
      for (const s of scenes) for (const n of s.print || [s.steps - 1]) {     // one page for each important step
        const page = s.el.cloneNode(true), c = document.createElement("canvas"), i = new Image(), c2 = c.getContext("2d", { alpha: false });
        c.width = 2732; c.height = 1536; parts(page, n); page.classList.add("page"); page.removeAttribute("id");
        GRID.paint(c2, s.layout(n, a), 2, s.extra && s.extra(n, a));
        c2.font = "32px Plex"; c2.textBaseline = "middle";
        for (const [t, x, y, k, ax] of s.marks ? s.marks(n, a) : []) {
          const w = c2.measureText(t).width, X = 2 * x - (ax ? w : 0);
          if (/tagged/.test(k)) { c2.fillStyle = "#0c0c0b"; c2.fillRect(X - 8, 2 * y - 24, w + 16, 48); }
          c2.fillStyle = "#fff4e0"; c2.fillText(t, X, 2 * y);
        }
        i.className = "still"; i.alt = ""; i.src = c.toDataURL("image/png"); page.prepend(i);
        page.style.setProperty("--hue", s.el.dataset.project ? D.facts[s.el.dataset.project].color : "#fff4e0");
        $("#deck").append(page);
      }
    });
    addEventListener("afterprint", () => { $("#deck").replaceChildren(...$$("#deck > section:not(.page)")); D.printing = false; fit(); D.go(at, step, false); });
  }
})();
