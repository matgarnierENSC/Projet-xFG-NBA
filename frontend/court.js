/**
 * court.js — Terrain NBA + Shot Chart SVG.
 * Coordonnées dataset : LOC_X en pieds [-25, 25], LOC_Y en pieds [0, ~42]
 * Mapping SVG         : viewBox 0 0 500 470
 */

// Centre du panier en coordonnées SVG — source unique de vérité
const BASKET_X = 250;
const BASKET_Y = 41.75;

export function toSVG(locX, locY) {
  return {
    x: -locX * 10 + BASKET_X,
    y: (locY - 5) * 10 + BASKET_Y,
  };
}

// ── Dessin du terrain ────────────────────────────────────────────────────────
export function drawCourt(svgEl) {
  const ns = 'http://www.w3.org/2000/svg';
  const bx = BASKET_X, by = BASKET_Y;

  function el(tag, attrs, parent) {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    (parent ?? svgEl).appendChild(e);
    return e;
  }

  const lc   = 'rgba(255,255,255,0.18)';
  const acc  = '#e8863a';
  const base = { stroke: lc, fill: 'none', 'stroke-width': 1.2 };

  // Defs — glow pour le panier
  const defs = el('defs', {});
  const glow = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
  el('feGaussianBlur', { stdDeviation: '3', in: 'SourceGraphic', result: 'blur' }, glow);
  const merge = el('feMerge', {}, glow);
  el('feMergeNode', { in: 'blur' }, merge);
  el('feMergeNode', { in: 'SourceGraphic' }, merge);

  // Fond avec subtil gradient radial
  const grad = el('radialGradient', { id: 'court-bg', cx: '50%', cy: '10%', r: '80%' }, defs);
  el('stop', { offset: '0%', 'stop-color': '#171b26' }, grad);
  el('stop', { offset: '100%', 'stop-color': '#0c0e14' }, grad);
  el('rect', { x: 0, y: 0, width: 500, height: 470, fill: 'url(#court-bg)' });

  // Lignes terrain
  el('line', { x1: 0,   y1: 0,   x2: 500, y2: 0,   ...base });
  el('line', { x1: 0,   y1: 0,   x2: 0,   y2: 420, ...base });
  el('line', { x1: 500, y1: 0,   x2: 500, y2: 420, ...base });
  el('line', { x1: 30,  y1: 0,   x2: 30,  y2: 92,  ...base });
  el('line', { x1: 470, y1: 0,   x2: 470, y2: 92,  ...base });
  el('path', { d: `M 30 92 A 237.5 237.5 0 0 1 470 92`, ...base });
  el('rect', { x: 170, y: 0, width: 160, height: 190,   ...base });
  el('path', { d: `M 210 ${by} A 40 40 0 0 1 290 ${by}`, ...base });
  el('line', { x1: 170, y1: 190, x2: 330, y2: 190, ...base });
  el('path', { d: `M 170 190 A 80 80 0 0 1 330 190`, ...base });
  el('path', { d: `M 170 190 A 80 80 0 0 0 330 190`,
    stroke: lc, fill: 'none', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' });

  // Panier avec glow
  el('circle', { cx: bx, cy: by, r: 7.5, stroke: acc, fill: 'none',
    'stroke-width': 1.5, filter: 'url(#glow)' });
  el('line', { x1: 220, y1: 30, x2: 280, y2: 30, stroke: acc, 'stroke-width': 1.5 });

  // Demi-terrain
  el('circle', { cx: 250, cy: 420, r: 60, ...base });
  el('line',   { x1: 0, y1: 420, x2: 500, y2: 420, ...base });

  // Shot layer
  el('g', { id: 'shot-layer' });
}

// ── Shot chart : points individuels ──────────────────────────────────────────
export function renderShots(svgEl, shots) {
  const layer = svgEl.querySelector('#shot-layer');
  if (!layer) return;
  layer.innerHTML = '';
  layer.style.mixBlendMode = 'screen';

  // Shuffle pour éviter que les verts soient toujours par-dessus les rouges
  const shuffled = [...shots];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const ns = 'http://www.w3.org/2000/svg';
  for (const s of shuffled) {
    const { x: cx, y: cy } = toSVG(s.LOC_X, s.LOC_Y);
    if (cx < 0 || cx > 500 || cy < 0 || cy > 470) continue;

    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', cx);
    c.setAttribute('cy', cy);
    c.setAttribute('r',  s.SHOT_MADE_FLAG ? '2.2' : '2');
    c.setAttribute('fill', s.SHOT_MADE_FLAG ? '#4ade80' : '#ff6b6b');
    c.setAttribute('fill-opacity', '0.6');
    layer.appendChild(c);
  }
}

export function clearChart(svgEl) {
  const sl = svgEl.querySelector('#shot-layer');
  if (sl) { sl.innerHTML = ''; sl.style.mixBlendMode = ''; }
}
