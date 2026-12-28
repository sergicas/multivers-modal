// Pràctica guiada de missions, reptes de construir i reptes de detectiu («Té raó en Krip?»).
import { parseFormula, evaluateAST } from './logic-engine.js';
import { sfx, reducedMotion } from './sound.js';

// El text diu sempre com estan les coses ara: "No plou", i no pas "Plou: NO"
const PROP_TEXT = {
  p: { on: ['🌧️', 'Plou'], off: ['☀️', 'No plou'] },
  q: { on: ['☂️', 'Amb paraigua'], off: ['🚫', 'Sense paraigua'] },
  r: { on: ['🎉', 'Hi ha festa'], off: ['🚫', 'Sense festa'] }
};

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
let boardCount = 0;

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

// ==================== EL DIBUIX: TARGETES I FLETXES ====================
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
    if (this.locked) return;
    if (btn.dataset.prop) {
      const { props } = this.model.worlds.find(w => w.id === btn.dataset.world);
      props[btn.dataset.prop] = !props[btn.dataset.prop];
      sfx.playToggle(props[btn.dataset.prop]);
    } else if (btn.dataset.from && btn.dataset.to) {
      const { from, to } = btn.dataset;
      const idx = this.model.edges.findIndex(e => e.from === from && e.to === to);
      if (idx >= 0) this.model.edges.splice(idx, 1);
      else this.model.edges.push({ from, to });
      sfx.playPortal(idx < 0);
    } else {
      return;
    }
    this.onChange(this.model);
  }

  // Totes les fletxes que es dibuixen: les que hi són i, puntejades, les que es poden posar
  arrows() {
    const editable = this.task?.arrows || [];
    const same = (e, [from, to]) => e.from === from && e.to === to;
    return [
      ...this.model.edges.map(e => ({ ...e, on: true, editable: editable.some(pair => same(e, pair)) })),
      ...editable.filter(pair => !this.model.edges.some(e => same(e, pair)))
        .map(([from, to]) => ({ from, to, on: false, editable: true }))
    ];
  }

  // Hi ha alguna fletxa que faci la volta per la dreta?
  hasSideArrow() {
    const rowOf = (id) => this.model.worlds.find(w => w.id === id)?.row || 1;
    return this.arrows().some(a => a.from === a.to || rowOf(a.to) - rowOf(a.from) > 1);
  }

  // Entre dues files cal més espai si hi ha d'anar un botó de fletxa
  hasButtonAbove(row) {
    const rowOf = (id) => this.model.worlds.find(w => w.id === id).row;
    return (this.task?.arrows || []).some(([from, to]) =>
      from === to ? rowOf(from) === row - 1 : rowOf(from) === row - 1 && rowOf(to) === row);
  }

  rowHtml(world, prop) {
    const [icon, text] = PROP_TEXT[prop][world.props[prop] ? 'on' : 'off'];
    const inner = `<span class="pr-ico" aria-hidden="true">${icon}</span><span>${text}</span>`;
    if (this.locked || !world.edit?.includes(prop)) return `<div class="pr-row">${inner}</div>`;
    const pointed = this.points.some(pt => pt.world === world.id && pt.prop === prop);
    return `<button type="button" class="pr-row pr-toggle ${world.props[prop] ? 'is-on' : ''} ${pointed ? 'is-pointed' : ''}"
      data-world="${world.id}" data-prop="${prop}" aria-label="${plainName(world)}: ${text}. Toca per canviar-ho">${inner}</button>`;
  }

  cardHtml(world, is) {
    const props = Object.keys(world.props || {}).filter(prop =>
      world.edit?.includes(prop) || (!world.text && (!world.show || world.show.includes(prop))));
    const note = this.task?.cardNote?.(world, is);
    const canPick = this.pickableWorlds.includes(world.id);
    const isPicked = this.pickedWorld === world.id;
    const isWrong = this.wrongWorlds.includes(world.id);
    const pickHtml = isPicked
      ? `<div class="pr-card-note is-ok">✓ Aquesta ho demostra!</div>`
      : canPick
        ? `<button type="button" class="pr-row pr-toggle pr-pick-btn ${isWrong ? 'is-wrong-pick' : ''}"
            data-pick="${world.id}" aria-label="Tria ${plainName(world)} com a prova">${isWrong ? '✗ Mira\'n una altra' : '👆 És aquesta!'}</button>`
        : '';

    return `
      <div class="pr-card ${world.props?.p ? 'is-rainy' : ''} ${world.row > 1 ? 'is-below' : ''} ${this.hasButtonAbove(world.row) ? 'has-button-above' : ''} ${isPicked ? 'is-picked-ok' : ''} ${canPick ? 'is-pickable' : ''}" data-card="${world.id}"
        style="grid-row:${world.row};grid-column:${world.col || '1 / -1'}">
        <div class="pr-card-name">${world.name}</div>
        ${world.text ? `<div class="pr-row">${world.text}</div>` : ''}
        ${props.map(prop => this.rowHtml(world, prop)).join('')}
        ${note ? `<div class="pr-card-note ${note.ok ? 'is-ok' : 'is-err'}">${note.ok ? '✓' : '✗'} ${note.text}</div>` : ''}
        ${pickHtml}
      </div>`;
  }

  arrowButtonHtml(arrow) {
    if (this.locked || !arrow.editable) return '';
    const [a, b] = [arrow.from, arrow.to].map(id => plainName(this.model.worlds.find(w => w.id === id)));
    const pointed = this.points.some(pt => pt.from === arrow.from && pt.to === arrow.to);
    return `<button type="button" class="pr-arrow-btn ${arrow.on ? 'is-on' : ''} ${pointed ? 'is-pointed' : ''}"
      data-from="${arrow.from}" data-to="${arrow.to}"
      aria-label="${arrow.on ? 'Treu' : 'Posa'} la fletxa que surt de ${a} i arriba a ${b}">${arrow.on ? '✂️ Treu' : '➕ Posa'}</button>`;
  }

  // El mateix dibuix de fletxes, explicat amb paraules per a qui fa servir un lector de pantalla
  arrowsText() {
    if (!this.arrows().length) return '';
    const items = this.model.worlds.map(world => {
      const targets = this.model.edges.filter(e => e.from === world.id)
        .map(e => (e.to === world.id ? 'la mateixa targeta' : plainName(this.model.worlds.find(w => w.id === e.to))));
      const text = !targets.length ? 'no en surt cap fletxa'
        : targets.length === 1 ? `en surt una fletxa cap a ${targets[0]}` : `en surten fletxes cap a ${targets.join(' i ')}`;
      return `<li>${plainName(world)}: ${text}.</li>`;
    });
    return `<ul class="sr-only" aria-label="Fletxes del dibuix">${items.join('')}</ul>`;
  }

  render(is = () => false) {
    if (!this.model) return;
    const focused = this.container.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
    const singleColWithSide = this.hasSideArrow() && !this.model.worlds.some(w => w.col);
    this.container.classList.toggle('has-side-arrow', singleColWithSide);
    this.container.innerHTML = `
      <svg class="pr-arrows" aria-hidden="true"></svg>
      ${this.model.worlds.map(w => this.cardHtml(w, is)).join('')}
      ${this.arrowsText()}
      ${this.arrows().map(a => this.arrowButtonHtml(a)).join('')}`;
    this.drawArrows();
    if (focused) {
      [...this.container.querySelectorAll('button')]
        .find(btn => Object.entries(focused).every(([k, v]) => btn.dataset[k] === v))
        ?.focus({ preventScroll: true });
    }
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
        btn: [right + Math.min(36, roomRight - 10), a.y + a.h + 22]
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
        const node = this.container.querySelector(`[data-from="${arrow.from}"][data-to="${arrow.to}"]`);
        if (node) {
          const half = node.offsetWidth / 2;
          const clampedX = half > 0 ? Math.max(half + 2, Math.min(btn[0], cw - half - 2)) : btn[0];
          node.style.left = `${clampedX}px`;
          node.style.top = `${btn[1]}px`;
        }
        return `<path d="${path}" fill="none" stroke-width="4" stroke-linecap="round" stroke="${arrow.on ? ARROW_COLOR : GHOST_COLOR}"
          ${arrow.on ? '' : 'stroke-dasharray="2 10"'} marker-end="url(#${this.markerId}${arrow.on ? '' : '-ghost'})"/>`;
      }).join('');
  }
}

// ==================== LA PRÀCTICA DE CONSTRUIR (MISSIONS I REPTES) ====================
export class Practice {
  // onWin(task): s'ha acabat per primer cop. onNext(): toca el botó de continuar.
  constructor(root, { onWin, onNext }) {
    this.root = root;
    this.onWin = onWin;
    root.innerHTML = `
      <div class="pr-phrase">
        <img src="assets/img/krip-mascot.webp" alt="" class="pr-krip" />
        <div>
          <span class="pr-lead">Fem que aquesta frase sigui certa:</span>
          <strong class="pr-sentence"></strong>
          <span class="pr-status"></span>
        </div>
      </div>
      <div class="pr-task" aria-live="polite">
        <div class="pr-count"></div>
        <p class="pr-ask"></p>
        <p class="pr-free-tip" hidden></p>
        <p class="pr-help" hidden></p>
        <details class="pr-symbols" hidden><summary>✏️ Com s'escriu amb símbols?</summary><div class="pr-symbols-body"></div></details>
      </div>
      <div class="pr-board"></div>
      <div class="pr-actions">
        <button type="button" class="btn btn-secondary btn-lg" data-act="reset" aria-label="Torna a començar">↺ Torna a començar</button>
        <button type="button" class="btn btn-help btn-lg" data-act="help">💡 Ajuda'm</button>
        <button type="button" class="btn btn-primary btn-lg" data-act="next" hidden></button>
      </div>`;
    this.board = new PracticeBoard(root.querySelector('.pr-board'), () => this.refresh());
    this.act('reset').addEventListener('click', () => {
      sfx.playClick();
      this.load(this.task, this.nextLabel);
    });
    this.act('help').addEventListener('click', () => {
      sfx.playClick();
      this.showHelp();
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
    this.stepIdx = 0;
    this.completed = false;
    this.board.load(task);
    this.$('.pr-sentence').textContent = `«${task.phrase}»`;
    this.act('help').hidden = false;
    this.act('next').hidden = true;
    this.act('next').textContent = nextLabel;
    this.$('.pr-task').classList.remove('is-won');
    this.$('.pr-free-tip').hidden = true;
    this.$('.pr-symbols').hidden = true;
    this.$('.pr-symbols').open = false;
    this.refresh();
  }

  // És certa aquesta fórmula, ara mateix, en aquesta targeta?
  is(formula, worldId = 'w1') {
    return evaluateAST(parseFormula(formula), this.board.model, worldId);
  }

  refresh() {
    const is = (formula, worldId) => this.is(formula, worldId);
    const steps = this.task.getSteps(this.board.model, is);
    const pending = steps.findIndex(s => !s.done);
    const won = pending < 0;
    this.step = steps[pending];
    const advanced = !this.completed && pending > this.stepIdx;
    const firstWin = won && !this.completed;
    if (firstWin) this.completed = true;

    const status = this.$('.pr-status');
    status.textContent = won ? '✓ Ja és certa!' : (this.completed ? '✗ Ara és falsa' : '✗ Encara no ho és');
    status.classList.toggle('is-ok', won);
    this.$('.pr-help').hidden = true;
    this.$('.pr-task').classList.toggle('is-won', won);

    const tip = this.$('.pr-free-tip');
    if (won) {
      this.$('.pr-count').textContent = '🎉 Ho has aconseguit!';
      this.$('.pr-ask').textContent = this.task.win;
      tip.textContent = '🔬 Pots tocar el dibuix per provar què passa si ho canvies, o continuar.';
      tip.hidden = false;
    } else if (this.completed) {
      // Ja havia guanyat i ara està experimentant lliurement amb els botons!
      this.$('.pr-count').textContent = '🔬 Experimentant (ja tens el ✓ desat!)';
      this.$('.pr-ask').textContent = 'Ara la frase ja no és certa. Has vist quin canvi ho ha fet? Desfés-lo o continua provant.';
      tip.hidden = true;
    } else {
      this.$('.pr-count').textContent = (advanced ? '✅ Molt bé! Ara, el pas ' : '👉 Pas ') + `${pending + 1} de ${steps.length}`;
      this.$('.pr-ask').textContent = this.step.ask;
      tip.hidden = true;
      this.stepIdx = pending;
    }

    this.board.points = !won && !this.completed && this.task.guided ? this.step.point : [];
    // No bloquegem el tauler en guanyar: així el nen pot experimentar el «què passaria si…»
    this.board.locked = false;
    this.board.render(is);

    if (firstWin) {
      this.finishFirstWin();
    } else if (this.completed) {
      this.act('help').hidden = true;
      this.act('next').hidden = false;
    } else if (advanced) {
      this.reveal('.pr-task');
    }
  }

  showHelp() {
    if (!this.step) return;
    const help = this.$('.pr-help');
    help.textContent = `💡 ${this.step.help}`;
    help.hidden = false;
    this.board.points = this.step.point;
    this.board.render((formula, worldId) => this.is(formula, worldId));
    const pointed = this.$('.is-pointed');
    if (pointed) this.reveal('.is-pointed');
  }

  finishFirstWin() {
    this.$('.pr-symbols').hidden = false;
    this.$('.pr-symbols-body').innerHTML = renderTaskSymbolsHtml(this.task);
    this.act('help').hidden = true;
    this.act('next').hidden = false;
    this.onWin(this.task);
    this.act('next').focus({ preventScroll: true });
    this.reveal('.pr-task');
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
        <span class="win-sun" aria-hidden="true">☀️</span>
        <span class="win-cloud" aria-hidden="true">☁️</span>
        <span class="win-cloud win-cloud-2" aria-hidden="true">☁️</span>
        <span class="win-rain" aria-hidden="true">${'<i></i>'.repeat(14)}</span>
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
        <div>
          <span class="pr-lead">🕵️ En Krip mira aquest dibuix i afirma:</span>
          <strong class="pr-sentence"></strong>
          <span class="pr-status pr-detective-badge">🤔 Què en penses?</span>
        </div>
      </div>
      <div class="pr-task" aria-live="polite">
        <div class="pr-count"></div>
        <p class="pr-ask"></p>
        <p class="pr-help" hidden></p>
        <details class="pr-symbols" hidden><summary>✏️ Com s'escriu amb símbols?</summary><div class="pr-symbols-body"></div></details>
      </div>
      <div class="pr-board"></div>
      <div class="pr-actions">
        <button type="button" class="btn btn-lg btn-verdict-yes" data-verdict="true">👍 Té raó</button>
        <button type="button" class="btn btn-lg btn-verdict-no" data-verdict="false">👎 S'equivoca</button>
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
    const badge = this.$('.pr-status');
    badge.textContent = '🤔 Té raó?';
    badge.className = 'pr-status pr-detective-badge';

    this.$('.pr-task').classList.remove('is-won');
    this.$('.pr-count').textContent = task.proofAsk ? '👉 Pas 1 de 2' : '👉 Fes de detectiu';
    this.$('.pr-ask').textContent = task.model.edges.length
      ? 'Mira les targetes i cap on van les fletxes. Té raó en Krip?'
      : 'Mira la targeta. Té raó en Krip?';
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
  }

  handleVerdict(choice) {
    if (this.phase !== 'verdict') return;
    const help = this.$('.pr-help');

    if (choice !== this.task.kripRight) {
      sfx.playError();
      const wrongBtn = this.$(`[data-verdict="${choice}"]`);
      wrongBtn?.classList.add('is-wrong-verdict');
      help.textContent = `💡 Pista: ${this.task.wrongVerdictHint}`;
      help.hidden = false;
      this.$('.pr-task').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
      return;
    }

    sfx.playToggle(true);
    help.hidden = true;
    this.root.querySelectorAll('[data-verdict]').forEach(b => { b.hidden = true; });

    if (this.task.proofAsk && this.task.proofRight?.length) {
      this.phase = 'proof';
      const badge = this.$('.pr-status');
      badge.textContent = this.task.kripRight ? '👍 Té raó! On és la prova?' : '👎 S\'equivoca! On falla?';
      this.$('.pr-count').textContent = '✅ Ben vist! Ara, el pas 2 de 2';
      this.$('.pr-ask').textContent = this.task.proofAsk;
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

    const badge = this.$('.pr-status');
    badge.textContent = this.task.kripRight ? '✓ En Krip tenia raó!' : '✓ L\'has enxampat: era falsa!';
    badge.classList.add('is-ok');

    this.$('.pr-task').classList.add('is-won');
    this.$('.pr-count').textContent = '🎉 Cas resolt, detectiu!';
    this.$('.pr-ask').textContent = this.task.win;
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
