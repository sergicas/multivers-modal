(function() {
"use strict";

// ===== js/sound.js =====
// Efectes de so sintetitzats (Web Audio API) i sistema de partícules de celebració

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = localStorage.getItem('mm_sound') !== 'off';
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
    localStorage.setItem('mm_sound', this.enabled ? 'on' : 'off');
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
        return `${verb('és', 'sigui')} IMPOSSIBLE (no passa a cap escenari on porta una fletxa) que [${formulaToCatalan(sub.sub, true)}]`;
      }
      if (sub.type === 'BOX') {
        return `NO ${verb('és', 'sigui')} SEGUR (falla en algun escenari on porta una fletxa) que [${formulaToCatalan(sub.sub, true)}]`;
      }
      return `NO es ${verb('compleix', 'compleixi')} que [${formulaToCatalan(sub, true)}]`;
    }
    case 'DIA':
      return `${verb('és', 'sigui')} POSSIBLE (passa almenys a un escenari on porta una fletxa) que [${formulaToCatalan(ast.sub, true)}]`;
    case 'BOX':
      return `${verb('és', 'sigui')} SEGUR (passa a tots els escenaris on porten les fletxes) que [${formulaToCatalan(ast.sub)}]`;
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

// Desglossa l'avaluació d'una fórmula de les peces més petites fins al total (ideal per aprendre des de zero!)
function breakdownSubformulas(ast, model, worldId) {
  const steps = [];
  const seen = new Set();

  function walk(node) {
    if (!node) return;
    // Per als operadors modals (□, ◇), el subarbre s'avalua als mons accessibles, no al món actual,
    // així que mostrem els fills directes només per a connectors proposicionals al mateix món,
    // i per a □/◇ expliquem quins mons accessibles s'han mirat!
    if (node.type === 'NOT') {
      walk(node.sub);
    } else if (node.type === 'AND' || node.type === 'OR' || node.type === 'IMP' || node.type === 'IFF') {
      walk(node.left);
      walk(node.right);
    }

    const label = formatAST(node);
    if (seen.has(label)) return;
    seen.add(label);

    const val = evaluateAST(node, model, worldId);
    let why = '';

    if (node.type === 'PROP') {
      const meta = PROP_META[node.name];
      why = val ? `${meta.emoji} activat aquí` : `${meta.emoji} apagat aquí`;
    } else if (node.type === 'TOP') {
      why = 'Veritat universal';
    } else if (node.type === 'BOT') {
      why = 'Falsedat universal';
    } else if (node.type === 'NOT') {
      why = `Inverteix ${formatAST(node.sub)}`;
    } else if (node.type === 'AND') {
      why = 'Demana totes dues parts certes';
    } else if (node.type === 'OR') {
      why = 'Demana almenys una part certa';
    } else if (node.type === 'IMP') {
      why = 'Promesa: només falla si Cert → Fals';
    } else if (node.type === 'IFF') {
      why = 'Cert si tenen el mateix valor';
    } else if (node.type === 'DIA') {
      const acc = getAccessibleWorlds(model, worldId);
      const goods = acc.filter(t => evaluateAST(node.sub, model, t.id)).map(w => w.name);
      why = acc.length === 0
        ? 'Cap camí possible'
        : goods.length > 0
          ? `Passa a ${goods.join(', ')}`
          : `No passa a ${acc.map(w => w.name).join(', ')}`;
    } else if (node.type === 'BOX') {
      const acc = getAccessibleWorlds(model, worldId);
      const bads = acc.filter(t => !evaluateAST(node.sub, model, t.id)).map(w => w.name);
      why = acc.length === 0
        ? '0 camins → veritat vàcua!'
        : bads.length === 0
          ? `Passa a tots (${acc.map(w => w.name).join(', ')})`
          : `Falla a ${bads.join(', ')}`;
    }

    steps.push({ formula: label, value: val, why });
  }

  walk(ast);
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
      title: 'Selecciona un escenari',
      html: 'Toca qualsevol targeta d\'escenari per analitzar-la pas a pas.',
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
    bodyHtml = `<code>${pretty}</code> és sempre <strong>${result ? 'CERT' : 'FALS'}</strong>, a qualsevol escenari.`;
  } else if (ast.type === 'PROP') {
    const meta = PROP_META[ast.name] || { emoji: '✨', label: ast.name };
    bodyHtml = result
      ? `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>SÍ (CERT)</strong>!`
      : `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>NO (FALS)</strong>.`;
  } else if (ast.type === 'DIA') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);

    if (acc.length === 0) {
      bodyHtml = `<strong>◇ (És possible)</strong> busca <em>almenys un</em> camí possible que surti de <strong>${world.name}</strong> on passi <code>${subPretty}</code>. Però des de <strong>${world.name}</strong> <strong>no surt cap camí</strong>! Per tant, és <strong>FALS</strong>.`;
    } else {
      if (result) {
        const names = acc.filter(t => evaluateAST(ast.sub, model, t.id)).map(w => w.name).join(', ');
        bodyHtml = `<strong>◇ (És possible)</strong> mira els escenaris possibles des de <strong>${world.name}</strong> i veu que <code>${subPretty}</code> es compleix a <strong>${names}</strong>! N'hi ha prou amb una porta possible perquè <code>${pretty}</code> sigui <strong>CERT</strong>! 🌟`;
      } else {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `Hem mirat tots els escenaris possibles des de <strong>${world.name}</strong> (${names}), però en <strong>cap d'ells</strong> passa <code>${subPretty}</code>.`;
      }
    }
  } else if (ast.type === 'BOX') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);

    if (acc.length === 0) {
      bodyHtml = `Cas especial! 🌀 Des de <strong>${world.name}</strong> <strong>no surt cap camí</strong> cap a cap altre escenari! Com que no hi ha cap escenari possible on <code>${subPretty}</code> falli, <strong>□ (Necessari)</strong> es dona per <strong>CERT (veritat vàcua)</strong>!`;
    } else {
      if (result) {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> comprova <strong>TOTS</strong> els escenaris possibles des de <strong>${world.name}</strong> (${names}). Passi el que passi es compleix <code>${subPretty}</code>, així que <code>${pretty}</code> és <strong>CERT</strong>! 🛡️`;
      } else {
        const badNames = acc.filter(t => !evaluateAST(ast.sub, model, t.id)).map(w => w.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> exigeix que <code>${subPretty}</code> passi a <em>tots</em> els escenaris possibles des de <strong>${world.name}</strong>, però a <strong>${badNames}</strong> NO passa! Per tant, no és 100% segur (és <strong>FALS</strong>).`;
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
  if (reflexive && symmetric) systems.push('B');
  if (reflexive && transitive) systems.push('S4');
  if (reflexive && symmetric && transitive) systems.push('S5');

  return { reflexive, serial, symmetric, transitive, euclidean, systems };
}

// Aplica automàticament una llei física de portals al multivers i retorna quants portals s'han afegit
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

    this.initSVG();

    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        if (!this.dragging && this.model.worlds.length > 0) {
          this.render();
        }
      });
      this._ro.observe(this.container);
    }
  }

  isCompactScreen() {
    const cw = this.container?.clientWidth || window.innerWidth || 800;
    return cw < 560 || window.innerWidth < 680;
  }

  initSVG() {
    this.container.innerHTML = '';
    this.svg = el('svg', {
      viewBox: `0 0 ${this.options.width} ${this.options.height}`,
      class: 'multiverse-svg'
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
    this.container.appendChild(this.svg);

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
    // Punts suaus decoratius de quadrícula al fons clar
    for (let x = 40; x < this.options.width; x += 60) {
      for (let y = 40; y < this.options.height; y += 60) {
        this.bgLayer.appendChild(el('circle', {
          cx: x,
          cy: y,
          r: '1.6',
          fill: '#94a3b8',
          opacity: '0.28'
        }));
      }
    }
  }

  setModel(model, truthMap = null) {
    this.model = JSON.parse(JSON.stringify(model));

    if (this.isCompactScreen() && this.model.worlds.length > 1) {
      const xs = this.model.worlds.map(w => w.x);
      const ys = this.model.worlds.map(w => w.y);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
      const spanX = Math.max(...xs) - Math.min(...xs);
      const factorY = 1.24;
      // Acosta les targetes tant com es pugui sense que els botons de sota es toquin
      const box = this.getCardBox();
      const minGap = this.model.worlds.flatMap((a, i) => this.model.worlds.slice(i + 1)
        .filter(b => a.x !== b.x && Math.abs(a.y - b.y) * factorY < box.h)
        .map(b => box.w / Math.abs(a.x - b.x)));
      const factorX = Math.min(1, Math.max(spanX > 360 ? 0.66 : 0.72, ...minGap));
      this.model.worlds.forEach(w => {
        w.x = Math.round(cx + (w.x - cx) * factorX);
        w.y = Math.round(cy + (w.y - cy) * factorY);
      });
    }

    this.truthMap = truthMap;
    this.portalSourceId = null;
    this.scanState = null;
    if (!this.selectedWorldId || !this.model.worlds.some(w => w.id === this.selectedWorldId)) {
      this.selectedWorldId = this.model.worlds[0]?.id || null;
    }
    this.render();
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
    const pillW = compact
      ? (propsList.length === 1 ? 148 : propsList.length === 2 ? 92 : 70)
      : (propsList.length === 1 ? 116 : propsList.length === 2 ? 72 : 56);
    const pillH = compact ? 35 : 27;
    const gap = 6;
    const totalW = propsList.length * pillW + (propsList.length - 1) * gap;
    return { propsList, pillW, pillH, gap, totalW, compact };
  }

  // Espai que ocupa una targeta amb els botons de sota i una mica d'aire
  getCardBox() {
    const card = this.getCardSize();
    const { totalW, pillH } = this.getPillsMetrics();
    return { w: Math.max(card.w, totalW) + 10, h: card.h + 9 + pillH + 14 };
  }

  computeDynamicViewBox() {
    if (!this.isCompactScreen() || this.model.worlds.length === 0) {
      // Si hi ha targetes més avall del dibuix, s'allarga perquè es vegin
      const { h } = this.getCardBox();
      const lowest = Math.max(0, ...this.model.worlds.map(w => w.y));
      return { x: 0, y: 0, w: this.options.width, h: Math.max(this.options.height, Math.round(lowest + h * 0.75)) };
    }

    const card = this.getCardSize();
    const { totalW, pillH } = this.getPillsMetrics();
    const halfX = Math.max(card.halfW + 22, totalW / 2 + 16);

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const w of this.model.worlds) {
      const hasSelfLoop = this.model.edges.some(e => e.from === w.id && e.to === w.id);

      let topPad = card.halfH + 22;
      if (hasSelfLoop) topPad = card.halfH + 62;

      const bottomPad = card.halfH + 12 + pillH + 16;

      minX = Math.min(minX, w.x - halfX);
      maxX = Math.max(maxX, w.x + halfX);
      minY = Math.min(minY, w.y - topPad);
      maxY = Math.max(maxY, w.y + bottomPad);
    }

    let boxW = maxX - minX;
    let boxH = maxY - minY;

    const minW = 390;
    const minH = 320;

    if (boxW < minW) {
      minX -= (minW - boxW) / 2;
      boxW = minW;
    }
    if (boxH < minH) {
      minY -= (minH - boxH) / 2;
      boxH = minH;
    }

    return {
      x: Math.round(minX),
      y: Math.round(minY),
      w: Math.round(boxW),
      h: Math.round(boxH)
    };
  }

  // Lloc per a una targeta nova sense tapar les altres (targeta + botons de sota).
  // Si el dibuix és ple, la posa més avall.
  findFreeSpot() {
    const card = this.getCardSize();
    const { pillH } = this.getPillsMetrics();
    const { w: boxW, h: boxH } = this.getCardBox();
    const { width, height } = this.options;
    const lastInside = height - card.halfH - pillH - 14;
    const overlap = (x, y) => this.model.worlds.reduce((sum, w) =>
      sum + Math.max(0, boxW - Math.abs(w.x - x)) * Math.max(0, boxH - Math.abs(w.y - y)), 0);
    const nearest = (x, y) => Math.min(...this.model.worlds.map(w => Math.hypot(w.x - x, w.y - y)));

    let best = null;
    for (let x = Math.ceil(boxW / 2); x <= width - boxW / 2; x += 10) {
      for (let y = card.halfH + 20; y <= lastInside + 2 * boxH; y += 10) {
        // Primer, que no en tapi cap; després, que quedi dins del dibuix i a prop de les altres
        const cost = [overlap(x, y), Math.max(0, y - lastInside), nearest(x, y)];
        const diff = best ? cost.map((c, i) => c - best.cost[i]).find(d => d !== 0) : -1;
        if (diff < 0) best = { x, y, cost };
      }
    }
    return { x: best.x, y: best.y };
  }

  // Punt on un segment des del centre d'una targeta rectangular surt pel seu contorn
  rectBorderPoint(cx, cy, ux, uy, pad = 6) {
    const { halfW, halfH } = this.getCardSize();
    const hw = halfW + pad;
    const hh = halfH + pad;
    const tx = Math.abs(ux) > 0.001 ? hw / Math.abs(ux) : Infinity;
    const ty = Math.abs(uy) > 0.001 ? hh / Math.abs(uy) : Infinity;
    const t = Math.min(tx, ty);
    return { x: cx + ux * t, y: cy + uy * t };
  }

  getEdgeGeometry(fromW, toW, hasReverse) {
    const { halfH } = this.getCardSize();
    if (fromW.id === toW.id) {
      const x = fromW.x;
      const y = fromW.y - halfH - 2;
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
    const endPt = this.rectBorderPoint(toW.x, toW.y, -ux, -uy, 10);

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
      const geom = this.getEdgeGeometry(fromW, toW, hasReverse);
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
    this.edgesLayer.innerHTML = '';
    this.worldsLayer.innerHTML = '';

    const compact = this.isCompactScreen();
    const card = this.getCardSize();
    const pillsInfo = this.getPillsMetrics();

    if (!this.dragging) {
      this.currentViewBox = this.computeDynamicViewBox();
      const vb = this.currentViewBox;
      this.svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    }

    // 1. Dibuixem totes les fletxes de camins possibles
    this.model.edges.forEach((edge) => {
      const fromW = this.model.worlds.find(w => w.id === edge.from);
      const toW = this.model.worlds.find(w => w.id === edge.to);
      if (!fromW || !toW) return;

      const hasReverse = edge.from !== edge.to && this.model.edges.some(e => e.from === edge.to && e.to === edge.from);
      const geom = this.getEdgeGeometry(fromW, toW, hasReverse);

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
      const { propsList, pillW, pillH, gap, totalW } = pillsInfo;

      const g = el('g', {
        transform: `translate(${world.x}, ${world.y})`,
        class: `world-node ${isSelected ? 'is-selected' : ''} ${isPortalSource ? 'is-portal-source' : ''}`,
        'data-id': world.id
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
        x: 0,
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
        const px = startX + pIdx * (pillW + gap);
        const py = card.halfH + 9;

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
          world.props[propName] = !world.props[propName];
          sfx.playToggle(world.props[propName]);
          this.clearScan();
          this.options.onChange(this.model);
        });

        g.appendChild(pillG);
      });

      g.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        this.handleWorldPointerDown(ev, world);
      });

      this.worldsLayer.appendChild(g);
    });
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

  handleWorldPointerDown(ev, world) {
    if (this.tool === 'delete') {
      if (this.model.worlds.length <= 1) {
        sfx.playError();
        return;
      }
      this.model.worlds = this.model.worlds.filter(w => w.id !== world.id);
      this.model.edges = this.model.edges.filter(e => e.from !== world.id && e.to !== world.id);
      if (this.selectedWorldId === world.id) {
        this.selectedWorldId = this.model.worlds[0]?.id || null;
      }
      sfx.playPortal(false);
      this.clearScan();
      this.options.onChange(this.model);
      return;
    }

    if ((this.tool === 'portal' || ev.shiftKey) && this.options.allowEditPortals) {
      if (!this.portalSourceId) {
        this.portalSourceId = world.id;
        this.selectedWorldId = world.id;
        sfx.playClick();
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

    if (this.options.allowDrag) {
      const pt = this.getSVGCoords(ev);
      this.dragging = {
        world,
        offsetX: world.x - pt.x,
        offsetY: world.y - pt.y,
        moved: false
      };
    }
    this.render();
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
      const padX = 64;
      const padY = 52;
      this.dragging.world.x = Math.max(vb.x + padX, Math.min(vb.x + vb.w - padX, pt.x + this.dragging.offsetX));
      this.dragging.world.y = Math.max(vb.y + padY, Math.min(vb.y + vb.h - 70, pt.y + this.dragging.offsetY));
      this.dragging.moved = true;
      this.render();
    });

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
          const onlyProp = this.options.activeProps[0];
          draggedWorld.props[onlyProp] = !draggedWorld.props[onlyProp];
          sfx.playToggle(draggedWorld.props[onlyProp]);
          this.clearScan();
          this.options.onChange(this.model);
        }
      }
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    this.svg.addEventListener('click', () => {
      if (this.portalSourceId) {
        this.portalSourceId = null;
        this.render();
      }
    });
  }
}


// ===== js/practice.js =====
// Pràctica guiada de missions i reptes: una frase per fer certa, una sola instrucció cada vegada
// i un dibuix on només es pot tocar el que serveix.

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
class Practice {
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


// ===== js/missions-data.js =====
// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Hi ha festa
// Cada "món possible" és una targeta, i cada fletxa porta a una cosa que pot passar.

const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

const BADGES = [
  { id: 'zero_hero', icon: '🌱', name: 'Des de Zero!', desc: 'Fas servir bé les paraules NO i I.' },
  { id: 'first_jump', icon: '🚪', name: 'Primera Porta', desc: 'Poses la teva primera fletxa.' },
  { id: 'diamond_radar', icon: '💎', name: 'Ull del Diamant', desc: 'Saps quan una cosa pot passar (◇).' },
  { id: 'cube_shield', icon: '🛡️', name: 'Seguretat Total', desc: 'Saps quan una cosa és segura (□).' },
  { id: 'portal_master', icon: '🎓', name: 'Graduat en Lògica Modal', desc: 'Acabes les 9 missions.' },
  { id: 'architect', icon: '🏗️', name: 'Dissenyador d\'Escenaris', desc: 'Supera 3 reptes de construir.' },
  { id: 'speedster', icon: '⚡', name: 'Reflexos Lògics', desc: 'Encerta 5 preguntes seguides.' }
];

// Com s'escriuen les missions (les ha d'entendre un nen):
// - una sola idea nova per missió, amb frases curtes;
// - sempre "targeta" i "fletxa", mai escenari, món, porta, camí o portal;
// - primer la situació i les paraules; els símbols, al final i només per a qui els vulgui veure;
// - els noms tècnics, només dins de "Per a curiosos".
//
// Com funciona la pràctica (missions i reptes):
// - "phrase" és la frase que s'ha de fer certa;
// - getSteps() diu què s'ha de fer. Es mostra només el primer pas pendent, i sempre és una ordre
//   ("Posa…", "Treu…", "Fes que…"). "help" diu exactament què s'ha de tocar i "point" ho assenyala;
// - al dibuix només es pot tocar el que serveix: "edit" (coses d'una targeta) i "arrows" (fletxes);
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
    image: 'assets/img/doors-scenarios.jpg',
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
    guided: true,
    model: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', row: 1, props: { p: false }, edit: ['p'] }
      ],
      edges: []
    },
    getSteps(model, is) {
      return [
        {
          ask: 'Ara no plou. Toca «☀️ No plou» i fes que plogui.',
          help: 'Toca el botó «☀️ No plou». Canviarà a «🌧️ Plou».',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('p')
        }
      ];
    },
    win: 'Ara plou 🌧️. Per això la frase «Plou» és certa.'
  },
  {
    id: 'm1',
    number: 1,
    title: 'Festa sense pluja',
    subtitle: 'Tres paraules petites: NO, I, O',
    icon: '🎉',
    xp: 75,
    badgeUnlock: 'zero_hero',
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Avui fem una festa al pati! Què necessitem perquè surti bé?',
    storyHtml: `
      <p>Cada dia fem servir aquestes tres paraules:</p>
      <ul class="story-list">
        <li><strong>NO</strong> capgira la frase.<br><em>«No plou» és cert quan «Plou» és fals.</em></li>
        <li><strong>I</strong> ho vol tot.<br><em>«No plou i hi ha festa»: han de passar les dues coses.</em></li>
        <li><strong>O</strong> en té prou amb una.<br><em>«Plou o hi ha festa»: ha de passar una de les dues coses, o totes dues.</em></li>
      </ul>
      ${curious('Cada paraula té un dibuix: NO és <code>¬</code>, I és <code>∧</code> i O és <code>∨</code>. El paraigua és la lletra <code>q</code> i la festa, la <code>r</code>. Així, <code>¬p ∧ r</code> es llegeix «No plou i hi ha festa».')}
    `,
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
          help: 'Toca el botó «🌧️ Plou».',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('¬p')
        },
        {
          ask: 'Ja no cal el paraigua. Treu-lo!',
          help: 'Toca el botó «☂️ Amb paraigua».',
          point: [{ world: 'w1', prop: 'q' }],
          done: is('¬q')
        },
        {
          ask: 'Només falta la festa. Posa-la!',
          help: 'Toca el botó «🚫 Sense festa».',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('r')
        }
      ];
    },
    win: 'Quina festa! La frase demanava tres coses unides amb la paraula I. Passen totes tres, i per això és certa.'
  },
  {
    id: 'm2',
    number: 2,
    title: 'La promesa del paraigua',
    subtitle: 'Si plou, porto paraigua',
    icon: '☂️',
    xp: 80,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Una promesa es pot complir o es pot trencar. Saps quan es trenca aquesta?',
    storyHtml: `
      <p>Fas una promesa: <strong>«Si plou, porto paraigua»</strong>.</p>
      <p>Mira què pot passar:</p>
      <ul class="story-list">
        <li>🌧️ Plou i ☂️ portes paraigua.<br><strong>Has complert la promesa ✓</strong></li>
        <li>🌧️ Plou i no portes paraigua.<br><strong>Has trencat la promesa ✗</strong></li>
        <li>☀️ No plou.<br><strong>No l'has trencat ✓</strong> Només parlava dels dies de pluja!</li>
      </ul>
      <div class="rule-box purple-box">
        <strong>Només es trenca d'una manera:</strong><br>
        plou i no portes paraigua.
      </div>
      ${curious('«Si plou, porto paraigua» s\'escriu <code>p → q</code>. Aquest signe <code>→</code> vol dir «si… aleshores…». No és com les fletxes entre targetes que veuràs a la missió 3.')}
    `,
    phrase: 'Si plou, porto paraigua.',
    formula: 'p → q',
    pieces: [
      ['p →', 'Si plou,'],
      ['q', 'porto paraigua']
    ],
    means: { q: 'porto paraigua' },
    checkAt: ['w1', 'w2'],
    guided: true,
    model: {
      worlds: [
        { id: 'w1', name: '📅 Dilluns', row: 1, col: 1, props: { p: true, q: false }, edit: ['q'] },
        { id: 'w2', name: '📅 Dimarts', row: 1, col: 2, props: { p: true, q: false }, edit: ['p'] }
      ],
      edges: []
    },
    cardNote: (world, is) => is('p → q', world.id)
      ? { ok: true, text: 'No trencada' }
      : { ok: false, text: 'Trencada' },
    getSteps(model, is) {
      return [
        {
          ask: 'Dilluns plou i no portes paraigua: has trencat la promesa! Agafa el paraigua de dilluns.',
          help: 'A la targeta 📅 Dilluns, toca «🚫 Sense paraigua».',
          point: [{ world: 'w1', prop: 'q' }],
          done: is('q', 'w1')
        },
        {
          ask: 'Dimarts també l\'has trencat, i ja no tens cap més paraigua. Fes que dimarts no plogui.',
          help: 'A la targeta 📅 Dimarts, toca «🌧️ Plou».',
          point: [{ world: 'w2', prop: 'p' }],
          done: is('¬p', 'w2')
        }
      ];
    },
    win: 'Dilluns plou i portes paraigua: has complert la promesa. Dimarts no plou: tampoc no l\'has trencat. La frase és certa tots dos dies.'
  },
  {
    id: 'm3',
    number: 3,
    title: 'Què pot passar?',
    subtitle: 'Les fletxes porten al que pot passar',
    icon: '🚪',
    xp: 90,
    badgeUnlock: 'first_jump',
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Ara no plou. I a la tarda? Potser sí! Vine, que ho dibuixarem.',
    storyHtml: `
      <p>Una <strong>targeta</strong> explica com estan les coses: com estan ara, o com podrien estar a la tarda.</p>
      <p>Una <strong>fletxa</strong> porta cap a una cosa que <strong>pot passar</strong>.</p>
      <div class="rule-box cyan-box">
        🏠 Ara ➡️ 🚪 Tarda amb 🌧️<br>
        <strong>Vol dir: «A la tarda pot ploure».</strong>
      </div>
      <p>Si no hi arriba cap fletxa, aquella targeta no compta.</p>
      ${curious('Cada targeta es diu <strong>món possible</strong>. Aquesta manera de dibuixar-los es coneix pel nom d\'en <strong>Saul Kripke</strong>, que hi va treballar quan era molt jove.')}
    `,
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
          ask: 'Falta la fletxa que va d\'Ara a la Tarda. Posa-la!',
          help: 'Toca el botó «➕ Posa», entre les dues targetes.',
          point: [{ from: 'w1', to: 'w2' }],
          done: hasArrow(model, 'w1', 'w2')
        }
      ];
    },
    win: 'Ara no plou. Però la fletxa porta a una tarda amb pluja 🌧️. Per això és cert que a la tarda pot ploure.'
  },
  {
    id: 'm4',
    number: 4,
    title: 'El diamant: pot passar',
    subtitle: 'Amb una targeta n\'hi ha prou',
    icon: '💎',
    xp: 100,
    badgeUnlock: 'diamond_radar',
    image: 'assets/img/modal-gadgets.jpg',
    kripQuote: 'Mira quin diamant! Serveix per dir que una cosa pot passar.',
    storyHtml: `
      <p>No sabem com serà la tarda. Ens n'imaginem dues: <strong>🚪 Tarda A</strong> i <strong>🚪 Tarda B</strong>.</p>
      <div class="rule-box cyan-box">
        <strong>El diamant <code>◇</code> vol dir «pot passar».</strong><br>
        Segueix les fletxes. Si plou en <strong>una</strong> de les targetes, és cert que <strong>pot ploure</strong>.
      </div>
      <p>Un exemple:</p>
      <ul class="story-list">
        <li>➡️ A la Tarda A plou 🌧️</li>
        <li>➡️ A la Tarda B no plou ☀️</li>
      </ul>
      <p>Pot ploure? <strong>Sí ✓</strong>, perquè plou a la Tarda A.</p>
      ${curious('«Pot ploure» s\'escriu <code>◇p</code>. «Pot haver-hi festa» s\'escriu <code>◇r</code>.')}
    `,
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
          ask: 'Fes que pugui ploure: posa pluja en una de les dues tardes. Tria-la tu!',
          help: 'Toca «☀️ No plou» a la Tarda A o a la Tarda B. Amb una n\'hi ha prou.',
          point: [{ world: 'w2', prop: 'p' }, { world: 'w3', prop: 'p' }],
          done: is('◇p')
        },
        {
          ask: 'Ara fes que hi pugui haver festa: posa-la en una de les dues tardes.',
          help: 'Toca «🚫 Sense festa» a la Tarda A o a la Tarda B. Tant és quina!',
          point: [{ world: 'w2', prop: 'r' }, { world: 'w3', prop: 'r' }],
          done: is('◇r')
        }
      ];
    },
    win: 'Una fletxa porta a una tarda amb pluja 🌧️ i una fletxa porta a una tarda amb festa 🎉. Per dir «pot passar», amb una targeta n\'hi ha prou!'
  },
  {
    id: 'm5',
    number: 5,
    title: 'El quadrat: segur',
    subtitle: 'Ha de passar a totes les targetes',
    icon: '🛡️',
    xp: 110,
    badgeUnlock: 'cube_shield',
    image: 'assets/img/modal-gadgets.jpg',
    kripQuote: 'Una cosa que pot passar no sempre és segura. Saps quina diferència hi ha?',
    storyHtml: `
      <div class="rule-box gold-box">
        <strong>El quadrat <code>□</code> vol dir «segur».</strong><br>
        Segueix les fletxes. Si plou a <strong>totes</strong> les targetes, és <strong>segur</strong> que plourà.
      </div>
      <p>Si en una sola targeta no plou, ja no és segur.</p>
      <p>I si plou a totes? Pot ploure i, a més, és segur!</p>
      <p>Compara'ls:</p>
      <ul class="story-list">
        <li>💎 <code>◇</code> <strong>Pot passar:</strong> n'hi ha prou amb <strong>una</strong> targeta.</li>
        <li>🛡️ <code>□</code> <strong>Segur:</strong> han de ser <strong>totes</strong>.</li>
      </ul>
      ${curious('I si no surt cap fletxa? Aleshores <code>□</code> sempre és cert, perquè no hi ha cap targeta que falli. És com la promesa del paraigua un dia que no plou!')}
    `,
    phrase: 'Segur que plourà. Pots portar paraigua, però també pots no portar-ne.',
    formula: '□p ∧ ◇q ∧ ◇¬q',
    pieces: [
      ['□p', 'Segur que plourà'],
      ['∧ ◇q', 'i pots portar paraigua'],
      ['∧ ◇¬q', 'però també pots no portar-ne']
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
          ask: 'Fes que sigui segur que plourà: ha de ploure a totes dues tardes.',
          help: 'Busca on diu «☀️ No plou» i toca-ho.',
          point: dry.map(world => ({ world, prop: 'p' })),
          done: is('□p')
        },
        both
          ? {
            ask: 'Ara portes paraigua a totes dues tardes: pots portar-ne, però també és segur. Fes que no ho sigui: treu-lo d\'una.',
            help: 'Toca «☂️ Amb paraigua» en una de les dues tardes.',
            point: [{ world: 'w2', prop: 'q' }, { world: 'w3', prop: 'q' }],
            done: false
          }
          : {
            ask: 'Ara, el paraigua. Has de poder portar-ne i també no portar-ne: posa\'l només en una tarda.',
            help: 'Toca «🚫 Sense paraigua» a la Tarda A o a la Tarda B. Només en una!',
            point: [{ world: 'w2', prop: 'q' }, { world: 'w3', prop: 'q' }],
            done: is('◇q')
          }
      ];
    },
    win: 'Plou a totes dues tardes 🌧️: és segur. El paraigua ☂️ només hi és en una: pot passar, però no és segur.'
  },
  {
    id: 'm6',
    number: 6,
    title: 'Segur que podràs!',
    subtitle: 'El quadrat i el diamant, junts',
    icon: '🌈',
    xp: 120,
    image: 'assets/img/doors-scenarios.jpg',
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
        <code>◇</code> …tindràs una fletxa cap a la festa.
      </div>
      ${curious('Un truc: «No pot ploure» i «Segur que no plourà» volen dir el mateix. Amb símbols: <code>¬◇p</code> i <code>□¬p</code>.')}
    `,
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
            ? 'Del cinema ja pots anar a la festa. I si et toca futbol ⚽? Posa-hi una fletxa també!'
            : 'Si et toca futbol ⚽, has de poder anar a la festa. Posa-hi una fletxa!',
          help: 'Toca «➕ Posa» entre la Tarda A i Demà.',
          point: [{ from: 'w2', to: 'w4' }],
          done: a
        },
        {
          ask: 'Encara no és segur: et pot tocar cinema 🎬! Posa una fletxa del cinema a la festa.',
          help: 'Toca «➕ Posa» entre la Tarda B i Demà.',
          point: [{ from: 'w3', to: 'w4' }],
          done: b
        }
      ];
    },
    win: 'Et toqui futbol o et toqui cinema, tens una fletxa cap a la festa 🎉. Segur que hi podràs anar!'
  },
  {
    id: 'm7',
    number: 7,
    title: 'Ara també compta?',
    subtitle: 'La fletxa que fa la volta ↺',
    icon: '⚙️',
    xp: 130,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Si és segur que plourà, vol dir que al matí ja plou? Pensa-hi bé!',
    storyHtml: `
      <p>De vegades, una fletxa surt d'una targeta, fa la volta i torna a la mateixa targeta: <strong>↺</strong>.</p>
      <div class="rule-box cyan-box">
        <strong>La fletxa ↺ vol dir: «aquesta targeta també compta».</strong>
      </div>
      <p>Recorda que <strong>segur</strong> vol dir a totes les targetes on arriben les fletxes. Per tant:</p>
      <ul class="story-list">
        <li><strong>Si el Matí té ↺:</strong> ha de ploure a la Tarda i també al Matí.</li>
        <li><strong>Si el Matí no té ↺:</strong> només mirem la Tarda. Al Matí pot fer el temps que vulgui!</li>
      </ul>
      ${curious('La frase «Si és segur que plou, ara plou» s\'escriu <code>□p → p</code>. Si totes les targetes tenen ↺, no falla mai: és la regla del <strong>sistema T</strong>. Si no cal que en tinguin, pot fallar: és el <strong>sistema K</strong>. Un dibuix on una frase falla, com el que faràs ara, es diu <strong>contramodel</strong>.')}
    `,
    phrase: 'Al matí no plou, però segur que plourà.',
    formula: '¬p ∧ □p',
    pieces: [
      ['¬p', 'Al matí no plou'],
      ['∧ □p', 'però segur que plourà']
    ],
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
          help: 'A la targeta 🌅 Matí, toca «🌧️ Plou».',
          point: [{ world: 'w1', prop: 'p' }],
          done: is('¬p')
        },
        {
          ask: 'Ara ja no és segur que plourà: la fletxa ↺ diu que el Matí també compta, i allà no plou. Treu la fletxa ↺!',
          help: 'Toca «✂️ Treu», al costat de la targeta 🌅 Matí.',
          point: [{ from: 'w1', to: 'w1' }],
          done: !hasArrow(model, 'w1', 'w1')
        }
      ];
    },
    win: 'Ara l\'única fletxa va a la Tarda, i allà plou 🌧️: és segur que plourà. I al Matí no plou ☀️. Totes dues coses poden ser certes!'
  },
  {
    id: 'm8',
    number: 8,
    title: 'La festa sorpresa',
    subtitle: 'Estar segur o tenir dubtes',
    icon: '🕵️',
    xp: 150,
    image: 'assets/img/detectives-portals.jpg',
    kripQuote: 'Fem una festa sorpresa a la meva amiga Astra. Xst! No ho pot saber!',
    storyHtml: `
      <p>La targeta <strong>🏠 De debò</strong> és el que passa de veritat.</p>
      <p>Les targetes <strong>💭 Idea</strong> són coses que l'Astra s'imagina que poden passar.</p>
      <ul class="story-list">
        <li>Si s'imagina festa a <strong>totes</strong> les idees, <strong>n'està segura</strong>.</li>
        <li>Si en una idea hi ha festa i en una altra no, <strong>té dubtes</strong>.</li>
      </ul>
      ${curious('El quadrat i el diamant serveixen per a moltes coses. Per al que <strong>creus</strong>: <code>□</code> n\'estàs segur, <code>◇</code> creus que pot ser. Per a les <strong>normes</strong>: <code>□</code> és obligatori, <code>◇</code> està permès. Per al <strong>temps</strong>: <code>□</code> és sempre, <code>◇</code> és algun dia. I per dir que algú <strong>sap</strong> una cosa, la targeta «De debò» també ha de tenir la fletxa ↺: es pot estar segur d\'una cosa falsa, però no es pot saber!')}
    `,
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
          ask: 'Primer, prepara la festa de veritat: posa-la a la targeta «De debò».',
          help: 'A la targeta 🏠 De debò, toca «🚫 Sense festa».',
          point: [{ world: 'w1', prop: 'r' }],
          done: is('r')
        },
        {
          ask: none
            ? 'Ara l\'Astra està segura que no hi ha festa. Perquè dubti, posa festa en una de les dues idees.'
            : 'L\'Astra s\'imagina festa a totes dues idees: n\'està segura! Fes que dubti: treu la festa d\'una idea.',
          help: none
            ? 'Toca «🚫 Sense festa» a la Idea A o a la Idea B.'
            : 'Toca «🎉 Hi ha festa» a la Idea A o a la Idea B. Només en una!',
          point: [{ world: 'w2', prop: 'r' }, { world: 'w3', prop: 'r' }],
          done: is('◇r ∧ ◇¬r')
        }
      ];
    },
    win: 'Sorpresa! 🎉 Hi ha festa de debò, però l\'Astra s\'imagina una idea amb festa i una altra sense. Té dubtes: el secret està ben guardat!'
  }
];

// Mateix format que les missions, sense assenyalar res fins que es demana ajuda.
const BUILDER_CHALLENGES = [
  {
    id: 'c1',
    title: 'Potser sí, potser no',
    xp: 60,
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
        ask: none
          ? 'Ara no plou en cap tarda: no pot ploure! Canvia una tarda.'
          : 'Ara plou a totes dues tardes: és segur que plourà. Canvia una tarda perquè no ho sigui.',
        help: none
          ? 'Toca «☀️ No plou» en una de les dues tardes.'
          : 'Toca «🌧️ Plou» en una de les dues tardes. Només en una!',
        point: [{ world: 'w2', prop: 'p' }, { world: 'w3', prop: 'p' }],
        done: is('◇p ∧ ¬□p')
      }];
    },
    win: 'En una tarda plou i en l\'altra no. Per això pot ploure, però no és segur.'
  },
  {
    id: 'c3',
    title: 'Només amb fletxes',
    xp: 90,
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
          ? 'Aquí no pots canviar el temps, només les fletxes. Una fletxa ho espatlla. Treu-la!'
          : 'Necessites una fletxa cap a una tarda amb pluja. Torna-la a posar!',
        help: toRain
          ? 'A la Tarda B no plou. Toca «✂️ Treu» a la fletxa que hi porta.'
          : 'A la Tarda A plou. Toca «➕ Posa» a la fletxa que hi porta.',
        point: [toRain ? { from: 'w1', to: 'w3' } : { from: 'w1', to: 'w2' }],
        done: is('◇p ∧ □p')
      }];
    },
    win: 'Ara l\'única fletxa porta a una tarda amb pluja 🌧️. La Tarda B ja no compta, perquè no hi arriba cap fletxa.'
  },
  {
    id: 'c4',
    title: 'Tria bé la ruta',
    xp: 120,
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
        { id: 'w1', name: '🏠 Ara', row: 1, text: '🤔 Quina tries?', props: { r: false } },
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
          ? 'Ara no hi porta cap ruta! Torna a posar una fletxa.'
          : 'Ara les dues rutes porten a la festa. Fes que només hi porti una.',
        help: none
          ? 'Toca «➕ Posa» sota la Ruta A o sota la Ruta B. Només en una!'
          : 'Toca «✂️ Treu» sota la Ruta A o sota la Ruta B. Tria la que vulguis!',
        point: [{ from: 'w2', to: 'w4' }, { from: 'w3', to: 'w4' }],
        done: is('◇◇r ∧ ¬□◇r')
      }];
    },
    win: 'Si tries bé la ruta, podràs anar a la festa 🎉. Però no és segur: amb l\'altra ruta no hi arribes.'
  },
  {
    id: 'c5',
    title: 'Un pas i dos passos',
    xp: 140,
    phrase: 'A un pas, segur que plou. A dos passos, no és segur.',
    formula: '□p ∧ ¬□□p',
    pieces: [
      ['□p', 'A un pas, segur que plou'],
      ['∧ ¬□□p', 'i a dos passos no és segur que plogui']
    ],
    means: { '□': 'a un pas, segur que' },
    symbolsNote: 'Cada quadrat és un pas: □□ vol dir «a dos passos, segur que».',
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
          ask: 'Cada fletxa és un pas. Surt d\'Avui i fes dos passos: arribes a Demà passat. Fes que allà no plogui.',
          help: 'A la targeta 📅 Demà passat, toca «🌧️ Plou».',
          point: [{ world: 'w3', prop: 'p' }],
          done: is('¬p', 'w3')
        },
        {
          ask: 'Ara surt d\'Avui i fes només un pas. Hi has de trobar sempre pluja. Quina fletxa sobra? Treu-la!',
          help: 'Una fletxa va directa d\'Avui a Demà passat, i allà no plou. Toca «✂️ Treu».',
          point: [{ from: 'w1', to: 'w3' }],
          done: !hasArrow(model, 'w1', 'w3')
        }
      ];
    },
    win: 'Amb un pas només pots arribar a Demà, i allà plou 🌧️: és segur. Amb dos passos arribes a Demà passat, i allà no plou ☀️: ja no és segur.'
  },
  {
    id: 'c2',
    title: 'Un cas ben estrany',
    xp: 80,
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
        ask: 'A la Tarda no plou, i no ho pots canviar. Fem un experiment: què passa si treus la fletxa? Prova-ho!',
        help: 'Toca «✂️ Treu», entre les dues targetes.',
        point: [{ from: 'w1', to: 'w2' }],
        done: !hasArrow(model, 'w1', 'w2')
      }];
    },
    win: 'Que estrany! 🤯 «Segur» només falla si una fletxa porta a una targeta on no plou. Ara no hi ha cap fletxa, i per tant no pot fallar. En lògica, això compta com a cert.'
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
    explain: 'La paraula NO capgira la frase: si «Plou» és falsa, «No plou» és certa.'
  },
  {
    id: 'k03',
    q: 'Plou 🌧️, però no hi ha festa. Com és la frase «Plou I hi ha festa»?',
    options: ['Falsa: falta la festa.', 'Certa: plou i amb això n\'hi ha prou.', 'No es pot saber.'],
    correct: 0,
    explain: 'La paraula I ho vol tot: han de passar les dues coses.'
  },
  {
    id: 'k04',
    q: 'Plou 🌧️, però no hi ha festa. Com és la frase «Plou O hi ha festa»?',
    options: ['Certa: plou i amb això n\'hi ha prou.', 'Falsa: falta la festa.', 'No es pot saber.'],
    correct: 0,
    explain: 'La paraula O en té prou amb una de les dues coses.'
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
    options: ['No: la promesa no parlava d\'avui.', 'Sí: no portes paraigua.', 'Només si demà plou.'],
    correct: 0,
    explain: 'La promesa només parlava dels dies de pluja. Avui no plou!'
  },
  {
    id: 'k07',
    q: 'Surten dues fletxes: una va a una tarda amb pluja 🌧️ i l\'altra a una tarda sense pluja ☀️. Què pots dir?',
    options: ['Pot ploure, però no és segur.', 'Segur que plourà.', 'No pot ploure.'],
    correct: 0,
    explain: 'Hi ha una targeta amb pluja: pot ploure. Però n\'hi ha una altra sense: no és segur.'
  },
  {
    id: 'k08',
    q: 'Surten dues fletxes, i totes dues van a tardes amb pluja 🌧️. Què pots dir?',
    options: ['Segur que plourà.', 'Potser no plourà.', 'No pot ploure.'],
    correct: 0,
    explain: 'Plou a totes les targetes on arriben les fletxes. Això vol dir «segur».'
  },
  {
    id: 'k09',
    q: 'Surten dues fletxes, i totes dues van a tardes sense pluja ☀️. Què pots dir?',
    options: ['No pot ploure.', 'Pot ploure.', 'Segur que plourà.'],
    correct: 0,
    explain: 'Cap fletxa porta a una targeta amb pluja. Per això no pot ploure.'
  },
  {
    id: 'k10',
    q: 'Surten tres fletxes. A quantes targetes hi ha d\'haver festa perquè sigui SEGUR que n\'hi haurà?',
    options: ['A totes tres.', 'Amb una n\'hi ha prou.', 'A dues.'],
    correct: 0,
    explain: '«Segur» vol dir a totes les targetes.'
  },
  {
    id: 'k11',
    q: 'Surten tres fletxes. A quantes targetes hi ha d\'haver festa perquè en PUGUI haver?',
    options: ['Amb una n\'hi ha prou.', 'A dues, com a mínim.', 'A totes tres.'],
    correct: 0,
    explain: '«Pot passar» en té prou amb una targeta.'
  },
  {
    id: 'k12',
    q: 'Hi ha una targeta amb pluja, però no hi arriba cap fletxa. Compta?',
    options: ['No, no compta.', 'Sí, compta igual.', 'Només compta si és de tarda.'],
    correct: 0,
    explain: 'Només compten les targetes on arriben les fletxes.'
  },
  {
    id: 'k13',
    q: 'Què vol dir el diamant ◇?',
    options: ['Pot passar.', 'Segur.', 'No pot passar.'],
    correct: 0,
    explain: 'El diamant ◇ vol dir «pot passar»: n\'hi ha prou amb una targeta.'
  },
  {
    id: 'k14',
    q: 'Què vol dir el quadrat □?',
    options: ['Segur.', 'Pot passar.', 'No pot passar.'],
    correct: 0,
    explain: 'El quadrat □ vol dir «segur»: ha de passar a totes les targetes.'
  },
  {
    id: 'k15',
    q: 'L\'Astra s\'imagina un dia amb festa 🎉 i un dia sense festa. Què li passa?',
    options: ['Té dubtes.', 'Està segura que hi ha festa.', 'Està segura que no n\'hi ha.'],
    correct: 0,
    explain: 'S\'imagina les dues coses. Per això té dubtes.'
  },
  {
    id: 'k16',
    q: 'A totes les idees de l\'Astra hi ha festa 🎉. Què li passa?',
    options: ['Està segura que hi ha festa.', 'Té dubtes.', 'Està segura que no n\'hi ha.'],
    correct: 0,
    explain: 'Si hi ha festa a totes les idees, n\'està segura.'
  },
  {
    id: 'k17',
    q: 'Una fletxa fa la volta i torna a la mateixa targeta ↺. Què vol dir?',
    options: ['Que aquesta targeta també compta.', 'Que aquesta targeta no compta.', 'Que has de tornar a començar.'],
    correct: 0,
    explain: 'La fletxa ↺ arriba a la mateixa targeta. Per això aquella targeta també compta.'
  },
  {
    id: 'k18',
    q: 'Quina frase vol dir el mateix que «No pot ploure»?',
    options: ['Segur que no plourà.', 'Potser no plourà.', 'No és segur que plogui.'],
    correct: 0,
    explain: 'Si no pot ploure, no plou en cap targeta: segur que no plourà.'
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
      'FALS: la O demana que siguin diferents.',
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
    explain: 'Cap escenari desmenteix □p (veritat vàcua), però tampoc n\'hi ha cap que faci cert ◇p.'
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
    name: '🛑 Escenari Tancat (0 camins · Veritat Vàcua)',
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
    name: '👑 Xarxa Total S5 (Tots els escenaris connectats)',
    formula: '◇□p ↔ □p',
    model: {
      worlds: [
        { id: 'w1', name: '🚪 Escenari 1', x: 195, y: 245, skin: 0, props: { p: true, q: true, r: false } },
        { id: 'w2', name: '🚪 Escenari 2', x: 360, y: 95, skin: 1, props: { p: true, q: false, r: true } },
        { id: 'w3', name: '🚪 Escenari 3', x: 525, y: 245, skin: 4, props: { p: false, q: false, r: true } }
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
// Controlador principal de Multivers Modal

// ==================== ESTAT DEL JUGADOR (LocalStorage) ====================
const STORAGE_KEY = 'multivers_modal_save_v1';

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
        badges: parsed.badges || [],
        rewardedQuestions: parsed.rewardedQuestions || [],
        bestQuizScore: parsed.bestQuizScore || 0
      };
    }
  } catch (_) {}
  return {
    xp: 0,
    completedMissions: [],
    completedBuilders: [],
    badges: [],
    rewardedQuestions: [],
    bestQuizScore: 0
  };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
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
  document.getElementById('btn-sound').textContent = sfx.enabled ? '🔊' : '🔇';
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
let currentTextScale = localStorage.getItem('mm_text_scale') || 'normal';
function applyTextScale(scale) {
  document.documentElement.setAttribute('data-text-scale', scale);
  const btn = document.getElementById('btn-text-size');
  if (btn) {
    btn.textContent = scale === 'normal' ? 'Aa' : scale === 'large' ? 'Aa+' : 'Aa++';
  }
}
applyTextScale(currentTextScale);

document.getElementById('btn-text-size')?.addEventListener('click', () => {
  sfx.playClick();
  const nextIdx = (TEXT_SCALES.indexOf(currentTextScale) + 1) % TEXT_SCALES.length;
  currentTextScale = TEXT_SCALES[nextIdx];
  localStorage.setItem('mm_text_scale', currentTextScale);
  applyTextScale(currentTextScale);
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

// ==================== SECCIÓ 2: MISSIONS ====================
let currentMissionIdx = 0;
let missionPractice = null;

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

  missionPractice = new Practice(document.getElementById('mission-practice'), {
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
  });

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
  missionPractice.load(m, idx < MISSIONS.length - 1 ? 'Missió següent →' : 'Ara, els reptes →');
}

// ==================== SECCIÓ 3: LABORATORI DEL MULTIVERS ====================
let labGraph = null;
let currentLabAST = null;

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
    labGraph.setModel(p.model);
    refreshLabEvaluation();
    presetSelect.value = '';
  });

  // Eines del laboratori
  document.querySelectorAll('[data-ltool]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      document.querySelectorAll('[data-ltool]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      labGraph.setTool(btn.dataset.ltool);
    });
  });

  // Afegir nou món
  document.getElementById('btn-lab-add-world').addEventListener('click', () => {
    if (labGraph.model.worlds.length >= 8) {
      showToast('🚪', 'LÍMIT D\'ESCENARIS', 'Màxim 8 escenaris alhora al visor!');
      return;
    }
    const existingNums = labGraph.model.worlds.map(w => parseInt(w.id.replace(/\D/g, ''), 10) || 0);
    const nextNum = Math.max(0, ...existingNums) + 1;
    const subscripts = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
    const sub = String(nextNum).split('').map(d => subscripts[Number(d)]).join('');

    const newWorld = {
      id: `w${nextNum}`,
      name: `🚪 Escenari ${nextNum} (w${sub})`,
      ...labGraph.findFreeSpot(),
      skin: (nextNum - 1) % 5,
      props: { p: nextNum % 2 === 0, q: false, r: false }
    };
    labGraph.model.worlds.push(newWorld);
    labGraph.selectedWorldId = newWorld.id;
    sfx.playPortal(true);
    refreshLabEvaluation();
  });

  // Entrada de fórmula i teclat modal
  const formulaInput = document.getElementById('lab-formula-input');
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

  // Carrega el primer preset inicial
  labGraph.setModel(LAB_PRESETS[0].model);
  refreshLabEvaluation();
}

function refreshLabEvaluation(animateRay = false) {
  const inputStr = document.getElementById('lab-formula-input').value;
  const errEl = document.getElementById('lab-formula-error');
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
    document.getElementById('lab-trace-title').innerHTML = trace.title;
    document.getElementById('lab-trace-body').innerHTML = trace.html;

    // Desglossament pas a pas de les subfórmules al món seleccionat
    const steps = breakdownSubformulas(currentLabAST, labGraph.model, wId);
    const wName = labGraph.model.worlds.find(w => w.id === wId)?.name || 'w₁';
    const stepsEl = document.getElementById('lab-subformula-steps');
    stepsEl.innerHTML = `
      <div class="substeps-heading">🧩 Desglossament pas a pas a <strong>${wName}</strong>:</div>
      <div class="substeps-row">
        ${steps.map((st, idx) => `
          <div class="substep-chip ${st.value ? 'st-true' : 'st-false'}">
            <span class="st-num">${idx + 1}.</span>
            <code>${st.formula}</code>
            <strong>${st.value ? '✓ CERT' : '✗ FALS'}</strong>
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
    document.getElementById('lab-trace-title').textContent = 'Revisa la fórmula';
    document.getElementById('lab-trace-body').textContent = '';
    document.getElementById('lab-subformula-steps').innerHTML = '';
    labGraph.setTruthMap(null);
  }

  renderFramePropertiesPanel();
}

function renderFramePropertiesPanel() {
  const props = checkFrameProperties(labGraph.model);
  const rows = [
    { key: 'reflexive', name: 'Reflexiva (T)', desc: 'Cada escenari té bucle cap a si mateix', ok: props.reflexive },
    { key: 'serial', name: 'Serial (D)', desc: 'De cada escenari surt ≥ 1 camí possible', ok: props.serial },
    { key: 'symmetric', name: 'Simètrica (B)', desc: 'Tots els camins són d\'anada i tornada', ok: props.symmetric },
    { key: 'transitive', name: 'Transitiva (4)', desc: 'Dreceres directes a→b→c ⇒ a→c', ok: props.transitive },
    { key: 's5', name: 'Equivalència (S5)', desc: 'Reflexiva, simètrica i transitiva alhora', ok: props.reflexive && props.symmetric && props.transitive }
  ];

  const container = document.getElementById('lab-frame-props');
  container.innerHTML = rows.map(r => `
    <div class="frame-prop-item ${r.ok ? 'is-ok' : ''}">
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
        showToast('🌀', 'LLEI DE PORTALS APLICADA', `S'han obert ${added} nous portals automàticament!`);
      }
      refreshLabEvaluation(true);
    });
  });

  const chips = document.getElementById('lab-systems-chips');
  chips.innerHTML = props.systems.map(s => `<span class="sys-chip">${s}</span>`).join('');
}

// ==================== SECCIÓ 4: ARENA DE REPTES (CONSTRUCTOR + QUIZ) ====================
let builderPractice = null;
let currentBuilderIdx = 0;

function initArenaSection() {
  // Commutador de mode intern d'Arena
  document.querySelectorAll('.arena-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      document.querySelectorAll('.arena-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.arena-subpanel').forEach(p => {
        p.classList.toggle('active', p.id === `arena-${btn.dataset.amode}`);
      });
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
        if (state.completedBuilders.length >= 3) unlockBadge('architect');
      }
      renderBuilderPicker();
    },
    onNext: () => {
      if (currentBuilderIdx < BUILDER_CHALLENGES.length - 1) {
        loadBuilderChallenge(currentBuilderIdx + 1);
        window.scrollTo(0, 0);
      } else {
        document.querySelector('[data-amode="quiz"]').click();
        window.scrollTo(0, 0);
      }
    }
  });

  loadBuilderChallenge(0);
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
  builderPractice.load(ch, idx < BUILDER_CHALLENGES.length - 1 ? 'Repte següent →' : 'Ara, les preguntes →');
}

// ==================== SUB-MODE: QUIZ QUÀNTIC ARCADE ====================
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

function initQuizSection() {
  document.getElementById('quiz-best-score').textContent = state.bestQuizScore;

  document.getElementById('btn-start-easy-quiz').addEventListener('click', () => startQuiz(false));
  document.getElementById('btn-start-timed-quiz').addEventListener('click', () => startQuiz(true));
  document.getElementById('btn-replay-quiz').addEventListener('click', () => startQuiz(quizState.timed));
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

  const timerBar = document.getElementById('quiz-timer-bar');
  if (timed) {
    document.getElementById('quiz-timer').textContent = '60s';
    timerBar.style.width = '100%';
    quizState.timerId = setInterval(() => {
      quizState.timeLeft--;
      document.getElementById('quiz-timer').textContent = `${quizState.timeLeft}s`;
      timerBar.style.width = `${Math.max(0, (quizState.timeLeft / 60) * 100)}%`;
      if (quizState.timeLeft <= 0) {
        finishQuiz();
      }
    }, 1000);
  } else {
    document.getElementById('quiz-timer').textContent = 'Sense pressa';
    timerBar.style.width = '100%';
  }

  updateQuizHUD();
  renderQuizQuestion();
}

function updateQuizHUD() {
  document.getElementById('quiz-score').textContent = quizState.score;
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
    expBox.innerHTML = `<strong>✅ Exacte! (+${gained} punts)</strong> ${item.explain}`;
  } else {
    sfx.playError();
    quizState.combo = 0;
    expBox.className = 'quiz-explain err';
    expBox.innerHTML = `<strong>❌ Uups!</strong> ${item.explain}`;
  }

  updateQuizHUD();
  document.getElementById('btn-quiz-next').classList.remove('hidden');
}

function finishQuiz() {
  clearInterval(quizState.timerId);
  sfx.playLevelUp();
  launchConfetti(90);

  if (quizState.score > state.bestQuizScore) {
    state.bestQuizScore = quizState.score;
    saveState();
    document.getElementById('quiz-best-score').textContent = state.bestQuizScore;
  }

  document.getElementById('quiz-play').classList.add('hidden');
  document.getElementById('quiz-gameover').classList.remove('hidden');
  document.getElementById('quiz-end-title').textContent =
    quizState.qIdx >= quizState.deck.length ? '🎉 Has completat totes les preguntes!' : '⏱️ Temps esgotat!';
  document.getElementById('quiz-final-score').textContent = quizState.score;
  document.getElementById('quiz-final-hits').textContent = `${quizState.hits} / ${quizState.deck.length}`;
}

function stopQuizToLobby() {
  clearInterval(quizState.timerId);
  sfx.playClick();
  document.getElementById('quiz-play').classList.add('hidden');
  document.getElementById('quiz-gameover').classList.add('hidden');
  document.getElementById('quiz-lobby').classList.remove('hidden');
}

// ==================== SIMULADOR "LÒGICA DES DE ZERO" (GRIMORI) ====================
let zeroP = true;
let zeroQ = false;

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

  renderZeroSimulator();
}

function renderZeroSimulator() {
  const btnP = document.getElementById('zsw-p');
  const btnQ = document.getElementById('zsw-q');
  btnP.className = `zero-switch-btn ${zeroP ? 'on' : 'off'}`;
  btnP.innerHTML = `🌧️ p (Plou): <strong>${zeroP ? 'CERT (✓)' : 'FALS (✗)'}</strong>`;
  btnQ.className = `zero-switch-btn ${zeroQ ? 'on' : 'off'}`;
  btnQ.innerHTML = `☂️ q (Paraigua): <strong>${zeroQ ? 'CERT (✓)' : 'FALS (✗)'}</strong>`;

  const cards = [
    {
      sym: '¬p',
      name: 'Negació ("NO plou")',
      val: !zeroP,
      why: !zeroP ? 'No plou! Com que p és fals, ¬p és CERT!' : 'Està plovent! Com que p és cert, ¬p és FALS.'
    },
    {
      sym: 'p ∧ q',
      name: 'Conjunció ("Plou I portes paraigua")',
      val: zeroP && zeroQ,
      why: zeroP && zeroQ ? 'Totes dues coses passen alhora!' : 'Falta almenys una de les dues!'
    },
    {
      sym: 'p ∨ q',
      name: 'Disjunció ("Plou O portes paraigua")',
      val: zeroP || zeroQ,
      why: zeroP || zeroQ ? 'Almenys una de les dues és certa!' : 'Ni plou ni portes paraigua.'
    },
    {
      sym: 'p → q',
      name: 'Promesa ("Si plou, portes paraigua")',
      val: !zeroP || zeroQ,
      why: zeroP && !zeroQ
        ? 'Promesa TRENCADA! Plou i no portes paraigua!'
        : !zeroP
          ? 'Com que NO plou, no has trencat la promesa (CERT)!'
          : 'Plou i portes el paraigua: promesa complerta (CERT)!'
    }
  ];

  document.getElementById('zero-results-grid').innerHTML = cards.map(c => `
    <div class="zero-res-tile ${c.val ? 'z-true' : 'z-false'}">
      <div class="zr-top">
        <code>${c.sym}</code>
        <span class="trace-badge ${c.val ? 'trace-true' : 'trace-false'}">${c.val ? '✓ CERT' : '✗ FALS'}</span>
      </div>
      <div class="zr-name">${c.name}</div>
      <p>${c.why}</p>
    </div>
  `).join('');
}

// ==================== ARRENCA L'APLICACIÓ ====================
updateHUD();
renderHomeGrid();
initMissionSection();
initLabSection();
initArenaSection();
initZeroSimulator();


})();
