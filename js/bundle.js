(function() {
"use strict";

// ===== js/sound.js =====
// Efectes de so sintetitzats (Web Audio API) i sistema de partícules de celebració

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    try { this.enabled = localStorage.getItem('mm_sound') !== 'off'; } catch (_) {}
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try { localStorage.setItem('mm_sound', this.enabled ? 'on' : 'off'); } catch (_) {}
    if (this.enabled) this.playClick();
    return this.enabled;
  }

  tone(freq, type = 'sine', duration = 0.12, gainVal = 0.12, delay = 0, slideFreq = null) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideFreq) {
        osc.frequency.exponentialRampToValueAtTime(slideFreq, now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {
      // Ignorem si el navegador bloqueja l'àudio abans d'una interacció
    }
  }

  playClick() {
    this.tone(520, 'triangle', 0.07, 0.09, 0, 740);
  }

  playToggle(isOn) {
    if (isOn) {
      this.tone(480, 'sine', 0.09, 0.11, 0, 780);
    } else {
      this.tone(620, 'sine', 0.09, 0.09, 0, 360);
    }
  }

  playPortal(added = true) {
    if (added) {
      this.tone(260, 'sine', 0.22, 0.13, 0, 880);
      this.tone(520, 'triangle', 0.18, 0.08, 0.06, 1040);
    } else {
      this.tone(700, 'sine', 0.16, 0.1, 0, 220);
    }
  }

  playScan() {
    this.tone(660, 'sine', 0.12, 0.1, 0, 990);
    this.tone(990, 'triangle', 0.18, 0.09, 0.1, 1320);
  }

  playSuccess() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, 'triangle', 0.18, 0.13, idx * 0.075);
    });
  }

  playLevelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.tone(n, 'triangle', 0.24, 0.14, idx * 0.08);
      this.tone(n * 0.5, 'sine', 0.24, 0.08, idx * 0.08);
    });
  }

  playError() {
    this.tone(280, 'sawtooth', 0.13, 0.07, 0, 210);
    this.tone(210, 'sawtooth', 0.17, 0.07, 0.11, 165);
  }
}

const sfx = new SoundFX();

// Hi ha qui demana al telèfon o a l'ordinador que les coses no es moguin
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Sistema de confeti i espurnes còsmiques en Canvas.
// Una sola animació per a tot el confeti: amb dues, cadascuna esborraria les espurnes de l'altra.
let confettiParticles = [];
let confettiFrame = null;

function launchConfetti(intensity = 70) {
  if (reducedMotion()) return;
  let canvas = document.getElementById('fx-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'fx-canvas';
    document.body.appendChild(canvas);
  }
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#00f5d4', '#ff4ecd', '#ffd166', '#7b61ff', '#38ef7d', '#ff6b6b'];

  for (let i = 0; i < intensity; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
    const speed = 6 + Math.random() * 11;
    confettiParticles.push({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.55,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - Math.random() * 4,
      size: 5 + Math.random() * 7,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      shape: Math.random() > 0.45 ? 'rect' : 'star',
      life: 1
    });
  }

  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    for (const p of confettiParticles) {
      if (p.life <= 0) continue;
      alive = true;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28; // gravetat suau
      p.vx *= 0.99;
      p.rot += p.vrot;
      p.life -= 0.013;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;

      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      } else {
        // Diamant modal brillant!
        ctx.beginPath();
        ctx.moveTo(0, -p.size * 0.75);
        ctx.lineTo(p.size * 0.6, 0);
        ctx.lineTo(0, p.size * 0.75);
        ctx.lineTo(-p.size * 0.6, 0);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    if (alive) {
      confettiFrame = requestAnimationFrame(step);
    } else {
      confettiParticles = [];
      confettiFrame = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  if (confettiFrame === null) confettiFrame = requestAnimationFrame(step);
}


// ===== js/logic-engine.js =====
// Motor complet de Lògica Modal (Semàntica de Kripke)
// Analitzador sintàctic (Parser), avaluador de mons possibles, explicador pas a pas i propietats dels marcs

const PROP_META = {
  p: { symbol: 'p', emoji: '🌧️', offEmoji: '☀️', label: 'Plou', short: '🌧️ p', color: '#bae6fd', border: '#0284c7' },
  q: { symbol: 'q', emoji: '☂️', offEmoji: '', label: 'Paraigua', short: '☂️ q', color: '#fde047', border: '#ca8a04' },
  r: { symbol: 'r', emoji: '🎉', offEmoji: '', label: 'Festa', short: '🎉 r', color: '#fbcfe8', border: '#db2777' }
};

// Tokenitzador tolerant amb teclat i símbols Unicode
function tokenize(input) {
  const tokens = [];
  let i = 0;
  const s = input.trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    // Operadors multicàracter
    if (s.startsWith('<->', i) || s.startsWith('<=>', i)) {
      tokens.push({ type: 'IFF' });
      i += 3;
      continue;
    }
    if (s.startsWith('->', i) || s.startsWith('=>', i)) {
      tokens.push({ type: 'IMP' });
      i += 2;
      continue;
    }
    if (s.startsWith('[]', i)) {
      tokens.push({ type: 'BOX' });
      i += 2;
      continue;
    }
    if (s.startsWith('<>', i)) {
      tokens.push({ type: 'DIA' });
      i += 2;
      continue;
    }
    if (s.startsWith('&&', i)) {
      tokens.push({ type: 'AND' });
      i += 2;
      continue;
    }
    if (s.startsWith('||', i)) {
      tokens.push({ type: 'OR' });
      i += 2;
      continue;
    }

    // Símbols individuals
    if (ch === '(') { tokens.push({ type: 'LPAREN' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'RPAREN' }); i++; continue; }
    if (ch === '□' || ch === '■') { tokens.push({ type: 'BOX' }); i++; continue; }
    if (ch === '◇' || ch === '◊' || ch === '◆') { tokens.push({ type: 'DIA' }); i++; continue; }
    if (ch === '¬' || ch === '~' || ch === '!') { tokens.push({ type: 'NOT' }); i++; continue; }
    if (ch === '∧' || ch === '&' || ch === '^') { tokens.push({ type: 'AND' }); i++; continue; }
    if (ch === '∨' || ch === '|') { tokens.push({ type: 'OR' }); i++; continue; }
    if (ch === '→') { tokens.push({ type: 'IMP' }); i++; continue; }
    if (ch === '↔') { tokens.push({ type: 'IFF' }); i++; continue; }
    if (ch === '⊤' || ch === '1') { tokens.push({ type: 'TOP' }); i++; continue; }
    if (ch === '⊥' || ch === '0') { tokens.push({ type: 'BOT' }); i++; continue; }

    // Paraules clau o proposicions p, q, r
    if (/[a-zA-Z]/.test(ch)) {
      let word = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        word += s[i];
        i++;
      }
      const lower = word.toLowerCase();
      if (lower === 'box') tokens.push({ type: 'BOX' });
      else if (lower === 'dia' || lower === 'diamond') tokens.push({ type: 'DIA' });
      else if (lower === 'not') tokens.push({ type: 'NOT' });
      else if (lower === 'and') tokens.push({ type: 'AND' });
      else if (lower === 'or' || word === 'v') tokens.push({ type: 'OR' });
      else if (lower === 'true' || word === 'T') tokens.push({ type: 'TOP' });
      else if (lower === 'false' || word === 'F') tokens.push({ type: 'BOT' });
      else if (lower === 'p' || lower === 'q' || lower === 'r') {
        tokens.push({ type: 'PROP', name: lower });
      } else {
        throw new Error(`Símbol desconegut: "${word}". Usa p, q, r i operadors modals (□, ◇, ¬, ∧, ∨, →).`);
      }
      continue;
    }

    throw new Error(`Caràcter no reconegut: "${ch}"`);
  }

  return tokens;
}

// Parser recursiu descendent amb precedència estàndard:
// (□, ◇, ¬) > ∧ > ∨ > → (associatiu per la dreta) > ↔
function parseFormula(input) {
  if (!input || !input.trim()) {
    throw new Error('Escriu una fórmula modal (per exemple: ◇p o □(p → q)).');
  }
  const tokens = tokenize(input);
  let pos = 0;

  function peek() {
    return tokens[pos] || null;
  }

  function consume(expectedType) {
    const tok = tokens[pos];
    if (!tok || (expectedType && tok.type !== expectedType)) {
      throw new Error(expectedType === 'RPAREN' ? 'Falta tancar un parèntesi ")".' : 'Fórmula incompleta o mal formada.');
    }
    pos++;
    return tok;
  }

  function parseIff() {
    let left = parseImp();
    while (peek() && peek().type === 'IFF') {
      consume('IFF');
      const right = parseImp();
      left = { type: 'IFF', left, right };
    }
    return left;
  }

  function parseImp() {
    const left = parseOr();
    if (peek() && peek().type === 'IMP') {
      consume('IMP');
      const right = parseImp(); // associatiu per la dreta
      return { type: 'IMP', left, right };
    }
    return left;
  }

  function parseOr() {
    let left = parseAnd();
    while (peek() && peek().type === 'OR') {
      consume('OR');
      const right = parseAnd();
      left = { type: 'OR', left, right };
    }
    return left;
  }

  function parseAnd() {
    let left = parseUnary();
    while (peek() && peek().type === 'AND') {
      consume('AND');
      const right = parseUnary();
      left = { type: 'AND', left, right };
    }
    return left;
  }

  function parseUnary() {
    const tok = peek();
    if (!tok) {
      throw new Error('S\'esperava una proposició (p, q, r) o un operador.');
    }
    if (tok.type === 'NOT') {
      consume('NOT');
      return { type: 'NOT', sub: parseUnary() };
    }
    if (tok.type === 'BOX') {
      consume('BOX');
      return { type: 'BOX', sub: parseUnary() };
    }
    if (tok.type === 'DIA') {
      consume('DIA');
      return { type: 'DIA', sub: parseUnary() };
    }
    if (tok.type === 'LPAREN') {
      consume('LPAREN');
      const expr = parseIff();
      consume('RPAREN');
      return expr;
    }
    if (tok.type === 'PROP') {
      consume('PROP');
      return { type: 'PROP', name: tok.name };
    }
    if (tok.type === 'TOP') {
      consume('TOP');
      return { type: 'TOP' };
    }
    if (tok.type === 'BOT') {
      consume('BOT');
      return { type: 'BOT' };
    }
    throw new Error('Estructura inesperada a la fórmula.');
  }

  const ast = parseIff();
  if (pos < tokens.length) {
    throw new Error('Sobren símbols al final de la fórmula (revisa els operadors o parèntesis).');
  }
  return ast;
}

const PRECEDENCE = {
  IFF: 1,
  IMP: 2,
  OR: 3,
  AND: 4,
  NOT: 5,
  BOX: 5,
  DIA: 5,
  PROP: 6,
  TOP: 6,
  BOT: 6
};

function formatAST(ast, parentPrec = 0) {
  if (!ast) return '';
  const prec = PRECEDENCE[ast.type] || 0;
  let str = '';

  switch (ast.type) {
    case 'PROP':
      return ast.name;
    case 'TOP':
      return '⊤';
    case 'BOT':
      return '⊥';
    case 'NOT':
      str = `¬${formatAST(ast.sub, prec)}`;
      break;
    case 'BOX':
      str = `□${formatAST(ast.sub, prec)}`;
      break;
    case 'DIA':
      str = `◇${formatAST(ast.sub, prec)}`;
      break;
    case 'AND':
      str = `${formatAST(ast.left, prec)} ∧ ${formatAST(ast.right, prec)}`;
      break;
    case 'OR':
      str = `${formatAST(ast.left, prec)} ∨ ${formatAST(ast.right, prec)}`;
      break;
    case 'IMP':
      str = `${formatAST(ast.left, prec + 1)} → ${formatAST(ast.right, prec)}`;
      break;
    case 'IFF':
      str = `${formatAST(ast.left, prec)} ↔ ${formatAST(ast.right, prec)}`;
      break;
  }

  return prec < parentPrec ? `(${str})` : str;
}

function getAccessibleWorlds(model, worldId) {
  const targetIds = model.edges
    .filter(e => e.from === worldId)
    .map(e => e.to);
  const uniqueIds = [...new Set(targetIds)];
  return uniqueIds
    .map(id => model.worlds.find(w => w.id === id))
    .filter(Boolean);
}

function evaluateAST(ast, model, worldId) {
  const world = model.worlds.find(w => w.id === worldId);
  if (!world) return false;

  switch (ast.type) {
    case 'TOP':
      return true;
    case 'BOT':
      return false;
    case 'PROP':
      return Boolean(world.props && world.props[ast.name]);
    case 'NOT':
      return !evaluateAST(ast.sub, model, worldId);
    case 'AND':
      return evaluateAST(ast.left, model, worldId) && evaluateAST(ast.right, model, worldId);
    case 'OR':
      return evaluateAST(ast.left, model, worldId) || evaluateAST(ast.right, model, worldId);
    case 'IMP':
      return !evaluateAST(ast.left, model, worldId) || evaluateAST(ast.right, model, worldId);
    case 'IFF':
      return evaluateAST(ast.left, model, worldId) === evaluateAST(ast.right, model, worldId);
    case 'DIA': {
      const acc = getAccessibleWorlds(model, worldId);
      return acc.some(target => evaluateAST(ast.sub, model, target.id));
    }
    case 'BOX': {
      const acc = getAccessibleWorlds(model, worldId);
      return acc.every(target => evaluateAST(ast.sub, model, target.id));
    }
    default:
      return false;
  }
}

function evaluateAllWorlds(ast, model) {
  const results = {};
  for (const w of model.worlds) {
    results[w.id] = evaluateAST(ast, model, w.id);
  }
  return results;
}

// Tradueix qualsevol fórmula modal (AST) a una frase en català.
// "que" diu si la frase va darrere d'un «és possible que» o d'una negació: aleshores vol subjuntiu («que plogui»).
function formulaToCatalan(ast, que = false) {
  if (!ast) return '';
  const verb = (indicative, subjunctive) => (que ? subjunctive : indicative);
  // Una peça composta va entre parèntesis: si no, p → (q ∧ r) i (p → q) ∧ r es llegirien igual
  const part = (node, mood = que) => {
    const text = formulaToCatalan(node, mood);
    return ['AND', 'OR', 'IMP', 'IFF'].includes(node.type) ? `(${text})` : text;
  };
  // «a I b I c» no necessita parèntesis
  const chain = (node, type) => (node.type === type ? [...chain(node.left, type), ...chain(node.right, type)] : [part(node)]);
  const propPhrase = {
    p: verb('plou', 'plogui'),
    q: verb('portes paraigua', 'portis paraigua'),
    r: verb('hi ha festa', 'hi hagi festa')
  };

  switch (ast.type) {
    case 'TOP':
      return `${verb('passa', 'passi')} una cosa que sempre és certa (⊤)`;
    case 'BOT':
      return `${verb('passa', 'passi')} una cosa que mai no és certa (⊥)`;
    case 'PROP':
      return `${propPhrase[ast.name]} ${PROP_META[ast.name].emoji}`;
    case 'NOT': {
      const { sub } = ast;
      if (sub.type === 'PROP') return `NO ${propPhrase[sub.name]}`;
      if (sub.type === 'DIA') {
        return `${verb('és', 'sigui')} IMPOSSIBLE (no passa a cap targeta on porta una fletxa) que [${formulaToCatalan(sub.sub, true)}]`;
      }
      if (sub.type === 'BOX') {
        return `NO ${verb('és', 'sigui')} SEGUR (falla en alguna targeta on porta una fletxa) que [${formulaToCatalan(sub.sub, true)}]`;
      }
      return `NO es ${verb('compleix', 'compleixi')} que [${formulaToCatalan(sub, true)}]`;
    }
    case 'DIA':
      return `${verb('és', 'sigui')} POSSIBLE (passa almenys a una targeta on porta una fletxa) que [${formulaToCatalan(ast.sub, true)}]`;
    case 'BOX':
      return `${verb('és', 'sigui')} SEGUR (passa a totes les targetes on porten les fletxes) que [${formulaToCatalan(ast.sub)}]`;
    case 'AND':
      return chain(ast, 'AND').join(' I ');
    case 'OR': {
      // La O de la lògica no exclou que passin totes: «o bé…, o bé…» faria entendre que sí
      const parts = chain(ast, 'OR');
      return `${parts.join(' O ')} (${parts.length > 2 ? 'una o més' : 'o totes dues coses'})`;
    }
    case 'IMP':
      return `SI ${part(ast.left, false)}, ALESHORES ${part(ast.right)}`;
    case 'IFF':
      return `${part(ast.left)} SI I NOMÉS SI ${part(ast.right, false)}`;
    default:
      return formatAST(ast);
  }
}

// Desglossa l'avaluació d'una fórmula de les peces més petites fins al total, també dins de □ i ◇
function breakdownSubformulas(ast, model, worldId) {
  const steps = [];
  const seen = new Set();
  const shortName = (w) => w.name.replace(/\s*\(w[₀-₉]+\)/, '');

  function explainNodeAtWorld(node, wId, val) {
    if (node.type === 'PROP') {
      const meta = PROP_META[node.name];
      return val ? `${meta.emoji} activat aquí` : `${meta.emoji} apagat aquí`;
    }
    if (node.type === 'TOP') return 'Veritat universal';
    if (node.type === 'BOT') return 'Falsedat universal';
    if (node.type === 'NOT') return `Inverteix ${formatAST(node.sub)}`;
    if (node.type === 'AND') return 'Demana totes dues parts certes';
    if (node.type === 'OR') return 'Demana almenys una part certa';
    if (node.type === 'IMP') return 'Promesa: només falla si Cert → Fals';
    if (node.type === 'IFF') return 'Cert si tenen el mateix valor';
    if (node.type === 'DIA') {
      const acc = getAccessibleWorlds(model, wId);
      const goods = acc.filter(t => evaluateAST(node.sub, model, t.id)).map(shortName);
      return acc.length === 0
        ? 'Cap fletxa des d\'aquí'
        : goods.length > 0
          ? `Passa a ${goods.join(', ')}`
          : `No passa a ${acc.map(shortName).join(', ')}`;
    }
    if (node.type === 'BOX') {
      const acc = getAccessibleWorlds(model, wId);
      const bads = acc.filter(t => !evaluateAST(node.sub, model, t.id)).map(shortName);
      return acc.length === 0
        ? '0 fletxes → veritat vàcua!'
        : bads.length === 0
          ? `Passa a totes (${acc.map(shortName).join(', ')})`
          : `Falla a ${bads.join(', ')}`;
    }
    return '';
  }

  function nextAccessibleScope(scopeIds) {
    const nextIds = new Set();
    for (const id of scopeIds) {
      for (const t of getAccessibleWorlds(model, id)) nextIds.add(t.id);
    }
    return model.worlds.filter(w => nextIds.has(w.id)).map(w => w.id);
  }

  function walk(node, scopeIds, depth) {
    if (!node || scopeIds.length === 0) return;

    if (node.type === 'NOT') {
      walk(node.sub, scopeIds, depth);
    } else if (node.type === 'AND' || node.type === 'OR' || node.type === 'IMP' || node.type === 'IFF') {
      walk(node.left, scopeIds, depth);
      walk(node.right, scopeIds, depth);
    } else if (node.type === 'DIA' || node.type === 'BOX') {
      // Si a dins de □ o ◇ hi ha una fórmula composta (o un altre operador modal), la desglossem a les targetes on porten les fletxes
      if (node.sub && node.sub.type !== 'PROP' && node.sub.type !== 'TOP' && node.sub.type !== 'BOT') {
        const nextScope = nextAccessibleScope(scopeIds);
        if (nextScope.length > 0) {
          walk(node.sub, nextScope, depth + 1);
        }
      }
    }

    const label = formatAST(node);
    const key = `${depth}:${scopeIds.join(',')}:${label}`;
    if (seen.has(key)) return;
    seen.add(key);

    if (depth === 0) {
      const val = evaluateAST(node, model, worldId);
      steps.push({
        formula: label,
        value: val,
        badge: val ? '✓ CERT' : '✗ FALS',
        mixed: false,
        why: explainNodeAtWorld(node, worldId, val)
      });
    } else {
      const scopeWorlds = scopeIds.map(id => model.worlds.find(w => w.id === id)).filter(Boolean);
      const trues = scopeWorlds.filter(w => evaluateAST(node, model, w.id)).map(shortName);
      const falses = scopeWorlds.filter(w => !evaluateAST(node, model, w.id)).map(shortName);
      const stepPrefix = depth === 1 ? 'A 1 fletxa' : `A ${depth} fletxes`;

      if (falses.length === 0) {
        steps.push({
          formula: label,
          value: true,
          badge: `✓ Cert a totes (${stepPrefix.toLowerCase()})`,
          mixed: false,
          why: trues.join(', ')
        });
      } else if (trues.length === 0) {
        steps.push({
          formula: label,
          value: false,
          badge: `✗ Fals a totes (${stepPrefix.toLowerCase()})`,
          mixed: false,
          why: falses.join(', ')
        });
      } else {
        steps.push({
          formula: label,
          value: true,
          badge: `⚖️ Depèn (${stepPrefix.toLowerCase()})`,
          mixed: true,
          why: `Cert a ${trues.join(', ')} · Fals a ${falses.join(', ')}`
        });
      }
    }
  }

  walk(ast, [worldId], 0);
  return steps;
}

// Decideix de quin color es pinta cada fletxa que surt de worldId:
// - verd (witness): ajuda que la fórmula sigui certa;
// - vermell (counter): és culpa seva que la fórmula sigui falsa;
// - sense marcar: s'ha mirat, però no decideix res (p. ex. la targeta sense pluja quan ◇p ja és cert).
// "wanted" diu si volem que el node sigui cert o fals: la negació i la part «si» d'una promesa ho giren.
function markArrows(ast, model, worldId, wanted = true) {
  const scanned = new Set();
  const good = new Set();
  const bad = new Set();
  const met = evaluateAST(ast, model, worldId) === wanted;
  const merge = (marks, withColors = true) => {
    marks.scanned.forEach(id => scanned.add(id));
    if (!withColors) return;
    marks.good.forEach(id => good.add(id));
    marks.bad.forEach(id => bad.add(id));
  };

  if (ast.type === 'DIA' || ast.type === 'BOX') {
    // A ◇ certa o a □ falsa, hi decideixen només les targetes que ho demostren; als altres casos, totes
    const oneIsEnough = (ast.type === 'DIA') === evaluateAST(ast, model, worldId);
    for (const t of getAccessibleWorlds(model, worldId)) {
      scanned.add(t.id);
      const decides = !oneIsEnough || evaluateAST(ast.sub, model, t.id) === (ast.type === 'DIA');
      if (decides) (met ? good : bad).add(t.id);
    }
  } else if (ast.type === 'NOT') {
    merge(markArrows(ast.sub, model, worldId, !wanted));
  } else if (ast.type === 'IFF') {
    // Cap costat no és «el culpable»: només es marca per què val el que val cada part quan la fórmula ja va bé
    for (const side of [ast.left, ast.right]) {
      merge(markArrows(side, model, worldId, evaluateAST(side, model, worldId)), met);
    }
  } else if (ast.type === 'AND' || ast.type === 'OR' || ast.type === 'IMP') {
    for (const [side, want] of [[ast.left, ast.type === 'IMP' ? !wanted : wanted], [ast.right, wanted]]) {
      // Si el conjunt ja va bé, la part que falla no és cap error i no es pinta
      const sideMet = evaluateAST(side, model, worldId) === want;
      merge(markArrows(side, model, worldId, want), !met || sideMet);
    }
  }
  bad.forEach(id => good.delete(id));
  return { scanned, good, bad };
}

// Genera una explicació narrativa en català + dades per a l'animació del Raig Lògic
function explainAtWorld(ast, model, worldId) {
  const world = model.worlds.find(w => w.id === worldId);
  if (!world || !ast) {
    return {
      result: false,
      title: 'Tria una targeta',
      html: 'Toca qualsevol targeta per analitzar-la pas a pas.',
      scannedEdges: [],
      witnessWorlds: [],
      counterWorlds: []
    };
  }

  const result = evaluateAST(ast, model, worldId);
  const pretty = formatAST(ast);
  const badge = result
    ? '<span class="trace-badge trace-true">✓ CERT</span>'
    : '<span class="trace-badge trace-false">✗ FALS</span>';

  const marks = markArrows(ast, model, worldId);
  let bodyHtml = '';

  if (ast.type === 'TOP' || ast.type === 'BOT') {
    bodyHtml = `<code>${pretty}</code> és sempre <strong>${result ? 'CERT' : 'FALS'}</strong>, a qualsevol targeta.`;
  } else if (ast.type === 'PROP') {
    const meta = PROP_META[ast.name] || { emoji: '✨', label: ast.name };
    bodyHtml = result
      ? `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>SÍ (CERT)</strong>!`
      : `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>NO (FALS)</strong>.`;
  } else if (ast.type === 'DIA') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);

    if (acc.length === 0) {
      bodyHtml = `<strong>◇ (És possible)</strong> busca <em>almenys una</em> fletxa que surti de <strong>${world.name}</strong> i porti a una targeta on passi <code>${subPretty}</code>. Però de <strong>${world.name}</strong> <strong>no surt cap fletxa</strong>! Per tant, és <strong>FALS</strong>.`;
    } else {
      if (result) {
        const names = acc.filter(t => evaluateAST(ast.sub, model, t.id)).map(w => w.name).join(', ');
        bodyHtml = `<strong>◇ (És possible)</strong> mira les targetes on porten les fletxes de <strong>${world.name}</strong> i veu que <code>${subPretty}</code> es compleix a <strong>${names}</strong>! N'hi ha prou amb una targeta perquè <code>${pretty}</code> sigui <strong>CERT</strong>! 🌟`;
      } else {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `Hem mirat totes les targetes on porten les fletxes de <strong>${world.name}</strong> (${names}), però <code>${subPretty}</code> no passa a <strong>cap</strong>.`;
      }
    }
  } else if (ast.type === 'BOX') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);

    if (acc.length === 0) {
      bodyHtml = `Cas especial! 🌀 De <strong>${world.name}</strong> <strong>no surt cap fletxa</strong>! Com que no hi ha cap targeta on <code>${subPretty}</code> falli, <strong>□ (Necessari)</strong> es dona per <strong>CERT (veritat vàcua)</strong>!`;
    } else {
      if (result) {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> mira <strong>TOTES</strong> les targetes on porten les fletxes de <strong>${world.name}</strong> (${names}). <code>${subPretty}</code> es compleix a totes, així que <code>${pretty}</code> és <strong>CERT</strong>! 🛡️`;
      } else {
        const badNames = acc.filter(t => !evaluateAST(ast.sub, model, t.id)).map(w => w.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> exigeix que <code>${subPretty}</code> passi a <em>totes</em> les targetes on porten les fletxes de <strong>${world.name}</strong>, però a <strong>${badNames}</strong> NO passa! Per tant, no és 100% segur (és <strong>FALS</strong>).`;
      }
    }
  } else if (ast.type === 'NOT') {
    const subPretty = formatAST(ast.sub);
    bodyHtml = `La negació <strong>¬</strong> inverteix el valor de <code>${subPretty}</code> a <strong>${world.name}</strong> (que era ${!result ? 'CERT' : 'FALS'}).`;
  } else if (ast.type === 'AND' || ast.type === 'OR' || ast.type === 'IMP' || ast.type === 'IFF') {
    const lVal = evaluateAST(ast.left, model, worldId);
    const rVal = evaluateAST(ast.right, model, worldId);
    const lStr = formatAST(ast.left);
    const rStr = formatAST(ast.right);

    const opExplain = {
      AND: `La conjunció <strong>∧ (I)</strong> demana que totes dues parts siguin certes a <strong>${world.name}</strong>`,
      OR: `La disjunció <strong>∨ (O)</strong> demana que almenys una part sigui certa a <strong>${world.name}</strong>`,
      IMP: `La implicació <strong>→ (SI... ALESHORES)</strong> només és falsa quan la primera part és certa i la segona és falsa`,
      IFF: `L'equivalència <strong>↔ (SI I NOMÉS SI)</strong> és certa quan totes dues parts tenen el mateix valor`
    }[ast.type];

    bodyHtml = `${opExplain}: <code>${lStr}</code> és <strong>${lVal ? 'CERT' : 'FALS'}</strong> i <code>${rStr}</code> és <strong>${rVal ? 'CERT' : 'FALS'}</strong>.`;
  }

  return {
    result,
    title: `A ${world.name}: <code>${pretty}</code> és ${badge}`,
    html: bodyHtml,
    scannedEdges: [...marks.scanned].map(to => ({ from: worldId, to })),
    witnessWorlds: [...marks.good],
    counterWorlds: [...marks.bad]
  };
}

// Comprovació de propietats dels marcs de Kripke (relació d'accessibilitat R)
function checkFrameProperties(model) {
  const ids = model.worlds.map(w => w.id);
  const hasEdge = (a, b) => model.edges.some(e => e.from === a && e.to === b);

  const reflexive = ids.length > 0 && ids.every(a => hasEdge(a, a));
  const serial = ids.length > 0 && ids.every(a => ids.some(b => hasEdge(a, b)));
  const symmetric = ids.every(a => ids.every(b => !hasEdge(a, b) || hasEdge(b, a)));
  const transitive = ids.every(a =>
    ids.every(b =>
      ids.every(c => !(hasEdge(a, b) && hasEdge(b, c)) || hasEdge(a, c))
    )
  );
  const euclidean = ids.every(a =>
    ids.every(b =>
      ids.every(c => !(hasEdge(a, b) && hasEdge(a, c)) || hasEdge(b, c))
    )
  );

  // Sistemes modals satisfets pel marc actual
  const systems = ['K'];
  if (serial) systems.push('D');
  if (reflexive) systems.push('T');
  if (euclidean) systems.push('K5');
  if (reflexive && symmetric) systems.push('B');
  if (reflexive && transitive) systems.push('S4');
  if (reflexive && symmetric && transitive) systems.push('S5');

  return { reflexive, serial, symmetric, transitive, euclidean, systems };
}

// Aplica automàticament una regla de fletxes al dibuix i retorna quantes fletxes s'han afegit
function enforceFrameProperty(model, prop) {
  const ids = model.worlds.map(w => w.id);
  const hasEdge = (a, b) => model.edges.some(e => e.from === a && e.to === b);
  let added = 0;

  const addEdge = (a, b) => {
    if (!hasEdge(a, b)) {
      model.edges.push({ from: a, to: b });
      added++;
    }
  };

  if (prop === 'reflexive') {
    ids.forEach(a => addEdge(a, a));
  } else if (prop === 'serial') {
    ids.forEach((a, idx) => {
      if (!ids.some(b => hasEdge(a, b))) {
        const next = ids[(idx + 1) % ids.length];
        addEdge(a, next);
      }
    });
  } else if (prop === 'symmetric') {
    const snapshot = [...model.edges];
    snapshot.forEach(e => addEdge(e.to, e.from));
  } else if (prop === 'transitive') {
    // Clausura transitiva (Warshall)
    let changed = true;
    while (changed) {
      changed = false;
      for (const a of ids) {
        for (const b of ids) {
          if (!hasEdge(a, b)) continue;
          for (const c of ids) {
            if (hasEdge(b, c) && !hasEdge(a, c)) {
              addEdge(a, c);
              changed = true;
            }
          }
        }
      }
    }
  } else if (prop === 'euclidean') {
    // Clausura euclidiana: si d'a vas a b i a c, aleshores de b vas a c (i de c a b!)
    let changed = true;
    while (changed) {
      changed = false;
      for (const a of ids) {
        for (const b of ids) {
          if (!hasEdge(a, b)) continue;
          for (const c of ids) {
            if (hasEdge(a, c) && !hasEdge(b, c)) {
              addEdge(b, c);
              changed = true;
            }
          }
        }
      }
    }
  } else if (prop === 's5') {
    // Equivalència: les fletxes justes. No cal connectar grups d'escenaris que no es toquen
    ['reflexive', 'symmetric', 'transitive'].forEach(step => { added += enforceFrameProperty(model, step); });
  }

  return added;
}


// ===== js/graph-view.js =====
// Visor interactiu de Targetes d'Escenaris Possibles (Semàntica de Kripke clara i visual)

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

class MultiverseGraph {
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


// ===== js/practice.js =====
// Pràctica guiada de missions, reptes de construir i reptes de detectiu («Té raó en Krip?»).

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
const plainName = (world) => world.name.replace(/^\S+\s/, '');

// La fórmula sencera, què vol dir cada tros i què vol dir cada signe que hi surt (i cap més)
function renderTaskSymbolsHtml(task) {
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
class PracticeBoard {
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
class Practice {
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
class WindowPractice {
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
class DetectivePractice {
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


// ===== js/missions-data.js =====
// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Hi ha festa
// Cada "món possible" és una targeta, i cada camí porta a una cosa que pot passar.

const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

const BADGES = [
  { id: 'zero_hero', icon: '🌱', name: 'Des de Zero!', desc: 'Fas servir bé les paraules «no», «i» i «o».' },
  { id: 'first_jump', icon: '🚪', name: 'Primera Porta', desc: 'Fas el teu primer camí.' },
  { id: 'diamond_radar', icon: '💎', name: 'Ull del Diamant', desc: 'Saps quan una cosa pot passar (◇).' },
  { id: 'cube_shield', icon: '🛡️', name: 'Seguretat Total', desc: 'Saps quan una cosa és segura (□).' },
  { id: 'portal_master', icon: '🎓', name: 'Graduat en Lògica Modal', desc: 'Acabes totes les missions.' },
  { id: 'architect', icon: '🏗️', name: 'Dissenyador d\'Escenaris', desc: 'Supera 4 reptes de construir.' },
  { id: 'detective_eye', icon: '🕵️', name: 'Ull de Detectiu', desc: 'Resol 4 casos de detectiu.' },
  { id: 'speedster', icon: '⚡', name: 'Reflexos Lògics', desc: 'Encerta 5 preguntes seguides.' }
];

// Com s'escriuen les missions (les ha d'entendre un nen):
// - una sola idea nova per missió, amb frases curtes;
// - sempre "targeta" i "camí", mai fletxa, escenari, món, porta o portal. En Krip camina pels camins quan es toca 👣;
// - primer la situació i les paraules; els símbols, al final i només per a qui els vulgui veure;
// - els noms tècnics, només dins de "Per a curiosos".
//
// Com funciona la pràctica (missions i reptes; la missió 0 és diferent, amb una finestra):
// - "phrase" és la frase que s'ha de fer certa;
// - getSteps() diu què s'ha de fer. Es mostra només el primer pas pendent, i sempre és una ordre
//   ("Posa…", "Treu…", "Fes que…"). "point" diu què s'ha de tocar; "look" diu per què, d'entrada, la frase no és veritat;
// - si va dia per dia ("oneByOne"), hi ha dies que ja són veritat d'entrada, perquè la resposta no sigui sempre «No»:
//   aquests no tenen cap pas ni "look", sinó "still", que diu per què sí que és veritat;
// - al dibuix només es pot tocar el que serveix: "edit" (coses d'una targeta) i "arrows" (camins);
// - la frase és certa ("formula" a "checkAt") exactament quan tots els passos estan fets.
//
// Com s'ensenyen els símbols, un cop acabada la pràctica:
// - la fórmula ha de seguir la frase tros a tros, no n'hi ha prou que sigui equivalent;
// - "pieces" parteix la fórmula, en ordre i sencera, i diu què vol dir cada tros;
// - "means" diu què vol dir un signe en aquesta pràctica, si no és el de sempre (SIGNS, a practice.js);
// - □ i ◇ no saben comptar: cap frase no pot dir "només una" o "dues" targetes.
const curious = (html) => `<details class="curious-box"><summary>🔎 Per a curiosos</summary><p>${html}</p></details>`;

const hasArrow = (model, from, to) => model.edges.some(e => e.from === from && e.to === to);

const MISSIONS = [
  {
    id: 'm0',
    number: 0,
    title: 'Plou o no plou?',
    subtitle: 'Coses certes i coses falses',
    icon: '🌱',
    xp: 60,
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Hola! Soc en Krip. Avui mirarem si una frase és certa o falsa.',
    storyHtml: `
      <p>Mires per la finestra i dius: <strong>«Plou»</strong>.</p>
      <ul class="story-list">
        <li>🌧️ Si plou, la frase és <strong>certa ✓</strong>.</li>
        <li>☀️ Si no plou, la frase és <strong>falsa ✗</strong>.</li>
      </ul>
      ${curious('Una frase que pot ser certa o falsa es diu <strong>proposició</strong>. Per anar de pressa, en lloc de «Plou» podem escriure una lletra: <code>p</code>.')}
    `,
    phrase: 'Plou.',
    formula: 'p',
    window: true, // la fa WindowPractice (practice.js): mirar, respondre i canviar el temps
    win: 'Sí! Ara plou, i per això la frase «Plou» és certa ✓. La frase és la mateixa: el que ha canviat és el temps.'
  },
  {
    id: 'm1',
    number: 1,
    title: 'Festa sense pluja',
    subtitle: 'Dues paraules petites: «no» i «i»',
    icon: '🎉',
    xp: 75,
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Avui fem una festa al pati! Què necessitem perquè surti bé?',
    storyHtml: `
      <p>Cada dia fem servir aquestes dues paraules:</p>
      <ul class="story-list">
        <li>Amb <strong>«no»</strong> dius el contrari.<br><em>«No plou» és el contrari de «Plou»: quan l'una és certa, l'altra és falsa.</em></li>
        <li>Amb <strong>«i»</strong> demanes les dues coses.<br><em>«No plou i hi ha festa» només és veritat si no plou i, a més, hi ha festa.</em></li>
      </ul>
      ${curious('Cada paraula té un signe: «no» s\'escriu <code>¬</code> i «i» s\'escriu <code>∧</code>. El paraigua és la lletra <code>q</code> i la festa, la <code>r</code>. Així, <code>¬p ∧ r</code> es llegeix «No plou i hi ha festa».')}
    `,
    look: 'Plou, portes paraigua i no hi ha festa.',
    phrase: 'No plou, i no portes paraigua, i hi ha festa.',
    formula: '¬p ∧ ¬q ∧ r',
    pieces: [
      ['¬p', 'No plou'],
      ['∧ ¬q', 'i no portes paraigua'],
      ['∧ r', 'i hi ha festa']
    ],
    guided: true,
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: true, q: true, r: false }, edit: ['p', 'q', 'r'] }
      ],
      edges: []
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Fes que no plogui.',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('¬p')
        },
        {
          ask: 'Ara, treu el paraigua.',
          point: [{ world: 'w1', prop: 'q' }],
          done: is('¬q')
        },
        {
          ask: 'I ara, fes festa!',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('r')
        }
      ];
    },
    win: 'Quina festa! La frase demanava tres coses, unides amb «i». Passen totes tres, i per això és veritat.'
  },
  {
    id: 'm1b',
    number: 2,
    title: 'Plou o hi ha festa',
    subtitle: 'Amb «o», n\'hi ha prou amb una!',
    icon: '🎈',
    xp: 75,
    badgeUnlock: 'zero_hero',
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'I què passa amb «o»? Té una sorpresa amagada!',
    storyHtml: `
      <p>Quan diem <strong>«Plou o hi ha festa»</strong>, n'hi ha prou amb una de les dues coses:</p>
      <ul class="story-list">
        <li>🌧️ Si només plou: <strong>és certa ✓</strong></li>
        <li>🎉 Si només hi ha festa: <strong>és certa ✓</strong></li>
        <li>🌧️🎉 I si plou <strong>i també</strong> hi ha festa? <strong>També és certa ✓!</strong></li>
        <li>☀️🚫 Només és <strong>falsa ✗</strong> quan no passa cap de les dues coses.</li>
      </ul>
      <div class="rule-box cyan-box">
        <strong>En lògica, «o» vol dir:</strong><br>
        una cosa, o l'altra, o totes dues!
      </div>
      ${curious('«o» s\'escriu amb un signe que sembla una ve baixa: <code>∨</code>. Així, <code>p ∨ r</code> vol dir «Plou o hi ha festa» (o totes dues coses!).')}
    `,
    phrase: 'Plou o hi ha festa.',
    formula: 'p ∨ r',
    pieces: [
      ['p', 'Plou'],
      ['∨ r', 'o hi ha festa']
    ],
    checkAt: ['w1', 'w2'],
    oneByOne: {
      w1: { look: 'Dissabte no plou i no hi ha festa.', yes: 'Sí, és veritat! Amb la festa n\'hi ha prou.' },
      w2: { still: 'Torna a mirar! Diumenge plou i també hi ha festa. Amb una cosa ja n\'hi havia prou. És veritat?' }
    },
    guided: true,
    model: {
      worlds: [
        { id: 'w1', name: '📅 Dissabte', row: 1, col: 1, props: { p: false, r: false }, edit: ['r'] },
        { id: 'w2', name: '📅 Diumenge', row: 1, col: 2, props: { p: true, r: true } }
      ],
      edges: []
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Ara fes que ho sigui: fes festa!',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('p ∨ r', 'w1')
        }
      ];
    },
    win: 'Molt bé! Dissabte només hi ha festa, i amb una cosa n\'hi ha prou. Diumenge plou i hi ha festa: si passen totes dues, també és veritat!'
  },
  {
    id: 'm2',
    number: 3,
    title: 'La promesa del paraigua',
    subtitle: 'Si plou, porto paraigua',
    icon: '☂️',
    xp: 80,
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Una promesa es pot complir o es pot trencar. Saps quan es trenca aquesta?',
    storyHtml: `
      <p>Fas una promesa: <strong>«Si plou, porto paraigua»</strong>.</p>
      <p>Mira què pot passar:</p>
      <ul class="story-list">
        <li>🌧️ Plou i ☂️ portes paraigua.<br><strong>Has complert la promesa ✓</strong></li>
        <li>🌧️ Plou i no portes paraigua.<br><strong>Has trencat la promesa ✗</strong></li>
        <li>☀️ No plou.<br>Portis paraigua o no, <strong>no l'has trencada ✓</strong> Només parlava dels dies de pluja!</li>
      </ul>
      <div class="rule-box purple-box">
        <strong>Només es trenca d'una manera:</strong><br>
        plou i no portes paraigua.
      </div>
      ${curious('«Si plou, porto paraigua» s\'escriu <code>p → q</code>. Aquest signe <code>→</code> vol dir «si… aleshores…». No té res a veure amb els camins entre targetes que veuràs a la missió 4.')}
    `,
    phrase: 'Si plou, porto paraigua.',
    formula: 'p → q',
    pieces: [
      ['p →', 'Si plou,'],
      ['q', 'porto paraigua']
    ],
    means: { q: 'porto paraigua' },
    checkAt: ['w1', 'w2'],
    oneByOne: {
      w1: { look: 'Dilluns plou i no portes paraigua: la promesa s\'ha trencat.', yes: 'Sí, és veritat! Plou i portes paraigua: has complert la promesa.' },
      w2: { still: 'Torna a mirar! Dimarts no plou: la promesa no s\'ha trencat. És veritat?' }
    },
    guided: true,
    model: {
      worlds: [
        { id: 'w1', name: '📅 Dilluns', row: 1, col: 1, props: { p: true, q: false }, edit: ['q'] },
        { id: 'w2', name: '📅 Dimarts', row: 1, col: 2, props: { p: false, q: false } }
      ],
      edges: []
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Ara fes que ho sigui: posa el paraigua!',
          point: [{ world: 'w1', prop: 'q' }],
          done: is('q', 'w1')
        }
      ];
    },
    win: 'Dilluns plou i portes paraigua: has complert la promesa. Dimarts no plou: tampoc no l\'has trencada. És veritat tots dos dies.'
  },
  {
    id: 'm3',
    number: 4,
    title: 'Què pot passar?',
    subtitle: 'Els camins porten al que pot passar',
    icon: '🚪',
    xp: 90,
    badgeUnlock: 'first_jump',
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Ara no plou. I a la tarda? Potser sí! Vine, que ho dibuixarem.',
    storyHtml: `
      <p>Ara no plou. I a la tarda? Encara no ho sabem.</p>
      <p>Ho dibuixem amb <strong>targetes</strong>. L'una ensenya com està tot <strong>ara</strong>. L'altra ensenya <strong>una tarda</strong> que ens hem imaginat, i hi plou.</p>
      <p>Si hi ha un <strong>camí</strong> fins a aquella tarda, vol dir que <strong>pot passar</strong>. Toca 👣 i hi caminaré!</p>
      <div class="rule-box cyan-box">
        🏠 Ara 👣 🚪 Tarda amb 🌧️<br>
        <strong>Vol dir: «A la tarda pot ploure».</strong>
      </div>
      <p>Si no hi ha cap camí, no hi puc arribar: en aquest dibuix, aquella tarda <strong>no pot passar</strong>.</p>
      ${curious('Cada targeta es diu <strong>món possible</strong>. Aquesta manera de dibuixar-los es coneix pel nom d\'en <strong>Saul Kripke</strong>, que hi va treballar quan era molt jove. Als llibres i al Laboratori, els camins es diuen <strong>fletxes</strong>.')}
    `,
    first: 'Busca un camí cap a la tarda de pluja. És veritat el que diu en Krip?',
    look: 'No hi ha cap camí: en Krip no pot arribar a la tarda de pluja.',
    phrase: 'A la tarda pot ploure.',
    formula: '◇p',
    means: { '◇': 'a la tarda pot passar que' },
    guided: true,
    arrows: [['w1', 'w2']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda', row: 2, props: { p: true } }
      ],
      edges: []
    },
    getSteps(model) {
      return [
        {
          ask: 'Posa el camí d\'Ara a la Tarda.',
          point: [{ from: 'w1', to: 'w2' }],
          done: hasArrow(model, 'w1', 'w2')
        }
      ];
    },
    win: 'Ara no plou. Però hi ha un camí cap a una tarda amb pluja 🌧️. Per això és cert que a la tarda pot ploure.'
  },
  {
    id: 'm4',
    number: 5,
    title: 'El diamant: pot passar',
    subtitle: 'Amb una targeta n\'hi ha prou',
    icon: '💎',
    xp: 100,
    badgeUnlock: 'diamond_radar',
    image: 'assets/img/modal-gadgets.webp',
    kripQuote: 'Mira quin diamant! Serveix per dir que una cosa pot passar.',
    storyHtml: `
      <p>No sabem com serà la tarda. Pot anar de dues maneres: <strong>🚪 Tarda A</strong> o <strong>🚪 Tarda B</strong>.</p>
      <div class="rule-box cyan-box">
        <strong>El diamant <code>◇</code> vol dir «pot passar».</strong><br>
        Vaig a totes les tardes on porta un camí. Si en trobo <strong>una</strong> amb pluja, és cert que <strong>pot ploure</strong>.
      </div>
      <p>Un exemple:</p>
      <ul class="story-list">
        <li>🚪 A la Tarda A plou 🌧️</li>
        <li>🚪 A la Tarda B no plou ☀️</li>
      </ul>
      <p>Pot ploure? <strong>Sí ✓</strong>, perquè plou a la Tarda A.</p>
      <p>I si la festa només és a la Tarda B? Pot ploure i pot haver-hi festa, però <strong>no alhora</strong>.</p>
      ${curious('«Pot ploure» s\'escriu <code>◇p</code>. «Pot haver-hi festa» s\'escriu <code>◇r</code>.')}
    `,
    look: 'A les tardes no plou ni hi ha festa.',
    phrase: 'A la tarda pot ploure, i també pot haver-hi festa.',
    formula: '◇p ∧ ◇r',
    pieces: [
      ['◇p', 'A la tarda pot ploure'],
      ['∧ ◇r', 'i també pot haver-hi festa']
    ],
    means: { '◇': 'a la tarda pot passar que' },
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false, r: false }, show: ['p'] },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: false, r: false }, edit: ['p', 'r'] },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false, r: false }, edit: ['p', 'r'] }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Fes ploure en una tarda. Tria-la tu!',
          point: [{ world: 'w2', prop: 'p' }, { world: 'w3', prop: 'p' }],
          done: is('◇p')
        },
        {
          ask: 'Ara, fes festa en una tarda.',
          point: [{ world: 'w2', prop: 'r' }, { world: 'w3', prop: 'r' }],
          done: is('◇r')
        }
      ];
    },
    win: 'Hi ha un camí cap a una tarda amb pluja 🌧️ i un camí cap a una tarda amb festa 🎉. No cal que sigui la mateixa tarda!'
  },
  {
    id: 'm5',
    number: 6,
    title: 'El quadrat: segur',
    subtitle: 'Ha de passar a tot arreu on porta un camí',
    icon: '🛡️',
    xp: 110,
    badgeUnlock: 'cube_shield',
    image: 'assets/img/modal-gadgets.webp',
    kripQuote: 'Una cosa que pot passar no sempre és segura. Saps quina diferència hi ha?',
    storyHtml: `
      <div class="rule-box gold-box">
        <strong>El quadrat <code>□</code> vol dir «segur».</strong><br>
        Vaig a totes les tardes on porta un camí. Si plou a <strong>totes</strong>, és <strong>segur</strong> que plourà.
      </div>
      <p>Si en una sola d'aquestes tardes no plou, ja no és segur.</p>
      <p>Si surt algun camí i plou a totes les tardes on porta, pot ploure i, a més, és segur!</p>
      <p>Compara'ls:</p>
      <ul class="story-list">
        <li>💎 <code>◇</code> <strong>Pot passar:</strong> n'hi ha prou amb <strong>una</strong> targeta on porti un camí.</li>
        <li>🛡️ <code>□</code> <strong>Segur:</strong> han de ser <strong>totes</strong> les targetes on porta un camí.</li>
      </ul>
      ${curious('I si no surt cap camí? Aleshores <code>□</code> sempre és cert, perquè no hi ha cap targeta que falli. És com la promesa del paraigua un dia que no plou! En canvi, <code>◇</code> sempre és fals, perquè no hi ha cap targeta on pugui passar.')}
    `,
    look: 'A la Tarda B fa sol.',
    phrase: 'Segur que plourà. Potser portaràs paraigua, però potser no.',
    formula: '□p ∧ ◇q ∧ ◇¬q',
    pieces: [
      ['□p', 'Segur que plourà'],
      ['∧ ◇q', 'i potser portaràs paraigua'],
      ['∧ ◇¬q', 'però potser no en portaràs']
    ],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false, q: false }, show: ['p'] },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true, q: false }, edit: ['p', 'q'] },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false, q: false }, edit: ['p', 'q'] }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, is) {
      const dry = ['w2', 'w3'].filter(id => is('¬p', id));
      const both = is('□q');
      return [
        {
          ask: 'Fes ploure a les dues tardes.',
          point: dry.map(world => ({ world, prop: 'p' })),
          done: is('□p')
        },
        both
          ? {
            ask: 'Treu el paraigua d\'una tarda.',
            point: [{ world: 'w2', prop: 'q' }, { world: 'w3', prop: 'q' }],
            done: false
          }
          : {
            ask: 'Posa el paraigua només en una tarda.',
            point: [{ world: 'w2', prop: 'q' }, { world: 'w3', prop: 'q' }],
            done: is('◇q')
          }
      ];
    },
    win: 'Plou a totes dues tardes 🌧️: és segur. El paraigua ☂️ només hi és en una: pot passar, però no és segur.'
  },
  {
    id: 'm6',
    number: 7,
    title: 'Segur que podràs!',
    subtitle: 'El quadrat i el diamant, junts',
    icon: '🌈',
    xp: 120,
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Demà hi ha festa! Vull que hi puguis anar, passi el que passi.',
    storyHtml: `
      <p>Avui a la tarda et pot tocar <strong>futbol ⚽</strong> o <strong>cinema 🎬</strong>. Encara no saps quina de les dues coses serà.</p>
      <p>Demà hi ha una <strong>festa 🎉</strong>.</p>
      <p>Perquè sigui <strong>segur que podràs</strong> anar a la festa, hi has de poder anar des de totes dues tardes:</p>
      <ul class="story-list">
        <li>si et toca futbol,</li>
        <li>i també si et toca cinema.</li>
      </ul>
      <div class="rule-box purple-box">
        <strong><code>□◇</code> vol dir «segur que podràs».</strong><br>
        <code>□</code> Et toqui la tarda que et toqui…<br>
        <code>◇</code> …tindràs un camí cap a la festa.
      </div>
      ${curious('Un truc: «No pot ploure» i «Segur que no plourà» volen dir el mateix. Amb símbols: <code>¬◇p</code> i <code>□¬p</code>.')}
    `,
    look: 'Cap de les dues tardes porta a la festa.',
    phrase: 'Segur que podràs anar a la festa.',
    formula: '□◇r',
    pieces: [
      ['□', 'Segur que'],
      ['◇', 'pots anar a un lloc on'],
      ['r', 'hi ha festa']
    ],
    means: { '◇': 'pots anar a un lloc on' },
    arrows: [['w2', 'w4'], ['w3', 'w4']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, text: '🤔 Què et tocarà?', props: { r: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, text: '⚽ Futbol', props: { r: false } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, text: '🎬 Cinema', props: { r: false } },
        { id: 'w4', name: '📅 Demà', row: 3, props: { r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model) {
      const a = hasArrow(model, 'w2', 'w4');
      const b = hasArrow(model, 'w3', 'w4');
      return [
        {
          ask: b
            ? 'Falta el futbol ⚽: posa el camí cap a Demà.'
            : 'Si et toca futbol ⚽, posa el camí cap a Demà.',
          point: [{ from: 'w2', to: 'w4' }],
          done: a
        },
        {
          ask: 'Ara, el cinema 🎬: posa el camí cap a Demà.',
          point: [{ from: 'w3', to: 'w4' }],
          done: b
        }
      ];
    },
    win: 'Et toqui futbol o et toqui cinema, tens un camí cap a la festa 🎉. Segur que hi podràs anar!'
  },
  {
    id: 'm7',
    number: 8,
    title: 'Ara també compta?',
    subtitle: 'El camí que fa la volta ↺',
    icon: '⚙️',
    xp: 130,
    image: 'assets/img/doors-scenarios.webp',
    kripQuote: 'Si és segur que plou on porten els camins, vol dir que al matí ja plou? Pensa-hi bé!',
    storyHtml: `
      <p>Per saber si una cosa és <strong>segura</strong>, vaig a tots els llocs on porten els camins. Hi ha de passar a tot arreu.</p>
      <p>Mira el camí <strong>↺</strong>: surt del Matí, fa la volta i torna al Matí.</p>
      <div class="rule-box cyan-box">
        <strong>Amb el camí ↺, el Matí també compta.</strong>
      </div>
      <p>Quan és segur que plou on porten els camins?</p>
      <ul class="story-list">
        <li><strong>Amb ↺:</strong> quan plou a la Tarda i també al Matí.</li>
        <li><strong>Sense ↺:</strong> quan plou a la Tarda. Al Matí pot fer sol!</li>
      </ul>
      ${curious('La frase «Si és segur que plou, ara plou» s\'escriu <code>□p → p</code>. Si totes les targetes tenen ↺, no falla mai: és la regla del <strong>sistema T</strong>. Si no cal que en tinguin, pot fallar: és el <strong>sistema K</strong>. Un dibuix on una frase falla, com el que faràs ara, es diu <strong>contramodel</strong>.')}
    `,
    look: 'Al Matí plou.',
    phrase: 'Al matí no plou, però segur que plou on porten els camins.',
    formula: '¬p ∧ □p',
    pieces: [
      ['¬p', 'Al matí no plou'],
      ['∧ □p', 'però segur que plou on porten els camins']
    ],
    means: { '□': 'on porten els camins, segur que' },
    arrows: [['w1', 'w1']],
    model: {
      worlds: [
        { id: 'w1', name: '🌅 Matí', row: 1, props: { p: true }, edit: ['p'] },
        { id: 'w2', name: '🌇 Tarda', row: 2, props: { p: true } }
      ],
      edges: [
        { from: 'w1', to: 'w1' },
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Fes que al matí no plogui.',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('¬p')
        },
        {
          ask: 'Treu el camí ↺ del Matí.',
          point: [{ from: 'w1', to: 'w1' }],
          done: !hasArrow(model, 'w1', 'w1')
        }
      ];
    },
    win: 'Ara l\'únic camí va a la Tarda, i allà plou 🌧️. Al Matí no plou ☀️, però no hi torna cap camí. Totes dues coses poden ser certes!'
  },
  {
    id: 'm8',
    number: 9,
    title: 'La festa sorpresa',
    subtitle: 'Estar segur o tenir dubtes',
    icon: '🕵️',
    xp: 150,
    image: 'assets/img/detectives-portals.webp',
    kripQuote: 'Fem una festa sorpresa a la meva amiga Astra. Xst! No ho pot saber!',
    storyHtml: `
      <p>La targeta <strong>🏠 De debò</strong> és el que passa de veritat.</p>
      <p>Les targetes <strong>💭 Idea</strong> són coses que l'Astra s'imagina que poden passar.</p>
      <ul class="story-list">
        <li>Si s'imagina festa a <strong>totes</strong> les idees, <strong>n'està segura</strong>.</li>
        <li>Si en una idea hi ha festa i en una altra no, <strong>té dubtes</strong>.</li>
      </ul>
      ${curious('El quadrat i el diamant serveixen per a moltes coses. Per al que <strong>creus</strong>: <code>□</code> n\'estàs segur, <code>◇</code> creus que pot ser. Per a les <strong>normes</strong>: <code>□</code> és obligatori, <code>◇</code> està permès. Per al <strong>temps</strong>: <code>□</code> és sempre, <code>◇</code> és algun dia. I per dir que algú <strong>sap</strong> una cosa, la targeta «De debò» també ha de tenir el camí ↺: es pot estar segur d\'una cosa falsa, però no es pot saber!')}
    `,
    look: 'A «De debò» no hi ha festa.',
    phrase: 'Hi ha festa, però l\'Astra té dubtes.',
    formula: 'r ∧ ◇r ∧ ◇¬r',
    pieces: [
      ['r', 'Hi ha festa'],
      ['∧ ◇r', 'però l\'Astra creu que potser n\'hi ha'],
      ['∧ ◇¬r', 'i també creu que potser no n\'hi ha']
    ],
    means: { '◇': 'l\'Astra creu que potser' },
    symbolsNote: 'Tenir dubtes és això: creure que potser sí i que potser no.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', row: 1, props: { r: false }, edit: ['r'] },
        { id: 'w2', name: '💭 Idea A', row: 2, col: 1, props: { r: true }, edit: ['r'] },
        { id: 'w3', name: '💭 Idea B', row: 2, col: 2, props: { r: true }, edit: ['r'] }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, is) {
      const none = is('¬◇r');
      return [
        {
          ask: 'Fes festa a «De debò».',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('r')
        },
        {
          ask: none ? 'Fes festa en una idea.' : 'Treu la festa d\'una idea.',
          point: [{ world: 'w2', prop: 'r' }, { world: 'w3', prop: 'r' }],
          done: is('◇r ∧ ◇¬r')
        }
      ];
    },
    win: 'Sorpresa! 🎉 Hi ha festa de debò, però l\'Astra s\'imagina una idea amb festa i una altra sense. Té dubtes: el secret està ben guardat!'
  }
];

// Mateix format que les missions, sense assenyalar res fins que es demana ajuda.
// Alguns tenen més d'una solució, però sempre es demana una sola cosa cada vegada.
const BUILDER_CHALLENGES = [
  {
    id: 'c1',
    title: 'Potser sí, potser no',
    xp: 60,
    look: 'Plou a les dues tardes: és segur.',
    phrase: 'A la tarda pot ploure, però no és segur.',
    formula: '◇p ∧ ¬□p',
    pieces: [
      ['◇p', 'A la tarda pot ploure'],
      ['∧ ¬□p', 'però no és segur que plogui']
    ],
    means: { '◇': 'a la tarda pot passar que' },
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true }, edit: ['p'] },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: true }, edit: ['p'] }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    },
    getSteps(model, is) {
      const none = is('¬◇p');
      return [{
        ask: none ? 'Fes ploure en una tarda.' : 'Fes que surti el sol en una tarda.',
        point: [{ world: 'w2', prop: 'p' }, { world: 'w3', prop: 'p' }],
        done: is('◇p ∧ ¬□p')
      }];
    },
    win: 'En una tarda plou i en l\'altra no. Per això pot ploure, però no és segur.'
  },
  {
    id: 'c_or',
    title: 'Pluja o festa',
    xp: 85,
    look: 'A les tardes no plou ni hi ha festa.',
    phrase: 'Segur que hi haurà pluja o festa, però no és segur que plogui.',
    formula: '□(p ∨ r) ∧ ¬□p',
    pieces: [
      ['□(p ∨ r)', 'Segur que hi haurà pluja o festa'],
      ['∧ ¬□p', 'però no és segur que plogui']
    ],
    means: { '□': 'a totes les tardes és veritat que' },
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: false, r: false }, edit: ['p', 'r'] },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false, r: false }, edit: ['p', 'r'] }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    },
    cardNote: (world, is) => world.id === 'w1' ? null
      : is('p ∨ r', world.id) ? { ok: true, text: 'Plou o hi ha festa' } : { ok: false, text: 'Ni plou ni hi ha festa' },
    getSteps(model, is) {
      const rainyA = is('p', 'w2');
      const allRain = is('□p');
      // Plou a totes dues tardes: primer cal festa en una, i després treure'n la pluja
      const withParty = ['w2', 'w3'].filter(id => is('r', id));
      const partyIn = withParty.length === 2 ? 'en una de les dues tardes' : withParty[0] === 'w2' ? 'a la Tarda A' : 'a la Tarda B';
      const second = !is('p ∨ r', 'w3')
        ? {
          ask: rainyA ? 'Tarda B: fes festa.' : 'Tarda B: tria pluja o festa.',
          point: rainyA ? [{ world: 'w3', prop: 'r' }] : [{ world: 'w3', prop: 'p' }, { world: 'w3', prop: 'r' }]
        }
        : withParty.length === 0
          ? {
            ask: 'Plou a les dues tardes: fes festa en una.',
            point: [{ world: 'w2', prop: 'r' }, { world: 'w3', prop: 'r' }]
          }
          : {
            ask: `Ara, fes sol ${partyIn}.`,
            point: withParty.map(world => ({ world, prop: 'p' }))
          };
      return [
        {
          ask: 'Tarda A: tria pluja o festa.',
          point: [{ world: 'w2', prop: 'p' }, { world: 'w2', prop: 'r' }],
          done: is('p ∨ r', 'w2')
        },
        { ...second, done: is('p ∨ r', 'w3') && !allRain }
      ];
    },
    win: 'Que bo! A totes dues tardes plou o hi ha festa: això és segur. Però no plou a totes dues: la pluja no és segura.'
  },
  {
    id: 'c3',
    title: 'Només amb camins',
    xp: 90,
    look: 'En Krip pot anar a la Tarda B, i allà fa sol.',
    phrase: 'A la tarda pot ploure, i a més és segur.',
    formula: '◇p ∧ □p',
    pieces: [
      ['◇p', 'A la tarda pot ploure'],
      ['∧ □p', 'i a més és segur que plourà']
    ],
    means: { '◇': 'a la tarda pot passar que' },
    arrows: [['w1', 'w2'], ['w1', 'w3']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    },
    getSteps(model, is) {
      const toRain = hasArrow(model, 'w1', 'w2');
      return [{
        ask: toRain
          ? 'Treu el camí que porta al sol.'
          : 'Torna a posar el camí que porta a la pluja.',
        point: [toRain ? { from: 'w1', to: 'w3' } : { from: 'w1', to: 'w2' }],
        done: is('◇p ∧ □p')
      }];
    },
    win: 'Ara l\'únic camí porta a una tarda amb pluja 🌧️. La Tarda B ja no compta, perquè no hi arriba cap camí.'
  },
  {
    id: 'c_promise',
    title: 'Paraigua a punt',
    xp: 105,
    look: 'Plou i no portes paraigua: la promesa es trenca.',
    phrase: 'Pot ploure i pot no ploure, i és segur que, si plou, portes paraigua.',
    formula: '◇p ∧ ◇¬p ∧ □(p → q)',
    pieces: [
      ['◇p', 'Pot ploure'],
      ['∧ ◇¬p', 'i pot no ploure'],
      ['∧ □(p → q)', 'i és segur que si plou portes paraigua']
    ],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true, q: false }, edit: ['p', 'q'] },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: true, q: false }, edit: ['p', 'q'] }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    },
    cardNote: (world, is) => world.id === 'w1' ? null
      : is('p → q', world.id) ? { ok: true, text: 'No trencada' } : { ok: false, text: 'Trencada' },
    getSteps(model, is) {
      const none = is('¬◇p');
      const broken = ['w2', 'w3'].filter(id => is('p ∧ ¬q', id));
      const name = broken[0] === 'w3' ? 'Tarda B' : 'Tarda A';
      return [
        {
          ask: none ? 'Fes ploure en una tarda.' : 'Fes que surti el sol en una tarda.',
          point: [{ world: 'w2', prop: 'p' }, { world: 'w3', prop: 'p' }],
          done: is('◇p ∧ ◇¬p')
        },
        {
          ask: `A la ${name} plou: posa-hi el paraigua.`,
          point: broken.map(world => ({ world, prop: 'q' })),
          done: is('□(p → q)')
        }
      ];
    },
    win: 'Molt ben fet! Pot ploure i pot no ploure. I a la tarda de pluja portes paraigua ☂️: la promesa no es trenca mai.'
  },
  {
    id: 'c4',
    title: 'Quina ruta et tocarà?',
    xp: 120,
    look: 'Les dues rutes porten a la festa: és segur.',
    phrase: 'Potser podràs anar a la festa, però no és segur.',
    formula: '◇◇r ∧ ¬□◇r',
    pieces: [
      ['◇◇r', 'Potser podràs anar a la festa'],
      ['∧ ¬□◇r', 'però no és segur que hi puguis anar']
    ],
    means: { '◇': 'pots anar a un lloc on' },
    arrows: [['w2', 'w4'], ['w3', 'w4']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, text: '🤔 Quina et tocarà?', props: { r: false } },
        { id: 'w2', name: '🚪 Ruta A', row: 2, col: 1, text: '🚲 En bici', props: { r: false } },
        { id: 'w3', name: '🚪 Ruta B', row: 2, col: 2, text: '🚌 En bus', props: { r: false } },
        { id: 'w4', name: '🏁 Final', row: 3, props: { r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' },
        { from: 'w2', to: 'w4' },
        { from: 'w3', to: 'w4' }
      ]
    },
    getSteps(model, is) {
      const none = is('¬◇◇r');
      return [{
        ask: none
          ? 'Torna a posar un camí cap al Final.'
          : 'Treu un dels dos camins que van al Final.',
        point: [{ from: 'w2', to: 'w4' }, { from: 'w3', to: 'w4' }],
        done: is('◇◇r ∧ ¬□◇r')
      }];
    },
    win: 'Amb una ruta podràs anar a la festa 🎉 i amb l\'altra no. Com que no saps quina et tocarà, no és segur.'
  },
  {
    id: 'c5',
    title: 'Un pas i dos passos',
    xp: 140,
    look: 'Demà passat plou, i hi arribes amb dos passos.',
    phrase: 'Amb un pas, segur que trobes pluja. Amb dos passos, no és segur.',
    formula: '□p ∧ ¬□□p',
    pieces: [
      ['□p', 'Amb un pas, segur que trobes pluja'],
      ['∧ ¬□□p', 'i amb dos passos no és segur que en trobis']
    ],
    means: { '□': 'amb un pas, segur que' },
    symbolsNote: 'Cada quadrat és un pas: □□ vol dir «amb dos passos, segur que».',
    arrows: [['w1', 'w3']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: true } },
        { id: 'w2', name: '📅 Demà', row: 2, props: { p: true } },
        { id: 'w3', name: '📅 Demà passat', row: 3, props: { p: true }, edit: ['p'] }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w2', to: 'w3' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Fes que Demà passat surti el sol.',
          point: [{ world: 'w3', prop: 'p' }],
          done: is('¬p', 'w3')
        },
        {
          ask: 'Treu el camí que va d\'Avui a Demà passat.',
          point: [{ from: 'w1', to: 'w3' }],
          done: !hasArrow(model, 'w1', 'w3')
        }
      ];
    },
    win: 'Amb un pas només pots arribar a Demà, i allà plou 🌧️: és segur. Amb dos passos arribes a Demà passat, i allà no plou ☀️: ja no és segur.'
  },
  {
    id: 'c_loop',
    title: 'Pluja ara, sol després',
    xp: 130,
    look: 'Ara no plou.',
    phrase: 'Ara plou, però segur que no plou on porten els camins.',
    formula: 'p ∧ □¬p',
    pieces: [
      ['p', 'Ara plou'],
      ['∧ □¬p', 'però segur que no plou on porten els camins']
    ],
    means: { '□': 'on porten els camins, segur que' },
    arrows: [['w1', 'w1']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false }, edit: ['p'] },
        { id: 'w2', name: '🚪 Tarda', row: 2, props: { p: true }, edit: ['p'] }
      ],
      edges: [
        { from: 'w1', to: 'w1' },
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Fes ploure ara.',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('p')
        },
        {
          ask: 'Fes que a la tarda surti el sol.',
          point: [{ world: 'w2', prop: 'p' }],
          done: is('¬p', 'w2')
        },
        {
          ask: 'Treu el camí ↺.',
          point: [{ from: 'w1', to: 'w1' }],
          done: !hasArrow(model, 'w1', 'w1')
        }
      ];
    },
    win: 'Molt bé! Ara plou 🌧️, però l\'únic camí va a la Tarda, i allà no plou ☀️. Ara ja no compta, perquè no hi torna cap camí.'
  },
  {
    id: 'c_epistemic',
    title: 'Falsa seguretat',
    xp: 135,
    look: 'A «De debò» hi ha festa.',
    phrase: 'De debò no hi ha festa, però l\'Astra està segura que n\'hi ha.',
    formula: '¬r ∧ □r',
    pieces: [
      ['¬r', 'De debò no hi ha festa'],
      ['∧ □r', 'però l\'Astra està segura que hi ha festa']
    ],
    means: { '□': 'l\'Astra està segura que' },
    model: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', row: 1, props: { r: true }, edit: ['r'] },
        { id: 'w2', name: '💭 Idea A', row: 2, col: 1, props: { r: true }, edit: ['r'] },
        { id: 'w3', name: '💭 Idea B', row: 2, col: 2, props: { r: false }, edit: ['r'] }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    },
    getSteps(model, is) {
      const none = is('¬◇r');
      return [
        {
          ask: 'Treu la festa de «De debò».',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('¬r')
        },
        {
          ask: none ? 'Fes festa a les dues idees.' : 'Fes festa a l\'altra idea.',
          point: ['w2', 'w3'].filter(id => is('¬r', id)).map(world => ({ world, prop: 'r' })),
          done: is('□r')
        }
      ];
    },
    win: 'Exacte! L\'Astra s\'imagina festa a totes les seves idees: n\'està segura. Però de debò no n\'hi ha! Es pot estar segur d\'una cosa falsa.'
  },
  {
    id: 'c2',
    title: 'Un cas ben estrany',
    xp: 80,
    look: 'El camí porta a una tarda de sol.',
    phrase: 'Segur que plourà.',
    formula: '□p',
    arrows: [['w1', 'w2']],
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda', row: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }]
    },
    getSteps(model) {
      return [{
        ask: 'Prova una cosa estranya: treu el camí.',
        point: [{ from: 'w1', to: 'w2' }],
        done: !hasArrow(model, 'w1', 'w2')
      }];
    },
    still: 'És estrany, oi? «Segur» només falla si un camí porta a una targeta on no plou. Ara no hi ha cap camí: res no pot fallar. És veritat?',
    win: 'Que estrany! 🤯 «Segur» només falla si un camí porta a una targeta on no plou. Ara no hi ha cap camí, i per tant no pot fallar. En lògica, això compta com a cert.'
  }
];

// Reptes de llegir i jutjar un dibuix: «Té raó en Krip?»
// Quan hi ha "proofAsk", després d'encertar el veredicte cal tocar la targeta que ho demostra!
const DETECTIVE_CHALLENGES = [
  {
    id: 'd1',
    title: 'Tot alhora?',
    xp: 60,
    claim: 'Avui plou i hi ha festa.',
    formula: 'p ∧ r',
    pieces: [
      ['p', 'Plou'],
      ['∧ r', 'i hi ha festa']
    ],
    kripRight: false,
    wrongVerdictHint: 'Amb «i» han de passar les dues coses. Mira la targeta d\'Avui: passen totes dues?',
    win: 'L\'has enxampat! Plou 🌧️, però no hi ha festa. Com que «i» demana totes dues coses, la frase d\'en Krip és falsa.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: true, r: false } }
      ],
      edges: []
    }
  },
  {
    id: 'd2',
    title: 'El truc de la O',
    xp: 70,
    claim: 'Avui plou o hi ha festa.',
    formula: 'p ∨ r',
    pieces: [
      ['p', 'Plou'],
      ['∨ r', 'o hi ha festa']
    ],
    kripRight: true,
    wrongVerdictHint: 'Recorda: amb «o», si passen totes dues coses alhora, també val!',
    win: 'En Krip té tota la raó! Plou i també hi ha festa 🎉. En lògica, «A o B» és cert quan en passa una i també quan passen totes dues!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: true, r: true } }
      ],
      edges: []
    }
  },
  {
    id: 'd3',
    title: 'Dia de sol sense paraigua',
    xp: 75,
    claim: 'No he trencat la promesa: si plou, porto paraigua.',
    formula: 'p → q',
    pieces: [
      ['p →', 'Si plou,'],
      ['q', 'porto paraigua']
    ],
    means: { q: 'porto paraigua' },
    kripRight: true,
    wrongVerdictHint: 'La promesa només parlava dels dies de pluja. Avui plou?',
    win: 'Té raó! Avui fa sol ☀️. Com que no plou, no ha pogut trencar la promesa encara que hagi deixat el paraigua a casa.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: false, q: false } }
      ],
      edges: []
    }
  },
  {
    id: 'd4',
    title: 'Busca el testimoni',
    xp: 85,
    claim: 'A la tarda pot haver-hi festa.',
    formula: '◇r',
    means: { '◇': 'a la tarda pot passar que' },
    kripRight: true,
    wrongVerdictHint: 'Per dir «pot passar», amb una sola tarda on arribi un camí i hi hagi festa ja n\'hi ha prou!',
    proofAsk: 'Toca la targeta que demostra que pot haver-hi festa.',
    proofTargets: ['w2', 'w3'],
    proofRight: ['w3'],
    wrongProofHint: 'A la Tarda A no hi ha festa. Mira l\'altra tarda on arriba un camí!',
    win: 'Exacte! El camí de la Tarda B porta a una festa 🎉. Per dir «pot passar», amb una targeta n\'hi ha prou!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: true, r: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'd5',
    title: 'Caça el contraexemple!',
    xp: 95,
    claim: 'Segur que a la tarda plourà.',
    formula: '□p',
    means: { '□': 'a la tarda segur que' },
    kripRight: false,
    wrongVerdictHint: '«Segur» vol dir a TOTES les tardes on porten els camins. Mira-les totes dues!',
    proofAsk: 'Toca la targeta que li espatlla el «segur».',
    proofTargets: ['w2', 'w3'],
    proofRight: ['w3'],
    wrongProofHint: 'A la Tarda A sí que hi plou 🌧️. Toca la tarda on NO plou!',
    win: 'Caçat! A la Tarda B hi arriba un camí i hi fa sol ☀️. Amb una sola targeta que falli, ja no és segur!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: true } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'd6',
    title: 'La targeta trampa',
    xp: 105,
    claim: 'Segur que a la tarda plourà.',
    formula: '□p',
    means: { '□': 'a la tarda segur que' },
    kripRight: true,
    wrongVerdictHint: 'Fixa\'t molt bé en els camins! En Krip pot anar a la Tarda B?',
    proofAsk: 'Només compta una de les dues tardes. Toca-la!',
    proofTargets: ['w2', 'w3'],
    proofRight: ['w2'],
    wrongProofHint: 'A la Tarda B no hi arriba cap camí, així que no compta! Toca la tarda on sí que arriba el camí.',
    win: 'Brillant! Encara que a la Tarda B faci sol, no hi porta cap camí i no compta. L\'únic camí va a la Tarda A, i allà plou 🌧️!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'd7',
    title: 'Compte amb la volta ↺',
    xp: 115,
    claim: 'Segur que plou a tot arreu on porten els camins del Matí.',
    formula: '□p',
    means: { '□': 'a totes les targetes on porten els camins, segur que' },
    kripRight: false,
    wrongVerdictHint: 'Mira el costat dret de la targeta 🌅 Matí: en surt un camí que fa la volta ↺ i torna al Matí!',
    proofAsk: 'Toca la targeta on arriba un camí del Matí i on no plou.',
    proofTargets: ['w1', 'w2'],
    proofRight: ['w1'],
    wrongProofHint: 'A la Tarda sí que hi plou 🌧️. Però el camí ↺ torna al Matí, i al Matí fa sol!',
    win: 'Quin ull de detectiu! El camí ↺ fa que el mateix 🌅 Matí també compti, i al Matí no plou ☀️. Per això la frase d\'en Krip és falsa!',
    model: {
      worlds: [
        { id: 'w1', name: '🌅 Matí', row: 1, props: { p: false } },
        { id: 'w2', name: '🌇 Tarda', row: 2, props: { p: true } }
      ],
      edges: [{ from: 'w1', to: 'w1' }, { from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'd8',
    title: 'El secret de l\'Astra',
    xp: 120,
    claim: 'L\'Astra té dubtes de si hi ha festa.',
    formula: '◇r ∧ ◇¬r',
    pieces: [
      ['◇r', 'L\'Astra creu que potser hi ha festa'],
      ['∧ ◇¬r', 'i també creu que potser no n\'hi ha']
    ],
    means: { '◇': 'l\'Astra creu que potser' },
    kripRight: false,
    wrongVerdictHint: 'Per tenir dubtes s\'ha d\'imaginar una idea amb festa i una idea sense festa. Mira les dues idees de l\'Astra!',
    win: 'Exacte, s\'equivoca! A totes dues idees de l\'Astra hi ha festa 🎉: no té cap dubte, n\'està ben segura. Ja no serà cap sorpresa!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', row: 1, props: { r: true } },
        { id: 'w2', name: '💭 Idea A', row: 2, col: 1, props: { r: true } },
        { id: 'w3', name: '💭 Idea B', row: 2, col: 2, props: { r: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  }
];

// Preguntes amb paraules, per a tothom. Les de símbols són a QUIZ_BANK.
// La resposta correcta és sempre la primera (correct: 0): les opcions es barregen en començar cada partida.
// Mantén les opcions de llargada semblant, perquè la correcta no es delati.
const EASY_QUIZ_BANK = [
  {
    id: 'k01',
    q: 'Avui no plou ☀️, però algú diu: «Plou». Com és la frase?',
    options: ['Falsa.', 'Certa.', 'No es pot saber.'],
    correct: 0,
    explain: 'La frase diu que plou, i no és veritat. Per això és falsa.'
  },
  {
    id: 'k02',
    q: 'Quan és certa la frase «No plou»?',
    options: ['Quan «Plou» és falsa.', 'Quan «Plou» és certa.', 'Sempre.'],
    correct: 0,
    explain: 'Amb «no» dius el contrari: quan «Plou» és falsa, «No plou» és certa.'
  },
  {
    id: 'k03',
    q: 'Plou 🌧️, però no hi ha festa. Com és la frase «Plou i hi ha festa»?',
    options: ['Falsa: falta la festa.', 'Certa: plou i amb això n\'hi ha prou.', 'No es pot saber.'],
    correct: 0,
    explain: 'Amb «i» han de passar les dues coses.'
  },
  {
    id: 'k04',
    q: 'Plou 🌧️, però no hi ha festa. Com és la frase «Plou o hi ha festa»?',
    options: ['Certa: plou i amb això n\'hi ha prou.', 'Falsa: també hi hauria d\'haver festa.', 'No es pot saber.'],
    correct: 0,
    explain: 'Amb «o» n\'hi ha prou amb una de les dues coses.'
  },
  {
    id: 'k05',
    q: 'Has promès: «Si plou, porto paraigua». Quan trenques la promesa?',
    options: ['Quan plou i no portes paraigua.', 'Quan no plou i portes paraigua.', 'Quan no plou i no portes paraigua.'],
    correct: 0,
    explain: 'La promesa només parla dels dies de pluja. Es trenca si plou i no portes paraigua.'
  },
  {
    id: 'k06',
    q: 'Has promès: «Si plou, porto paraigua». Avui no plou i no portes paraigua. Has trencat la promesa?',
    options: ['No: la promesa no parlava d\'avui.', 'Sí: avui no portes el paraigua.', 'Només l\'hauràs trencada si demà plou.'],
    correct: 0,
    explain: 'La promesa només parlava dels dies de pluja. Avui no plou!'
  },
  {
    id: 'k07',
    q: 'Mira aquest dibuix. Què pots dir des d\'«Ara»?',
    options: ['Pot ploure, però no és segur.', 'És segur que a la tarda plourà.', 'A la tarda no pot ploure.'],
    correct: 0,
    explain: 'Hi ha una targeta amb pluja: pot ploure. Però n\'hi ha una altra sense: no és segur.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'k08',
    q: 'Mira cap on van els camins d\'«Ara». Què pots dir?',
    options: ['Segur que plourà.', 'Potser no plourà.', 'No pot ploure.'],
    correct: 0,
    explain: 'Plou a totes les targetes on arriben els camins. Això vol dir «segur».',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'k09',
    q: 'Mira les dues tardes d\'aquest dibuix. Què pots dir?',
    options: ['A la tarda no pot ploure.', 'A la tarda pot ploure.', 'A la tarda segur que plourà.'],
    correct: 0,
    explain: 'Cap camí porta a una targeta amb pluja. Per això, a la tarda no pot ploure.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: true } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: false } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'k10',
    q: 'Surten tres camins. A quantes targetes hi ha d\'haver festa perquè sigui SEGUR que n\'hi haurà?',
    options: ['A totes tres.', 'Amb una n\'hi ha prou.', 'A dues.'],
    correct: 0,
    explain: '«Segur» vol dir a totes les targetes on porta un camí.'
  },
  {
    id: 'k11',
    q: 'Surten tres camins. A quantes targetes hi ha d\'haver festa perquè n\'hi PUGUI haver?',
    options: ['Amb una n\'hi ha prou.', 'A dues, com a mínim.', 'A totes tres.'],
    correct: 0,
    explain: '«Pot passar» en té prou amb una targeta on porti un camí.'
  },
  {
    id: 'k12',
    q: 'Mira la Tarda B (hi plou, però no hi arriba cap camí). Pot ploure a la tarda?',
    options: ['No: a la Tarda B no hi arriba cap camí.', 'Sí: a la Tarda B hi plou i n\'hi ha prou.', 'Sí, i a més és segur que plourà.'],
    correct: 0,
    explain: 'Només compten les targetes on arriben els camins! L\'únic camí va a la Tarda A, on fa sol.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: false } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'k13',
    q: 'Què vol dir el diamant ◇?',
    options: ['Pot passar.', 'Segur.', 'No pot passar.'],
    correct: 0,
    explain: 'El diamant ◇ vol dir «pot passar»: n\'hi ha prou amb una targeta on porti un camí.'
  },
  {
    id: 'k14',
    q: 'Què vol dir el quadrat □?',
    options: ['Segur.', 'Pot passar.', 'No pot passar.'],
    correct: 0,
    explain: 'El quadrat □ vol dir «segur»: ha de passar a totes les targetes on porta un camí.'
  },
  {
    id: 'k15',
    q: 'Mira les dues idees que s\'imagina l\'Astra. Què li passa?',
    options: ['Té dubtes.', 'Està segura que hi ha festa.', 'Està segura que no n\'hi ha.'],
    correct: 0,
    explain: 'S\'imagina una idea amb festa i una sense. Per això té dubtes.',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', row: 1, props: { r: true } },
        { id: 'w2', name: '💭 Idea A', row: 2, col: 1, props: { r: true } },
        { id: 'w3', name: '💭 Idea B', row: 2, col: 2, props: { r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'k16',
    q: 'Mira què s\'imagina l\'Astra a totes les seves idees. Què li passa?',
    options: ['Està segura que hi ha festa.', 'Té dubtes.', 'Està segura que no n\'hi ha.'],
    correct: 0,
    explain: 'Si hi ha festa a totes les seves idees, n\'està segura (encara que de debò no n\'hi hagi!).',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', row: 1, props: { r: false } },
        { id: 'w2', name: '💭 Idea A', row: 2, col: 1, props: { r: true } },
        { id: 'w3', name: '💭 Idea B', row: 2, col: 2, props: { r: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'k17',
    q: 'Mira el camí que fa la volta i torna al Matí ↺. Què vol dir?',
    options: ['Que el Matí també compta.', 'Que el Matí no compta.', 'Que a la Tarda no hi plou.'],
    correct: 0,
    explain: 'El camí ↺ arriba a la mateixa targeta. Per això el Matí també compta (i com que al Matí no plou, no és segur que plogui!).',
    model: {
      worlds: [
        { id: 'w1', name: '🌅 Matí', row: 1, props: { p: false } },
        { id: 'w2', name: '🌇 Tarda', row: 2, props: { p: true } }
      ],
      edges: [{ from: 'w1', to: 'w1' }, { from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'k18',
    q: 'Quina frase vol dir el mateix que «No pot ploure»?',
    options: ['Segur que no plourà.', 'Potser no plourà.', 'No és segur que plogui.'],
    correct: 0,
    explain: 'Si no pot ploure, no plou en cap targeta on porti un camí: segur que no plourà.'
  },
  {
    id: 'k19',
    q: 'Mira les dues tardes del dibuix. Quina d\'aquestes frases és CERTA?',
    options: ['Segur que hi haurà pluja o festa.', 'Segur que plourà a totes dues.', 'Segur que hi haurà festa a totes dues.'],
    correct: 0,
    explain: 'A la Tarda A plou i a la Tarda B hi ha festa: a totes dues tardes es compleix «plou o hi ha festa»!',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', row: 1, props: { p: false } },
        { id: 'w2', name: '🚪 Tarda A', row: 2, col: 1, props: { p: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B', row: 2, col: 2, props: { p: false, r: true } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  }
];

const QUIZ_ROUND_SIZE = 10;

// Preguntes amb símbols i noms tècnics, per a experts.

const QUIZ_BANK = [
  {
    id: 'q01',
    q: 'Si p = "Plou" és FALS i q = "Portes paraigua" és CERT, què val p ∧ q?',
    options: [
      'FALS: ∧ demana que totes dues siguin certes.',
      'CERT: n\'hi ha prou que una de les dues sigui certa.',
      'CERT: el paraigua compta per totes dues.',
      'No es pot saber amb aquestes dades.'
    ],
    correct: 0,
    explain: 'El connector ∧ (I) demana que totes dues siguin certes alhora. Com que no plou, p ∧ q és FALS.'
  },
  {
    id: 'q02',
    q: 'Si p i q són certs tots dos, què val p ∨ q?',
    options: [
      'CERT: almenys una és certa.',
      'FALS: només en pot ser certa una.',
      'FALS: amb «o» han de ser diferents.',
      'No es pot saber amb aquestes dades.'
    ],
    correct: 0,
    explain: 'En lògica, ∨ (O) vol dir "almenys una". Si ho són totes dues, també es compleix.'
  },
  {
    id: 'q03',
    q: 'Si p és CERT, què val ¬¬p?',
    options: [
      'CERT: dues negacions es desfan.',
      'FALS: hi ha un signe de negació.',
      'FALS: dues negacions neguen més fort.',
      'Depèn de quines fletxes hi hagi.'
    ],
    correct: 0,
    explain: 'La primera negació el fa fals i la segona el torna a fer cert.'
  },
  {
    id: 'q04',
    q: 'Quan es trenca la promesa p → q ("Si plou, porto paraigua")?',
    options: [
      'Quan plou i no portes paraigua.',
      'Quan no plou i no portes paraigua.',
      'Quan plou i sí que portes paraigua.',
      'Quan no plou i portes paraigua igualment.'
    ],
    correct: 0,
    explain: 'p → q només és falsa quan p és cert i q és fals: plou i no portes paraigua.'
  },
  {
    id: 'q05',
    q: 'Avui no plou i no portes paraigua. Què val p → q ("Si plou, porto paraigua")?',
    options: [
      'CERT: la promesa no s\'ha trencat.',
      'FALS: no portes paraigua.',
      'FALS: la promesa demanava que plogués.',
      'No té cap valor fins que plogui.'
    ],
    correct: 0,
    explain: 'La promesa només parlava dels dies de pluja. Si no plou, no la pots trencar.'
  },
  {
    id: 'q06',
    q: 'Quan és cert p ↔ q?',
    options: [
      'Quan p i q tenen el mateix valor.',
      'Només quan p i q són certs tots dos.',
      'Quan almenys un dels dos és cert.',
      'Quan p i q tenen valors diferents.'
    ],
    correct: 0,
    explain: '↔ (si i només si) és cert quan tots dos són certs i també quan tots dos són falsos.'
  },
  {
    id: 'q07',
    q: 'Què vol dir ◇p ("És possible que plogui") a w₁?',
    options: [
      'Plou en almenys un escenari on arriba una fletxa de w₁.',
      'Plou a tots els escenaris on arriba una fletxa de w₁.',
      'Ara mateix ja plou a w₁.',
      'Plou en algun escenari del dibuix, estigui connectat o no.'
    ],
    correct: 0,
    explain: 'El diamant ◇ només necessita un escenari amb pluja, però hi ha d\'arribar una fletxa des de w₁.'
  },
  {
    id: 'q08',
    q: 'D\'Ara surten fletxes cap a Tarda A (plou) i Tarda B (no plou). Què valen ◇p i □p a Ara?',
    options: [
      '◇p és CERT i □p és FALS.',
      '◇p és FALS i □p és CERT.',
      'Tots dos són CERTS.',
      'Tots dos són FALSOS.'
    ],
    correct: 0,
    explain: 'Pot ploure gràcies a Tarda A (◇p), però no és segur, perquè a Tarda B no plou (□p falla).'
  },
  {
    id: 'q09',
    q: 'Ara no plou. Només surten fletxes cap a A i B, i a totes dues plou. Què val □p a Ara?',
    options: [
      'CERT: plou allà on van les fletxes.',
      'FALS: ara mateix no està plovent.',
      'FALS: caldria que plogués a tot el dibuix.',
      'No es pot saber sense conèixer q.'
    ],
    correct: 0,
    explain: '□p només mira els escenaris on arriben les fletxes. Si Ara no té bucle, el temps que hi fa no compta.'
  },
  {
    id: 'q10',
    q: 'A w₁ plou, i l\'única fletxa que en surt va a w₂, on no plou. Què val ◇p a w₁?',
    options: [
      'FALS: a w₂ no hi plou.',
      'CERT: a w₁ ja està plovent.',
      'CERT: a la vida real pot ploure sempre.',
      'No es pot saber sense més fletxes.'
    ],
    correct: 0,
    explain: '◇p mira on van les fletxes. L\'única va a w₂, on no plou. Amb un bucle a w₁ seria cert!'
  },
  {
    id: 'q11',
    q: 'L\'única fletxa va de w₂ cap a w₁, i a w₂ plou. Què val ◇p a w₁?',
    options: [
      'FALS: de w₁ no surt cap fletxa.',
      'CERT: w₁ i w₂ estan connectats.',
      'CERT: a w₂ hi plou i amb això n\'hi ha prou.',
      'Depèn del temps que faci a w₁.'
    ],
    correct: 0,
    explain: 'Les fletxes tenen sentit! De w₁ no es pot anar enlloc, així que ◇p hi és fals.'
  },
  {
    id: 'q12',
    q: 'De w₁ no surt cap fletxa. Què valen □p i ◇p a w₁?',
    options: [
      '□p és CERT i ◇p és FALS.',
      '□p és FALS i ◇p és CERT.',
      'Tots dos són CERTS.',
      'Tots dos són FALSOS.'
    ],
    correct: 0,
    explain: 'Cap escenari desmenteix □p (veritat vàcua), però tampoc no n\'hi ha cap que faci cert ◇p.'
  },
  {
    id: 'q13',
    q: 'De w₁ no surt cap fletxa. Què val □(p ∧ ¬p) a w₁?',
    options: [
      'CERT: cap escenari ho desmenteix.',
      'FALS: p ∧ ¬p és una contradicció.',
      'FALS: sense camins res no és segur.',
      'Depèn de si p és cert a w₁.'
    ],
    correct: 0,
    explain: 'Sense fletxes, qualsevol □ és cert, fins i tot el d\'una contradicció. És la veritat vàcua portada a l\'extrem.'
  },
  {
    id: 'q14',
    q: 'Quina fórmula vol dir el mateix que ◇p?',
    options: [
      '¬□¬p',
      '□¬p',
      '¬□p',
      '¬◇¬p'
    ],
    correct: 0,
    explain: '"És possible que plogui" equival a "No és segur que no plogui" (¬□¬p).'
  },
  {
    id: 'q15',
    q: 'Quina fórmula vol dir el mateix que □p?',
    options: [
      '¬◇¬p',
      '¬◇p',
      '◇¬¬p',
      '¬□¬p'
    ],
    correct: 0,
    explain: '"És segur que plourà" equival a "No és possible que no plogui" (¬◇¬p).'
  },
  {
    id: 'q16',
    q: 'Quina fórmula vol dir el mateix que ¬□p ("No és segur que plogui")?',
    options: [
      '◇¬p',
      '□¬p',
      '¬◇p',
      '◇p'
    ],
    correct: 0,
    explain: 'Si no és segur que plogui, hi ha algun escenari possible on no plou (◇¬p).'
  },
  {
    id: 'q17',
    q: 'Com s\'escriu "És impossible que hi hagi festa"?',
    options: [
      '¬◇r',
      '◇¬r',
      '¬□r',
      '□r → ¬r'
    ],
    correct: 0,
    explain: '"Impossible" és "no possible" (¬◇r), que equival a "segur que no" (□¬r).'
  },
  {
    id: 'q18',
    q: 'Quina fórmula diu "Pots triar una ruta des d\'on la festa ja és segura"?',
    options: [
      '◇□r',
      '□◇r',
      '□□r',
      '◇◇r'
    ],
    correct: 0,
    explain: 'Primer una ruta possible (◇) i, des d\'allà, festa a tots els escenaris (□r). En canvi, □◇r diu que totes les rutes deixen la festa oberta.'
  },
  {
    id: 'q19',
    q: 'Quina propietat de les fletxes garanteix que □p → p sempre sigui cert?',
    options: [
      'Reflexiva: cada escenari té un bucle.',
      'Simètrica: cada camí té el de tornada.',
      'Transitiva: si a→b i b→c, també a→c.',
      'Serial: de cada escenari surt algun camí.'
    ],
    correct: 0,
    explain: 'Amb un bucle, l\'escenari actual és un dels que mira □. Si p passa a tots, també passa aquí.'
  },
  {
    id: 'q20',
    q: 'Quina propietat de les fletxes cal perquè □p → ◇p sempre sigui cert?',
    options: [
      'Serial: de cada escenari surt algun camí.',
      'Simètrica: cada camí té el de tornada.',
      'Transitiva: si a→b i b→c, també a→c.',
      'Cap: ja és cert amb qualsevol dibuix.'
    ],
    correct: 0,
    explain: '□p → ◇p només falla als escenaris sense sortida. Si sempre surt algun camí, no pot fallar.'
  },
  {
    id: 'q21',
    q: 'Quina propietat de les fletxes garanteix que □p → □□p sempre sigui cert?',
    options: [
      'Transitiva: si a→b i b→c, també a→c.',
      'Reflexiva: cada escenari té un bucle.',
      'Simètrica: cada camí té el de tornada.',
      'Serial: de cada escenari surt algun camí.'
    ],
    correct: 0,
    explain: 'Amb transitivitat, tot el que veus en dos passos ja ho veies en un.'
  },
  {
    id: 'q22',
    q: 'Quina propietat de les fletxes garanteix que p → □◇p sempre sigui cert?',
    options: [
      'Simètrica: cada camí té el de tornada.',
      'Reflexiva: cada escenari té un bucle.',
      'Transitiva: si a→b i b→c, també a→c.',
      'Serial: de cada escenari surt algun camí.'
    ],
    correct: 0,
    explain: 'Vagis on vagis, sempre pots tornar a l\'escenari de sortida, on p és cert.'
  },
  {
    id: 'q23',
    q: 'Com són les fletxes en el sistema S5?',
    options: [
      'Reflexives, simètriques i transitives.',
      'Reflexives i simètriques, però mai transitives.',
      'Serials, sense cap altra condició.',
      'De qualsevol manera: no hi ha cap condició.'
    ],
    correct: 0,
    explain: 'Les tres juntes formen una relació d\'equivalència: grups d\'escenaris on tots es veuen entre ells.'
  },
  {
    id: 'q24',
    q: 'Què és un contramodel d\'una fórmula?',
    options: [
      'Un model on la fórmula falla.',
      'Un model que no té cap fletxa.',
      'Un model on la fórmula és certa arreu.',
      'Una prova que la fórmula és sempre certa.'
    ],
    correct: 0,
    explain: 'N\'hi ha prou amb un sol model on falli per demostrar que la fórmula no és sempre certa.'
  },
  {
    id: 'q25',
    q: '□r vol dir "l\'Astra sap que hi ha festa". Què vol dir ¬□r ∧ ¬□¬r?',
    options: [
      'No sap si hi ha festa o no.',
      'Sap del cert que no hi ha festa.',
      'Sap que hi ha festa, però no ho diu.',
      'Creu que la festa és impossible.'
    ],
    correct: 0,
    explain: 'Ni sap que n\'hi ha (¬□r) ni sap que no n\'hi ha (¬□¬r): encara té el dubte.'
  },
  {
    id: 'q26',
    q: 'Si □p vol dir "sap p", per què s\'exigeix que □p → p sigui cert?',
    options: [
      'Perquè només es pot saber el que és cert.',
      'Perquè tot el que és cert ja se sap.',
      'Perquè qui sap una cosa sap que la sap.',
      'Perquè ningú no pot dubtar mai de res.'
    ],
    correct: 0,
    explain: 'Es pot creure una cosa falsa, però no saber-la. Per això les fletxes del saber són reflexives.'
  },
  {
    id: 'q27',
    q: 'Si □ vol dir "obligatori", per què □p → p pot fallar?',
    options: [
      'Perquè una norma es pot incomplir.',
      'Perquè allò obligatori no està permès.',
      'Perquè les normes no tenen res a veure amb la lògica.',
      'No pot fallar: sempre es compleix.'
    ],
    correct: 0,
    explain: 'És obligatori parar en vermell, però hi ha qui no ho fa. El que sí que demanem és □p → ◇p: allò obligatori està permès.'
  },
  {
    id: 'q28',
    q: 'Si □ vol dir "obligatori", com s\'escriu "Està prohibit p"?',
    options: [
      '□¬p',
      '¬□p',
      '◇¬p',
      '¬□¬p'
    ],
    correct: 0,
    explain: 'Prohibit fer p és obligatori no fer-ho (□¬p). En canvi, ¬□p només diu que p no és obligatori.'
  },
  {
    id: 'q29',
    q: 'Si les fletxes porten als moments futurs, què vol dir □◇r (r = "Hi ha festa")?',
    options: [
      'Sempre quedarà alguna festa més endavant.',
      'Hi haurà una festa i després cap més.',
      'Un dia començarà una festa que ja no s\'acabarà mai.',
      'No hi haurà cap més festa a partir d\'ara.'
    ],
    correct: 0,
    explain: 'Vagis al moment futur que vagis (□), encara en tindràs un de posterior amb festa (◇r).'
  },
  {
    id: 'q30',
    q: 'Quin axioma es compleix a tots els models de Kripke, siguin com siguin les fletxes?',
    options: [
      '□(p → q) → (□p → □q)',
      '□p → p',
      '□p → □□p',
      '◇p → □◇p'
    ],
    correct: 0,
    explain: 'És l\'axioma K, la base de totes aquestes lògiques. Els altres demanen fletxes reflexives, transitives o euclidianes.'
  }
];

const LAB_PRESETS = [
  {
    id: 'starter',
    name: '🌦️ Previsió de Tarda (Pot ploure, però no segur)',
    formula: '◇p ∧ ¬□p',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 185, y: 215, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 430, y: 95, skin: 1, props: { p: true, q: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 525, y: 275, skin: 2, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' },
        { from: 'w2', to: 'w3' }
      ]
    }
  },
  {
    id: 'vacuous',
    focus: 'w2',
    name: '🛑 Targeta sense sortida (cap fletxa · Veritat Vàcua)',
    formula: '□p ∧ ¬◇p',
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Inici (w₁)', x: 205, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🛑 Final (w₂)', x: 505, y: 195, skin: 3, props: { p: false, q: false, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' }
      ]
    }
  },
  {
    id: 'counter_t',
    name: '🌅 Matí sense Pluja → Tarda de Pluja (Falla □p → p)',
    formula: '□p → p',
    model: {
      worlds: [
        { id: 'w1', name: '🌅 Matí (w₁)', x: 215, y: 195, skin: 3, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🌧️ Tarda (w₂)', x: 495, y: 195, skin: 1, props: { p: true, q: true, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w2', to: 'w2' }
      ]
    }
  },
  {
    id: 's5_cluster',
    name: '👑 Xarxa Total S5 (Fletxes entre totes les targetes)',
    formula: '◇□p ↔ □p',
    model: {
      worlds: [
        { id: 'w1', name: '🚪 Targeta 1', x: 195, y: 245, skin: 0, props: { p: true, q: true, r: false } },
        { id: 'w2', name: '🚪 Targeta 2', x: 360, y: 95, skin: 1, props: { p: true, q: false, r: true } },
        { id: 'w3', name: '🚪 Targeta 3', x: 525, y: 245, skin: 4, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w1' }, { from: 'w2', to: 'w2' }, { from: 'w3', to: 'w3' },
        { from: 'w1', to: 'w2' }, { from: 'w2', to: 'w1' },
        { from: 'w2', to: 'w3' }, { from: 'w3', to: 'w2' },
        { from: 'w1', to: 'w3' }, { from: 'w3', to: 'w1' }
      ]
    }
  }
];


// ===== js/app.js =====
// Controlador principal de Lògica per a jugar

// ==================== ESTAT DEL JUGADOR (LocalStorage) ====================
const STORAGE_KEY = 'multivers_modal_save_v1';

function emptyState() {
  return {
    xp: 0,
    completedMissions: [],
    completedBuilders: [],
    completedDetectives: [],
    badges: [],
    rewardedQuestions: [],
    bestQuizScore: 0,
    bestEasyHits: 0,
    playedEasyQuiz: false
  };
}

const state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        xp: parsed.xp || 0,
        completedMissions: parsed.completedMissions || [],
        completedBuilders: parsed.completedBuilders || [],
        completedDetectives: parsed.completedDetectives || [],
        badges: parsed.badges || [],
        rewardedQuestions: parsed.rewardedQuestions || [],
        bestQuizScore: parsed.bestQuizScore || 0,
        bestEasyHits: parsed.bestEasyHits || 0,
        playedEasyQuiz: Boolean(parsed.playedEasyQuiz)
      };
    }
  } catch (_) {}
  return emptyState();
}

let saveWarned = false;
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {
    if (saveWarned) return;
    saveWarned = true;
    showToast('⚠️', 'NO ES POT DESAR', 'En aquest dispositiu el progrés es perdrà quan tanquis l\'app.');
  }
}

function getCurrentRank(xp) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXP) current = r;
  }
  return current;
}

function awardXP(amount) {
  const prevRank = getCurrentRank(state.xp);
  state.xp += amount;
  const nextRank = getCurrentRank(state.xp);
  saveState();
  updateHUD();
  if (nextRank.title !== prevRank.title) {
    sfx.playLevelUp();
    showToast(nextRank.icon, 'HAS PUJAT DE NIVELL!', nextRank.title);
  }
}

function unlockBadge(badgeId) {
  if (!badgeId || state.badges.includes(badgeId)) return;
  state.badges.push(badgeId);
  saveState();
  const badge = BADGES.find(b => b.id === badgeId);
  if (badge) {
    showToast(badge.icon, 'MEDALLA NOVA!', badge.name);
  }
  renderHomeGrid();
}

let toastTimer = null;
function showToast(icon, label, title) {
  const el = document.getElementById('achievement-toast');
  document.getElementById('toast-icon').textContent = icon;
  document.getElementById('toast-label').textContent = label;
  document.getElementById('toast-title').textContent = title;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, 3200);
}

function hideToast() {
  document.getElementById('achievement-toast').classList.add('hidden');
}
// Es pot treure de seguida tocant-lo
document.getElementById('achievement-toast').addEventListener('click', hideToast);

function updateHUD() {
  const rank = getCurrentRank(state.xp);
  document.getElementById('hud-rank-icon').textContent = rank.icon;
  document.getElementById('hud-rank-title').textContent = rank.title;
  document.getElementById('hud-xp').textContent = state.xp;
  const sound = document.getElementById('btn-sound');
  sound.textContent = sfx.enabled ? '🔊' : '🔇';
  sound.setAttribute('aria-pressed', String(sfx.enabled));
}

// ==================== NAVEGACIÓ ENTRE PESTANYES ====================
function switchTab(tabId) {
  sfx.playClick();
  document.querySelectorAll('.nav-btn').forEach(btn => {
    const isActive = btn.dataset.tab === tabId;
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
  document.querySelectorAll('.tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `tab-${tabId}`);
  });

  if (tabId === 'home') renderHomeGrid();
  if (tabId === 'adventure') renderMissionStepper();
  if (tabId === 'lab') refreshLabEvaluation();
  window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('brand-home').addEventListener('click', () => switchTab('home'));
document.getElementById('btn-start-adventure').addEventListener('click', () => {
  switchTab('adventure');
  openMission(nextMissionIdx());
});
document.querySelectorAll('[data-goto]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.goto));
});

// La primera missió que encara no està feta (si ho estan totes, la primera)
function nextMissionIdx() {
  return Math.max(0, MISSIONS.findIndex(m => !state.completedMissions.includes(m.id)));
}

// Selector de mida de lletra (Normal -> Gran -> Extra Gran)
const TEXT_SCALES = ['normal', 'large', 'xlarge'];
let currentTextScale = 'normal';
try { currentTextScale = localStorage.getItem('mm_text_scale') || 'normal'; } catch (_) {}
function applyTextScale(scale) {
  document.documentElement.setAttribute('data-text-scale', scale);
  const btn = document.getElementById('btn-text-size');
  if (btn) {
    btn.textContent = scale === 'normal' ? 'Aa' : scale === 'large' ? 'Aa+' : 'Aa++';
    btn.setAttribute('aria-label', `Mida de la lletra: ${scale === 'normal' ? 'normal' : scale === 'large' ? 'gran' : 'molt gran'}. Canvia-la`);
  }
}
applyTextScale(currentTextScale);

document.getElementById('btn-text-size')?.addEventListener('click', () => {
  sfx.playClick();
  const nextIdx = (TEXT_SCALES.indexOf(currentTextScale) + 1) % TEXT_SCALES.length;
  currentTextScale = TEXT_SCALES[nextIdx];
  try { localStorage.setItem('mm_text_scale', currentTextScale); } catch (_) {}
  applyTextScale(currentTextScale);
  labGraph.refreshLayout();
});

document.getElementById('btn-sound').addEventListener('click', () => {
  sfx.toggle();
  updateHUD();
});

// ==================== SECCIÓ 1: BASE (HOME) ====================
function renderHomeGrid() {
  const next = MISSIONS[nextMissionIdx()];
  document.getElementById('btn-start-adventure').textContent = state.completedMissions.length === MISSIONS.length
    ? '🔄 Torna a fer les missions'
    : `${next.icon} ${next.number === 0 ? 'Comença la Missió 0' : `Continua: Missió ${next.number}`}`;

  const mGrid = document.getElementById('home-missions-grid');
  document.getElementById('home-missions-progress').textContent =
    `${state.completedMissions.length} / ${MISSIONS.length} completades`;

  mGrid.innerHTML = MISSIONS.map((m, idx) => {
    const done = state.completedMissions.includes(m.id);
    return `
      <button class="mission-tile ${done ? 'is-done' : ''}" data-midx="${idx}">
        <div class="mt-top">
          <span class="mt-num">Missió ${m.number}</span>
          <span class="mt-status">${done ? '✅ Superada' : `+${m.xp} XP`}</span>
        </div>
        <div class="mt-icon">${m.icon}</div>
        <h3>${m.title}</h3>
        <p>${m.subtitle}</p>
      </button>
    `;
  }).join('');

  mGrid.querySelectorAll('.mission-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      switchTab('adventure');
      openMission(Number(tile.dataset.midx));
    });
  });

  const bGrid = document.getElementById('home-badges-grid');
  document.getElementById('home-badges-progress').textContent =
    `${state.badges.length} / ${BADGES.length} aconseguides`;

  bGrid.innerHTML = BADGES.map(b => {
    const unlocked = state.badges.includes(b.id);
    return `
      <div class="badge-card ${unlocked ? 'unlocked' : 'locked'}">
        <div class="badge-icon">${unlocked ? b.icon : '🔒'}</div>
        <div>
          <h4>${b.name}</h4>
          <p>${b.desc}</p>
        </div>
      </div>
    `;
  }).join('');
}

function initResetProgress() {
  const defaultRow = document.getElementById('reset-progress-default');
  const confirmRow = document.getElementById('reset-progress-confirm');
  const askBtn = document.getElementById('btn-reset-ask');
  const cancelBtn = document.getElementById('btn-reset-cancel');
  const confirmBtn = document.getElementById('btn-reset-confirm');
  if (!askBtn || !cancelBtn || !confirmBtn) return;

  askBtn.addEventListener('click', () => {
    sfx.playClick();
    defaultRow.classList.add('hidden');
    confirmRow.classList.remove('hidden');
    cancelBtn.focus();
  });

  cancelBtn.addEventListener('click', () => {
    sfx.playClick();
    confirmRow.classList.add('hidden');
    defaultRow.classList.remove('hidden');
    askBtn.focus();
  });

  confirmBtn.addEventListener('click', () => {
    Object.assign(state, emptyState());
    saveState();
    sfx.playPortal(false);
    confirmRow.classList.add('hidden');
    defaultRow.classList.remove('hidden');
    updateHUD();
    renderHomeGrid();
    loadMission(0);
    loadBuilderChallenge(0);
    loadDetectiveChallenge(0);
    updateQuizLobbyScores();
    stopQuizToLobby();
    showToast('🌱', 'PROGRÉS REINICIAT', 'Tot a punt per començar des de zero!');
  });
}

// ==================== SECCIÓ 2: MISSIONS ====================
let currentMissionIdx = 0;
let missionPractice = null;
let windowPractice = null;

// Al mòbil cada missió té dues pantalles: «learn» (història) i «practice» (exercici).
// En pantalles amples es veuen totes dues i el commutador queda amagat per CSS.
function setMissionView(view) {
  document.getElementById('adventure-layout').dataset.view = view;
  document.querySelectorAll('[data-mview]').forEach(btn => {
    const isActive = btn.dataset.mview === view;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
}

// Obre una missió des del principi: història i a dalt de tot
function openMission(idx) {
  loadMission(idx);
  setMissionView('learn');
  window.scrollTo(0, 0);
}

function initMissionSection() {
  document.querySelectorAll('[data-mview]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      setMissionView(btn.dataset.mview);
      window.scrollTo(0, 0);
    });
  });

  document.getElementById('btn-go-practice').addEventListener('click', () => {
    sfx.playClick();
    setMissionView('practice');
    window.scrollTo(0, 0);
  });

  const handlers = {
    onWin: (m) => {
      sfx.playSuccess();
      launchConfetti(85);
      if (!state.completedMissions.includes(m.id)) {
        state.completedMissions.push(m.id);
        saveState();
        awardXP(m.xp);
        if (m.badgeUnlock) unlockBadge(m.badgeUnlock);
        if (state.completedMissions.length === MISSIONS.length) unlockBadge('portal_master');
        renderHomeGrid();
      }
      renderMissionStepper();
    },
    onNext: () => {
      if (currentMissionIdx < MISSIONS.length - 1) openMission(currentMissionIdx + 1);
      else switchTab('arena');
    }
  };
  missionPractice = new Practice(document.getElementById('mission-practice-board'), handlers);
  windowPractice = new WindowPractice(document.getElementById('mission-practice-window'), handlers);

  loadMission(nextMissionIdx());
}

function renderMissionStepper() {
  const bar = document.getElementById('mission-stepper');
  bar.innerHTML = MISSIONS.map((m, idx) => {
    const done = state.completedMissions.includes(m.id);
    const active = idx === currentMissionIdx;
    return `
      <button class="step-pill ${active ? 'active' : ''} ${done ? 'done' : ''}" data-step="${idx}">
        <span>${done ? '✅' : m.icon}</span>
        <span>M${m.number}. ${m.title}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('.step-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      openMission(Number(btn.dataset.step));
    });
  });

  scrollToActivePill(bar);
}

// Centra la píndola activa a la barra, que al mòbil no hi cap sencera
function scrollToActivePill(bar) {
  const pill = bar.querySelector('.step-pill.active');
  if (pill) bar.scrollLeft = pill.offsetLeft - bar.offsetLeft - Math.max(0, (bar.clientWidth - pill.offsetWidth) / 2);
}

function loadMission(idx) {
  const m = MISSIONS[idx];
  currentMissionIdx = idx;
  renderMissionStepper();

  document.getElementById('mission-img').src = m.image;
  document.getElementById('mission-xp-tag').textContent = `+${m.xp} XP`;
  document.getElementById('mission-icon').textContent = m.icon;
  document.getElementById('mission-title').textContent = `${m.number}. ${m.title}`;
  document.getElementById('mission-subtitle').textContent = m.subtitle;
  document.getElementById('mission-krip-quote').textContent = `«${m.kripQuote}»`;
  document.getElementById('mission-story-html').innerHTML = m.storyHtml;
  document.getElementById('mission-practice-window').hidden = !m.window;
  document.getElementById('mission-practice-board').hidden = Boolean(m.window);
  (m.window ? windowPractice : missionPractice).load(m, idx < MISSIONS.length - 1 ? 'Missió següent →' : 'Ara, els reptes →');
}

// ==================== SECCIÓ 3: LABORATORI DEL MULTIVERS ====================
let labGraph = null;
let currentLabAST = null;
let pbMode = 'maybe';
let pbWhat = 'p';

// Com comença la frase. "mood" diu quina forma del verb demana el final: «Segur que plou», però «Pot passar que plogui».
const PB_MODES = {
  dia: { text: 'Pot passar que', mood: 'subj' },
  box: { text: 'Segur que', mood: 'ind' },
  maybe: { text: 'Pot passar, però no és segur, que', mood: 'subj' },
  imp: { text: 'No pot passar que', mood: 'subj' },
  here: { text: 'En aquesta targeta', mood: 'ind' },
  surecan: { text: 'Segur que després podrà passar que', mood: 'subj' }
};

const PB_WHATS = {
  p: { expr: 'p', icon: '🌧️', ind: 'plou', subj: 'plogui' },
  notp: { expr: '¬p', icon: '☀️', ind: 'no plou', subj: 'no plogui' },
  q: { expr: 'q', icon: '☂️', ind: 'portes paraigua', subj: 'portis paraigua' },
  r: { expr: 'r', icon: '🎉', ind: 'hi ha festa', subj: 'hi hagi festa' },
  pandr: { expr: 'p ∧ r', icon: '🌧️', ind: 'plou i hi ha festa', subj: 'plogui i hi hagi festa' },
  porr: { expr: 'p ∨ r', icon: '🌧️', ind: 'plou o hi ha festa', subj: 'plogui o hi hagi festa' },
  pimpq: { expr: 'p → q', icon: '☂️', ind: 'si plou, portes paraigua', subj: 'si plou, portis paraigua' }
};

function buildPhraseFormula(mode, whatKey) {
  const { expr } = PB_WHATS[whatKey];
  const wrap = (op) => (expr.includes(' ') ? `${op}(${expr})` : `${op}${expr}`);
  return {
    here: expr,
    dia: wrap('◇'),
    box: wrap('□'),
    imp: wrap('¬◇'),
    maybe: `${wrap('◇')} ∧ ${wrap('¬□')}`,
    surecan: wrap('□◇')
  }[mode];
}

function buildPhraseText(mode, whatKey) {
  const { text, mood } = PB_MODES[mode];
  const ending = PB_WHATS[whatKey][mood];
  // «…que, si plou, portes paraigua»: la condició va entre comes
  return `${text}${ending.startsWith('si ') && !text.endsWith(',') ? ',' : ''} ${ending}`;
}

// Posa els dos desplegables d'acord amb la fórmula. Si s'ha escrit amb símbols i no surt d'aquí, queden en blanc.
function syncPhraseBuilder(formulaStr) {
  const clean = formulaStr.trim().replace(/\s+/g, ' ');
  let match = null;
  for (const mode of Object.keys(PB_MODES)) {
    for (const what of Object.keys(PB_WHATS)) {
      if (buildPhraseFormula(mode, what) === clean) match = { mode, what };
    }
  }
  if (match) {
    pbMode = match.mode;
    pbWhat = match.what;
  }
  const { mood } = PB_MODES[pbMode];
  const fill = (select, options, value) => {
    select.innerHTML = (match ? '' : '<option value="" disabled>Tria…</option>')
      + options.map(([key, text]) => `<option value="${key}">${text}</option>`).join('');
    select.value = match ? value : '';
  };
  fill(document.getElementById('pb-mode'), Object.entries(PB_MODES).map(([key, m]) => [key, `${m.text}…`]), pbMode);
  fill(document.getElementById('pb-what'), Object.entries(PB_WHATS).map(([key, w]) => [key, `${w.icon} ${w[mood]}`]), pbWhat);
  return Boolean(match);
}

// La frase sencera i si és certa a la targeta triada
function renderPhraseResult(fromBuilder, card, isTrue) {
  const box = document.getElementById('pb-result');
  const text = !card ? 'La fórmula no està ben escrita.'
    : `A «${plainName(card).replace(/\s*\(w[₀-₉]+\)/, '')}», ${fromBuilder ? `la frase «${buildPhraseText(pbMode, pbWhat)}»` : 'la fórmula que has escrit'} és ${isTrue ? 'certa\u00a0✓' : 'falsa\u00a0✗'}.`;
  if (box.textContent !== text) box.textContent = text;
  box.classList.toggle('is-ok', Boolean(card) && isTrue);
  box.classList.toggle('is-err', Boolean(card) && !isTrue);
}

function initLabSection() {
  const container = document.getElementById('lab-graph-container');
  labGraph = new MultiverseGraph(container, {
    height: 420,
    activeProps: ['p', 'q', 'r'],
    showLetters: true, // al laboratori s'escriuen fórmules i cal veure la lletra
    allowEditPortals: true,
    allowToggleProps: true,
    onChange: () => refreshLabEvaluation(),
    onSelectWorld: () => refreshLabEvaluation()
  });

  // Omple el desplegable de presets
  const presetSelect = document.getElementById('lab-preset-select');
  LAB_PRESETS.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    presetSelect.appendChild(opt);
  });

  presetSelect.addEventListener('change', () => {
    const p = LAB_PRESETS.find(item => item.id === presetSelect.value);
    if (!p) return;
    sfx.playPortal(true);
    document.getElementById('lab-formula-input').value = p.formula;
    // Cada exemple s'obre a la targeta on passa el que anuncia.
    labGraph.selectedWorldId = p.focus || p.model.worlds[0].id;
    labGraph.setModel(p.model);
    refreshLabEvaluation();
    presetSelect.value = '';
  });

  // Eines del laboratori
  document.querySelectorAll('[data-ltool]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      document.querySelectorAll('[data-ltool]').forEach(b => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      labGraph.setTool(btn.dataset.ltool);
    });
  });

  // Afegir nova targeta
  document.getElementById('btn-lab-add-world').addEventListener('click', () => {
    if (labGraph.model.worlds.length >= 8) {
      showToast('🚪', 'LÍMIT DE TARGETES', 'Màxim 8 targetes alhora al visor!');
      return;
    }
    const existingNums = labGraph.model.worlds.map(w => parseInt(w.id.replace(/\D/g, ''), 10) || 0);
    const nextNum = Math.max(0, ...existingNums) + 1;
    const subscripts = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
    const sub = String(nextNum).split('').map(d => subscripts[Number(d)]).join('');

    const newWorld = {
      id: `w${nextNum}`,
      name: `🚪 Targeta ${nextNum} (w${sub})`,
      ...labGraph.findFreeSpot(),
      skin: (nextNum - 1) % 5,
      props: { p: nextNum % 2 === 0, q: false, r: false }
    };
    labGraph.model.worlds.push(newWorld);
    labGraph.selectedWorldId = newWorld.id;
    labGraph.refreshLayout();
    sfx.playPortal(true);
    refreshLabEvaluation();
  });

  // Constructor de frases amb paraules
  const formulaInput = document.getElementById('lab-formula-input');

  const onPhraseChange = () => {
    formulaInput.value = buildPhraseFormula(pbMode, pbWhat);
    refreshLabEvaluation(true);
  };
  document.getElementById('pb-mode').addEventListener('change', (ev) => {
    pbMode = ev.target.value;
    onPhraseChange();
  });
  document.getElementById('pb-what').addEventListener('change', (ev) => {
    pbWhat = ev.target.value;
    onPhraseChange();
  });

  // Entrada de fórmula i teclat modal
  formulaInput.addEventListener('input', () => refreshLabEvaluation());

  document.querySelectorAll('#lab-keypad .sym-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      const insert = btn.dataset.insert;
      const start = formulaInput.selectionStart ?? formulaInput.value.length;
      const end = formulaInput.selectionEnd ?? formulaInput.value.length;
      const val = formulaInput.value;
      formulaInput.value = val.slice(0, start) + insert + val.slice(end);
      formulaInput.focus();
      const pos = start + insert.length;
      formulaInput.setSelectionRange(pos, pos);
      refreshLabEvaluation();
    });
  });

  // Fórmules famoses amb un clic
  document.querySelectorAll('.qf-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playScan();
      formulaInput.value = btn.dataset.formula;
      refreshLabEvaluation(true);
    });
  });

  // Botó Raig Lògic
  document.getElementById('btn-lab-scan').addEventListener('click', () => {
    sfx.playScan();
    refreshLabEvaluation(true);
  });

  document.getElementById('lab-cards-body').addEventListener('click', onLabCardsClick);

  // Carrega el primer preset inicial
  labGraph.setModel(LAB_PRESETS[0].model);
  refreshLabEvaluation();
}

function refreshLabEvaluation(animateRay = false) {
  const inputStr = document.getElementById('lab-formula-input').value;
  const errEl = document.getElementById('lab-formula-error');
  const fromBuilder = syncPhraseBuilder(inputStr);
  labGraph.clearScan(); // les fletxes ressaltades eren de la fórmula o la targeta d'abans

  try {
    currentLabAST = parseFormula(inputStr);
    errEl.classList.add('hidden');

    document.getElementById('lab-catalan-translation').innerHTML =
      `🗣️ <strong>En català:</strong> «${formulaToCatalan(currentLabAST)}»`;

    const truthMap = evaluateAllWorlds(currentLabAST, labGraph.model);
    labGraph.setTruthMap(truthMap);

    const wId = labGraph.selectedWorldId || labGraph.model.worlds[0]?.id;
    const trace = explainAtWorld(currentLabAST, labGraph.model, wId);
    renderPhraseResult(fromBuilder, labGraph.model.worlds.find(w => w.id === wId), trace.result);
    document.getElementById('lab-trace-title').innerHTML = trace.title;
    document.getElementById('lab-trace-body').innerHTML = trace.html;

    // Desglossament pas a pas de les subfórmules (incloent el que hi ha dins de □ i ◇!)
    const steps = breakdownSubformulas(currentLabAST, labGraph.model, wId);
    const wName = labGraph.model.worlds.find(w => w.id === wId)?.name || 'w₁';
    const stepsEl = document.getElementById('lab-subformula-steps');
    stepsEl.innerHTML = `
      <div class="substeps-heading">🧩 Desglossament pas a pas des de <strong>${wName}</strong>:</div>
      <div class="substeps-row">
        ${steps.map((st, idx) => `
          <div class="substep-chip ${st.mixed ? 'st-mixed' : st.value ? 'st-true' : 'st-false'}">
            <span class="st-num">${idx + 1}.</span>
            <code>${st.formula}</code>
            <strong>${st.badge || (st.value ? '✓ CERT' : '✗ FALS')}</strong>
            <span class="st-why">${st.why}</span>
          </div>
        `).join('')}
      </div>
    `;

    if (animateRay) {
      labGraph.triggerScanAnimation(trace);
    }
  } catch (err) {
    errEl.textContent = `⚠️ ${err.message}`;
    errEl.classList.remove('hidden');
    document.getElementById('lab-catalan-translation').innerHTML = '';
    renderPhraseResult(false, null, false);
    document.getElementById('lab-trace-title').textContent = 'Revisa la fórmula';
    document.getElementById('lab-trace-body').textContent = '';
    document.getElementById('lab-subformula-steps').innerHTML = '';
    labGraph.setTruthMap(null);
  }

  renderLabCards();
  renderFramePropertiesPanel();
}

// Panell de botons: tria una targeta, canvia què hi passa i posa o treu les fletxes que en surten
function renderLabCards() {
  const body = document.getElementById('lab-cards-body');
  const focusedKey = body.contains(document.activeElement) ? document.activeElement.dataset.key : null;
  const { worlds, edges } = labGraph.model;
  const card = worlds.find(w => w.id === labGraph.selectedWorldId) || worlds[0];
  const button = (key, pressed, html) =>
    `<button type="button" class="tool-btn lab-card-btn" data-key="${key}" aria-pressed="${pressed}">${html}</button>`;
  const row = (id, title, html) => `
    <div class="lab-cards-row" role="group" aria-labelledby="${id}">
      <span class="lab-cards-label" id="${id}">${title}</span>
      <div class="lab-cards-btns">${html}</div>
    </div>`;

  body.innerHTML =
    row('lab-cards-pick', '1. Tria una targeta:', worlds.map(w => {
      const truth = labGraph.truthMap?.[w.id];
      const mark = truth === undefined ? '' : ` <span aria-hidden="true">${truth ? '✓' : '✗'}</span><span class="sr-only">, la fórmula hi és ${truth ? 'certa' : 'falsa'}</span>`;
      return button(`card:${w.id}`, w.id === card.id, w.name + mark);
    }).join('')) +
    row('lab-cards-props', `2. Què passa a «${plainName(card)}»?`, Object.keys(PROP_META).map(prop => {
      const { emoji, label } = PROP_META[prop];
      return button(`prop:${prop}`, card.props[prop], `${emoji} ${label} (${prop}): <strong>${card.props[prop] ? 'SÍ' : 'NO'}</strong>`);
    }).join('')) +
    row('lab-cards-arrows', '3. Fletxes que en surten, cap a:', worlds.map(w => {
      const on = edges.some(e => e.from === card.id && e.to === w.id);
      return button(`arrow:${w.id}`, on, `<span aria-hidden="true">${on ? '✅' : '➕'}</span> ${w.id === card.id ? 'La mateixa targeta' : plainName(w)}`);
    }).join('')) +
    `<button type="button" class="tool-btn lab-card-delete" data-key="delete" ${worlds.length > 1 ? '' : 'disabled'}>🗑️ Esborra «${plainName(card)}»</button>`;

  // En refer els botons es perdria el focus del teclat
  if (focusedKey) {
    const keep = [...body.querySelectorAll('[data-key]')].find(b => b.dataset.key === focusedKey && b.dataset.key !== 'delete');
    (keep || body.querySelector(`[data-key="card:${card.id}"]`)).focus();
  }
}

function onLabCardsClick(ev) {
  const btn = ev.target.closest('[data-key]');
  if (!btn) return;
  const [action, id] = btn.dataset.key.split(':');
  const card = labGraph.model.worlds.find(w => w.id === labGraph.selectedWorldId);
  let done;
  if (action === 'card') {
    sfx.playClick();
    labGraph.selectedWorldId = id;
    refreshLabEvaluation();
    labGraph.showSelected();
    done = `Has triat ${plainName(labGraph.model.worlds.find(w => w.id === id))}.`;
  } else if (action === 'prop') {
    labGraph.toggleProp(card, id);
    done = `${PROP_META[id].label}: ${card.props[id] ? 'sí' : 'no'}.`;
  } else if (action === 'arrow') {
    labGraph.togglePortal(card.id, id);
    done = labGraph.model.edges.some(e => e.from === card.id && e.to === id) ? 'Fletxa posada.' : 'Fletxa treta.';
  } else {
    labGraph.removeWorld(card.id);
    done = `${plainName(card)}: targeta esborrada.`;
  }
  const now = labGraph.model.worlds.find(w => w.id === labGraph.selectedWorldId);
  const truth = labGraph.truthMap?.[now.id];
  document.getElementById('lab-cards-status').textContent =
    done + (truth === undefined ? '' : ` A ${plainName(now)}, la fórmula és ${truth ? 'certa' : 'falsa'}.`);
}

function renderFramePropertiesPanel() {
  const props = checkFrameProperties(labGraph.model);
  const rows = [
    { key: 'reflexive', name: 'Reflexiva (T)', desc: 'Cada targeta té fletxa ↺ cap a si mateixa', ok: props.reflexive },
    { key: 'serial', name: 'Serial (D)', desc: 'De cada targeta surt com a mínim 1 fletxa', ok: props.serial },
    { key: 'symmetric', name: 'Simètrica (B)', desc: 'Totes les fletxes són d\'anada i tornada', ok: props.symmetric },
    { key: 'transitive', name: 'Transitiva (4)', desc: 'Si vas d\'A a B i de B a C, hi ha drecera d\'A a C', ok: props.transitive },
    { key: 'euclidean', name: 'Euclidiana (5)', desc: 'Si d\'una targeta vas a dues, de cadascuna pots anar a l\'altra (les dues poden ser la mateixa)', ok: props.euclidean },
    { key: 's5', name: 'Equivalència (S5)', desc: 'Reflexiva, simètrica i transitiva alhora', ok: props.reflexive && props.symmetric && props.transitive }
  ];

  const container = document.getElementById('lab-frame-props');
  container.innerHTML = rows.map(r => `
    <div class="frame-prop-item ${r.ok ? 'is-ok' : ''}" data-prop="${r.key}" tabindex="-1">
      <div>
        <div class="fp-title">${r.ok ? '✅' : '⚪'} ${r.name}</div>
        <div class="fp-desc">${r.desc}</div>
      </div>
      ${r.ok ? '<span class="fp-active-tag">Activa</span>' : `<button class="btn-enforce" data-enforce="${r.key}">Activa</button>`}
    </div>
  `).join('');

  container.querySelectorAll('[data-enforce]').forEach(btn => {
    btn.addEventListener('click', () => {
      const added = enforceFrameProperty(labGraph.model, btn.dataset.enforce);
      sfx.playPortal(true);
      if (added > 0) {
        showToast('➡️', 'REGLA APLICADA', added === 1 ? "S'ha afegit 1 fletxa nova automàticament!" : `S'han afegit ${added} fletxes noves automàticament!`);
      }
      refreshLabEvaluation(true);
      container.querySelector(`[data-prop="${btn.dataset.enforce}"]`).focus(); // el botó ja no hi és
    });
  });

  const chips = document.getElementById('lab-systems-chips');
  chips.innerHTML = props.systems.map(s => `<span class="sys-chip">${s}</span>`).join('');
}

// ==================== SECCIÓ 4: ARENA DE REPTES (CONSTRUCTOR + DETECTIU + QUIZ) ====================
let builderPractice = null;
let currentBuilderIdx = 0;
let detectivePractice = null;
let currentDetectiveIdx = 0;

function switchArenaMode(mode) {
  document.querySelectorAll('#tab-arena .arena-tab-btn').forEach(btn => {
    const active = btn.dataset.amode === mode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('#tab-arena .arena-subpanel').forEach(p => {
    p.classList.toggle('active', p.id === `arena-${mode}`);
  });
  requestAnimationFrame(() => {
    if (mode === 'builder') builderPractice?.board.drawArrows();
    if (mode === 'detective') detectivePractice?.board.drawArrows();
  });
}

function initArenaSection() {
  // Commutador de mode intern d'Arena
  document.querySelectorAll('#tab-arena .arena-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      switchArenaMode(btn.dataset.amode);
    });
  });

  // 1) Reptes de construir
  builderPractice = new Practice(document.getElementById('builder-practice'), {
    onWin: (ch) => {
      sfx.playSuccess();
      launchConfetti(80);
      if (!state.completedBuilders.includes(ch.id)) {
        state.completedBuilders.push(ch.id);
        saveState();
        awardXP(ch.xp);
        if (state.completedBuilders.length >= 4) unlockBadge('architect');
      }
      renderBuilderPicker();
    },
    onNext: () => {
      if (currentBuilderIdx < BUILDER_CHALLENGES.length - 1) {
        loadBuilderChallenge(currentBuilderIdx + 1);
        window.scrollTo(0, 0);
      } else {
        switchArenaMode('detective');
        window.scrollTo(0, 0);
      }
    }
  });

  // 2) Reptes de detectiu («Té raó en Krip?»)
  detectivePractice = new DetectivePractice(document.getElementById('detective-practice'), {
    onWin: (ch) => {
      sfx.playSuccess();
      launchConfetti(80);
      if (!state.completedDetectives.includes(ch.id)) {
        state.completedDetectives.push(ch.id);
        saveState();
        awardXP(ch.xp);
        if (state.completedDetectives.length >= 4) unlockBadge('detective_eye');
      }
      renderDetectivePicker();
    },
    onNext: () => {
      if (currentDetectiveIdx < DETECTIVE_CHALLENGES.length - 1) {
        loadDetectiveChallenge(currentDetectiveIdx + 1);
        window.scrollTo(0, 0);
      } else {
        switchArenaMode('quiz');
        window.scrollTo(0, 0);
      }
    }
  });

  loadBuilderChallenge(0);
  loadDetectiveChallenge(0);
  initQuizSection();
}

function renderBuilderPicker() {
  const bar = document.getElementById('builder-level-Bar');
  bar.innerHTML = BUILDER_CHALLENGES.map((c, idx) => {
    const done = state.completedBuilders.includes(c.id);
    return `
      <button class="step-pill ${idx === currentBuilderIdx ? 'active' : ''} ${done ? 'done' : ''}" data-bidx="${idx}">
        <span>${done ? '✅' : '🏗️'}</span>
        <span>${idx + 1}. ${c.title}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('[data-bidx]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      loadBuilderChallenge(Number(btn.dataset.bidx));
    });
  });

  scrollToActivePill(bar);
}

function loadBuilderChallenge(idx) {
  const ch = BUILDER_CHALLENGES[idx];
  currentBuilderIdx = idx;
  renderBuilderPicker();
  builderPractice.load(ch, idx < BUILDER_CHALLENGES.length - 1 ? 'Repte següent →' : 'Ara, fes de detectiu →');
}

function renderDetectivePicker() {
  const bar = document.getElementById('detective-level-bar');
  bar.innerHTML = DETECTIVE_CHALLENGES.map((c, idx) => {
    const done = state.completedDetectives.includes(c.id);
    return `
      <button class="step-pill ${idx === currentDetectiveIdx ? 'active' : ''} ${done ? 'done' : ''}" data-didx="${idx}">
        <span>${done ? '✅' : '🕵️'}</span>
        <span>${idx + 1}. ${c.title}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('[data-didx]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      loadDetectiveChallenge(Number(btn.dataset.didx));
    });
  });

  scrollToActivePill(bar);
}

function loadDetectiveChallenge(idx) {
  const ch = DETECTIVE_CHALLENGES[idx];
  currentDetectiveIdx = idx;
  renderDetectivePicker();
  detectivePractice.load(ch, idx < DETECTIVE_CHALLENGES.length - 1 ? 'Cas següent →' : 'Ara, les preguntes →');
}

// ==================== SUB-MODE: QUIZ QUÀNTIC ARCADE ====================
let quizBoard = null;
let quizState = {
  timed: true,
  timeLeft: 60,
  timerId: null,
  deck: [],
  qIdx: 0,
  score: 0,
  combo: 0,
  hits: 0,
  answered: false
};

function updateQuizLobbyScores() {
  const easyEl = document.getElementById('quiz-best-easy');
  const timedEl = document.getElementById('quiz-best-score');
  if (easyEl) {
    easyEl.textContent = state.playedEasyQuiz ? `${state.bestEasyHits} / ${QUIZ_ROUND_SIZE} ⭐` : 'Cap partida encara';
  }
  if (timedEl) {
    timedEl.textContent = state.bestQuizScore;
  }
}

function initQuizSection() {
  quizBoard = new PracticeBoard(document.getElementById('quiz-diagram'));
  quizBoard.still = true; // a les preguntes el dibuix només es mira
  updateQuizLobbyScores();

  document.getElementById('btn-start-easy-quiz').addEventListener('click', () => startQuiz(false));
  document.getElementById('btn-start-timed-quiz').addEventListener('click', () => startQuiz(true));
  document.getElementById('btn-replay-quiz').addEventListener('click', () => startQuiz(quizState.timed));
  document.getElementById('btn-back-quiz-lobby')?.addEventListener('click', () => stopQuizToLobby());
  document.getElementById('btn-quit-quiz').addEventListener('click', () => stopQuizToLobby());
  document.getElementById('btn-quiz-next').addEventListener('click', () => {
    sfx.playClick();
    quizState.qIdx++;
    if (quizState.qIdx >= quizState.deck.length) {
      finishQuiz();
    } else {
      renderQuizQuestion();
    }
  });
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Barreja les opcions d'una pregunta i recalcula quina és la correcta
function shuffleOptions(item) {
  const order = shuffle(item.options.map((_, idx) => idx));
  return {
    ...item,
    options: order.map(idx => item.options[idx]),
    correct: order.indexOf(item.correct)
  };
}

// Sense rellotge, preguntes amb paraules; amb rellotge, les de símbols per a experts
function startQuiz(timed) {
  sfx.playClick();
  clearInterval(quizState.timerId);
  quizState = {
    timed,
    timeLeft: 60,
    timerId: null,
    deck: shuffle(timed ? QUIZ_BANK : EASY_QUIZ_BANK).slice(0, QUIZ_ROUND_SIZE).map(shuffleOptions),
    qIdx: 0,
    score: 0,
    combo: 0,
    hits: 0,
    answered: false
  };

  document.getElementById('quiz-lobby').classList.add('hidden');
  document.getElementById('quiz-gameover').classList.add('hidden');
  document.getElementById('quiz-play').classList.remove('hidden');

  const timerTrack = document.getElementById('quiz-timer-track');
  const timerBar = document.getElementById('quiz-timer-bar');
  if (timed) {
    timerTrack.classList.remove('hidden');
    document.getElementById('quiz-timer').textContent = '60s';
    timerBar.style.width = '100%';
    quizState.timerId = setInterval(() => {
      // El rellotge s'atura mentre no es veu el qüestionari.
      if (document.hidden || !document.getElementById('quiz-timer').offsetParent) return;
      quizState.timeLeft--;
      document.getElementById('quiz-timer').textContent = `${quizState.timeLeft}s`;
      timerBar.style.width = `${Math.max(0, (quizState.timeLeft / 60) * 100)}%`;
      if (quizState.timeLeft <= 0) {
        finishQuiz();
      }
    }, 1000);
  } else {
    timerTrack.classList.add('hidden');
    document.getElementById('quiz-timer').textContent = 'Sense pressa';
  }

  updateQuizHUD();
  renderQuizQuestion();
}

function updateQuizHUD() {
  const scoreWrap = document.getElementById('quiz-score-wrap');
  if (quizState.timed) {
    scoreWrap.innerHTML = `⭐ Punts: <strong id="quiz-score">${quizState.score}</strong>`;
  } else {
    scoreWrap.innerHTML = `⭐ Encerts: <strong id="quiz-score">${quizState.hits}</strong>`;
  }
  document.getElementById('quiz-combo').textContent = `🔥 Seguides: ${quizState.combo}`;
}

function renderQuizQuestion() {
  quizState.answered = false;
  const item = quizState.deck[quizState.qIdx];
  document.getElementById('quiz-q-counter').textContent =
    `Pregunta ${quizState.qIdx + 1} de ${quizState.deck.length}`;
  document.getElementById('quiz-question-text').textContent = item.q;
  document.getElementById('quiz-explain-box').classList.add('hidden');
  document.getElementById('btn-quiz-next').classList.add('hidden');

  const diagEl = document.getElementById('quiz-diagram');
  if (item.model && quizBoard) {
    diagEl.classList.remove('hidden');
    quizBoard.load({ model: item.model, arrows: [] });
    quizBoard.locked = true;
    quizBoard.render();
    requestAnimationFrame(() => quizBoard.drawArrows());
  } else {
    diagEl.classList.add('hidden');
    diagEl.innerHTML = '';
  }

  const optsEl = document.getElementById('quiz-options');
  optsEl.innerHTML = item.options.map((opt, idx) => `
    <button class="quiz-opt-btn" data-oidx="${idx}">
      <span class="opt-letter">${['A', 'B', 'C', 'D'][idx]}</span>
      <span>${opt}</span>
    </button>
  `).join('');

  optsEl.querySelectorAll('.quiz-opt-btn').forEach(btn => {
    btn.addEventListener('click', () => handleQuizAnswer(Number(btn.dataset.oidx)));
  });
}

function handleQuizAnswer(chosenIdx) {
  if (quizState.answered) return;
  quizState.answered = true;

  const item = quizState.deck[quizState.qIdx];
  const buttons = document.querySelectorAll('.quiz-opt-btn');
  buttons.forEach((btn, idx) => {
    if (idx === item.correct) btn.classList.add('correct');
    else if (idx === chosenIdx) btn.classList.add('wrong');
    btn.disabled = true;
  });

  const expBox = document.getElementById('quiz-explain-box');
  expBox.classList.remove('hidden');

  if (chosenIdx === item.correct) {
    sfx.playSuccess();
    quizState.combo++;
    quizState.hits++;
    const mult = Math.min(4, 1 + Math.floor((quizState.combo - 1) / 2));
    const gained = 25 * mult;
    quizState.score += gained;
    // Cada pregunta dona XP només la primera vegada que s'encerta
    if (!state.rewardedQuestions.includes(item.id)) {
      state.rewardedQuestions.push(item.id);
      awardXP(15);
    }

    if (quizState.combo >= 5) {
      unlockBadge('speedster');
    }
    expBox.className = 'quiz-explain ok';
    expBox.innerHTML = quizState.timed
      ? `<strong>✅ Exacte! (+${gained} punts)</strong> ${item.explain}`
      : `<strong>✅ Exacte!</strong> ${item.explain}`;
  } else {
    sfx.playError();
    quizState.combo = 0;
    expBox.className = 'quiz-explain err';
    expBox.innerHTML = `<strong>❌ Uups!</strong> ${item.explain}`;
  }

  updateQuizHUD();
  // Després de l'última pregunta ja no corre el temps: es pot llegir l'explicació amb calma
  const last = quizState.qIdx === quizState.deck.length - 1;
  if (last) clearInterval(quizState.timerId);
  const next = document.getElementById('btn-quiz-next');
  next.textContent = last ? 'Mira el resultat →' : 'Pregunta següent →';
  next.classList.remove('hidden');
}

function finishQuiz() {
  clearInterval(quizState.timerId);
  if (quizState.hits > 0) {
    sfx.playLevelUp();
    launchConfetti(90);
  }

  document.getElementById('quiz-play').classList.add('hidden');
  document.getElementById('quiz-gameover').classList.remove('hidden');

  if (quizState.timed) {
    if (quizState.score > state.bestQuizScore) {
      state.bestQuizScore = quizState.score;
      saveState();
    }
    document.getElementById('quiz-end-icon').textContent = '🏆';
    document.getElementById('quiz-end-title').textContent =
      quizState.qIdx >= quizState.deck.length ? '🎉 Has completat el repte d\'experts!' : '⏱️ Temps esgotat!';
    document.getElementById('quiz-final-summary').innerHTML =
      `Puntuació final: <strong>${quizState.score}</strong> punts · Encerts: <strong>${quizState.hits} / ${quizState.deck.length}</strong>`;
  } else {
    state.playedEasyQuiz = true;
    if (quizState.hits > state.bestEasyHits) {
      state.bestEasyHits = quizState.hits;
    }
    saveState();
    const { hits, deck } = quizState;
    const [stars, title] = hits >= 9 ? ['⭐⭐⭐', '🎉 Molt bona partida!']
      : hits >= 6 ? ['⭐⭐', '🎉 Bona partida!']
        : hits >= 1 ? ['⭐', 'Ja en saps una mica!']
          : ['🌱', 'Tothom comença així!'];
    document.getElementById('quiz-end-icon').textContent = stars;
    document.getElementById('quiz-end-title').textContent = title;
    document.getElementById('quiz-final-summary').innerHTML =
      (hits > 0 ? `Has encertat <strong>${hits} de ${deck.length}</strong> preguntes.` : 'Aquesta vegada no n\'has encertat cap.')
      + (hits < 6 ? ' Repassa les missions i torna-ho a provar!' : '');
  }

  updateQuizLobbyScores();
}

function stopQuizToLobby() {
  clearInterval(quizState.timerId);
  sfx.playClick();
  document.getElementById('quiz-play').classList.add('hidden');
  document.getElementById('quiz-gameover').classList.add('hidden');
  document.getElementById('quiz-lobby').classList.remove('hidden');
}

// ==================== SIMULADOR I VISTES DEL GRIMORI ====================
let zeroP = true;
let zeroQ = false;
let grimoireMode = 'kids';

function initZeroSimulator() {
  const btnP = document.getElementById('zsw-p');
  const btnQ = document.getElementById('zsw-q');
  if (!btnP || !btnQ) return;

  btnP.addEventListener('click', () => {
    zeroP = !zeroP;
    sfx.playToggle(zeroP);
    renderZeroSimulator();
  });

  btnQ.addEventListener('click', () => {
    zeroQ = !zeroQ;
    sfx.playToggle(zeroQ);
    renderZeroSimulator();
  });

  document.querySelectorAll('[data-gmode]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      grimoireMode = btn.dataset.gmode;
      document.querySelectorAll('[data-gmode]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('.grimoire-view').forEach(v => {
        v.classList.toggle('active', v.id === `grimoire-${grimoireMode}`);
      });
      renderZeroSimulator();
    });
  });

  renderZeroSimulator();
}

function renderZeroSimulator() {
  const btnP = document.getElementById('zsw-p');
  const btnQ = document.getElementById('zsw-q');
  const isExperts = grimoireMode === 'experts';
  btnP.className = `zero-switch-btn ${zeroP ? 'on' : 'off'}`;
  btnP.innerHTML = zeroP
    ? (isExperts ? '🌧️ p (Plou): <strong>SÍ (✓)</strong>' : '🌧️ <strong>Plou</strong>')
    : (isExperts ? '☀️ p (Plou): <strong>NO (✗)</strong>' : '☀️ <strong>No plou</strong>');
  btnQ.className = `zero-switch-btn ${zeroQ ? 'on' : 'off'}`;
  btnQ.innerHTML = zeroQ
    ? (isExperts ? '☂️ q (Paraigua): <strong>SÍ (✓)</strong>' : '☂️ <strong>Amb paraigua</strong>')
    : (isExperts ? '🚫 q (Paraigua): <strong>NO (✗)</strong>' : '🚫 <strong>Sense paraigua</strong>');

  const cards = [
    {
      sym: isExperts ? '¬p' : 'NO',
      name: isExperts ? 'Negació («No plou»)' : '«No plou»',
      val: !zeroP,
      why: !zeroP ? 'Ara fa sol! Per això «No plou» és certa.' : 'Està plovent! Per això «No plou» és falsa.'
    },
    {
      sym: isExperts ? 'p ∧ q' : 'I',
      name: isExperts ? 'Conjunció («Plou I portes paraigua»)' : '«Plou i portes paraigua»',
      val: zeroP && zeroQ,
      why: zeroP && zeroQ ? 'Totes dues coses passen alhora!' : 'Amb «i» han de passar totes dues coses, i en falta almenys una.'
    },
    {
      sym: isExperts ? 'p ∨ q' : 'O',
      name: isExperts ? 'Disjunció («Plou O portes paraigua»)' : '«Plou o portes paraigua»',
      val: zeroP || zeroQ,
      why: zeroP && zeroQ
        ? 'Passen totes dues coses alhora: amb «o» també és certa!'
        : (zeroP || zeroQ ? 'Almenys una de les dues coses és veritat!' : 'Ni plou ni portes paraigua.')
    },
    {
      sym: isExperts ? 'p → q' : 'SI…',
      name: isExperts ? 'Implicació («Si plou, portes paraigua»)' : '«Si plou, portes paraigua»',
      val: !zeroP || zeroQ,
      why: zeroP && !zeroQ
        ? 'Promesa trencada! Plou i no portes paraigua!'
        : !zeroP
          ? 'Com que no plou, no has trencat la promesa!'
          : 'Plou i portes paraigua: promesa complerta!'
    }
  ];

  document.getElementById('zero-results-grid').innerHTML = cards.map(c => `
    <div class="zero-res-tile ${c.val ? 'z-true' : 'z-false'}">
      <div class="zr-top">
        <code>${c.sym}</code>
        <span class="trace-badge ${c.val ? 'trace-true' : 'trace-false'}">${c.val ? '✓ CERTA' : '✗ FALSA'}</span>
      </div>
      <div class="zr-name">${c.name}</div>
      <p>${c.why}</p>
    </div>
  `).join('');
}

// ==================== ARRENCA L'APLICACIÓ ====================
updateHUD();
renderHomeGrid();
initResetProgress();
initMissionSection();
initLabSection();
initArenaSection();
initZeroSimulator();


})();
