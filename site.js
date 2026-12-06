/* Behaviour for the page. Every section reads fine without it, except the
   search box, the commit calendar, the map and the email draft, which are
   hidden by .needs-js until this file can run. */
(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, kids) {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "text") n.textContent = v;
      else if (k === "class") n.className = v;
      else n.setAttribute(k, v);
    });
    (kids || []).forEach((c) => n.append(c));
    return n;
  }

  /* ---------- The name, as tokens ---------- */
  const note = $("#tok-note");
  const noteText = note.textContent;
  $$(".tok").forEach((t) => {
    const first = t.dataset.id === "631";   // this token carries the space before the surname
    t.addEventListener("pointerenter", () => {
      note.textContent = `“${first ? " " : ""}${t.textContent}” is token ${Number(t.dataset.id).toLocaleString("en")} in o200k_base.`;
    });
    t.addEventListener("pointerleave", () => { note.textContent = noteText; });
  });

  /* ---------- Search: BM25 over the passages on this page ----------
     The index is built from the page itself (everything with data-doc), so it
     can't drift from what's written. */
  const STOP = new Set(("a about an and are as at be been but by can did do does for from had has have he her his how " +
    "i if in into is it its me my no not of on or our she so than that the their them then there these they this to " +
    "up use used uses using was we were what when where which who why will with you your").split(" "));

  /* A few words people would type that the page says differently. */
  const ALSO = {
    phone: ["voice", "android"], call: ["voice"], job: ["engineer"], work: [], hire: ["email", "contact"],
    reach: ["email"], email: ["email"], rag: ["guides", "citations", "retrieval"], llm: ["model"],
    evaluation: ["evals"], measured: ["evals", "grades"], college: ["studied"], degree: ["studied"],
    education: ["studied", "graduated"], gym: ["squadfit"], bus: ["tatak"], music: ["attic"], crypto: ["burrito"],
    device: ["phone"], offline: ["device"], hobby: ["travel"], hobbies: ["travel"],
  };

  function stem(w) {
    if (w.length > 4 && /ie[sd]$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
    else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
    else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
    return w.length > 4 && w.endsWith("e") ? w.slice(0, -1) : w;
  }
  const words = (text) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const terms = (text) => words(text).filter((w) => !STOP.has(w)).map(stem);

  /* innerText skips hidden tabs, textContent runs list items together. */
  function readText(node) {
    const out = [];
    const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const p = walk.currentNode.parentElement;
      if (p.closest(".bar .mono, .bar-note, .md-h, .card h3, .box-row h3, .index li > b, .sp-track, .legend")) continue;
      const block = p.closest("p, li, dd, dt, td, th, h3, span, figcaption");
      const text = walk.currentNode.data.replace(/\s+/g, " ");
      if (text.trim()) out.push([block, text, p]);
    }
    let s = "";
    out.forEach(([block, text, p], i) => {
      const prev = out[i - 1];
      if (prev && prev[0] !== block && !prev[0].contains(block) && !block.contains(prev[0])) {
        s = s.trimEnd() + (/[.:!?,]$/.test(s.trimEnd()) ? " " : ", ");
      }
      /* A bold label with its text straight after it: "250" "Final transcript". */
      else if (prev && prev[2] !== p && /\S$/.test(s) && /^[\p{L}\p{N}]/u.test(text)) {
        s += prev[2].matches("b, .sp-name") ? ": " : prev[2].matches("a") ? ", " : " ";
      }
      s += text;
    });
    return s.replace(/\s+/g, " ").trim();
  }

  const docs = $$("[data-doc]").map((node) => {
    const title = node.dataset.doc;
    const text = readText(node);
    const bag = new Map();
    /* A title word counts three times: it's usually what the person means. */
    terms(title).forEach((t) => bag.set(t, (bag.get(t) || 0) + 3));
    terms(text).forEach((t) => bag.set(t, (bag.get(t) || 0) + 1));
    return { node, title, text, bag, len: Array.from(bag.values()).reduce((a, b) => a + b, 0) };
  });
  const avgLen = docs.reduce((a, d) => a + d.len, 0) / docs.length;
  const idf = (t) => {
    const n = docs.filter((d) => d.bag.has(t)).length;
    return n ? Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)) : 0;
  };

  function search(query) {
    const K1 = 1.2, B = 0.75;
    const weights = new Map();
    words(query).filter((w) => !STOP.has(w)).forEach((w) => {
      weights.set(stem(w), 1);
      (ALSO[w] || ALSO[stem(w)] || []).forEach((a) => {
        if (!weights.has(stem(a))) weights.set(stem(a), 0.5);
      });
    });
    /* Finish a half-typed last word, so results settle while you type. */
    const last = words(query).pop();
    if (last && last.length > 2 && !idf(stem(last))) {
      const all = new Set(docs.flatMap((d) => Array.from(d.bag.keys())));
      all.forEach((t) => { if (t.startsWith(last)) weights.set(t, 0.7); });
    }
    const hits = docs.map((d) => {
      let score = 0;
      weights.forEach((w, t) => {
        const f = d.bag.get(t);
        if (f) score += w * idf(t) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * d.len / avgLen));
      });
      return { d, score };
    }).filter((h) => h.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    /* Drop stragglers that only share a common word with the question. */
    return { hits: hits.filter((h) => h.score > hits[0].score * 0.3), weights };
  }

  /* The stretch of the passage with the most matching words in it. */
  function quote(text, weights) {
    const SPAN = 30;
    const toks = text.split(" ");
    const hit = toks.map((t) => Math.max(0, ...words(t).map((w) => weights.get(stem(w)) ? idf(stem(w)) : 0)));
    let best = 0, at = 0;
    for (let i = 0; i <= Math.max(0, toks.length - SPAN); i++) {
      const starts = i === 0 || /[.!?]$/.test(toks[i - 1]);
      const s = hit.slice(i, i + SPAN).reduce((a, b) => a + b, 0) + (starts ? 2 : 0);
      if (s > best) { best = s; at = i; }
    }
    const p = el("p", { class: "hit-q" });
    if (at > 0 && !/[.!?]$/.test(toks[at - 1])) p.append("… ");
    toks.slice(at, at + SPAN).forEach((t, i) => {
      p.append(hit[at + i] ? el("mark", { text: t }) : t, " ");
    });
    if (at + SPAN < toks.length) p.append("…");
    return p;
  }

  const hitsEl = $("#hits");
  const q = $("#q");

  function jump(node) {
    const panel = node.closest("[role=tabpanel]");
    if (panel) pick($(`[aria-controls="${panel.id}"]`));
    node.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    node.classList.remove("found");
    void node.offsetWidth;
    node.classList.add("found");
  }

  function render(query) {
    hitsEl.replaceChildren();
    const { hits, weights } = search(query);
    if (!hits.length) {
      hitsEl.append(el("li", { class: "none", text: query.trim()
        ? "Nothing on this page matches that. Try a project name, a company or a tool."
        : "Type a question, or pick one above." }));
      return;
    }
    const top = hits[0].score;
    hits.forEach(({ d, score }) => {
      const b = el("button", { type: "button", class: "hit" }, [
        el("span", { class: "hit-t", text: d.title }),
        el("span", { class: "hit-s", title: "BM25 score" }, [
          el("i", { style: `width:${Math.round(score / top * 44)}px` }),
          el("span", { text: score.toFixed(1) }),
        ]),
        quote(d.text, weights),
      ]);
      b.addEventListener("click", () => jump(d.node));
      hitsEl.append(el("li", {}, [b]));
    });
  }

  $("#doc-count").textContent = `${docs.length} passages`;
  q.addEventListener("input", () => { mark(null); render(q.value); });
  $("#ask-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const { hits } = search(q.value);
    if (hits.length) jump(hits[0].d.node);
  });
  const chips = $$("#ask-chips button");
  const mark = (on) => chips.forEach((c) => c.setAttribute("aria-pressed", String(c === on)));
  chips.forEach((c) => c.addEventListener("click", () => { q.value = c.textContent; mark(c); render(q.value); }));
  q.value = chips[0].textContent;
  mark(chips[0]);
  render(q.value);

  /* ---------- Eval squares ---------- */
  $$(".waffle").forEach((w) => {
    for (let i = 0; i < 100; i++) w.append(el("i", i < Number(w.dataset.n) ? { class: "on" } : {}));
  });

  /* ---------- Simulated-call matrix: tint by count ---------- */
  $$("#matrix td").forEach((td) => {
    const n = Number(td.textContent);
    if (n) td.style.setProperty("--n", Math.min(1, 0.14 + n / 18).toFixed(2));
  });

  /* ---------- MCP inspector tabs ---------- */
  const tabs = $$(".servers [role=tab]");
  function pick(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      pick(next);
      next.focus();
    });
  });
  pick(tabs[0]);

  /* ---------- Commit calendar ---------- */
  const act = window.ACTIVITY;
  if (act) {
    const DAY = 864e5;
    const start = Date.parse(act.since), end = Date.parse(act.until);
    const heat = $("#heat");
    $("#act-title").textContent = `${act.total.toLocaleString("en")} commits to ${act.repoCount} repos of my own since July`;
    const level = (n) => (n === 0 ? 0 : n < 10 ? 1 : n < 30 ? 2 : n < 70 ? 3 : 4);
    const fmt = (t, o) => new Date(t).toLocaleDateString("en-GB", Object.assign({ timeZone: "UTC" }, o));
    ["Mon", "", "Wed", "", "Fri", "", ""].forEach((d, i) =>
      heat.append(el("span", { class: "hd", style: `grid-row:${i + 2};grid-column:1`, text: d })));
    let month = "";
    for (let t = start, i = 0; t <= end; t += DAY, i++) {
      const key = new Date(t).toISOString().slice(0, 10);
      const n = act.days[key] || 0;
      const col = Math.floor(i / 7) + 2;
      if (i % 7 === 0) {
        const m = fmt(t + 6 * DAY, { month: "short" });
        if (m !== month) { heat.append(el("span", { class: "hm", style: `grid-row:1;grid-column:${col} / span 3`, text: m })); month = m; }
      }
      heat.append(el("i", { class: "l" + level(n), style: `grid-row:${i % 7 + 2};grid-column:${col}`,
        title: `${fmt(t, { day: "numeric", month: "long" })}: ${n} ${n === 1 ? "commit" : "commits"}` }));
    }
    heat.parentElement.scrollLeft = heat.scrollWidth;   // newest weeks first on a phone
    const most = act.repos[0][1];
    act.repos.forEach(([name, n]) => $("#repo-bars").append(el("li", {}, [
      el("span", { text: name }),
      el("i", { style: `--w:${(n / most * 100).toFixed(1)}%` }),
      el("b", { text: n.toLocaleString("en") }),
    ])));
  }

  /* ---------- Map ---------- */
  const india = window.INDIA;
  const NS = "http://www.w3.org/2000/svg";
  const sv = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text) n.textContent = text;
    return n;
  };
  if (india) {
    const map = $("#map");
    map.setAttribute("viewBox", india.viewBox);
    const land = sv("g", {});
    india.states.forEach((s) => land.append(sv("path", { d: s.d, class: s.v ? "st been" : "st" })));
    const pins = sv("g", {});
    map.append(land, pins);

    const radius = (c) => 3.4 + Math.sqrt(c.d) * 1.3;
    let shownYear = "all";
    const small = matchMedia("(max-width: 820px)");
    const draw = (year) => {
      shownYear = year;
      /* The map shrinks on a phone, so labels grow to stay readable. */
      const k = small.matches ? 1.75 : 1;
      map.style.setProperty("--k", k);
      const trips = india.trips.filter((t) => year === "all" || String(t.year) === year);
      const names = new Set(trips.flatMap((t) => t.cities));
      const shown = india.cities.filter((c) => year === "all" || names.has(c.n));
      pins.replaceChildren();
      shown.forEach((c) => {
        const dot = sv("circle", { cx: c.x, cy: c.y, r: radius(c), class: "pin" });
        dot.append(sv("title", {}, `${c.n}: ${c.d} ${c.d === 1 ? "day" : "days"}`));
        pins.append(dot);
      });
      /* Label the biggest first, each on the first side with room. A label that
         fits nowhere is dropped; the dot still has its tooltip. */
      const CH = 8.4 * k, LH = 17 * k;
      const taken = shown.map((c) => ({ x: c.x - radius(c), y: c.y - radius(c), w: radius(c) * 2, h: radius(c) * 2 }));
      const free = (b) => !taken.some((p) => b.x < p.x + p.w && b.x + b.w > p.x && b.y < p.y + p.h && b.y + b.h > p.y);
      shown.slice().sort((a, b) => b.d - a.d).slice(0, small.matches ? 9 : 14).forEach((c) => {
        const r = radius(c), w = c.n.length * CH;
        const spot = [
          { x: c.x + r + 4, y: c.y - LH / 2, a: "start", tx: c.x + r + 4, ty: c.y + 5 * k },
          { x: c.x - r - 4 - w, y: c.y - LH / 2, a: "end", tx: c.x - r - 4, ty: c.y + 5 * k },
          { x: c.x - w / 2, y: c.y - r - 4 - LH, a: "middle", tx: c.x, ty: c.y - r - 6 },
          { x: c.x - w / 2, y: c.y + r + 3, a: "middle", tx: c.x, ty: c.y + r + 3 + 13 * k },
        ].find((s) => free({ x: s.x, y: s.y, w, h: LH }));
        if (!spot) return;
        taken.push({ x: spot.x, y: spot.y, w, h: LH });
        pins.append(sv("text", { x: spot.tx, y: spot.ty, "text-anchor": spot.a }, c.n));
      });
      const all = year === "all";
      const stats = [
        [all ? india.stats.trips : trips.length, "Trips"],
        [all ? india.stats.days : trips.reduce((a, t) => a + t.days, 0), "Days"],
        [shown.length, "Places"],
        [all ? india.stats.states : new Set(shown.map((c) => c.s)).size, "States and union territories"],
      ];
      $("#tstats").replaceChildren(...stats.map(([n, l]) =>
        el("div", {}, [el("dt", { text: l }), el("dd", { text: String(n) })])));
    };
    const years = ["all"].concat(Object.keys(india.stats.perYear));
    years.forEach((y) => {
      const b = el("button", { type: "button", "aria-pressed": String(y === "all"), text: y === "all" ? "All years" : y });
      b.addEventListener("click", () => {
        $$("#years button").forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
        draw(y);
      });
      $("#years").append(b);
    });
    draw("all");
    small.addEventListener("change", () => draw(shownYear));
  }

  /* ---------- Email draft ---------- */
  const MAIL = "srivathsanvenkateswaran@gmail.com";
  $("#call").addEventListener("submit", (e) => {
    e.preventDefault();
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent($("#c-sub").value)}&body=${encodeURIComponent($("#c-msg").value)}`;
  });
  $("#copy").addEventListener("click", async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(MAIL); } catch (err) { ok = false; }
    $("#call-note").textContent = ok ? `Copied ${MAIL}` : `Your browser blocked the copy. It's ${MAIL}`;
  });

  /* ---------- Rail: how much of the page you've read ----------
     Four characters to a token is the usual rule of thumb for English. */
  const secs = $$("section[data-name]");
  const rail = $("#rail");
  const cost = secs.map((s) => Math.round(s.textContent.replace(/\s+/g, " ").length / 4));
  const total = cost.reduce((a, b) => a + b, 0);
  const marks = secs.map((s, i) => {
    const a = el("a", { href: "#" + s.id, style: `flex-grow:${Math.max(cost[i], total * 0.05)}` }, [el("i"), el("span", { text: s.dataset.name })]);
    rail.append(a);
    return a;
  });
  const out = el("p", { title: "Estimated at four characters per token" });
  rail.append(out);
  const navLinks = $$(".nav a");
  const k = (n) => (n / 1000).toFixed(1) + "k";

  let queued = false, was = -1;
  const nav = $(".nav");
  function track() {
    queued = false;
    const line = innerHeight * 0.6;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let read = 0, here = 0;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const f = atEnd ? 1 : Math.min(1, Math.max(0, (line - r.top) / r.height));
      marks[i].firstChild.style.transform = `scaleY(${f})`;
      read += f * cost[i];
      if (f > 0) here = i;
    });
    marks.forEach((m, i) => (i === here ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")));
    navLinks.forEach((a) => (a.hash === "#" + secs[here].id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    if (here !== was) {
      was = here;
      const on = $(".nav [aria-current]");
      if (on) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2;
    }
    out.textContent = `${k(read)} of ${k(total)} tokens`;
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(track); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  track();
})();
