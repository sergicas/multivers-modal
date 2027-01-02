// Missions, reptes, casos de detectiu i preguntes: que es puguin acabar i que no diguin res fals.
import { bad, end } from './comu.mjs';
import * as D from '../../js/missions-data.js';
import { parseFormula, evaluateAST as E } from '../../js/logic-engine.js';

const cache = new Map();
const P = (f) => cache.get(f) ?? cache.set(f, parseFormula(f)).get(f);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Tots els estats possibles de cada missió i repte
let states = 0;
// La missió de la finestra no té targetes: la juga pantalles.js
const tasks = [...D.MISSIONS.filter(m => !m.window), ...D.BUILDER_CHALLENGES];
for (const task of tasks) {
  const taps = [];
  task.model.worlds.forEach(w => (w.edit || []).forEach(prop => taps.push({ world: w.id, prop })));
  (task.arrows || []).forEach(([from, to]) => taps.push({ from, to }));
  const tap = (model, t) => {
    if (t.prop) {
      const w = model.worlds.find(x => x.id === t.world);
      w.props[t.prop] = !w.props[t.prop];
    } else {
      const i = model.edges.findIndex(e => e.from === t.from && e.to === t.to);
      if (i >= 0) model.edges.splice(i, 1); else model.edges.push({ from: t.from, to: t.to });
    }
  };
  const is = (model) => (f, w = 'w1') => E(P(f), model, w);
  for (const [code] of task.pieces || []) if (!task.formula.includes(code)) bad(task.id, 'un tros no surt a la fórmula', code);
  for (let s = 0; s < 2 ** taps.length; s++, states++) {
    const model = structuredClone(task.model);
    taps.forEach((t, i) => { if (s >> i & 1) tap(model, t); });
    const won = task.getSteps(model, is(model)).every(x => x.done);
    const truth = (task.checkAt || ['w1']).every(w => is(model)(task.formula, w));
    if (won !== truth) { bad(task.id, `estat ${s}: els passos diuen ${won} i la frase és ${truth}`); break; }
    if (s === 0 && won) bad(task.id, 'comença ja resolta');
    // Fent cas del que s'assenyala, s'ha d'arribar al final des de qualsevol estat
    let n = 0;
    for (; n < 12; n++) {
      const step = task.getSteps(model, is(model)).find(x => !x.done);
      if (!step) break;
      // Cada dia necessita l'explicació de per què no és veritat o, si ja ho és d'entrada, de per què sí
      const looks = task.oneByOne ? task.checkAt.every(w => task.oneByOne[w]?.[is(task.model)(task.formula, w) ? 'still' : 'look']?.trim()) : Boolean(task.look?.trim());
      if (!step.ask?.trim() || !looks || !step.point?.length) { bad(task.id, `estat ${s}: falta l'ordre, el perquè o què assenyalar`); n = 12; break; }
      if (step.point.some(p => !taps.some(t => same(t, p)))) { bad(task.id, 'assenyala una cosa que no es pot tocar', JSON.stringify(step.point)); n = 12; break; }
      tap(model, step.point[0]);
    }
    if (n === 12) { bad(task.id, `des de l'estat ${s} no s'acaba seguint les pistes`); break; }
  }
}

// Detectiu
for (const d of D.DETECTIVE_CHALLENGES) {
  if (E(P(d.formula), d.model, 'w1') !== d.kripRight) bad(d.id, 'la resposta «té raó / s\'equivoca» és falsa');
  if (d.pieces ? d.pieces.map(x => x[0]).join('').replace(/ /g, '') !== d.formula.replace(/ /g, '') : /[∧∨→]/.test(d.formula)) bad(d.id, 'els trossos no formen la fórmula');
  if (!d.proofRight) continue;
  const sub = P(d.formula).sub;
  const next = d.model.edges.filter(e => e.from === 'w1').map(e => e.to);
  // Per tombar un «segur» cal un cas en contra; per a la resta, una targeta on es compleixi
  const wanted = d.formula[0] === '□' ? d.kripRight : true;
  const right = next.filter(w => E(sub, d.model, w) === wanted && d.proofTargets.includes(w));
  if (!same(right, d.proofRight)) bad(d.id, 'la targeta que ho demostra no és', JSON.stringify(d.proofRight), 'sinó', JSON.stringify(right));
}

// Preguntes
const ids = new Set();
for (const [bank, size] of [[D.EASY_QUIZ_BANK, 3], [D.QUIZ_BANK, 4]]) {
  for (const q of bank) {
    if (ids.has(q.id)) bad(q.id, 'identificador repetit');
    ids.add(q.id);
    if (q.options.length !== size || new Set(q.options).size !== size || q.correct !== 0 || !q.explain) bad(q.id, `calen ${size} respostes diferents, la bona primera, i una explicació`);
    // En una resposta que només és una fórmula, la llargada la marca la fórmula mateixa
    const lengths = q.options.map(o => o.length);
    const words = q.options.some(o => /\p{L}{3}/u.test(o));
    if (words && lengths[0] > 1.35 * Math.max(...lengths.slice(1))) bad(q.id, 'la resposta bona es delata per la llargada', lengths.join('/'));
  }
}
for (const list of [D.MISSIONS, D.BUILDER_CHALLENGES, D.DETECTIVE_CHALLENGES, D.LAB_PRESETS]) {
  if (new Set(list.map(x => x.id)).size !== list.length) bad('identificadors repetits', list.map(x => x.id).join(','));
}
D.LAB_PRESETS.forEach(p => { try { P(p.formula); } catch (e) { bad(p.id, 'fórmula mal escrita', e.message); } });

end(`${tasks.length} missions i reptes (${states} estats), ${D.DETECTIVE_CHALLENGES.length} casos, ${ids.size} preguntes`);
