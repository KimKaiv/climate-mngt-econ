/* js/deck-charts.js — the deck's stages.
 *
 * A slide asks for a chart with
 *     <div class="stage" data-chart="name"></div>
 * and adds data-animate when the chart's build-in should replay every time the
 * slide is shown. A chart is CH[name] = (el, { animate }) => optional cleanup.
 * Numbers come from LIB.DATA in js/lib.js; anything stylised says so in its caption.
 *
 * Charts:
 *   mac-price      two marginal-abatement-cost lines and a draggable carbon price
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

    // =====================================================================
    // mac-price: two marginal-abatement-cost lines and a carbon price the
    // presenter drags up. Each firm cuts until its MAC reaches the price;
    // the card adds the two cuts and compares them with the 100-tonne target.
    // =====================================================================
    CH['mac-price'] = (el) => {
      const F = D.firms, Q = D.Q, xmax = 160;
      const c = L.chart(680, 380, { l: 62, r: 24, t: 34, b: 48 }, [0, xmax], [0, 100]);
      L.axisY(c, [0, 20, 40, 60, 80, 100], (v) => '€' + v, 'cost of the last tonne cut, € per tonne');
      L.axisX(c, [0, 25, 50, 75, 100, 125, 150], (v) => v, 'tonnes cut by each firm');
      // the two MAC lines, labelled at their ends
      F.forEach((f) => {
        const qEnd = Math.min(xmax, 100 / f.c);
        c.g.appendChild(S('path', { d: L.linePath([[c.x(0), c.y(0)], [c.x(qEnd), c.y(f.c * qEnd)]]), stroke: f.color, 'stroke-width': 4, fill: 'none' }));
        // label beside the line, at 80 EUR/t for the steep line and near the end for the shallow one
        const lq = f.c > 1 ? 80 / f.c : Math.min(qEnd, xmax) - 2;
        const steep = f.c > 1;
        c.g.appendChild(S('text', { x: c.x(lq) + (steep ? 12 : 0), y: c.y(f.c * lq) + (steep ? 4 : -12), 'text-anchor': steep ? 'start' : 'end', class: 'lbl', fill: 'var(--ink)', text: `${f.name}: MAC = ${f.c} × q` }));
      });
      // the price line, the two crossing points and their drops to the axis
      const pl = S('line', { x1: c.m.l, x2: c.W - c.m.r, stroke: 'var(--price)', 'stroke-width': 3 });
      const pt = S('text', { x: c.W - c.m.r, 'text-anchor': 'end', class: 'lbl-mono', fill: 'var(--price)' });
      const marks = F.map((f) => {
        const drop = S('line', { stroke: f.color, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
        const dot = S('circle', { r: 7, fill: 'var(--paper)', stroke: f.color, 'stroke-width': 3 });
        const lab = S('text', { 'text-anchor': 'start', class: 'lbl-mono', fill: 'var(--ink)' });
        c.g.append(drop, dot, lab);
        return { f, drop, dot, lab };
      });
      c.g.append(pl, pt);
      // the card: the running sum against the target
      const card = S('g');   // lower-right; placed above the price line at low prices, below it at high ones
      const t1 = S('text', { x: 12, y: 24, class: 'lbl' }), t2 = S('text', { x: 12, y: 48, class: 'lbl-mono' });
      card.append(S('rect', { width: 230, height: 62, rx: 6, fill: 'var(--paper)', stroke: 'var(--line)' }), t1, t2);
      c.g.appendChild(card);
      const sl = L.slider('carbon price', 0, D.pMax, D.pStart, 1, (v) => '€' + v + '/t', 'dk-price');
      const set = (p) => {
        p = L.clamp(Math.round(p), 0, D.pMax);
        const y = c.y(p);
        pl.setAttribute('y1', y); pl.setAttribute('y2', y);
        pt.setAttribute('y', y - 8); pt.textContent = `carbon price €${p}/t`;
        card.setAttribute('transform', `translate(${c.W - c.m.r - 232},${p < 40 ? y - 30 - 62 : y + 14})`);
        let total = 0;
        marks.forEach((m) => {
          const q = Math.min(p / m.f.c, xmax); total += p / m.f.c;
          const x = c.x(q);
          m.dot.setAttribute('cx', x); m.dot.setAttribute('cy', y);
          m.drop.setAttribute('x1', x); m.drop.setAttribute('x2', x); m.drop.setAttribute('y1', y); m.drop.setAttribute('y2', c.H - c.m.b);
          m.lab.setAttribute('x', x + 6); m.lab.setAttribute('y', c.H - c.m.b - 8); m.lab.textContent = Math.round(p / m.f.c) + ' t';
        });
        const tot = Math.round(total), hit = Math.abs(total - Q) < 0.5;
        t1.textContent = hit ? 'Target met: 100 tonnes cut' : (total < Q ? 'Below the 100-tonne target' : 'Beyond the 100-tonne target');
        t1.setAttribute('fill', hit ? 'var(--price)' : 'var(--ink)');
        t2.textContent = `${Math.round(p / F[0].c)} + ${Math.round(p / F[1].c)} = ${tot} t`;
        sl.input.value = p; sl.out.textContent = '€' + p + '/t';
      };
      // print and ?static show the finished state (target met); a live deck starts below it
      // (reduced-motion only stops animation, so it does not move the starting point)
      const PRINT = /[?&](static|print-pdf|view=print)\b/.test(location.search) ||
                    (window.Reveal && typeof Reveal.isPrintView === 'function' && Reveal.isPrintView());
      set(PRINT ? D.pStar : D.pStart);
      sl.input.addEventListener('input', () => set(+sl.input.value));
      // drag anywhere on the chart to move the price
      let down = false;
      const yOf = (e) => { const q = c.svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(c.svg.getScreenCTM().inverse()).y; };
      const up = () => { down = false; };
      c.svg.style.cursor = 'ns-resize'; c.svg.style.touchAction = 'none';
      c.svg.addEventListener('pointerdown', (e) => { down = true; set(c.y.invert(yOf(e))); });
      c.svg.addEventListener('pointermove', (e) => { if (down) set(c.y.invert(yOf(e))); });
      window.addEventListener('pointerup', up);
      el.append(wrap(c.svg), sl.row, cap('Stylised example: two linear cost curves chosen for round numbers, not estimates. Drag the chart or the slider to set the price.'));
      return () => window.removeEventListener('pointerup', up);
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
