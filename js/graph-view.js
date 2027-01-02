// Visor interactiu de Targetes d'Escenaris Possibles (Semàntica de Kripke clara i visual)
import { PROP_META } from './logic-engine.js';
import { sfx, reducedMotion } from './sound.js';

const CARD_THEMES = [
  { header: '#4f46e5', border: '#6366f1' },
  { header: '#0e7490', border: '#06b6d4' },
  { header: '#db2777', border: '#ec4899' },
  { header: '#b45309', border: '#f59e0b' },
  { header: '#047857', border: '#10b981' }
];

const SVG_NS = 'http://www.w3.org/2000/svg';

function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  return node;
}

export class MultiverseGraph {
  constructor(container, options = {}) {
    this.container = container;
    this.options = {
      width: 720,
      height: 410,
      allowDrag: true,
      allowToggleProps: true,
      allowEditPortals: true,
      activeProps: ['p', 'q', 'r'],
      onChange: () => {},
      onSelectWorld: () => {},
      ...options
    };

    this.model = { worlds: [], edges: [] };
    this.truthMap = null;
    this.selectedWorldId = null;
    this.portalSourceId = null;
    this.tool = 'interact';
    this.scanState = null;
    this.dragging = null;
    this.currentViewBox = { x: 0, y: 0, w: this.options.width, h: this.options.height };
    this.spread = { x: 1, y: 1 };

    this.initSVG();

    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        // Només compta l'amplada: l'alçada la canvia el mateix dibuix
        const width = this.container.clientWidth;
        if (!width || width === this._width || this.dragging) return;
        this._width = width;
        this.refreshLayout();
      });
      this._ro.observe(this.container);
    }
  }

  isCompactScreen() {
    const cw = this.container?.clientWidth || window.innerWidth || 800;
    return cw < 560 || window.innerWidth < 680;
  }

  // El dibuix creix amb la mida de lletra triada amb «Aa»
  textFactor() {
    return { large: 1.15, xlarge: 1.3 }[document.documentElement.dataset.textScale] || 1;
  }

  initSVG() {
    this.container.innerHTML = '';
    this.svg = el('svg', {
      viewBox: `0 0 ${this.options.width} ${this.options.height}`,
      class: 'multiverse-svg',
      role: 'img',
      'aria-label': 'Dibuix de les targetes i les fletxes. Es pot canviar amb els botons de sota.'
    });

    const defs = el('defs');
    const markers = [
      { id: 'arrow-normal', color: '#4f46e5' },
      { id: 'arrow-witness', color: '#059669' },
      { id: 'arrow-counter', color: '#e11d48' }
    ];
    markers.forEach(m => {
      const marker = el('marker', {
        id: `${m.id}-${this.uid()}`,
        viewBox: '0 0 12 12',
        refX: '10',
        refY: '6',
        markerWidth: '8.5',
        markerHeight: '8.5',
        orient: 'auto-start-reverse'
      });
      marker.appendChild(el('path', {
        d: 'M 1 1.5 L 10.5 6 L 1 10.5 z',
        fill: m.color
      }));
      defs.appendChild(marker);
    });
    this.svg.appendChild(defs);

    this.bgLayer = el('g', { class: 'stars-layer' });
    this.drawDecorations();
    this.svg.appendChild(this.bgLayer);

    this.edgesLayer = el('g', { class: 'edges-layer' });
    this.beamsLayer = el('g', { class: 'beams-layer' });
    this.worldsLayer = el('g', { class: 'worlds-layer' });

    this.svg.appendChild(this.edgesLayer);
    this.svg.appendChild(this.beamsLayer);
    this.svg.appendChild(this.worldsLayer);

    this.setupPointerEvents();
    this.scroller = document.createElement('div');
    this.scroller.className = 'graph-scroll';
    this.scroller.appendChild(this.svg);
    this.container.appendChild(this.scroller);

    this.helperOverlay = document.createElement('div');
    this.helperOverlay.className = 'graph-helper-banner';
    this.container.appendChild(this.helperOverlay);
    this.updateHelperBanner();
  }

  updateHelperBanner() {
    if (!this.helperOverlay) return;
    if (this.tool === 'portal') {
      if (!this.portalSourceId) {
        this.helperOverlay.className = 'graph-helper-banner mode-portal';
        this.helperOverlay.innerHTML = '➡️ Toca la targeta d\'on <strong>surt</strong> la fletxa. Per treure una fletxa, toca-la.';
      } else {
        const srcName = this.model.worlds.find(w => w.id === this.portalSourceId)?.name || this.portalSourceId;
        this.helperOverlay.className = 'graph-helper-banner mode-portal-step2';
        this.helperOverlay.innerHTML = `➡️ La fletxa surt de <strong>${srcName}</strong>. Ara toca la targeta on <strong>arriba</strong>.`;
      }
    } else if (this.tool === 'delete') {
      this.helperOverlay.className = 'graph-helper-banner mode-delete';
      this.helperOverlay.innerHTML = '🗑️ Toca la targeta o la fletxa que vols esborrar.';
    } else {
      this.helperOverlay.className = 'graph-helper-banner mode-interact';
      const tip = this.options.allowToggleProps
        ? '👆 Toca <strong>SÍ</strong> o <strong>NO</strong> sota una targeta per canviar-la.'
        : '➡️ Aquí només pots posar i treure fletxes. Fes servir els botons de sota.';
      this.helperOverlay.innerHTML = tip;
    }
  }

  uid() {
    if (!this._uid) this._uid = Math.random().toString(36).slice(2, 8);
    return this._uid;
  }

  drawDecorations() {
    // Punts suaus decoratius de quadrícula al fons clar, per a qualsevol mida del dibuix
    const id = `punts-${this.uid()}`;
    const pattern = el('pattern', { id, width: 60, height: 60, patternUnits: 'userSpaceOnUse' });
    pattern.appendChild(el('circle', { cx: 40, cy: 40, r: '1.6', fill: '#94a3b8', opacity: '0.28' }));
    this.bgLayer.appendChild(pattern);
    this.bgLayer.appendChild(el('rect', { x: -3000, y: -3000, width: 9000, height: 9000, fill: `url(#${id})` }));
  }

  setModel(model, truthMap = null) {
    this.model = JSON.parse(JSON.stringify(model));

    this.truthMap = truthMap;
    this.portalSourceId = null;
    this.scanState = null;
    if (!this.selectedWorldId || !this.model.worlds.some(w => w.id === this.selectedWorldId)) {
      this.selectedWorldId = this.model.worlds[0]?.id || null;
    }
    this.refreshLayout();
  }

  // Cal cridar-lo quan canvien els models, l'amplada o la mida de lletra
  refreshLayout() {
    this.spread = this.computeSpread();
    this.render();
    this.showSelected();
  }

  // Si el dibuix és més ample que la pantalla, el desplaça fins a la targeta triada
  showSelected() {
    const world = this.model.worlds.find(w => w.id === this.selectedWorldId);
    if (!world) return;
    const { x, w } = this.currentViewBox;
    const center = (this.at(world).x - x) / w * this.svg.clientWidth;
    this.scroller.scrollLeft = center - this.scroller.clientWidth / 2;
  }

  // Les posicions del model no canvien mai per culpa de la pantalla: al dibuix, se separen
  // o s'acosten perquè les targetes no es tapin i el text no s'hagi d'encongir.
  computeSpread() {
    const { worlds } = this.model;
    const { halfW, needW, needH } = this.getWorldBox();
    const compact = this.isCompactScreen();
    const maxW = compact ? this.stageWidth() - 32 : this.options.width - 32;
    const span = (axis) => Math.max(...worlds.map(w => w[axis])) - Math.min(...worlds.map(w => w[axis]));
    let best = { x: 1, y: 1, cost: Infinity };
    for (let y = 1; worlds.length > 1 && y <= 3; y += 0.05) {
      let x = compact ? 0.3 : 1;
      worlds.forEach((a, i) => worlds.slice(i + 1).forEach(b => {
        if (Math.abs(a.y - b.y) * y < needH) x = Math.max(x, needW / Math.max(1, Math.abs(a.x - b.x)));
      }));
      x = Math.min(x, 2.5);
      const cost = 3 * Math.max(0, span('x') * x + 2 * halfW - maxW) + span('y') * y;
      if (cost < best.cost) best = { x, y, cost };
    }
    return best;
  }

  // On es dibuixa una targeta
  at(world) {
    return { id: world.id, x: world.x * this.spread.x, y: world.y * this.spread.y };
  }

  stageWidth() {
    return this.container.clientWidth || Math.max(300, window.innerWidth - 60);
  }

  setTruthMap(truthMap) {
    this.truthMap = truthMap;
    this.render();
  }

  setTool(tool) {
    this.tool = tool;
    this.portalSourceId = null;
    this.render();
  }

  setOptions(partial) {
    this.options = { ...this.options, ...partial };
    this.render();
  }

  triggerScanAnimation(scanState) {
    this.scanState = scanState;
    this.render();
    this.animateLaserOrbs(scanState);
  }

  clearScan() {
    this.scanState = null;
    this.beamsLayer.innerHTML = '';
  }

  getCardSize() {
    const compact = this.isCompactScreen();
    return compact
      ? { w: 132, h: 86, halfW: 66, halfH: 43 }
      : { w: 116, h: 76, halfW: 58, halfH: 38 };
  }

  getPillsMetrics() {
    const compact = this.isCompactScreen();
    const propsList = this.options.activeProps || ['p', 'q', 'r'];
    // En pantalles estretes van l'un sota l'altre: així la targeta és estreta i la lletra, gran
    const stacked = compact && propsList.length > 1;
    const pillW = stacked ? 132 : compact ? 148 : (propsList.length === 1 ? 116 : propsList.length === 2 ? 72 : 56);
    const pillH = compact ? 35 : 27;
    const gap = 6;
    const n = propsList.length;
    const totalW = stacked ? pillW : n * pillW + (n - 1) * gap;
    const totalH = stacked ? n * pillH + (n - 1) * gap : pillH;
    return { propsList, pillW, pillH, gap, totalW, totalH, stacked, compact };
  }

  // Espai que ocupa al dibuix una targeta amb els seus botons, des del centre de la targeta
  getWorldBox() {
    const k = this.textFactor();
    const card = this.getCardSize();
    const { totalW, totalH } = this.getPillsMetrics();
    const halfW = Math.max(card.halfW, totalW / 2) * k;
    const top = card.halfH * k;
    const bottom = (card.halfH + 9 + totalH) * k;
    // Entre dues targetes hi ha de cabre una fletxa
    return { halfW, top, bottom, needW: 2 * halfW + 46, needH: top + bottom + 30 };
  }

  computeDynamicViewBox() {
    const { width, height } = this.options;
    if (this.model.worlds.length === 0) return { x: 0, y: 0, w: width, h: height };

    const { halfW, top, bottom } = this.getWorldBox();
    const places = this.model.worlds.map(w => this.at(w));
    const hasLoop = (id) => this.model.edges.some(e => e.from === id && e.to === id);
    let minX = Math.min(...places.map(w => w.x)) - halfW - 16;
    let maxX = Math.max(...places.map(w => w.x)) + halfW + 16;
    let minY = Math.min(...places.map(w => w.y - top - (hasLoop(w.id) ? 60 : 22)));
    let maxY = Math.max(...places.map(w => w.y)) + bottom + 16;

    if (this.isCompactScreen()) {
      // Mai més ample del que cal: cada unitat del dibuix és, si hi cap, un píxel
      const extraW = Math.max(0, this.stageWidth() - (maxX - minX)) / 2;
      const extraH = Math.max(0, 320 - (maxY - minY)) / 2;
      minX -= extraW;
      maxX += extraW;
      minY -= extraH;
      maxY += extraH;
    } else {
      [minX, maxX] = this.fitRange(minX, maxX, width);
      [minY, maxY] = this.fitRange(minY, maxY, height);
    }
    return { x: Math.round(minX), y: Math.round(minY), w: Math.round(maxX - minX), h: Math.round(maxY - minY) };
  }

  // De 0 a size si hi cap tot; si no, el tros més petit que ho agafi, amb size de mínim
  fitRange(min, max, size) {
    if (min >= 0 && max <= size) return [0, size];
    const extra = Math.max(0, size - (max - min)) / 2;
    return [min - extra, max + extra];
  }

  // Lloc per a una targeta nova sense tapar les altres (targeta + botons de sota).
  // Si el dibuix és ple, la posa més avall.
  findFreeSpot() {
    const { halfW, top, bottom, needW: boxW, needH: boxH } = this.getWorldBox();
    const view = this.computeDynamicViewBox();
    const places = this.model.worlds.map(w => this.at(w));
    const lastInside = view.y + view.h - bottom - 8;
    const overlap = (x, y) => places.reduce((sum, w) =>
      sum + Math.max(0, boxW - Math.abs(w.x - x)) * Math.max(0, boxH - Math.abs(w.y - y)), 0);
    const nearest = (x, y) => Math.min(...places.map(w => Math.hypot(w.x - x, w.y - y)));

    let best = null;
    for (let x = view.x + halfW + 16; x <= view.x + view.w - halfW - 16; x += 10) {
      for (let y = view.y + top + 20; y <= lastInside + 2 * boxH; y += 10) {
        // Primer, que no en tapi cap; després, que quedi dins del dibuix i a prop de les altres
        const cost = [overlap(x, y), Math.max(0, y - lastInside), nearest(x, y)];
        const diff = best ? cost.map((c, i) => c - best.cost[i]).find(d => d !== 0) : -1;
        if (diff < 0) best = { x, y, cost };
      }
    }
    return { x: best.x / this.spread.x, y: best.y / this.spread.y };
  }

  // Punt on un segment des del centre d'una targeta surt del seu contorn, botons inclosos
  rectBorderPoint(cx, cy, ux, uy, pad = 6) {
    const k = this.textFactor();
    const { halfW, halfH } = this.getCardSize();
    const { totalW, totalH } = this.getPillsMetrics();
    const exit = (hw, y0, y1) => {
      const tx = Math.abs(ux) > 0.001 ? (hw * k + pad) / Math.abs(ux) : Infinity;
      const ys = Math.abs(uy) > 0.001 ? [(y0 * k - pad) / uy, (y1 * k + pad) / uy].sort((a, b) => a - b) : [y0 <= 0 && y1 >= 0 ? 0 : Infinity, Infinity];
      return Math.max(0, ys[0]) <= Math.min(tx, ys[1]) ? Math.min(tx, ys[1]) : 0;
    };
    const t = Math.max(exit(halfW, -halfH, halfH), exit(totalW / 2, halfH + 9, halfH + 9 + totalH));
    return { x: cx + ux * t, y: cy + uy * t };
  }

  getEdgeGeometry(fromW, toW, hasReverse) {
    const { top } = this.getWorldBox();
    if (fromW.id === toW.id) {
      const x = fromW.x;
      const y = fromW.y - top - 2;
      const path = `M ${x - 20} ${y} C ${x - 48} ${y - 54}, ${x + 48} ${y - 54}, ${x + 20} ${y}`;
      return { path, isSelf: true, midX: x, midY: y - 42 };
    }

    const dx = toW.x - fromW.x;
    const dy = toW.y - fromW.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;

    const curveOffset = hasReverse ? 28 : 8;
    const nx = -uy * curveOffset;
    const ny = ux * curveOffset;

    const startPt = this.rectBorderPoint(fromW.x, fromW.y, ux, uy, 4);
    const endPt = this.rectBorderPoint(toW.x, toW.y, -ux, -uy, 14);

    const sx = startPt.x + nx * 0.3;
    const sy = startPt.y + ny * 0.3;
    const ex = endPt.x + nx * 0.3;
    const ey = endPt.y + ny * 0.3;

    const cx = (fromW.x + toW.x) / 2 + nx;
    const cy = (fromW.y + toW.y) / 2 + ny;

    const path = `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
    return { path, isSelf: false, sx, sy, cx, cy, ex, ey, midX: cx, midY: cy };
  }

  animateLaserOrbs(scanState) {
    this.beamsLayer.innerHTML = '';
    if (reducedMotion()) return;
    if (!scanState || !scanState.scannedEdges || scanState.scannedEdges.length === 0) return;

    scanState.scannedEdges.forEach((edge, idx) => {
      const fromW = this.model.worlds.find(w => w.id === edge.from);
      const toW = this.model.worlds.find(w => w.id === edge.to);
      if (!fromW || !toW) return;

      const hasReverse = edge.from !== edge.to && this.model.edges.some(e => e.from === edge.to && e.to === edge.from);
      const geom = this.getEdgeGeometry(this.at(fromW), this.at(toW), hasReverse);
      const isWitness = scanState.witnessWorlds.includes(edge.to);
      const isCounter = scanState.counterWorlds.includes(edge.to);
      const color = isWitness ? '#10b981' : isCounter ? '#e11d48' : '#4f46e5';

      const orb = el('circle', { r: '7.5', fill: color, class: 'laser-orb' });
      orb.appendChild(el('animateMotion', { dur: '0.65s', repeatCount: '2', path: geom.path }));
      this.beamsLayer.appendChild(orb);
    });
  }

  buildSceneEmojis(world, propsList) {
    const icons = [];
    if (propsList.includes('p')) {
      icons.push(world.props?.p ? '🌧️' : '☀️');
    }
    if (propsList.includes('q') && world.props?.q) {
      icons.push('☂️');
    }
    if (propsList.includes('r') && world.props?.r) {
      icons.push('🎉');
    }
    if (icons.length === 0) {
      icons.push('🚪');
    }
    return icons.join(' ');
  }

  render() {
    const focusedWorldId = this.worldsLayer.contains(document.activeElement)
      ? document.activeElement.closest('.world-node')?.getAttribute('data-id')
      : null;
    this.edgesLayer.innerHTML = '';
    this.worldsLayer.innerHTML = '';

    const compact = this.isCompactScreen();
    const card = this.getCardSize();
    const pillsInfo = this.getPillsMetrics();

    if (!this.dragging) {
      this.currentViewBox = this.computeDynamicViewBox();
      const vb = this.currentViewBox;
      this.svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
      // Amb la lletra gran, el dibuix es desplaça de costat abans que encongir-se
      const wide = compact && this.textFactor() > 1 && vb.w > this.stageWidth();
      this.svg.style.width = wide ? `${vb.w}px` : '';
      if (wide) this.scroller.setAttribute('tabindex', '0');
      else this.scroller.removeAttribute('tabindex');
    }

    // 1. Dibuixem totes les fletxes de camins possibles
    this.model.edges.forEach((edge) => {
      const fromW = this.model.worlds.find(w => w.id === edge.from);
      const toW = this.model.worlds.find(w => w.id === edge.to);
      if (!fromW || !toW) return;

      const hasReverse = edge.from !== edge.to && this.model.edges.some(e => e.from === edge.to && e.to === edge.from);
      const geom = this.getEdgeGeometry(this.at(fromW), this.at(toW), hasReverse);

      let edgeStatus = 'normal';
      if (this.scanState) {
        const wasScanned = this.scanState.scannedEdges.some(se => se.from === edge.from && se.to === edge.to);
        if (wasScanned) {
          if (this.scanState.witnessWorlds.includes(edge.to)) edgeStatus = 'witness';
          else if (this.scanState.counterWorlds.includes(edge.to)) edgeStatus = 'counter';
        }
      }

      const strokeColor = edgeStatus === 'witness' ? '#059669' : edgeStatus === 'counter' ? '#e11d48' : '#4f46e5';
      const markerKey = edgeStatus === 'witness' ? 'arrow-witness' : edgeStatus === 'counter' ? 'arrow-counter' : 'arrow-normal';

      const g = el('g', { class: `portal-edge-group status-${edgeStatus}` });

      const hitPath = el('path', {
        d: geom.path,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': '22',
        class: 'portal-hit'
      });
      hitPath.addEventListener('click', (ev) => {
        ev.stopPropagation();
        if (!this.options.allowEditPortals) return;
        if (this.tool === 'delete' || this.tool === 'portal' || ev.altKey) {
          this.togglePortal(edge.from, edge.to);
        }
      });

      const glowPath = el('path', {
        d: geom.path,
        fill: 'none',
        stroke: strokeColor,
        'stroke-width': edgeStatus === 'normal' ? '6' : '9',
        opacity: edgeStatus === 'normal' ? '0.16' : '0.34',
        'stroke-linecap': 'round'
      });

      const mainPath = el('path', {
        d: geom.path,
        fill: 'none',
        stroke: strokeColor,
        'stroke-width': compact ? (edgeStatus === 'normal' ? '3.8' : '4.8') : (edgeStatus === 'normal' ? '3' : '4'),
        'stroke-dasharray': '9 6',
        'marker-end': `url(#${markerKey}-${this.uid()})`,
        class: 'portal-flow-line'
      });

      g.appendChild(glowPath);
      g.appendChild(mainPath);
      g.appendChild(hitPath);
      this.edgesLayer.appendChild(g);
    });

    // 2. Dibuixem cada Escenari Possible com una Targeta Visual Clara (Finestra + Interruptors)
    this.updateHelperBanner();
    this.model.worlds.forEach((world, idx) => {
      const theme = CARD_THEMES[(world.skin ?? idx) % CARD_THEMES.length];
      const isSelected = this.selectedWorldId === world.id;
      const isPortalSource = this.portalSourceId === world.id;

      const truth = this.truthMap ? this.truthMap[world.id] : null;
      const { propsList, pillW, pillH, gap, totalW, stacked } = pillsInfo;

      const place = this.at(world);
      const propsSummary = propsList.map(p => `${PROP_META[p].label}: ${world.props?.[p] ? 'sí' : 'no'}`).join(', ');
      const truthSummary = truth === true ? ', fórmula certa' : truth === false ? ', fórmula falsa' : '';
      const g = el('g', {
        transform: `translate(${place.x}, ${place.y}) scale(${this.textFactor()})`,
        class: `world-node ${isSelected ? 'is-selected' : ''} ${isPortalSource ? 'is-portal-source' : ''}`,
        'data-id': world.id,
        tabindex: '0',
        role: 'button',
        'aria-label': `${world.name} (${propsSummary}${truthSummary}). Enter per seleccionar; fletxes del teclat per moure.`
      });

      // Marc de selecció o d'origen de camí
      if (isSelected || isPortalSource) {
        g.appendChild(el('rect', {
          x: -card.halfW - 6,
          y: -card.halfH - 6,
          width: card.w + 12,
          height: card.h + 12,
          rx: 20,
          fill: 'none',
          stroke: isPortalSource ? '#f59e0b' : '#6366f1',
          'stroke-width': '2.6',
          'stroke-dasharray': isPortalSource ? '6 5' : 'none',
          class: 'selection-halo'
        }));
      }

      // Fons de la finestra de l'escenari (canvia entre cel assolellat i cel de pluja!)
      const isRaining = propsList.includes('p') && Boolean(world.props?.p);
      const bodyFill = isRaining ? '#e0f2fe' : '#fefce8';
      const borderStroke = truth === true ? '#10b981' : truth === false ? '#f43f5e' : theme.border;
      const borderWidth = truth !== null && truth !== undefined ? '3.4' : '2.2';

      // Targeta base blanca/acolorida
      g.appendChild(el('rect', {
        x: -card.halfW,
        y: -card.halfH,
        width: card.w,
        height: card.h,
        rx: 15,
        fill: bodyFill,
        stroke: borderStroke,
        'stroke-width': borderWidth
      }));

      // Capçalera superior amb el nom de l'escenari
      const headerH = compact ? 28 : 24;
      g.appendChild(el('path', {
        d: `M ${-card.halfW + 1} ${-card.halfH + headerH} L ${-card.halfW + 1} ${-card.halfH + 14} Q ${-card.halfW + 1} ${-card.halfH + 1} ${-card.halfW + 14} ${-card.halfH + 1} L ${card.halfW - 14} ${-card.halfH + 1} Q ${card.halfW - 1} ${-card.halfH + 1} ${card.halfW - 1} ${-card.halfH + 14} L ${card.halfW - 1} ${-card.halfH + headerH} Z`,
        fill: theme.header
      }));

      const titleText = el('text', {
        x: compact ? -8 : -7, // deixa lloc al ✓ o al ✗ de la cantonada
        y: -card.halfH + (compact ? 19 : 16.5),
        'text-anchor': 'middle',
        fill: '#ffffff',
        'font-weight': '800',
        'font-size': compact ? '13.5' : '11.8'
      });
      titleText.textContent = world.name;
      g.appendChild(titleText);

      // Escena visual amb icones grans al centre de la targeta (☀️ / 🌧️ / ☂️ / 🎉)
      const sceneStr = this.buildSceneEmojis(world, propsList);
      const sceneText = el('text', {
        x: 0,
        y: card.halfH - (compact ? 18 : 15),
        'text-anchor': 'middle',
        'font-size': compact ? '25' : '21'
      });
      sceneText.textContent = sceneStr;
      g.appendChild(sceneText);

      // Insígnia de Veritat / Falsedat a la cantonada superior dreta de la targeta
      if (truth !== null && truth !== undefined) {
        const badgeG = el('g', { transform: `translate(${card.halfW - 4}, ${-card.halfH + 4})` });
        badgeG.appendChild(el('circle', {
          r: compact ? '14' : '11.5',
          fill: truth ? '#10b981' : '#f43f5e',
          stroke: '#ffffff',
          'stroke-width': '2.5'
        }));
        const bTxt = el('text', {
          y: compact ? '5' : '4.2',
          'text-anchor': 'middle',
          fill: '#ffffff',
          'font-size': compact ? '14.5' : '12',
          'font-weight': '900'
        });
        bTxt.textContent = truth ? '✓' : '✗';
        badgeG.appendChild(bTxt);
        g.appendChild(badgeG);
      }

      // Botons d'interruptor ben clars (SÍ / NO) sota la targeta d'escenari
      const startX = -totalW / 2;

      propsList.forEach((propName, pIdx) => {
        const isTrue = Boolean(world.props?.[propName]);
        const meta = PROP_META[propName];
        const px = stacked ? startX : startX + pIdx * (pillW + gap);
        const py = card.halfH + 9 + (stacked ? pIdx * (pillH + gap) : 0);

        const pillG = el('g', {
          transform: `translate(${px}, ${py})`,
          class: `prop-pill ${isTrue ? 'prop-on' : 'prop-off'} ${this.options.allowToggleProps ? 'clickable' : ''}`
        });

        pillG.appendChild(el('rect', {
          width: pillW,
          height: pillH,
          rx: pillH / 2,
          fill: isTrue ? meta.color : '#ffffff',
          stroke: isTrue ? (meta.border || '#4f46e5') : '#94a3b8',
          'stroke-width': isTrue ? '2.2' : '1.5'
        }));

        const shortWord = propsList.length === 1
          ? `${meta.emoji} ${meta.label}: ${isTrue ? 'SÍ' : 'NO'}`
          : stacked ? `${meta.emoji} ${propName}: ${isTrue ? 'SÍ' : 'NO'}`
          : `${meta.emoji}${this.options.showLetters ? `${propName}:` : ' '}${isTrue ? 'SÍ' : 'NO'}`;

        const pText = el('text', {
          x: pillW / 2,
          y: compact ? 22.5 : 17.5,
          'text-anchor': 'middle',
          fill: isTrue ? '#0f172a' : '#475569',
          'font-size': compact ? (propsList.length === 1 ? '15.5' : '13.5') : (propsList.length === 1 ? '11.8' : '10.8'),
          'font-weight': '800'
        });
        pText.textContent = shortWord;
        pillG.appendChild(pText);

        pillG.addEventListener('pointerdown', (ev) => ev.stopPropagation());
        pillG.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (!this.options.allowToggleProps) return;
          this.toggleProp(world, propName);
        });

        g.appendChild(pillG);
      });

      g.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        this.handleWorldPointerDown(ev, world);
      });

      g.addEventListener('keydown', (ev) => {
        this.handleWorldKeyDown(ev, world);
      });

      this.worldsLayer.appendChild(g);
    });

    if (focusedWorldId) {
      this.worldsLayer.querySelector(`[data-id="${focusedWorldId}"]`)?.focus({ preventScroll: true });
    }
  }

  getSVGCoords(ev) {
    const rect = this.svg.getBoundingClientRect();
    const vb = this.currentViewBox || { x: 0, y: 0, w: this.options.width, h: this.options.height };
    const ratioX = (ev.clientX - rect.left) / (rect.width || 1);
    const ratioY = (ev.clientY - rect.top) / (rect.height || 1);
    return {
      x: vb.x + ratioX * vb.w,
      y: vb.y + ratioY * vb.h
    };
  }

  handleWorldKeyDown(ev, world) {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      if (this.tool === 'delete') {
        this.removeWorld(world.id);
        return;
      }
      if (this.tool === 'portal' && this.options.allowEditPortals) {
        if (!this.portalSourceId) {
          this.portalSourceId = world.id;
          this.selectedWorldId = world.id;
          sfx.playClick();
          this.options.onSelectWorld(world.id);
          this.render();
        } else {
          const src = this.portalSourceId;
          this.portalSourceId = null;
          this.togglePortal(src, world.id);
        }
        return;
      }
      this.selectedWorldId = world.id;
      sfx.playClick();
      this.options.onSelectWorld(world.id);
      this.render();
      return;
    }

    const dirs = {
      ArrowLeft: [-22, 0],
      ArrowRight: [22, 0],
      ArrowUp: [0, -22],
      ArrowDown: [0, 22]
    };
    if (dirs[ev.key] && this.options.allowDrag) {
      ev.preventDefault();
      const [dx, dy] = dirs[ev.key];
      const vb = this.currentViewBox || { x: 0, y: 0, w: this.options.width, h: this.options.height };
      const { halfW, top, bottom } = this.getWorldBox();
      const nextX = Math.max(vb.x + halfW + 8, Math.min(vb.x + vb.w - halfW - 8, this.at(world).x + dx));
      const nextY = Math.max(vb.y + top + 8, Math.min(vb.y + vb.h - bottom - 8, this.at(world).y + dy));
      world.x = nextX / this.spread.x;
      world.y = nextY / this.spread.y;
      this.selectedWorldId = world.id;
      this.clearScan();
      this.render();
      this.options.onChange(this.model);
    }
  }

  handleWorldPointerDown(ev, world) {
    if (this.tool === 'delete') {
      this.removeWorld(world.id);
      return;
    }

    if ((this.tool === 'portal' || ev.shiftKey) && this.options.allowEditPortals) {
      if (!this.portalSourceId) {
        this.portalSourceId = world.id;
        this.selectedWorldId = world.id;
        sfx.playClick();
        this.options.onSelectWorld(world.id);
      } else {
        const src = this.portalSourceId;
        this.portalSourceId = null;
        this.togglePortal(src, world.id);
      }
      return;
    }

    this.selectedWorldId = world.id;
    sfx.playClick();
    this.options.onSelectWorld(world.id);

    if (this.options.allowDrag) {
      const pt = this.getSVGCoords(ev);
      this.dragging = {
        world,
        offsetX: this.at(world).x - pt.x,
        offsetY: this.at(world).y - pt.y,
        moved: false
      };
    }
    this.render();
  }

  toggleProp(world, prop) {
    world.props[prop] = !world.props[prop];
    sfx.playToggle(world.props[prop]);
    this.clearScan();
    this.options.onChange(this.model);
  }

  // Sempre ha de quedar una targeta
  removeWorld(id) {
    if (this.model.worlds.length <= 1) {
      sfx.playError();
      return;
    }
    this.model.worlds = this.model.worlds.filter(w => w.id !== id);
    this.model.edges = this.model.edges.filter(e => e.from !== id && e.to !== id);
    if (this.selectedWorldId === id) this.selectedWorldId = this.model.worlds[0].id;
    if (this.portalSourceId === id) this.portalSourceId = null;
    sfx.playPortal(false);
    this.clearScan();
    this.options.onChange(this.model);
  }

  togglePortal(fromId, toId) {
    const idx = this.model.edges.findIndex(e => e.from === fromId && e.to === toId);
    if (idx >= 0 && this.model.edges[idx].locked) {
      sfx.playError();
      this.render();
      return;
    }
    if (idx >= 0) {
      this.model.edges.splice(idx, 1);
      sfx.playPortal(false);
    } else {
      this.model.edges.push({ from: fromId, to: toId });
      sfx.playPortal(true);
    }
    this.clearScan();
    this.options.onChange(this.model);
  }

  setupPointerEvents() {
    this.svg.addEventListener('pointermove', (ev) => {
      if (!this.dragging) return;
      const pt = this.getSVGCoords(ev);
      const vb = this.currentViewBox || { x: 0, y: 0, w: this.options.width, h: this.options.height };
      const { halfW, top, bottom } = this.getWorldBox();
      const x = Math.max(vb.x + halfW + 8, Math.min(vb.x + vb.w - halfW - 8, pt.x + this.dragging.offsetX));
      const y = Math.max(vb.y + top + 8, Math.min(vb.y + vb.h - bottom - 8, pt.y + this.dragging.offsetY));
      this.dragging.world.x = x / this.spread.x;
      this.dragging.world.y = y / this.spread.y;
      this.dragging.moved = true;
      this.render();
    });

    // Al mòbil, el fons del dibuix deixa desplaçar la pàgina; una targeta que s'arrossega, no
    this.svg.addEventListener('touchmove', (ev) => {
      if (this.dragging && ev.cancelable) ev.preventDefault();
    }, { passive: false });

    const endDrag = () => {
      if (this.dragging) {
        const wasMoved = this.dragging.moved;
        const draggedWorld = this.dragging.world;
        this.dragging = null;
        if (wasMoved) {
          this.render();
          this.options.onChange(this.model);
        } else if (
          this.tool === 'interact' &&
          this.options.allowToggleProps &&
          (this.options.activeProps || []).length === 1
        ) {
          this.toggleProp(draggedWorld, this.options.activeProps[0]);
        }
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    // Tocar fora de les targetes deixa estar la fletxa a mig fer. Amb el dit, el clic de la targeta que
    // s'acaba de triar també arriba fins aquí, i no l'ha d'anul·lar.
    this.svg.addEventListener('click', (ev) => {
      if (this.portalSourceId && !ev.target.closest('.world-node')) {
        this.portalSourceId = null;
        this.render();
      }
    });
  }
}
