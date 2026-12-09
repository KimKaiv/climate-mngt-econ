/* js/deck-charts.js — the deck's stages.
 *
 * A slide asks for a chart with
 *     <div class="stage" data-chart="name"></div>
 * and adds data-animate when the chart's build-in should replay every time the
 * slide is shown. A chart is CH[name] = (el, { animate }) => optional cleanup.
 * Numbers come from LIB.DATA in js/lib.js; anything stylised says so in its caption.
 *
 * Charts:
 *   macc           marginal abatement cost curve with a draggable carbon price (slides macc-01, c01;
 *                  data-set names the L.DATA entry, default macc; data-price and data-print set
 *                  the starting and printed price)
 *   abatement-game two-firm Abate/Pollute game with best replies and a carbon price (slide c11)
 */
(function () {
  'use strict';

  function main() {
    const L = window.LIB;
    if (!L) { console.error('deck-charts.js: load js/lib.js first'); return; }
    const D = L.DATA, S = L.svg, E = L.el;
    // ?static and reveal's ?print-pdf draw every chart in its finished state; so does a reduced-motion setting
    const STATIC = /[?&](static|print-pdf)\b/.test(location.search) || L.reduced();

    // ---------- small helpers ----------
    const wrap = (svg, style) => { const d = E('div', { class: 'chart-wrap' }, [svg]); if (style) d.style.cssText = style; return d; };
    const cap = (html) => E('p', { class: 'caption', html });
    const live = (el, sel) => { const s = el.closest('section'); return s ? s.querySelector(sel) : null; };
    // Drag along x inside an svg. Returns a cleanup function.
    const dragX = (svg, onX) => {
      let down = false;
      const pt = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      const up = () => { down = false; };
      svg.style.cursor = 'ew-resize'; svg.style.touchAction = 'none';
      svg.addEventListener('pointerdown', (e) => { down = true; onX(pt(e).x); });
      svg.addEventListener('pointermove', (e) => { if (down) onX(pt(e).x); });
      window.addEventListener('pointerup', up);
      return () => window.removeEventListener('pointerup', up);
    };
    const chip = (text, pressed, onClick) => { const b = E('button', { class: 'chip', text, 'aria-pressed': pressed ? 'true' : 'false' }); b.addEventListener('click', onClick); return b; };
    const press = (container, test) => [...container.querySelectorAll('.chip')].forEach((b) => b.setAttribute('aria-pressed', test(b) ? 'true' : 'false'));

    const CH = {};

    // Add charts here: CH['name'] = (el, { animate }) => optional cleanup.
    // The reference deck (slides/00-reference) has a worked example, 'mac-price'.

    // =====================================================================
    // macc: a marginal abatement cost curve (slide macc-01). Each bar is one
    // measure: width = abatement potential, height = cost per tonne. The
    // presenter drags the carbon price up; every measure whose MAC is at or
    // below the price turns teal, and the card adds up the tonnes and the net
    // cost (the teal area). Built once; a price change only recolours bars and
    // moves three lines, so dragging costs next to nothing.
    // =====================================================================
    CH['macc'] = (el) => {
      const M = D[el.dataset.set || 'macc'], ms = M.measures, STEP = 5;   // data-set picks the L.DATA entry
      const total = ms.reduce((s, m) => s + m.w, 0);
      const c = L.chart(1184, 470, { l: 64, r: 14, t: 34, b: 44 }, [0, total], [-100, 400]);
      c.svg.setAttribute('aria-label', `Marginal abatement cost curve: ${ms.length} measures sorted from cheapest to dearest, with a carbon price line`);
      L.axisY(c, [-100, 0, 100, 200, 300, 400], (v) => (v < 0 ? '−$' + -v : '$' + v), 'marginal abatement cost, $ per tonne CO₂e');
      const xs = L.niceStep(total, 5), xt = [];
      for (let v = 0; v <= total + 1e-9; v += xs) xt.push(v);
      L.axisX(c, xt, (v) => L.fmtInt(v), `abatement, ${M.qUnit} per year`);
      const y0 = c.y(0);
      // bars and their labels (rotated; outside the bar when there is room, else inside)
      const FS = 17, len = (s) => s.length * FS * 0.42;   // label length estimate (Fira Sans Condensed 600 measures ~0.40 em a character)
      let q = 0;
      const bars = ms.map((m) => {
        const x = c.x(q), w = c.x(q + m.w) - x, top = Math.min(c.y(m.c), y0), h = Math.abs(c.y(m.c) - y0);
        q += m.w;
        const r = S('rect', { x, y: top, width: w, height: h, stroke: 'var(--paper)', 'stroke-width': 1.5 });
        r.appendChild(S('title', { text: `${m.name}: ${m.c < 0 ? '−$' + -m.c : '$' + m.c} per tonne, ${m.w} ${M.qUnit} a year` }));
        const cx = x + w / 2 + FS * 0.35, L0 = len(m.name);
        let inside = false, ly;
        if (m.c < 0) ly = y0 - 6;                                      // above the zero line, over the empty space
        else if (c.y(m.c) - c.m.t >= L0 + 10) ly = c.y(m.c) - 6;       // above the bar
        else { inside = true; ly = y0 - 8; }                           // tall bar near the top: inside it
        const t = S('text', { transform: `translate(${cx.toFixed(1)} ${ly.toFixed(1)}) rotate(-90)`, class: inside ? 'bar-lbl inside' : 'bar-lbl', text: m.name });
        c.g.append(r);
        return { m, r, t, inside };
      });
      c.g.appendChild(S('line', { x1: c.m.l, x2: c.W - c.m.r, y1: y0, y2: y0, stroke: 'var(--ink-3)', 'stroke-width': 1.5 }));
      // the measures below zero pay for themselves
      const qNeg = ms.filter((m) => m.c < 0).reduce((s, m) => s + m.w, 0);
      c.g.appendChild(S('text', { x: c.x(qNeg) + 12, y: c.y(-55), class: 'note-lbl', text: '← below zero: these save money even with no carbon price' }));
      // the price line and the drop to the abatement it buys (the price itself is in the card)
      const pl = S('line', { x1: c.m.l, x2: c.W - c.m.r, stroke: 'var(--price)', 'stroke-width': 3 });
      const drop = S('line', { stroke: 'var(--price)', 'stroke-width': 2, 'stroke-dasharray': '6 5', y2: c.H - c.m.b });
      c.g.append(drop, pl);
      bars.forEach((b) => c.g.append(b.t));   // labels over the price line; their halo keeps them legible
      // the card: tonnes abated and their net cost
      const card = S('g'), t1 = S('text', { x: 16, y: 33, class: 'card-big' }), t2 = S('text', { x: 16, y: 64, class: 'card-sm' });
      card.append(S('rect', { width: 540, height: 80, rx: 6, fill: 'var(--paper)', stroke: 'var(--line)' }), t1, t2);
      card.setAttribute('transform', `translate(${c.m.l + 180},${c.m.t + 4})`);   // fixed; above about $295 the price line passes behind it
      c.g.appendChild(card);

      const p0 = el.dataset.price !== undefined ? +el.dataset.price : M.pStart;
      const pP = el.dataset.print !== undefined ? +el.dataset.print : M.pPrint;
      const sid = (el.closest('section') || {}).id || 'macc';
      const sl = L.slider('carbon price', 0, M.pMax, p0, STEP, (v) => '$' + v + ' per tonne', 'macc-price-' + sid);
      const key = E('div', { class: 'legend' }, [
        E('span', { style: '--c: var(--actor-a)', text: 'worth doing at this price (MAC ≤ price)' }),
        E('span', { style: '--c: var(--line)', text: 'cheaper to pay the price' }),
      ]);
      let cur = null;
      const set = (p) => {
        p = L.clamp(Math.round(p / STEP) * STEP, 0, M.pMax);
        if (p === cur) return;
        cur = p;
        let a = 0, cost = 0;   // MtCO2e a year; $ million a year (Mt × $/t)
        bars.forEach((b) => {
          const on = b.m.c <= p;   // at MAC = price the firm is indifferent; counted as done
          if (on) { a += b.m.w; cost += b.m.w * b.m.c; }
          b.r.setAttribute('fill', on ? 'var(--actor-a)' : 'var(--line)');
          if (b.inside) b.t.classList.toggle('on', on);
        });
        const y = c.y(p), xa = c.x(a);
        pl.setAttribute('y1', y); pl.setAttribute('y2', y);
        drop.setAttribute('x1', xa); drop.setAttribute('x2', xa); drop.setAttribute('y1', y);
        drop.style.display = a > 0 ? '' : 'none';
        t1.textContent = `At $${p} a tonne: ${L.fmtInt(a)} ${M.qUnit} a year (${Math.round(100 * a / total)}%)`;
        const bn = Math.abs(cost / 1000).toFixed(1);
        t2.textContent = cost < 0 ? `Net cost, the teal area: −$${bn} ${M.money} a year (a saving)` : `Net cost, the teal area: $${bn} ${M.money} a year`;
        sl.input.value = p; sl.out.textContent = '$' + p + ' per tonne';
      };
      // print, PDF and ?static show pPrint; a live deck starts at pStart
      const PRINT = /[?&](static|print-pdf|view=print)\b/.test(location.search) ||
                    (window.Reveal && typeof Reveal.isPrintView === 'function' && Reveal.isPrintView());
      set(PRINT ? pP : p0);
      sl.input.addEventListener('input', () => set(+sl.input.value));
      // drag anywhere on the chart to move the price
      let down = false;
      const yOf = (e) => { const s = c.svg.createSVGPoint(); s.x = e.clientX; s.y = e.clientY; return s.matrixTransform(c.svg.getScreenCTM().inverse()).y; };
      const up = () => { down = false; };
      c.svg.style.cursor = 'ns-resize'; c.svg.style.touchAction = 'none';
      c.svg.addEventListener('pointerdown', (e) => { down = true; set(c.y.invert(yOf(e))); });
      c.svg.addEventListener('pointermove', (e) => { if (down) set(c.y.invert(yOf(e))); });
      window.addEventListener('pointerup', up);
      el.append(wrap(c.svg), E('div', { class: 'macc-ctl' }, [sl.row, key]));
      return () => window.removeEventListener('pointerup', up);
    };

    // =====================================================================
    // abatement-game: two firms each choose Abate or Pollute (slide c11).
    // Payoffs from D.game: abating costs the abater c and gives both firms b;
    // a polluter pays the carbon price t. Three chips mark Firm 1's best
    // replies, Firm 2's best replies and the equilibrium cells; the slider
    // sets t. Built once; a change of t rewrites eight numbers.
    // =====================================================================
    CH['abatement-game'] = (el) => {
      const G = D.game, b = G.b, cc = G.c, crit = cc - b;
      const sid = (el.closest('section') || {}).id || 'game';
      const F1 = 'var(--actor-a)', F2 = '#3E8A50';
      const W = 1184, H = 380, X0 = 360, Y0 = 62, CW = 300, CHH = 140;
      const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img',
        'aria-label': "Payoff matrix: Firm 1 chooses a row, Firm 2 a column, each Abate or Pollute; each cell shows Firm 1's payoff, then Firm 2's" });
      const g = S('g'); svg.appendChild(g);
      const lab = ['Abate', 'Pollute'];
      lab.forEach((s, j) => g.appendChild(S('text', { x: X0 + CW * j + CW / 2, y: Y0 - 18, 'text-anchor': 'middle', class: 'hdr', style: `fill:${F2}`, text: 'Firm 2: ' + s })));
      lab.forEach((s, i) => g.appendChild(S('text', { x: X0 - 22, y: Y0 + CHH * i + CHH / 2 + 9, 'text-anchor': 'end', class: 'hdr', style: `fill:${F1}`, text: 'Firm 1: ' + s })));
      // payoff to a firm playing me (0 Abate, 1 Pollute) against other, at carbon price t
      const u = (me, other, t) => b * ((me === 0) + (other === 0)) - (me === 0 ? cc : t);
      const fmt = (v) => (v < 0 ? '−' : '') + Math.abs(v);
      const cells = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const x = X0 + CW * j, y = Y0 + CHH * i, cx = x + CW / 2, cy = y + CHH / 2;
        const box = S('rect', { x, y, width: CW, height: CHH, fill: 'var(--paper)', stroke: 'var(--ink-3)', 'stroke-width': 1.5 });
        const r1 = S('ellipse', { cx: cx - 62, cy: cy - 4, rx: 50, ry: 34, fill: 'none', stroke: F1, 'stroke-width': 3.5 });
        const r2 = S('ellipse', { cx: cx + 62, cy: cy - 4, rx: 50, ry: 34, fill: 'none', stroke: F2, 'stroke-width': 3.5 });
        const p1 = S('text', { x: cx - 62, y: cy + 10, 'text-anchor': 'middle', class: 'pay', style: `fill:${F1}` });
        const p2 = S('text', { x: cx + 62, y: cy + 10, 'text-anchor': 'middle', class: 'pay', style: `fill:${F2}` });
        const comma = S('text', { x: cx, y: cy + 10, 'text-anchor': 'middle', class: 'pay', style: 'fill:var(--ink-3)', text: ',' });
        const eq = S('text', { x: cx, y: y + CHH - 12, 'text-anchor': 'middle', class: 'eq-lbl', text: 'equilibrium' });
        g.append(box, r1, r2, p1, comma, p2, eq);
        cells.push({ i, j, box, r1, r2, p1, p2, eq });
      }
      const status = E('p', { class: 'game-status' });
      const sl = L.slider('carbon price t', 0, G.tMax, 0, G.tStep, (v) => '$' + v + ' if you pollute', 'game-t-' + sid);
      const show = { b1: false, b2: false, eq: false };
      const chips = E('div', { class: 'chips' });
      let t = 0;
      const render = () => {
        const br1 = [0, 1].map((j) => { const v = [u(0, j, t), u(1, j, t)], m = Math.max(...v); return [v[0] === m, v[1] === m]; });   // br1[j][i]
        const br2 = [0, 1].map((i) => { const v = [u(0, i, t), u(1, i, t)], m = Math.max(...v); return [v[0] === m, v[1] === m]; });   // br2[i][j]
        cells.forEach((k) => {
          k.p1.textContent = fmt(u(k.i, k.j, t)); k.p2.textContent = fmt(u(k.j, k.i, t));
          const a = br1[k.j][k.i], d = br2[k.i][k.j];
          k.r1.style.display = show.b1 && a ? '' : 'none';
          k.r2.style.display = show.b2 && d ? '' : 'none';
          const e = show.eq && a && d;
          k.eq.style.display = e ? '' : 'none';
          k.box.setAttribute('stroke', e ? 'var(--ink)' : 'var(--ink-3)');
          k.box.setAttribute('stroke-width', e ? 6 : 1.5);
          k.box.setAttribute('fill', e ? 'var(--paper-2)' : 'var(--paper)');
        });
        const coop = fmt(2 * b - cc);
        if (!show.eq) status.textContent = `Abating costs the abater ${cc} and gives each firm ${b}. Which cell will the firms end up in?`;
        else if (t < crit) status.textContent = `Pollute is the better reply whatever the other does: it is dominant. Both pollute and get ${fmt(-t)} each, though both abating would give each ${coop}.`;
        else if (t === crit) status.textContent = `At t = c − b = ${crit} each firm is indifferent: abating and polluting pay the same whatever the other does.`;
        else status.textContent = `Now Abate is dominant: both abate and get ${coop} each. The carbon price changed the payoffs, not the firms.`;
        sl.input.value = t; sl.out.textContent = '$' + t + ' if you pollute';
        press(chips, (bt) => show[bt.dataset.k]);
      };
      [['b1', "Firm 1's best replies"], ['b2', "Firm 2's best replies"], ['eq', 'equilibrium']].forEach(([k, s]) => {
        const bt = chip(s, false, () => { show[k] = !show[k]; render(); });
        bt.dataset.k = k; chips.appendChild(bt);
      });
      const PRINT = /[?&](static|print-pdf|view=print)\b/.test(location.search) ||
                    (window.Reveal && typeof Reveal.isPrintView === 'function' && Reveal.isPrintView());
      if (PRINT) { t = G.tPrint; show.b1 = show.b2 = show.eq = true; }
      sl.input.addEventListener('input', () => { t = +sl.input.value; render(); });
      render();
      el.append(wrap(svg), status, E('div', { class: 'game-ctl' }, [sl.row, chips]),
        cap(`Stylised payoffs ($ million): b = ${b}, c = ${cc}. Each cell shows Firm 1's payoff, then Firm 2's.`));
    };

    // =====================================================================
    // Wiring
    // =====================================================================
    const draw = (el, animate) => {
      if (el._cleanup) { try { el._cleanup(); } catch (e) { /* noop */ } el._cleanup = null; }
      el.replaceChildren();
      const fn = CH[el.dataset.chart];
      if (!fn) { el.appendChild(E('p', { class: 'caption', text: 'unknown chart: ' + el.dataset.chart })); console.error('deck-charts.js: unknown chart ' + el.dataset.chart); return; }
      try { el._cleanup = fn(el, { animate: !!animate }) || null; }
      catch (e) { console.error('deck-charts.js: ' + el.dataset.chart, e); el.appendChild(E('p', { class: 'caption', text: 'This chart failed to draw.' })); }
    };

    document.querySelectorAll('.stage[data-chart]').forEach((el) => {
      el.addEventListener('pointerdown', (e) => e.stopPropagation()); // keep reveal's swipe handler off the playables
      el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) b.blur(); }); // so space and arrows keep driving the deck
      el.addEventListener('pointerup', () => { const a = document.activeElement; if (a && a.tagName === 'INPUT') a.blur(); }); // a dragged slider would otherwise eat the arrow keys
      draw(el, false);
    });
    const animateIn = (section) => {
      if (STATIC || !section) return;
      section.querySelectorAll('.stage[data-animate]').forEach((el) => {
        if (el.dataset.animate === 'once' && el._played) return; // the payoff plays once; stepping back shows it finished
        el._played = true; draw(el, true);
      });
    };
    // Prose numbers that read L.DATA: [ ]{.data key="specs.0.beta" d="3"} → the same object the charts draw
    document.querySelectorAll('.data[data-key]').forEach((sp) => {
      const v = L.get(sp.dataset.key);
      if (v === undefined) { console.error('deck-charts.js: no L.DATA entry for ' + sp.dataset.key); sp.textContent = '?'; return; }
      sp.textContent = typeof v === 'number' && sp.dataset.d !== undefined ? L.fmtNum(v, +sp.dataset.d) : String(v);
    });
    if (window.Reveal && typeof Reveal.on === 'function') {
      Reveal.on('slidechanged', (e) => animateIn(e.currentSlide));
      if (typeof Reveal.getCurrentSlide === 'function') animateIn(Reveal.getCurrentSlide());
    }
  }

  const start = () => {
    if (window.Reveal && typeof Reveal.isReady === 'function' && Reveal.isReady()) main();
    else if (window.Reveal && typeof Reveal.on === 'function') Reveal.on('ready', main);
    else main();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
