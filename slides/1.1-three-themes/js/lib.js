/* lib.js — drawing helpers and the deck's numbers.
 *
 * L.DATA is the single home of every number a chart draws. Fill it from the
 * source's tables and say in each entry where the number comes from. Charts
 * read L.DATA; prose on the slides is transcribed from the same tables. When a
 * source number changes, change it here and grep index.qmd for the old value.
 *
 * If an explorable already exists for this topic, replace L.DATA with its data
 * object (and copy its model functions) so the two never disagree.
 */
(function () {
  const L = {};

  // ---------- numbers ----------
  L.fmtPct = (x, d = 1) => (x >= 0 ? '' : '−') + Math.abs(x).toFixed(d) + '%';
  L.fmtPP = (x, d = 2) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(d) + ' points';
  L.fmtInt = (x) => Math.round(x).toLocaleString('en');
  L.fmtNum = (x, d = 2) => (x >= 0 ? '' : '−') + Math.abs(x).toFixed(d);
  L.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  // Read a dotted path from L.DATA: L.get('specs.0.beta')
  L.get = (path, obj) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj || L.DATA);
  // A tick step giving about n ticks over a range, at 1, 2 or 5 × a power of ten
  L.niceStep = (range, n = 5) => { const raw = Math.abs(range) / n || 1, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
  L.lerp = (a, b, t) => a + (b - a) * t;

  // Seeded RNG (mulberry32) so stylised dots are identical on every render
  L.rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  L.randn = (r) => {
    let u = 0, v = 0;
    while (u === 0) u = r();
    while (v === 0) v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // ---------- the lecture's numbers ----------
  // Every number a chart draws lives here, and prose can read it with
  // [ ]{.data key="path.to.value" d="1"}. Empty in the starter deck.
  L.DATA = {
    // Slide macc-01: a stylised marginal abatement cost curve for one economy.
    // Teaching numbers, not estimates: each MAC is a round number in the range that
    // published MACCs and cost studies report for the measure (McKinsey global MACC
    // v2, 2009; IEA Global Methane Tracker; IPCC AR6 WGIII ch. 12 for DAC). Costs are
    // resource costs per tonne (annualised, net of energy savings), so below zero
    // means the measure saves money. Potentials sum to 1,000 MtCO2e a year.
    // Keep MACs on multiples of 5 so the slider (step 5) can land exactly on each.
    macc: {
      measures: [
        // name, MAC in $ per tCO2e, potential in MtCO2e per year (sorted by MAC)
        { name: 'LED lighting',               c: -90, w: 40 },
        { name: 'Efficient appliances',       c: -60, w: 50 },
        { name: 'Loft & cavity insulation',   c: -30, w: 80 },
        { name: 'Methane leak repair',        c: -10, w: 110 },
        { name: 'Wind power, replacing coal', c: 10,  w: 130 },
        { name: 'Solar PV, replacing coal',   c: 20,  w: 150 },
        { name: 'Reforestation',              c: 35,  w: 80 },
        { name: 'Heat pumps',                 c: 60,  w: 90 },
        { name: 'Solid-wall insulation',      c: 90,  w: 70 },
        { name: 'CCS on cement',              c: 140, w: 80 },
        { name: 'Hydrogen steelmaking',       c: 200, w: 70 },
        { name: 'Direct air capture',         c: 400, w: 50 },
      ],
      pMax: 400,     // slider range, $ per tCO2e
      pStart: 0,     // the live deck starts at a zero carbon price
      pPrint: 100,   // PDF, ?static and print show this price
      qUnit: 'MtCO₂e',   // abatement unit (axis, card, tooltips)
      money: 'bn',       // Mt × $/t = $ million; the card divides by 1,000 and shows $ bn
    },
    // Slide c01: a stylised MACC for one firm, a mid-sized manufacturer whose Scope 1 and 2
    // emissions are 100 ktCO2e a year (the firm of slides a07-a10). Teaching numbers, not
    // estimates. The order follows plant-level studies: efficiency measures (lighting,
    // compressed air, steam systems, motors, process control, heat recovery) cost less than
    // nothing; clean electricity (on-site solar, a renewable PPA) is cheap; electrifying heat
    // (heat pumps for low-temperature heat; electric boilers, roughly $70-185/t in US studies)
    // costs more; hydrogen for high-temperature heat and carbon capture cost most. Potentials
    // sum to the firm's 100 kt. MACs on multiples of 5 so the slider (step 5) can land on each.
    maccFirm: {
      measures: [
        { name: 'LED lighting & controls',     c: -80, w: 3 },
        { name: 'Compressed-air leak repair',  c: -70, w: 3 },
        { name: 'Steam traps & pipe insulation', c: -50, w: 5 },
        { name: 'Variable-speed motor drives', c: -40, w: 6 },
        { name: 'Process-control tuning',      c: -20, w: 8 },
        { name: 'Waste-heat recovery',         c: -10, w: 10 },
        { name: 'On-site solar PV',            c: 10,  w: 6 },
        { name: 'Renewable power contract',    c: 25,  w: 13 },
        { name: 'Electric vans & trucks',      c: 50,  w: 4 },
        { name: 'Industrial heat pumps',       c: 70,  w: 15 },
        { name: 'Biomass boiler',              c: 90,  w: 5 },
        { name: 'Electric boiler for steam',   c: 120, w: 12 },
        { name: 'Carbon capture',              c: 200, w: 4 },
        { name: 'Hydrogen for furnace heat',   c: 250, w: 6 },
      ],
      pMax: 400, pStart: 0, pPrint: 0,
      qUnit: 'ktCO₂e',   // kt × $/t = $ thousand; the card divides by 1,000 and shows $ million
      money: 'million',
    },
    // Slide c11: the two-firm abatement game, a prisoner's dilemma. Stylised payoffs ($ million),
    // with b < c < 2b: abating costs the abater c and gives each firm b. A firm that pollutes pays
    // the carbon price t. Pollute is dominant while t < c - b; Abate is dominant once t > c - b.
    game: {
      b: 4, c: 6,
      tMax: 4, tStep: 0.5,   // slider range and step for t
      tPrint: 0,             // PDF, ?static and print show t = 0 with all the marks on
    },
  };

  // ---------- SVG helpers ----------
  const NS = 'http://www.w3.org/2000/svg';
  L.svg = (tag, attrs = {}, children = []) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined) continue;
      if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v);
    }
    for (const c of children) if (c) el.appendChild(c);
    return el;
  };
  L.el = (tag, attrs = {}, children = []) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v);
    }
    for (const c of children) if (c) el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    return el;
  };

  // Linear scale with invert
  L.scale = (d0, d1, r0, r1) => {
    const f = (x) => r0 + (x - d0) / (d1 - d0) * (r1 - r0);
    f.invert = (y) => d0 + (y - r0) / (r1 - r0) * (d1 - d0);
    f.domain = [d0, d1]; f.range = [r0, r1];
    return f;
  };

  // A chart frame. Returns {svg, g, x, y, W, H, m}
  L.chart = (W, H, m, xd, yd) => {
    const svg = L.svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img' });
    const x = L.scale(xd[0], xd[1], m.l, W - m.r);
    const y = L.scale(yd[0], yd[1], H - m.b, m.t);
    const g = L.svg('g');
    svg.appendChild(g);
    return { svg, g, x, y, W, H, m };
  };
  L.axisX = (c, ticks, fmt = (v) => v, label) => {
    const g = L.svg('g', { class: 'axis' });
    g.appendChild(L.svg('line', { x1: c.m.l, x2: c.W - c.m.r, y1: c.H - c.m.b, y2: c.H - c.m.b }));
    for (const t of ticks) {
      g.appendChild(L.svg('line', { x1: c.x(t), x2: c.x(t), y1: c.H - c.m.b, y2: c.H - c.m.b + 4 }));
      g.appendChild(L.svg('text', { x: c.x(t), y: c.H - c.m.b + 16, 'text-anchor': 'middle', text: fmt(t) }));
    }
    if (label) g.appendChild(L.svg('text', { x: (c.m.l + c.W - c.m.r) / 2, y: c.H - 4, 'text-anchor': 'middle', class: 'axis-label', text: label }));
    c.g.appendChild(g);
  };
  L.axisY = (c, ticks, fmt = (v) => v, label, grid = true) => {
    const g = L.svg('g', { class: 'axis' });
    for (const t of ticks) {
      if (grid) g.appendChild(L.svg('line', { class: 'grid', x1: c.m.l, x2: c.W - c.m.r, y1: c.y(t), y2: c.y(t) }));
      g.appendChild(L.svg('text', { x: c.m.l - 6, y: c.y(t) + 3.5, 'text-anchor': 'end', text: fmt(t) }));
    }
    if (label) g.appendChild(L.svg('text', { x: c.m.l, y: c.m.t - 8, 'text-anchor': 'start', class: 'axis-label', text: label }));
    c.g.appendChild(g);
  };
  L.linePath = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');

  // Hatch pattern, the second visual channel. Call once per svg; returns "url(#id)".
  L.hatch = (svg, id, color) => {
    const defs = L.svg('defs');
    const p = L.svg('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    p.appendChild(L.svg('rect', { width: 6, height: 6, fill: color, 'fill-opacity': 0.18 }));
    p.appendChild(L.svg('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: color, 'stroke-width': 2 }));
    defs.appendChild(p);
    svg.insertBefore(defs, svg.firstChild);
    return `url(#${id})`;
  };

  // Slider row: returns {row, input, out}
  L.slider = (label, min, max, value, step, fmt, id) => {
    const input = L.el('input', { type: 'range', min, max, value, step, id });
    const out = L.el('output', { text: fmt(value), for: id });
    const row = L.el('label', { class: 'slider', for: id }, [L.el('span', { class: 'slider-label', text: label }), input, out]);
    input.addEventListener('input', () => { out.textContent = fmt(+input.value); });
    return { row, input, out };
  };

  L.toggle = (label, checked, id) => {
    const input = L.el('input', { type: 'checkbox', id });
    if (checked) input.checked = true;
    const row = L.el('label', { class: 'toggle', for: id }, [input, L.el('span', { class: 'toggle-track' }), L.el('span', { text: label })]);
    return { row, input };
  };

  L.reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Eased tween; jumps to the end under reduced motion
  L.tween = (from, to, ms, fn, done) => {
    if (L.reduced()) { fn(to); done && done(); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = L.clamp((t - t0) / ms, 0, 1);
      const e = 1 - Math.pow(1 - k, 3);
      fn(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else done && done();
    };
    requestAnimationFrame(step);
  };

  window.LIB = L;
})();
