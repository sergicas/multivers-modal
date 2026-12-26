// Pràctica guiada de missions i reptes: una frase per fer certa, una sola instrucció cada vegada
// i un dibuix on només es pot tocar el que serveix.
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
  '→': 'si…, aleshores…',
  '◇': 'pot passar que',
  '□': 'segur que'
};

const ARROW_COLOR = '#4f46e5';
const GHOST_COLOR = '#94a3b8';
let boardCount = 0;

// Nom d'una targeta sense la icona del davant
const plainName = (world) => world.name.replace(/^\S+\s/, '');

// ==================== EL DIBUIX: TARGETES I FLETXES ====================
class PracticeBoard {
  constructor(container, onChange) {
    this.container = container;
    this.onChange = onChange;
    this.markerId = `pr-arrow-${++boardCount}`;
    this.locked = false;
    this.points = [];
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
  }

  handleClick(ev) {
    const btn = ev.target.closest('button');
    if (!btn || this.locked) return;
    if (btn.dataset.prop) {
      const { props } = this.model.worlds.find(w => w.id === btn.dataset.world);
      props[btn.dataset.prop] = !props[btn.dataset.prop];
      sfx.playToggle(props[btn.dataset.prop]);
    } else {
      const { from, to } = btn.dataset;
      const idx = this.model.edges.findIndex(e => e.from === from && e.to === to);
      if (idx >= 0) this.model.edges.splice(idx, 1);
      else this.model.edges.push({ from, to });
      sfx.playPortal(idx < 0);
    }
    this.onChange(this.model);
  }

  // Totes les fletxes que es dibuixen: les que hi són i, puntejades, les que es poden posar
  arrows() {
    const editable = this.task.arrows || [];
    const same = (e, [from, to]) => e.from === from && e.to === to;
    return [
      ...this.model.edges.map(e => ({ ...e, on: true, editable: editable.some(pair => same(e, pair)) })),
      ...editable.filter(pair => !this.model.edges.some(e => same(e, pair)))
        .map(([from, to]) => ({ from, to, on: false, editable: true }))
    ];
  }

  // Entre dues files cal més espai si hi ha d'anar un botó de fletxa
  hasButtonAbove(row) {
    const rowOf = (id) => this.model.worlds.find(w => w.id === id).row;
    return (this.task.arrows || []).some(([from, to]) =>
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
    const props = Object.keys(world.props).filter(prop =>
      world.edit?.includes(prop) || (!world.text && (!world.show || world.show.includes(prop))));
    const note = this.task.cardNote?.(world, is);
    return `
      <div class="pr-card ${world.props.p ? 'is-rainy' : ''} ${world.row > 1 ? 'is-below' : ''} ${this.hasButtonAbove(world.row) ? 'has-button-above' : ''}" data-card="${world.id}"
        style="grid-row:${world.row};grid-column:${world.col || '1 / -1'}">
        <div class="pr-card-name">${world.name}</div>
        ${world.text ? `<div class="pr-row">${world.text}</div>` : ''}
        ${props.map(prop => this.rowHtml(world, prop)).join('')}
        ${note ? `<div class="pr-card-note ${note.ok ? 'is-ok' : 'is-err'}">${note.ok ? '✓' : '✗'} ${note.text}</div>` : ''}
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

  render(is) {
    const focused = this.container.contains(document.activeElement) ? { ...document.activeElement.dataset } : null;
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

    // Fa la volta per la dreta i torna a la mateixa targeta
    if (arrow.from === arrow.to) {
      const top = a.y + a.h * 0.25;
      const bottom = a.y + a.h * 0.75;
      return {
        path: `M ${right} ${top} C ${right + 58} ${top - 20}, ${right + 58} ${bottom + 20}, ${right + 6} ${bottom}`,
        btn: [right + 40, a.y + a.h + 22]
      };
    }
    // Se salta una targeta: passa per la dreta
    if (world(arrow.to).row - world(arrow.from).row > 1) {
      const y1 = a.y + a.h / 2;
      const y2 = b.y + b.h / 2;
      return {
        path: `M ${right} ${y1} C ${right + 64} ${y1 + 30}, ${right + 64} ${y2 - 30}, ${right + 6} ${y2}`,
        btn: [right + 48, (y1 + y2) / 2]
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
    if (!svg || !this.container.offsetWidth) return;
    const marker = (id, color) => `
      <marker id="${id}" viewBox="0 0 12 12" refX="8" refY="6" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M 1 1 L 11 6 L 1 11 z" fill="${color}"/>
      </marker>`;
    svg.innerHTML = `<defs>${marker(this.markerId, ARROW_COLOR)}${marker(`${this.markerId}-ghost`, GHOST_COLOR)}</defs>`
      + this.arrows().map(arrow => {
        const { path, btn } = this.geometry(arrow);
        const node = this.container.querySelector(`[data-from="${arrow.from}"][data-to="${arrow.to}"]`);
        if (node) {
          node.style.left = `${btn[0]}px`;
          node.style.top = `${btn[1]}px`;
        }
        return `<path d="${path}" fill="none" stroke-width="4" stroke-linecap="round" stroke="${arrow.on ? ARROW_COLOR : GHOST_COLOR}"
          ${arrow.on ? '' : 'stroke-dasharray="2 10"'} marker-end="url(#${this.markerId}${arrow.on ? '' : '-ghost'})"/>`;
      }).join('');
  }
}

// ==================== LA PRÀCTICA SENCERA ====================
export class Practice {
  // onWin(task): s'ha acabat. onNext(): toca el botó de continuar.
  constructor(root, { onWin, onNext }) {
    this.root = root;
    this.onWin = onWin;
    root.innerHTML = `
      <div class="pr-phrase">
        <img src="assets/img/krip-mascot.jpg" alt="" class="pr-krip" />
        <div>
          <span class="pr-lead">Fem que aquesta frase sigui certa:</span>
          <strong class="pr-sentence"></strong>
          <span class="pr-status"></span>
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
    this.board.load(task);
    this.$('.pr-sentence').textContent = `«${task.phrase}»`;
    this.act('help').hidden = false;
    this.act('next').hidden = true;
    this.act('next').textContent = nextLabel;
    this.$('.pr-task').classList.remove('is-won');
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
    const advanced = pending > this.stepIdx;

    const status = this.$('.pr-status');
    status.textContent = won ? '✓ Ja és certa!' : '✗ Encara no ho és';
    status.classList.toggle('is-ok', won);
    this.$('.pr-help').hidden = true;

    if (won) {
      this.$('.pr-count').textContent = '🎉 Ho has aconseguit!';
      this.$('.pr-ask').textContent = this.task.win;
    } else {
      this.$('.pr-count').textContent = (advanced ? '✅ Molt bé! Ara, el pas ' : '👉 Pas ') + `${pending + 1} de ${steps.length}`;
      this.$('.pr-ask').textContent = this.step.ask;
      this.stepIdx = pending;
    }

    this.board.points = !won && this.task.guided ? this.step.point : [];
    this.board.locked = won;
    this.board.render(is);
    if (won) this.finish();
    else if (advanced) this.reveal('.pr-task');
  }

  showHelp() {
    const help = this.$('.pr-help');
    help.textContent = `💡 ${this.step.help}`;
    help.hidden = false;
    this.board.points = this.step.point;
    this.board.render((formula, worldId) => this.is(formula, worldId));
    this.reveal('.is-pointed');
  }

  // La fórmula sencera, què vol dir cada tros i què vol dir cada signe que hi surt (i cap més)
  symbolsHtml() {
    const { formula, pieces, symbolsNote, phrase } = this.task;
    const means = { ...SIGNS, ...this.task.means };
    if (phrase.includes('però')) means['∧'] = 'i» o «però';
    const signs = Object.keys(means).filter(sign => formula.includes(sign));
    const list = (rows) => rows.map(([code, text]) => `<li><code>${code}</code><span>${text}</span></li>`).join('');
    return `
      <p class="pr-formula"><code>${formula}</code></p>
      ${pieces ? `<p>Tros a tros:</p><ul class="pr-pieces">${list(pieces)}</ul>` : ''}
      ${symbolsNote ? `<p>${symbolsNote}</p>` : ''}
      <p>Aquí, cada signe vol dir:</p>
      <ul class="pr-pieces pr-signs">${list(signs.map(sign => [sign, `«${means[sign]}»`]))}</ul>`;
  }

  finish() {
    this.$('.pr-task').classList.add('is-won');
    this.$('.pr-symbols').hidden = false;
    this.$('.pr-symbols-body').innerHTML = this.symbolsHtml();
    this.act('help').hidden = true;
    this.act('next').hidden = false;
    this.onWin(this.task);
    this.act('next').focus({ preventScroll: true });
    this.reveal('.pr-task');
  }

  // Es mou només si allò que cal mirar ha quedat fora de la vista
  reveal(selector) {
    this.$(selector).scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }
}
