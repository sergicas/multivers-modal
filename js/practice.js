// Pràctica guiada de missions, reptes de construir i reptes de detectiu («Té raó en Krip?»).
import { parseFormula, evaluateAST } from './logic-engine.js';
import { sfx, reducedMotion } from './sound.js';

// Cada botó diu què farà quan el toquis; com estan les coses ara, ho ensenya el dibuix.
// [propietat][com està ara] = [icona, què fa el botó]
const ACTIONS = {
  p: { true: ['☀️', 'Fes sol'], false: ['🌧️', 'Fes ploure'] },
  q: { true: ['✋', 'Treu paraigua'], false: ['☂️', 'Posa paraigua'] },
  r: { true: ['🚫', 'Treu festa'], false: ['🎈', 'Fes festa'] }
};

// El mateix que es veu al dibuix, dit amb paraules (per al lector de pantalla)
const SEEN = {
  p: { true: 'plou', false: 'fa sol' },
  q: { true: 'amb paraigua', false: 'sense paraigua' },
  r: { true: 'hi ha festa', false: 'no hi ha festa' }
};

// Sol i pluja darrere els vidres d'una finestra
const SKY = `
  <span class="win-sun" aria-hidden="true">☀️</span>
  <span class="win-cloud" aria-hidden="true">☁️</span>
  <span class="win-cloud win-cloud-2" aria-hidden="true">☁️</span>
  <span class="win-rain" aria-hidden="true">${'<i></i>'.repeat(14)}</span>`;

// Què vol dir cada signe quan s'ensenya la fórmula. Una pràctica ho pot concretar amb "means".
const SIGNS = {
  p: 'plou',
  q: 'portes paraigua',
  r: 'hi ha festa',
  '¬': 'no',
  '∧': 'i',
  '∨': 'o (una, l\'altra o totes dues)',
  '→': 'si…, aleshores…',
  '↔': 'si i només si',
  '◇': 'pot passar que',
  '□': 'segur que'
};

const ARROW_COLOR = '#4f46e5';
const GHOST_COLOR = '#94a3b8';
const ROAD_COLOR = '#e0e7ff';
let boardCount = 0;

// Què es demana d'entrada: si hi ha camins, que en Krip hi camini i es vegi què hi troba
const lookText = (board) => board.task.first
  || (board.canWalk() ? 'Toca 👣 i mira on arriba en Krip. És veritat el que diu?' : 'Mira el dibuix. És veritat?');

// Nom d'una targeta sense la icona del davant
export const plainName = (world) => world.name.replace(/^\S+\s/, '');

// La fórmula sencera, què vol dir cada tros i què vol dir cada signe que hi surt (i cap més)
export function renderTaskSymbolsHtml(task) {
  const { formula, pieces, symbolsNote } = task;
  const text = task.phrase || task.claim || '';
  const means = { ...SIGNS, ...task.means };
  if (text.includes('però')) means['∧'] = 'i» o «però';
  const signs = Object.keys(means).filter(sign => formula.includes(sign));
  const list = (rows) => rows.map(([code, desc]) => `<li><code>${code}</code><span>${desc}</span></li>`).join('');
  return `
    <p class="pr-formula"><code>${formula}</code></p>
    ${pieces ? `<p>Tros a tros:</p><ul class="pr-pieces">${list(pieces)}</ul>` : ''}
    ${symbolsNote ? `<p>${symbolsNote}</p>` : ''}
    <p>Aquí, cada signe vol dir:</p>
    <ul class="pr-pieces pr-signs">${list(signs.map(sign => [sign, `«${means[sign]}»`]))}</ul>`;
}

// ==================== EL DIBUIX: TARGETES I CAMINS ====================
// Els camins es dibuixen amb una fletxa (arrow). En Krip hi camina quan es toca 👣, i així es veu on porten.
export class PracticeBoard {
  constructor(container, onChange = () => {}) {
    this.container = container;
    this.onChange = onChange;
    this.onPickWorld = null;
    this.markerId = `pr-arrow-${++boardCount}`;
    this.locked = false;
    this.points = [];
    this.pickableWorlds = [];
    this.pickedWorld = null;
    this.wrongWorlds = [];
    this.container.addEventListener('click', (ev) => this.handleClick(ev));
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => this.drawArrows()).observe(this.container);
    }
  }

  load(task) {
    this.task = task;
    this.model = JSON.parse(JSON.stringify(task.model));
    this.at = 'w1'; // la targeta on és en Krip
    this.walked = null;
    this.locked = false;
    this.points = [];
    this.pickableWorlds = [];
    this.pickedWorld = null;
    this.wrongWorlds = [];
  }

  handleClick(ev) {
    // Quan cal triar una targeta, serveix tota la targeta i no només el botó
    const card = ev.target.closest('.pr-card.is-pickable');
    if (card) {
      this.onPickWorld?.(card.dataset.card);
      return;
    }
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.walkTo) {
      // Mirar on porta un camí sempre es pot fer, també mentre es pregunta
      this.walked = { from: btn.dataset.walkFrom, to: btn.dataset.walkTo };
      this.at = btn.dataset.walkTo;
      sfx.playPortal(true);
      this.render(this.is);
      return;
    }
    if (this.locked) return;
    if (btn.dataset.prop) {
      const { props } = this.model.worlds.find(w => w.id === btn.dataset.world);
      props[btn.dataset.prop] = !props[btn.dataset.prop];
      sfx.playToggle(props[btn.dataset.prop]);
    } else if (btn.dataset.from && btn.dataset.to) {
      const { from, to } = btn.dataset;
      const idx = this.model.edges.findIndex(e => e.from === from && e.to === to);
      if (idx >= 0) this.model.edges.splice(idx, 1);
      if (idx >= 0) this.at = 'w1'; // sense aquell camí, potser ja no hi podria haver arribat
      else this.model.edges.push({ from, to });
      sfx.playPortal(idx < 0);
    } else {
      return;
    }
    this.onChange(this.model);
  }

  // Totes les fletxes que es dibuixen: les que hi són i, puntejades, les que ara es poden posar.
  // Mentre es pregunta, les que falten no es dibuixen: semblaria que el camí ja hi és.
  arrows() {
    const editable = this.task?.arrows || [];
    const same = (e, [from, to]) => e.from === from && e.to === to;
    return [
      ...this.model.edges.map(e => ({ ...e, on: true, editable: editable.some(pair => same(e, pair)) })),
      ...(this.locked ? [] : editable).filter(pair => !this.model.edges.some(e => same(e, pair)))
        .map(([from, to]) => ({ from, to, on: false, editable: true }))
    ];
  }

  // El que algú s'imagina no és cap lloc on es pugui anar: hi van bombolles de pensament i no camins
  get imagines() {
    return this.model.worlds.some(w => w.name.startsWith('💭'));
  }

  // És un dibuix amb camins, encara que ara no n'hi hagi cap?
  get hasPaths() {
    return this.model.edges.length > 0 || Boolean(this.task?.arrows);
  }

  canWalk() {
    return !this.still && !this.imagines && this.model.edges.length > 0;
  }

  // Sempre es pot tornar a sortir de la primera targeta; de les altres, només quan en Krip hi és
  walkable(arrow) {
    return arrow.on && this.canWalk() && !this.pickableWorlds.length && (arrow.from === 'w1' || arrow.from === this.at);
  }

  // Hi ha alguna fletxa que faci la volta per la dreta?
  hasSideArrow() {
    const rowOf = (id) => this.model.worlds.find(w => w.id === id)?.row || 1;
    return this.arrows().some(a => a.from === a.to || rowOf(a.to) - rowOf(a.from) > 1);
  }

  // Entre dues files cal més espai si hi ha d'anar un botó de fletxa
  hasButtonAbove(row) {
    const rowOf = (id) => this.model.worlds.find(w => w.id === id).row;
    const walks = this.canWalk() ? this.model.edges.map(e => [e.from, e.to]) : [];
    return [...(this.task?.arrows || []), ...walks].some(([from, to]) =>
      from === to ? rowOf(from) === row - 1 : rowOf(from) === row - 1 && rowOf(to) === row);
  }

  // La finestra d'una targeta: el que hi passa es veu, no s'ha de llegir
  sceneHtml(world, props) {
    const has = (prop) => props.includes(prop) && Boolean(world.props[prop]);
    const [, icon, thing] = world.text?.match(/^(\S+)\s+(.*)$/) || [];
    const seen = [world.text ? thing : '', ...props.map(prop => SEEN[prop][Boolean(world.props[prop])])].filter(Boolean);
    return `
      <div class="win-scene pr-scene ${has('p') ? 'is-raining' : ''} ${world.name.startsWith('💭') ? 'is-idea' : ''}"
        role="img" aria-label="${plainName(world)}: ${seen.join(', ') || 'no hi passa res'}">
        ${SKY}
        ${has('r') ? '<span class="sc-party" aria-hidden="true">🎈🎉🎈</span>' : ''}
        ${props.includes('q') ? `<span class="sc-kid" aria-hidden="true">${has('q') ? '<b>☂️</b>' : ''}🧒</span>` : ''}
        ${world.text ? `<span class="sc-thing" aria-hidden="true">${icon}<small>${thing}</small></span>` : ''}
      </div>`;
  }

  actionHtml(world, prop) {
    if (this.locked || !world.edit?.includes(prop)) return '';
    if (this.offer && !this.offer.some(pt => pt.world === world.id && pt.prop === prop)) return '';
    const [icon, text] = ACTIONS[prop][Boolean(world.props[prop])];
    const pointed = this.points.some(pt => pt.world === world.id && pt.prop === prop);
    return `<button type="button" class="pr-toggle ${pointed ? 'is-pointed' : ''}"
      data-world="${world.id}" data-prop="${prop}" aria-label="${plainName(world)}: ${text}"><span class="pr-ico" aria-hidden="true">${icon}</span><span>${text}</span></button>`;
  }

  cardHtml(world, is) {
    const props = Object.keys(world.props || {}).filter(prop =>
      world.edit?.includes(prop) || (!world.text && (!world.show || world.show.includes(prop))));
    const note = this.task?.cardNote?.(world, is);
    const canPick = this.pickableWorlds.includes(world.id);
    const isPicked = this.pickedWorld === world.id;
    const isWrong = this.wrongWorlds.includes(world.id);
    const isHere = this.at === world.id && !this.still && !this.imagines && this.hasPaths;
    const pickHtml = isPicked
      ? `<div class="pr-card-note is-ok">✓ Aquesta ho demostra!</div>`
      : canPick
        ? `<button type="button" class="pr-toggle pr-pick-btn ${isWrong ? 'is-wrong-pick' : ''}"
            data-pick="${world.id}" aria-label="Tria ${plainName(world)} com a prova">${isWrong ? '✗ Una altra' : '👆 Aquesta!'}</button>`
        : '';
    const actions = props.map(prop => this.actionHtml(world, prop)).join('');

    return `
      <div class="pr-card ${world.row > 1 ? 'is-below' : ''} ${this.hasButtonAbove(world.row) ? 'has-button-above' : ''} ${isPicked ? 'is-picked-ok' : ''} ${canPick ? 'is-pickable' : ''} ${isHere ? 'is-here' : ''}" data-card="${world.id}"
        style="grid-row:${world.row};grid-column:${this.only ? '1 / -1' : world.col || '1 / -1'}">
        <div class="pr-card-name">${world.name}</div>
        ${isHere ? '<img class="pr-walker" src="assets/img/krip-mascot.webp" alt="" />' : ''}
        ${this.sceneHtml(world, props)}
        ${actions ? `<div class="pr-card-actions">${actions}</div>` : ''}
        ${note ? `<div class="pr-card-note ${note.ok ? 'is-ok' : 'is-err'}">${note.ok ? '✓' : '✗'} ${note.text}</div>` : ''}
        ${pickHtml}
      </div>`;
  }

  // El botó d'un camí: 👣 per caminar-hi o, si ara es pot canviar, posar-lo o treure'l
  arrowButtonsHtml(arrow) {
    const [a, b] = [arrow.from, arrow.to].map(id => plainName(this.model.worlds.find(w => w.id === id)));
    const pointed = this.points.some(pt => pt.from === arrow.from && pt.to === arrow.to);
    const canEdit = !this.locked && arrow.editable;
    // Un sol botó a cada camí: mentre es pot posar o treure, no s'hi camina
    const walk = this.walkable(arrow) && !canEdit ? `<button type="button" class="pr-arrow-btn pr-walk-btn"
      data-walk-from="${arrow.from}" data-walk-to="${arrow.to}" aria-label="Fes caminar en Krip: ${a}, ${arrow.from === arrow.to ? 'i fa la volta' : `cap a ${b}`}">👣</button>` : '';
    const edit = canEdit ? `<button type="button" class="pr-arrow-btn ${arrow.on ? 'is-on' : ''} ${pointed ? 'is-pointed' : ''}"
      data-from="${arrow.from}" data-to="${arrow.to}"
      aria-label="${arrow.on ? 'Treu' : 'Posa'} el camí que surt de ${a} i arriba a ${b}">${arrow.on ? '✂️ Treu' : '➕ Posa'}</button>` : '';
    return walk || edit ? `<div class="pr-arrow-tools" data-arrow="${arrow.from}-${arrow.to}">${walk}${edit}</div>` : '';
  }

  // El mateix dibuix de camins, explicat amb paraules per a qui fa servir un lector de pantalla
  arrowsText() {
    if (!this.hasPaths) return '';
    const items = this.model.worlds.map(world => {
      const targets = this.model.edges.filter(e => e.from === world.id)
        .map(e => (e.to === world.id ? 'la mateixa targeta' : plainName(this.model.worlds.find(w => w.id === e.to))));
      const text = this.imagines ? (targets.length ? `l'Astra s'imagina ${targets.join(' i ')}` : 'és una idea de l\'Astra')
        : !targets.length ? 'no en surt cap camí'
          : targets.length === 1 ? `en surt un camí cap a ${targets[0]}` : `en surten camins cap a ${targets.join(' i ')}`;
      return `<li>${plainName(world)}: ${text}.</li>`;
    });
    return `<ul class="sr-only" aria-label="Camins del dibuix">${items.join('')}</ul>`;
  }

  render(is = () => false) {
    if (!this.model) return;
    this.is = is;
    const focused = this.container.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    // Quan es fa dia per dia, només es veu la finestra d'aquell dia
    const shown = this.model.worlds.filter(w => !this.only || w.id === this.only);
    const singleColWithSide = this.hasSideArrow() && !this.model.worlds.some(w => w.col);
    this.container.classList.toggle('has-side-arrow', singleColWithSide);
    this.container.classList.toggle('is-solo', shown.length === 1);
    this.container.classList.toggle('is-tall', this.model.worlds.some(w => w.row > 2));
    this.container.innerHTML = `
      <svg class="pr-arrows" aria-hidden="true"></svg>
      ${shown.map(w => this.cardHtml(w, is)).join('')}
      ${this.arrowsText()}
      ${this.arrows().map(a => this.arrowButtonsHtml(a)).join('')}`;
    this.drawArrows();
    this.animateWalk();
    if (focused) {
      [...this.container.querySelectorAll('button')]
        .find(btn => Object.entries(focused).every(([k, v]) => btn.dataset[k] === v))
        ?.focus({ preventScroll: true });
    }
  }

  // En Krip es veu anar d'una targeta a l'altra
  animateWalk() {
    const { walked } = this;
    this.walked = null;
    const krip = this.container.querySelector('.pr-walker');
    if (!walked || !krip?.animate || reducedMotion()) return;
    const [a, b] = [walked.from, walked.to].map(id => this.container.querySelector(`[data-card="${id}"]`));
    krip.animate(a === b
      ? [{ transform: 'none' }, { transform: `translate(${a.offsetWidth}px, 10px) rotate(180deg)` }, { transform: 'rotate(360deg)' }]
      : [{ transform: `translate(${a.offsetLeft - b.offsetLeft}px, ${a.offsetTop - b.offsetTop}px)` }, { transform: 'none' }],
    { duration: 800, easing: 'ease-in-out' });
  }

  // Per on passa una fletxa i on va el seu botó, segons on han quedat les targetes
  geometry(arrow) {
    const box = (id) => {
      const node = this.container.querySelector(`[data-card="${id}"]`);
      return { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
    };
    const world = (id) => this.model.worlds.find(w => w.id === id);
    const a = box(arrow.from);
    const b = box(arrow.to);
    const right = a.x + a.w;
    const roomRight = Math.max(36, this.container.clientWidth - right - 6);

    // Fa la volta per la dreta i torna a la mateixa targeta
    if (arrow.from === arrow.to) {
      const top = a.y + a.h * 0.25;
      const bottom = a.y + a.h * 0.75;
      const reach = Math.min(54, roomRight);
      return {
        path: `M ${right} ${top} C ${right + reach} ${top - 18}, ${right + reach} ${bottom + 18}, ${right + 6} ${bottom}`,
        // Les tisores no hi caben: van a sota
        btn: arrow.editable && !this.locked ? [right + Math.min(36, roomRight - 10), a.y + a.h + 22] : [right + Math.min(38, roomRight - 10), a.y + a.h / 2]
      };
    }
    // Se salta una targeta: passa per la dreta
    if (world(arrow.to).row - world(arrow.from).row > 1) {
      const y1 = a.y + a.h / 2;
      const y2 = b.y + b.h / 2;
      const reach = Math.min(58, roomRight);
      return {
        path: `M ${right} ${y1} C ${right + reach} ${y1 + 28}, ${right + reach} ${y2 - 28}, ${right + 6} ${y2}`,
        btn: [right + Math.min(42, roomRight - 10), (y1 + y2) / 2]
      };
    }
    // Baixa a la fila següent; a la targeta del mig, les fletxes se separen una mica
    const spread = (from, to) => Math.sign(Math.round(to.x + to.w / 2 - from.x - from.w / 2)) * from.w * 0.22;
    const x1 = a.x + a.w / 2 + (world(arrow.from).col ? 0 : spread(a, b));
    const x2 = b.x + b.w / 2 + (world(arrow.to).col ? 0 : spread(b, a));
    const y1 = a.y + a.h;
    const y2 = b.y - 7;
    return { path: `M ${x1} ${y1} L ${x2} ${y2}`, btn: [(x1 + x2) / 2, (y1 + y2) / 2] };
  }

  drawArrows() {
    const svg = this.container.querySelector('.pr-arrows');
    if (!svg || !this.container.offsetWidth || !this.model) return;
    const cw = this.container.clientWidth;
    const marker = (id, color) => `
      <marker id="${id}" viewBox="0 0 12 12" refX="8" refY="6" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1 L 11 6 L 1 11 z" fill="${color}"/>
      </marker>`;
    svg.innerHTML = `<defs>${marker(this.markerId, ARROW_COLOR)}${marker(`${this.markerId}-ghost`, GHOST_COLOR)}</defs>`
      + this.arrows().map(arrow => {
        const { path, btn } = this.geometry(arrow);
        const node = this.container.querySelector(`[data-arrow="${arrow.from}-${arrow.to}"]`);
        if (node) {
          const half = node.offsetWidth / 2;
          const clampedX = half > 0 ? Math.max(half + 2, Math.min(btn[0], cw - half - 2)) : btn[0];
          node.style.left = `${clampedX}px`;
          node.style.top = `${btn[1]}px`;
        }
        if (this.imagines) return `<path d="${path}" fill="none" stroke-width="11" stroke-linecap="round" stroke="#a78bfa" stroke-dasharray="0.1 17"/>`;
        const road = arrow.on ? `<path d="${path}" fill="none" stroke-width="20" stroke-linecap="round" stroke="${ROAD_COLOR}"/>` : '';
        return `${road}<path d="${path}" fill="none" stroke-width="4" stroke-linecap="round" stroke="${arrow.on ? ARROW_COLOR : GHOST_COLOR}"
          ${arrow.on ? '' : 'stroke-dasharray="2 10"'} marker-end="url(#${this.markerId}${arrow.on ? '' : '-ghost'})"/>`;
      }).join('');
  }
}

// Amb una sola finestra, la pregunta va a sota, com a la primera pràctica. Amb més d'una, a sota hi
// quedaria fora de la pantalla del mòbil i va abans del dibuix.
function placeQuestion(root) {
  const board = root.querySelector('.pr-board');
  const task = root.querySelector('.pr-task');
  if (board.classList.contains('is-solo')) board.after(task);
  else board.before(task);
}

// ==================== LA PRÀCTICA DE CONSTRUIR (MISSIONS I REPTES) ====================
// El mateix camí que a la finestra: mirar i respondre, fer que sigui veritat i tornar a respondre.
// Si la frase s'ha de fer certa en més d'un dia (task.oneByOne), el camí es fa amb una finestra cada vegada.
export class Practice {
  // onWin(task): s'ha acabat per primer cop. onNext(): toca el botó de continuar.
  constructor(root, { onWin, onNext }) {
    this.root = root;
    this.onWin = onWin;
    root.innerHTML = `
      <div class="pr-phrase">
        <img src="assets/img/krip-mascot.webp" alt="" class="pr-krip" />
        <div class="win-bubble">
          <span class="pr-lead">En Krip diu:</span>
          <strong class="pr-sentence"></strong>
        </div>
      </div>
      <div class="pr-board"></div>
      <div class="pr-task" aria-live="polite">
        <p class="pr-ask"></p>
        <p class="pr-help" hidden></p>
        <details class="pr-symbols" hidden><summary>✏️ Com s'escriu amb símbols?</summary><div class="pr-symbols-body"></div></details>
      </div>
      <div class="pr-actions">
        <button type="button" class="btn btn-lg btn-verdict-yes" data-answer="true">👍 Sí</button>
        <button type="button" class="btn btn-lg btn-verdict-no" data-answer="false">👎 No</button>
        <button type="button" class="btn btn-secondary btn-lg" data-act="reset" aria-label="Torna a començar">↺ Torna a començar</button>
        <button type="button" class="btn btn-help btn-lg" data-act="help">💡 Ajuda'm</button>
        <button type="button" class="btn btn-primary btn-lg" data-act="day" hidden></button>
        <button type="button" class="btn btn-primary btn-lg" data-act="next" hidden></button>
      </div>`;
    this.board = new PracticeBoard(root.querySelector('.pr-board'), () => this.refresh());
    root.querySelectorAll('[data-answer]').forEach(btn => {
      btn.addEventListener('click', () => this.answer(btn.dataset.answer === 'true'));
    });
    this.act('reset').addEventListener('click', () => {
      sfx.playClick();
      this.load(this.task, this.nextLabel);
    });
    this.act('help').addEventListener('click', () => {
      sfx.playClick();
      this.showHelp();
    });
    this.act('day').addEventListener('click', () => {
      sfx.playClick();
      this.showDay(this.day + 1);
    });
    this.act('next').addEventListener('click', () => {
      sfx.playClick();
      onNext();
    });
  }

  $(selector) {
    return this.root.querySelector(selector);
  }

  act(name) {
    return this.$(`[data-act="${name}"]`);
  }

  // La targeta del dia que s'està fent, o null si la pràctica no va dia per dia
  get dayId() {
    return this.task.oneByOne ? this.task.checkAt[this.day] : null;
  }

  dayName(index = this.day) {
    const id = this.task.checkAt[index];
    return plainName(this.task.model.worlds.find(w => w.id === id)).toLowerCase();
  }

  showDay(day) {
    this.day = day;
    this.phase = 'look';
    this.board.only = this.dayId;
    this.render(`Mira ${this.dayName()}. És veritat?`);
    placeQuestion(this.root);
    this.reveal('.pr-phrase');
  }

  // El pas que toca ara: a les pràctiques dia per dia, el d'aquell dia
  pendingStep() {
    const steps = this.steps();
    // Si un dia ja és veritat d'entrada, no té cap pas
    if (this.dayId) return steps[this.day]?.done === false ? steps[this.day] : undefined;
    return steps.find(s => !s.done);
  }

  load(task, nextLabel) {
    this.task = task;
    this.nextLabel = nextLabel;
    this.phase = 'look'; // 'look' | 'change' | 'check' | 'day-done' | 'won'
    this.day = 0;
    this.board.load(task);
    this.board.only = this.dayId;
    this.$('.pr-sentence').textContent = `«${task.phrase}»`;
    this.act('next').textContent = nextLabel;
    this.$('.pr-symbols').hidden = true;
    this.$('.pr-symbols').open = false;
    this.render(this.dayId ? `Mira ${this.dayName()}. És veritat?` : lookText(this.board));
    placeQuestion(this.root);
  }

  // És certa aquesta fórmula, ara mateix, en aquesta targeta?
  is(formula, worldId = 'w1') {
    return evaluateAST(parseFormula(formula), this.board.model, worldId);
  }

  steps() {
    return this.task.getSteps(this.board.model, (formula, worldId) => this.is(formula, worldId));
  }

  draw() {
    this.board.render((formula, worldId) => this.is(formula, worldId));
  }

  render(text) {
    const { phase } = this;
    const asking = phase === 'look' || phase === 'check';
    // Mentre es pregunta, el dibuix només es mira. Dia per dia, a cada ordre només hi ha el seu botó.
    this.board.locked = asking || phase === 'day-done' || (phase === 'won' && Boolean(this.task.oneByOne));
    this.board.offer = this.task.oneByOne && phase === 'change' ? this.step.point : null;
    this.board.points = phase === 'change' && this.task.guided ? this.step.point : [];
    this.draw();
    this.$('.pr-ask').textContent = text;
    this.$('.pr-help').hidden = true;
    this.$('.pr-task').classList.toggle('is-won', phase === 'won');
    this.root.querySelectorAll('[data-answer]').forEach(btn => { btn.hidden = !asking; });
    this.act('help').hidden = phase !== 'change' || Boolean(this.task.guided);
    this.act('reset').hidden = phase !== 'won' && (phase !== 'change' || Boolean(this.task.guided));
    this.act('next').hidden = phase !== 'won';
    this.act('day').hidden = phase !== 'day-done';
    if (phase === 'day-done') this.act('day').textContent = `📅 Ara, ${this.dayName(this.day + 1)} →`;
  }

  answer(yes) {
    const day = this.task.oneByOne?.[this.dayId];
    // Hi ha dies que ja són veritat abans de tocar res: així no es pot respondre sempre «No»
    if (this.phase === 'look' && !this.pendingStep()) this.phase = 'check';
    if (this.phase === 'look') {
      if (yes) {
        sfx.playError();
        this.render(`Torna a mirar! ${day?.look ?? this.task.look} És veritat?`);
        return;
      }
      sfx.playToggle(true);
      this.phase = 'change';
      this.step = this.pendingStep();
      this.render(`Molt bé, no és veritat! ${this.step.ask}`);
      this.reveal('.pr-task');
    } else if (this.phase === 'check') {
      if (!yes) {
        sfx.playError();
        this.render((day ?? this.task).still ?? 'Torna a mirar el dibuix: ara sí que passa el que diu en Krip. És veritat?');
        return;
      }
      if (this.dayId && this.day < this.task.checkAt.length - 1) {
        sfx.playToggle(true);
        this.phase = 'day-done';
        this.render(day.yes);
        this.act('day').focus({ preventScroll: true });
        this.reveal('[data-act="day"]');
        return;
      }
      this.phase = 'won';
      // Al final es veuen tots els dies junts
      this.board.only = null;
      this.render(this.task.win);
      placeQuestion(this.root);
      this.$('.pr-symbols').hidden = false;
      this.$('.pr-symbols-body').innerHTML = renderTaskSymbolsHtml(this.task);
      this.onWin(this.task);
      this.act('next').focus({ preventScroll: true });
      this.reveal('.pr-task');
    }
  }

  // S'ha tocat un botó del dibuix
  refresh() {
    const pending = this.pendingStep();
    if (this.phase === 'won') {
      // Ja ha guanyat i ara experimenta lliurement
      this.render(pending ? 'Ara ja no és veritat ✗. Desfés el canvi o continua.' : 'Ara és veritat ✓.');
    } else if (pending) {
      this.step = pending;
      this.render(pending.ask);
    } else {
      this.phase = 'check';
      this.render(this.dayId ? `Mira ${this.dayName()} ara. És veritat?`
        : this.board.canWalk() ? 'Ara toca 👣. És veritat el que diu en Krip?' : 'Mira el dibuix ara. És veritat?');
      this.$('[data-answer]').focus({ preventScroll: true });
      this.reveal('.pr-task');
    }
  }

  showHelp() {
    if (this.phase !== 'change') return;
    const help = this.$('.pr-help');
    help.textContent = this.step.point.length > 1
      ? '💡 Toca un dels botons que fan pampallugues.'
      : '💡 Toca el botó que fa pampallugues.';
    help.hidden = false;
    this.board.points = this.step.point;
    this.draw();
    if (this.$('.is-pointed')) this.reveal('.is-pointed');
  }

  reveal(selector) {
    this.$(selector)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
}

// ==================== LA PRIMERA PRÀCTICA: LA FINESTRA ====================
// Primer es mira i es respon, després es canvia el temps i es torna a respondre la mateixa pregunta.
// Cada botó diu què farà quan el toquis, i mai com estan les coses ara.
export class WindowPractice {
  constructor(root, { onWin, onNext }) {
    this.root = root;
    this.onWin = onWin;
    root.innerHTML = `
      <div class="pr-phrase">
        <img src="assets/img/krip-mascot.webp" alt="" class="pr-krip" />
        <div class="win-bubble">
          <span class="pr-lead">En Krip diu:</span>
          <strong class="pr-sentence"></strong>
        </div>
      </div>
      <div class="win-scene" role="img">
        ${SKY}
      </div>
      <button type="button" class="btn btn-lg win-weather" data-act="weather" hidden></button>
      <div class="pr-task" aria-live="polite">
        <p class="pr-ask"></p>
        <p class="pr-free-tip" hidden>🔬 Canvia el temps tantes vegades com vulguis, o continua.</p>
        <details class="pr-symbols" hidden><summary>✏️ Com s'escriu amb símbols?</summary><div class="pr-symbols-body"></div></details>
      </div>
      <div class="pr-actions">
        <button type="button" class="btn btn-lg btn-verdict-yes" data-answer="true">👍 Sí</button>
        <button type="button" class="btn btn-lg btn-verdict-no" data-answer="false">👎 No</button>
        <button type="button" class="btn btn-secondary btn-lg" data-act="reset" aria-label="Torna a començar" hidden>↺ Torna a començar</button>
        <button type="button" class="btn btn-primary btn-lg" data-act="next" hidden></button>
      </div>`;
    root.querySelectorAll('[data-answer]').forEach(btn => {
      btn.addEventListener('click', () => this.answer(btn.dataset.answer === 'true'));
    });
    this.act('weather').addEventListener('click', () => this.changeWeather());
    this.act('reset').addEventListener('click', () => {
      sfx.playClick();
      this.load(this.task, this.nextLabel);
    });
    this.act('next').addEventListener('click', () => {
      sfx.playClick();
      onNext();
    });
  }

  $(selector) {
    return this.root.querySelector(selector);
  }

  act(name) {
    return this.$(`[data-act="${name}"]`);
  }

  load(task, nextLabel) {
    this.task = task;
    this.nextLabel = nextLabel;
    this.raining = false;
    this.phase = 'sun'; // 'sun' | 'change' | 'rain' | 'won'
    this.$('.pr-sentence').textContent = `«${task.phrase}»`;
    this.act('next').textContent = nextLabel;
    this.$('.pr-symbols').open = false;
    this.render('Mira la finestra. És veritat?');
  }

  render(text) {
    const won = this.phase === 'won';
    const asking = this.phase === 'sun' || this.phase === 'rain';
    const scene = this.$('.win-scene');
    scene.classList.toggle('is-raining', this.raining);
    scene.setAttribute('aria-label', this.raining ? 'Per la finestra es veu que plou' : 'Per la finestra es veu que fa sol');
    this.$('.pr-ask').textContent = text;
    this.$('.pr-task').classList.toggle('is-won', won);
    this.$('.pr-free-tip').hidden = !won;
    this.$('.pr-symbols').hidden = !won;
    this.root.querySelectorAll('[data-answer]').forEach(btn => { btn.hidden = !asking; });
    this.act('weather').hidden = asking;
    this.act('weather').textContent = this.raining ? '☀️ Fes que surti el sol' : '🌧️ Fes ploure';
    this.act('weather').classList.toggle('is-pointed', this.phase === 'change');
    this.act('reset').hidden = !won;
    this.act('next').hidden = !won;
  }

  answer(yes) {
    if (yes !== this.raining) {
      sfx.playError();
      this.render(this.raining
        ? 'Torna a mirar la finestra: cau aigua! En Krip diu «Plou». És veritat?'
        : 'Torna a mirar la finestra: fa sol! En Krip diu «Plou». És veritat?');
      return;
    }
    if (!this.raining) {
      sfx.playToggle(true);
      this.phase = 'change';
      this.render('Molt bé! Fa sol, i per això la frase «Plou» és falsa ✗. Ara canvia el temps!');
      this.act('weather').focus({ preventScroll: true });
      return;
    }
    this.phase = 'won';
    this.render(this.task.win);
    this.$('.pr-symbols-body').innerHTML = renderTaskSymbolsHtml(this.task);
    this.onWin(this.task);
    this.act('next').focus({ preventScroll: true });
    this.$('.pr-task').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  changeWeather() {
    this.raining = !this.raining;
    sfx.playToggle(this.raining);
    if (this.phase === 'won') {
      this.render(this.raining ? 'Plou. Ara la frase «Plou» és certa ✓.' : 'Fa sol. Ara la frase «Plou» és falsa ✗.');
      return;
    }
    this.phase = 'rain';
    this.render('En Krip torna a dir «Plou». I ara, és veritat?');
    this.$('[data-answer]').focus({ preventScroll: true });
  }
}

// ==================== MODE DETECTIU: «TÉ RAÓ EN KRIP?» ====================
export class DetectivePractice {
  constructor(root, { onWin, onNext }) {
    this.root = root;
    this.onWin = onWin;
    root.innerHTML = `
      <div class="pr-phrase">
        <img src="assets/img/krip-mascot.webp" alt="" class="pr-krip" />
        <div class="win-bubble">
          <span class="pr-lead">En Krip diu:</span>
          <strong class="pr-sentence"></strong>
        </div>
      </div>
      <div class="pr-board"></div>
      <div class="pr-task" aria-live="polite">
        <p class="pr-ask"></p>
        <p class="pr-help" hidden></p>
        <details class="pr-symbols" hidden><summary>✏️ Com s'escriu amb símbols?</summary><div class="pr-symbols-body"></div></details>
      </div>
      <div class="pr-actions">
        <button type="button" class="btn btn-lg btn-verdict-yes" data-verdict="true">👍 Sí</button>
        <button type="button" class="btn btn-lg btn-verdict-no" data-verdict="false">👎 No</button>
        <button type="button" class="btn btn-secondary btn-lg" data-act="reset" aria-label="Torna a començar">↺ Torna a provar</button>
        <button type="button" class="btn btn-primary btn-lg" data-act="next" hidden></button>
      </div>`;
    this.board = new PracticeBoard(root.querySelector('.pr-board'));
    this.board.onPickWorld = (worldId) => this.handlePickWorld(worldId);

    root.querySelectorAll('[data-verdict]').forEach(btn => {
      btn.addEventListener('click', () => this.handleVerdict(btn.dataset.verdict === 'true'));
    });
    root.querySelector('[data-act="reset"]').addEventListener('click', () => {
      sfx.playClick();
      this.load(this.task, this.nextLabel);
    });
    root.querySelector('[data-act="next"]').addEventListener('click', () => {
      sfx.playClick();
      onNext();
    });
  }

  $(selector) {
    return this.root.querySelector(selector);
  }

  load(task, nextLabel) {
    this.task = task;
    this.nextLabel = nextLabel;
    this.phase = 'verdict'; // 'verdict' | 'proof' | 'won'
    this.board.load(task);
    this.board.locked = true;

    this.$('.pr-sentence').textContent = `«${task.claim}»`;
    this.$('.pr-task').classList.remove('is-won');
    this.$('.pr-ask').textContent = lookText(this.board);
    this.root.querySelectorAll('[data-verdict]').forEach(b => {
      b.hidden = false;
      b.classList.remove('is-wrong-verdict');
    });
    this.$('[data-act="reset"]').hidden = true;
    this.$('.pr-help').hidden = true;
    this.$('.pr-symbols').hidden = true;
    this.$('.pr-symbols').open = false;
    this.$('[data-act="next"]').hidden = true;
    this.$('[data-act="next"]').textContent = nextLabel;

    this.board.render();
    placeQuestion(this.root);
  }

  handleVerdict(choice) {
    if (this.phase !== 'verdict') return;
    const help = this.$('.pr-help');

    if (choice !== this.task.kripRight) {
      sfx.playError();
      const wrongBtn = this.$(`[data-verdict="${choice}"]`);
      wrongBtn?.classList.add('is-wrong-verdict');
      help.textContent = `💡 ${this.task.wrongVerdictHint}`;
      help.hidden = false;
      this.$('.pr-task').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
      return;
    }

    sfx.playToggle(true);
    help.hidden = true;
    this.root.querySelectorAll('[data-verdict]').forEach(b => { b.hidden = true; });

    if (this.task.proofAsk && this.task.proofRight?.length) {
      this.phase = 'proof';
      this.$('.pr-ask').textContent = `${choice ? 'Molt bé, és veritat!' : 'Molt bé, no és veritat!'} ${this.task.proofAsk}`;
      this.board.pickableWorlds = this.task.proofTargets || this.task.model.worlds.map(w => w.id);
      this.board.render();
      const firstPick = this.board.container.querySelector('[data-pick]');
      firstPick?.focus({ preventScroll: true });
      this.revealBoard();
    } else {
      this.winCase(null);
    }
  }

  handlePickWorld(worldId) {
    if (this.phase !== 'proof') return;
    const help = this.$('.pr-help');

    if (!this.task.proofRight.includes(worldId)) {
      sfx.playError();
      if (!this.board.wrongWorlds.includes(worldId)) {
        this.board.wrongWorlds.push(worldId);
      }
      help.textContent = `💡 ${this.task.wrongProofHint}`;
      help.hidden = false;
      this.board.render();
      this.revealBoard();
      return;
    }

    help.hidden = true;
    this.winCase(worldId);
  }

  // Al mòbil, les targetes que s'han de tocar han de quedar senceres a la pantalla
  revealBoard() {
    this.$('.pr-board').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }

  winCase(pickedId) {
    this.phase = 'won';
    this.board.pickableWorlds = [];
    this.board.pickedWorld = pickedId;
    this.board.render();

    this.$('.pr-task').classList.add('is-won');
    this.$('.pr-ask').textContent = `🎉 ${this.task.win}`;
    this.$('.pr-symbols').hidden = false;
    this.$('.pr-symbols-body').innerHTML = renderTaskSymbolsHtml(this.task);

    const nextBtn = this.$('[data-act="next"]');
    nextBtn.hidden = false;
    this.$('[data-act="reset"]').hidden = false;
    this.onWin(this.task);
    nextBtn.focus({ preventScroll: true });
    this.$('.pr-task')?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
}
