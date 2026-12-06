/* Behaviour for the page. Every section reads fine without it, except the
   map, the email draft and the theme button, which are hidden
   by .needs-js until this file can run. */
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

  /* ---------- Light and dark ----------
     The head script sets the first theme. Until someone picks one here, the
     page keeps following their system setting. */
  const themeBtn = $("#theme");
  const root = document.documentElement;
  function setTheme(t) {
    root.dataset.theme = t;
    $('meta[name="theme-color"]').content = t === "dark" ? "#12161d" : "#f3f5f4";
    themeBtn.setAttribute("aria-label", `Switch to ${t === "dark" ? "light" : "dark"} mode`);
  }
  const saved = () => { try { return localStorage.getItem("theme"); } catch (e) { return null; } };
  setTheme(root.dataset.theme);
  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* private window: lasts for this visit */ }
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!saved()) setTheme(e.matches ? "dark" : "light");
  });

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
    india.states.forEach((s) => land.append(sv("path", { d: s.d, class: "st" + (s.v ? " been" : "") + (s.n === "Nepal" ? " nepal" : "") })));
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
        [all ? india.stats.states : new Set(shown.map((c) => c.s).filter((s) => s !== "Nepal")).size, "Indian states and union territories"],
        [shown.some((c) => c.s === "Nepal") ? 2 : 1, "Countries"],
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

  /* ---------- Rail: where you are on the page ---------- */
  const secs = $$("section[data-name]");
  const rail = $("#rail");
  const cost = secs.map((s) => s.offsetHeight);
  const total = cost.reduce((a, b) => a + b, 0);
  const marks = secs.map((s, i) => {
    const a = el("a", { href: "#" + s.id, style: `flex-grow:${Math.max(cost[i], total * 0.05)}` }, [el("i"), el("span", { text: s.dataset.name })]);
    rail.append(a);
    return a;
  });
  const navLinks = $$(".nav a");

  let queued = false, was = -1;
  const nav = $(".nav");
  function track() {
    queued = false;
    const line = innerHeight * 0.6;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let here = 0;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const f = atEnd ? 1 : Math.min(1, Math.max(0, (line - r.top) / r.height));
      marks[i].firstChild.style.transform = `scaleY(${f})`;
      if (f > 0) here = i;
    });
    marks.forEach((m, i) => (i === here ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")));
    navLinks.forEach((a) => (a.hash === "#" + secs[here].id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    if (here !== was) {
      was = here;
      const on = $(".nav [aria-current]");
      if (on) nav.scrollLeft = on.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + on.offsetWidth / 2;
    }
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(track); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  track();
})();
