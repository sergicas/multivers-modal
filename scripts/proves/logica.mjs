// El motor lògic: avaluació, marcs, botons que imposen propietats i traducció al català.
import { bad, end } from './comu.mjs';
import * as L from '../../js/logic-engine.js';

const { parseFormula: P, evaluateAST: E, formatAST: F, formulaToCatalan: C,
  checkFrameProperties: K, enforceFrameProperty: N } = L;

// 1. Contra un segon avaluador escrit a part, amb fórmules i models a l'atzar (sempre els mateixos)
let seed = 12345;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const tree = (d) => {
  const k = d > 3 ? 0 : rnd(8);
  if (k === 0) return ['p', 'q', 'r'][rnd(3)];
  if (k < 4) return [['¬', '□', '◇'][k - 1], tree(d + 1)];
  return [['∧', '∨', '→', '↔'][k - 4], tree(d + 1), tree(d + 1)];
};
const text = (t) => typeof t === 'string' ? t : t.length === 2 ? `${t[0]}${text(t[1])}` : `(${text(t[1])} ${t[0]} ${text(t[2])})`;
const own = (t, m, w) => {
  if (typeof t === 'string') return !!m.worlds.find(x => x.id === w).props[t];
  const [op, a, b] = t;
  const next = () => m.edges.filter(e => e.from === w).map(e => e.to);
  if (op === '¬') return !own(a, m, w);
  if (op === '□') return next().every(v => own(a, m, v));
  if (op === '◇') return next().some(v => own(a, m, v));
  if (op === '∧') return own(a, m, w) && own(b, m, w);
  if (op === '∨') return own(a, m, w) || own(b, m, w);
  if (op === '→') return !own(a, m, w) || own(b, m, w);
  return own(a, m, w) === own(b, m, w);
};
const RANDOM = 4000;
for (let i = 0; i < RANDOM; i++) {
  const n = 1 + rnd(5);
  const worlds = [...Array(n)].map((_, j) => ({ id: `w${j + 1}`, name: 'W', props: { p: !!rnd(2), q: !!rnd(2), r: !!rnd(2) } }));
  const edges = [];
  for (const a of worlds) for (const b of worlds) if (!rnd(3)) edges.push({ from: a.id, to: b.id });
  const t = tree(0), s = text(t), m = { worlds, edges }, w = worlds[rnd(n)].id;
  if (E(P(s), m, w) !== own(t, m, w)) bad('avaluació diferent', s, JSON.stringify(m), w);
}

// 2. Cap frase en català compartida per dues fórmules diferents
const atoms = ['p', 'q', 'r', '⊤', '⊥'], unary = ['¬', '□', '◇'], binary = ['∧', '∨', '→', '↔'];
const grow = (A, B) => [...unary.flatMap(u => A.map(x => `${u}(${x})`)), ...binary.flatMap(b => A.flatMap(x => B.map(y => `(${x}) ${b} (${y})`)))];
const l1 = grow(atoms, atoms), some = l1.filter((_, i) => i % 4 === 0);
const l2 = [...grow(l1, atoms), ...grow(atoms, l1), ...grow(some, some)];
const l3 = unary.flatMap(u => l2.filter((_, i) => i % 5 === 0).map(x => `${u}(${x})`));
// (p ∧ q) ∧ r i p ∧ (q ∧ r) es poden dir igual
const flat = (n) => {
  if (!n.left) return n.sub ? [n.type, flat(n.sub)] : [n.type, n.name];
  if (!['AND', 'OR'].includes(n.type)) return [n.type, flat(n.left), flat(n.right)];
  const chain = (m) => m.type === n.type ? [...chain(m.left), ...chain(m.right)] : [flat(m)];
  return [n.type, ...chain(n)];
};
const seen = new Map();
let phrases = 0;
for (const f of new Set([...atoms, ...l1, ...l2, ...l3])) {
  const ast = P(f), key = JSON.stringify(flat(ast)), t = C(ast);
  phrases++;
  if (/undefined|null/.test(t)) bad('frase trencada', f, t);
  if (seen.has(t) && seen.get(t) !== key) bad('la mateixa frase per a dues fórmules', f, t);
  seen.set(t, key);
  if (!/∧|∨|↔/.test(f) && JSON.stringify(P(F(ast))) !== JSON.stringify(ast)) bad('no es torna a llegir igual', f);
}

// 3. Tots els dibuixos d'1 a 3 targetes: propietats, axiomes i botons que les imposen
const frames = [];
for (let n = 1; n <= 3; n++) {
  for (let m = 0; m < 1 << (n * n); m++) {
    const worlds = [...Array(n)].map((_, i) => ({ id: `w${i + 1}`, name: 'W', props: {} }));
    const edges = [];
    for (let i = 0; i < n * n; i++) if (m >> i & 1) edges.push({ from: `w${1 + Math.floor(i / n)}`, to: `w${1 + (i % n)}` });
    frames.push({ worlds, edges });
  }
}
const valid = (f, frame, props = ['p', 'q']) => {
  const ast = P(f), n = frame.worlds.length;
  for (let v = 0; v < 1 << (n * props.length); v++) {
    frame.worlds.forEach((w, i) => props.forEach((p, j) => { w.props[p] = !!(v >> (i * props.length + j) & 1); }));
    if (!frame.worlds.every(w => E(ast, frame, w.id))) return false;
  }
  return true;
};
const axioms = { '□p → p': 'reflexive', '□p → ◇p': 'serial', 'p → □◇p': 'symmetric', '□p → □□p': 'transitive', '◇p → □◇p': 'euclidean' };
const always = ['□(p → q) → (□p → □q)', '◇p ↔ ¬□¬p', '□p ↔ ¬◇¬p', '¬◇p ↔ □¬p', '¬□p ↔ ◇¬p',
  '(◇p ∧ ◇¬p) ↔ (◇p ∧ ¬□p)', '¬□□p ↔ ◇◇¬p'];
for (const frame of frames) {
  const kind = K(frame);
  for (const [f, prop] of Object.entries(axioms)) if (valid(f, frame, ['p']) !== kind[prop]) bad('axioma i propietat no coincideixen', f, prop, JSON.stringify(frame.edges));
  for (const f of always) if (!valid(f, frame)) bad('hauria de ser certa sempre', f, JSON.stringify(frame.edges));
  for (const prop of ['reflexive', 'serial', 'symmetric', 'transitive', 'euclidean', 's5']) {
    const copy = structuredClone(frame), before = copy.edges.length, added = N(copy, prop), after = K(copy);
    const ok = prop === 's5' ? after.systems.includes('S5') : after[prop];
    if (!ok || copy.edges.length - before !== added || N(copy, prop) !== 0) bad('el botó no fa el que diu', prop, JSON.stringify(frame.edges));
  }
}
end(`${RANDOM} fórmules a l'atzar, ${phrases} frases, ${frames.length} dibuixos`);
