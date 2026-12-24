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

// Sistema de confeti i espurnes còsmiques en Canvas
function launchConfetti(intensity = 70) {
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
  const particles = [];

  for (let i = 0; i < intensity; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.5;
    const speed = 6 + Math.random() * 11;
    particles.push({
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
    for (const p of particles) {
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
      requestAnimationFrame(step);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  requestAnimationFrame(step);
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

// Tradueix qualsevol fórmula modal (AST) a una frase entenedora en català planer per a principiants
function formulaToCatalan(ast, depth = 0) {
  if (!ast) return '';
  const propPhrase = {
    p: 'plou 🌧️',
    q: 'portes paraigua ☂️',
    r: 'fem festa 🎉'
  };

  switch (ast.type) {
    case 'TOP':
      return 'sempre és veritat (⊤)';
    case 'BOT':
      return 'és una contradicció impossible (⊥)';
    case 'PROP':
      return propPhrase[ast.name] || ast.name;
    case 'NOT': {
      if (ast.sub.type === 'PROP') {
        const negProp = {
          p: 'NO plou (fa sol ☀️)',
          q: 'NO portes paraigua',
          r: 'NO fem festa'
        };
        return negProp[ast.sub.name] || `no passa ${ast.sub.name}`;
      }
      if (ast.sub.type === 'DIA') {
        return `és IMPOSSIBLE (en cap escenari possible) que (${formulaToCatalan(ast.sub.sub, depth + 1)})`;
      }
      if (ast.sub.type === 'BOX') {
        return `NO és segur al 100% (falla en algun escenari) que (${formulaToCatalan(ast.sub.sub, depth + 1)})`;
      }
      return `NO es compleix que (${formulaToCatalan(ast.sub, depth + 1)})`;
    }
    case 'DIA':
      return `és POSSIBLE (passa en almenys 1 escenari connectat) que [${formulaToCatalan(ast.sub, depth + 1)}]`;
    case 'BOX':
      return `és SEGUR / NECESSARI (passa a tots els escenaris connectats) que [${formulaToCatalan(ast.sub, depth + 1)}]`;
    case 'AND':
      return `${formulaToCatalan(ast.left, depth + 1)} I ALHORA ${formulaToCatalan(ast.right, depth + 1)}`;
    case 'OR':
      return `o bé ${formulaToCatalan(ast.left, depth + 1)}, O BÉ ${formulaToCatalan(ast.right, depth + 1)}`;
    case 'IMP':
      return `SI ${formulaToCatalan(ast.left, depth + 1)}, ALESHORES ${formulaToCatalan(ast.right, depth + 1)}`;
    case 'IFF':
      return `${formulaToCatalan(ast.left, depth + 1)} SI I NOMÉS SI ${formulaToCatalan(ast.right, depth + 1)}`;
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

  const scannedEdges = [];
  const witnessWorlds = [];
  const counterWorlds = [];
  let bodyHtml = '';

  if (ast.type === 'PROP') {
    const meta = PROP_META[ast.name] || { emoji: '✨', label: ast.name };
    bodyHtml = result
      ? `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>SÍ (CERT)</strong>!`
      : `A <strong>${world.name}</strong>, <strong>${meta.emoji} ${meta.label} (${ast.name})</strong> és <strong>NO (FALS)</strong>.`;
  } else if (ast.type === 'DIA') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);
    acc.forEach(t => scannedEdges.push({ from: worldId, to: t.id }));

    if (acc.length === 0) {
      bodyHtml = `<strong>◇ (És possible)</strong> busca <em>almenys un</em> camí possible que surti de <strong>${world.name}</strong> on passi <code>${subPretty}</code>. Però des de <strong>${world.name}</strong> <strong>no surt cap camí</strong>! Per tant, és <strong>FALS</strong>.`;
    } else {
      for (const t of acc) {
        if (evaluateAST(ast.sub, model, t.id)) witnessWorlds.push(t.id);
        else counterWorlds.push(t.id);
      }
      if (result) {
        const names = witnessWorlds.map(id => model.worlds.find(w => w.id === id)?.name).join(', ');
        bodyHtml = `<strong>◇ (És possible)</strong> mira els escenaris possibles des de <strong>${world.name}</strong> i veu que <code>${subPretty}</code> es compleix a <strong>${names}</strong>! N'hi ha prou amb una porta possible perquè <code>${pretty}</code> sigui <strong>CERT</strong>! 🌟`;
      } else {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `Hem mirat tots els escenaris possibles des de <strong>${world.name}</strong> (${names}), però en <strong>cap d'ells</strong> passa <code>${subPretty}</code>.`;
      }
    }
  } else if (ast.type === 'BOX') {
    const acc = getAccessibleWorlds(model, worldId);
    const subPretty = formatAST(ast.sub);
    acc.forEach(t => scannedEdges.push({ from: worldId, to: t.id }));

    if (acc.length === 0) {
      bodyHtml = `Cas especial! 🌀 Des de <strong>${world.name}</strong> <strong>no surt cap camí</strong> cap a cap altre escenari! Com que no hi ha cap escenari possible on <code>${subPretty}</code> falli, <strong>□ (Necessari)</strong> es dóna per <strong>CERT (veritat vàcua)</strong>!`;
    } else {
      for (const t of acc) {
        if (evaluateAST(ast.sub, model, t.id)) witnessWorlds.push(t.id);
        else counterWorlds.push(t.id);
      }
      if (result) {
        const names = acc.map(w => w.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> comprova <strong>TOTS</strong> els escenaris possibles des de <strong>${world.name}</strong> (${names}). Passi el que passi es compleix <code>${subPretty}</code>, així que <code>${pretty}</code> és <strong>CERT</strong>! 🛡️`;
      } else {
        const badNames = counterWorlds.map(id => model.worlds.find(w => w.id === id)?.name).join(', ');
        bodyHtml = `<strong>□ (És segur / necessari)</strong> exigeix que <code>${subPretty}</code> passi a <em>tots</em> els escenaris possibles des de <strong>${world.name}</strong>, però a <strong>${badNames}</strong> NO passa! Per tant, no és 100% segur (és <strong>FALS</strong>).`;
      }
    }
  } else if (ast.type === 'NOT') {
    const subPretty = formatAST(ast.sub);
    const subTrace = explainAtWorld(ast.sub, model, worldId);
    scannedEdges.push(...subTrace.scannedEdges);
    // Invertim testimonis i contramodels quan neguem una fórmula modal
    witnessWorlds.push(...subTrace.counterWorlds);
    counterWorlds.push(...subTrace.witnessWorlds);
    bodyHtml = `La negació <strong>¬</strong> inverteix el valor de <code>${subPretty}</code> a <strong>${world.name}</strong> (que era ${!result ? 'CERT' : 'FALS'}).`;
  } else if (ast.type === 'AND' || ast.type === 'OR' || ast.type === 'IMP' || ast.type === 'IFF') {
    const lVal = evaluateAST(ast.left, model, worldId);
    const rVal = evaluateAST(ast.right, model, worldId);
    const lStr = formatAST(ast.left);
    const rStr = formatAST(ast.right);
    const lTrace = explainAtWorld(ast.left, model, worldId);
    const rTrace = explainAtWorld(ast.right, model, worldId);
    scannedEdges.push(...lTrace.scannedEdges, ...rTrace.scannedEdges);
    witnessWorlds.push(...new Set([...lTrace.witnessWorlds, ...rTrace.witnessWorlds]));
    counterWorlds.push(...new Set([...lTrace.counterWorlds, ...rTrace.counterWorlds]));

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
    scannedEdges,
    witnessWorlds,
    counterWorlds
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
    for (const a of ids) {
      for (const b of ids) {
        addEdge(a, b);
      }
    }
  }

  return added;
}


// ===== js/graph-view.js =====
// Visor interactiu de Targetes d'Escenaris Possibles (Semàntica de Kripke clara i visual)

const CARD_THEMES = [
  { header: '#4f46e5', border: '#6366f1' },
  { header: '#0891b2', border: '#06b6d4' },
  { header: '#db2777', border: '#ec4899' },
  { header: '#d97706', border: '#f59e0b' },
  { header: '#059669', border: '#10b981' }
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
      targetWorlds: null,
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
        this.helperOverlay.innerHTML = '🔗 <strong>Connectar Camí (Pas 1/2):</strong> Toca l\'escenari d\'<strong>ORIGEN</strong> (o toca una fletxa per esborrar-la)';
      } else {
        const srcName = this.model.worlds.find(w => w.id === this.portalSourceId)?.name || this.portalSourceId;
        this.helperOverlay.className = 'graph-helper-banner mode-portal-step2';
        this.helperOverlay.innerHTML = `🔗 <strong>Connectar Camí (Pas 2/2):</strong> Origen <strong>${srcName}</strong> triat! Ara toca l'escenari de <strong>DESTÍ</strong>`;
      }
    } else if (this.tool === 'delete') {
      this.helperOverlay.className = 'graph-helper-banner mode-delete';
      this.helperOverlay.innerHTML = '🗑️ <strong>Mode Esborrar:</strong> Toca una targeta d\'escenari o una fletxa per eliminar-la';
    } else {
      this.helperOverlay.className = 'graph-helper-banner mode-interact';
      const tip = this.options.allowToggleProps
        ? '👆 Toca els botons <strong>SÍ / NO</strong> sota cada targeta per canviar què passa en aquell escenari!'
        : '🔒 Situacions fixes en aquest nivell: usa <strong>🔗 Camí</strong> o els botons ràpids de sota per connectar escenaris!';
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
      const factorX = spanX > 360 ? 0.66 : 0.72;
      const factorY = 1.24;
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

  computeDynamicViewBox() {
    if (!this.isCompactScreen() || this.model.worlds.length === 0) {
      return { x: 0, y: 0, w: this.options.width, h: this.options.height };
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
      const isTarget = this.options.targetWorlds && this.options.targetWorlds.includes(w.id);

      let topPad = card.halfH + 22;
      if (hasSelfLoop && isTarget) topPad = card.halfH + 84;
      else if (hasSelfLoop) topPad = card.halfH + 62;
      else if (isTarget) topPad = card.halfH + 46;

      const bottomPad = card.halfH + 12 + pillH + 16;

      minX = Math.min(minX, w.x - halfX);
      maxX = Math.max(maxX, w.x + halfX);
      minY = Math.min(minY, w.y - topPad);
      maxY = Math.max(maxY, w.y + bottomPad);
    }

    let boxW = maxX - minX;
    let boxH = maxY - minY;

    const minW = this.options.targetWorlds ? 300 : 390;
    const minH = this.options.targetWorlds ? 245 : 320;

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

      const isTargetWorld = !this.options.targetWorlds || this.options.targetWorlds.includes(world.id);
      const truth = (this.truthMap && isTargetWorld) ? this.truthMap[world.id] : null;
      const { propsList, pillW, pillH, gap, totalW } = pillsInfo;

      const g = el('g', {
        transform: `translate(${world.x}, ${world.y})`,
        class: `world-node ${isSelected ? 'is-selected' : ''} ${isPortalSource ? 'is-portal-source' : ''}`,
        'data-id': world.id
      });

      // Etiqueta "🎯 Des d'aquí mirem" a sobre de l'escenari objectiu
      if (this.options.targetWorlds && this.options.targetWorlds.includes(world.id)) {
        const hasSelfLoop = this.model.edges.some(e => e.from === world.id && e.to === world.id);
        const tagY = hasSelfLoop ? -(card.halfH + 56) : -(card.halfH + 22);
        const tagW = compact ? 124 : 98;
        const tagH = compact ? 27 : 21;
        const targetG = el('g', { transform: `translate(0, ${tagY})` });
        targetG.appendChild(el('rect', {
          x: -tagW / 2,
          y: -tagH / 2,
          width: tagW,
          height: tagH,
          rx: tagH / 2,
          fill: '#fef3c7',
          stroke: '#f59e0b',
          'stroke-width': '2'
        }));
        const tText = el('text', {
          y: compact ? 5 : 3.8,
          'text-anchor': 'middle',
          fill: '#b45309',
          'font-size': compact ? '14' : '11',
          'font-weight': '800'
        });
        tText.textContent = '🎯 Avaluat aquí';
        targetG.appendChild(tText);
        g.appendChild(targetG);
      }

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
          : `${meta.emoji}${propName}:${isTrue ? 'SÍ' : 'NO'}`;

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


// ===== js/missions-data.js =====
// Contingut pedagògic amb situacions quotidianes 100% clares i intuïtives:
// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Fem festa
// I cada "món possible" és una Targeta d'Escenari / Porta del que pot passar!

const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

const BADGES = [
  { id: 'zero_hero', icon: '🌱', name: 'Des de Zero!', desc: 'Domina què és una proposició i els connectors NO, I, O.' },
  { id: 'first_jump', icon: '🚪', name: 'Primera Porta', desc: 'Obre el teu primer camí cap a un escenari possible.' },
  { id: 'diamond_radar', icon: '💎', name: 'Ull del Diamant', desc: 'Domina l\'operador de possibilitat ◇ ("pot passar").' },
  { id: 'cube_shield', icon: '🛡️', name: 'Seguretat Total', desc: 'Domina l\'operador de necessitat □ ("passi el que passi").' },
  { id: 'portal_master', icon: '🎓', name: 'Graduat en Lògica Modal', desc: 'Completa totes les 9 missions pas a pas.' },
  { id: 'architect', icon: '🏗️', name: 'Dissenyador d\'Escenaris', desc: 'Supera 3 reptes del Constructor d\'Escenaris.' },
  { id: 'speedster', icon: '⚡', name: 'Reflexos Lògics', desc: 'Aconsegueix 5 encerts seguits al Quiz Arcade.' }
];

const MISSIONS = [
  {
    id: 'm0',
    number: 0,
    title: 'Punt Zero: Mirant per la Finestra',
    subtitle: 'Què és una proposició? Cert, Fals i la lletra p',
    icon: '🌱',
    xp: 60,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Comencem des de ZERO amb un exemple del dia a dia! Mira per la finestra: plou o fa sol?',
    storyHtml: `
      <p>En lògica, qualsevol frase senzilla que pot ser <strong>CERTA (✓)</strong> o <strong>FALSA (✗)</strong> es diu <strong>proposició</strong>.</p>
      <p>Per anar ràpid i no escriure tota la frase cada vegada, li posem una lletra curta de sobrenom:</p>
      <div class="rule-box cyan-box">
        <strong>🌧️ <code>p</code> = "Està plovent"</strong><br>
        • Si a fora plou (🌧️), diem que <code>p</code> és <strong>CERT (✓)</strong>.<br>
        • Si fa sol (☀️), diem que <code>p</code> és <strong>FALS (✗)</strong>.
      </div>
      <p>Mira la targeta <strong>🏠 Avui</strong>: ara mateix hi fa sol (☀️) i per això <code>p</code> té una <strong>✗ vermella</strong>.</p>
    `,
    goalText: 'Fes que l\'afirmació p ("Està plovent") passi a ser CERTA (✓) a la finestra d\'Avui:',
    formulaFocus: 'p',
    targetWorlds: ['w1'],
    activeProps: ['p'],
    allowEditPortals: false,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', x: 360, y: 185, skin: 0, props: { p: false, q: false, r: false } }
      ],
      edges: []
    },
    getSteps(model) {
      const pOn = Boolean(model.worlds[0]?.props?.p);
      return [
        { label: 'Canvia el temps de 🏠 Avui a "🌧️ Plou: SÍ" (tocant la finestra o el botó)', done: pOn }
      ];
    },
    hint: 'Toca la targeta "🏠 Avui" o el botó "🌧️ Plou: NO" perquè passi a "🌧️ Plou: SÍ" i després prem "✅ Comprova la Resposta!".',
    checkWin(model, evalFormula) {
      if (evalFormula('p', model, 'w1')) {
        return { ok: true, msg: 'Exacte! 🌧️ Ara plou a la finestra d\'Avui, així que la proposició "p" és CERTA (✓). Així de fàcil!' };
      }
      return { ok: false, msg: 'Encara fa sol (☀️)! Posa "🌧️ Plou: SÍ" per fer certa la proposició p.' };
    }
  },
  {
    id: 'm1',
    number: 1,
    title: 'Festa Sense Pluja (¬, ∧, ∨)',
    subtitle: 'Com ajuntar idees amb NO (¬), I (∧), O (∨)',
    icon: '🎉',
    xp: 75,
    badgeUnlock: 'zero_hero',
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Ara afegim dues idees quotidianes més: portar paraigua (☂️ q) i fer una festa al pati (🎉 r)!',
    storyHtml: `
      <p>Amb tres símbols molt simples podem descriure qualsevol situació del dia:</p>
      <ul class="story-list">
        <li><strong><code>¬</code> (NO):</strong> Inverteix! Si <code>p</code> és <em>"plou"</em>, aleshores <strong><code>¬p</code></strong> vol dir <strong>"NO plou"</strong> (fa sol ☀️!).</li>
        <li><strong><code>∧</code> (I):</strong> Vol que <strong>TOTES</strong> les parts es compleixin alhora.</li>
        <li><strong><code>∨</code> (O):</strong> Es conforma amb <strong>ALMENYS UNA</strong> de les dues parts.</li>
      </ul>
      <div class="rule-box gold-box">
        <strong>Què vol dir <code>¬p ∧ ¬q ∧ r</code>?</strong><br>
        <em>"NO plou (fa sol ☀️), NO portem paraigua, I fem festa al pati 🎉!"</em>
      </div>
    `,
    goalText: 'Prepara una tarda perfecta de festa al pati (¬p ∧ ¬q ∧ r) a la targeta 🏠 Avui:',
    formulaFocus: '¬p ∧ ¬q ∧ r',
    targetWorlds: ['w1'],
    activeProps: ['p', 'q', 'r'],
    allowEditPortals: false,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', x: 360, y: 185, skin: 2, props: { p: true, q: true, r: false } }
      ],
      edges: []
    },
    getSteps(model) {
      const props = model.worlds[0]?.props || {};
      return [
        { label: '1. Que NO plogui: posa 🌧️ Plou en NO (per complir ¬p)', done: !props.p },
        { label: '2. Deixa el paraigua a casa: posa ☂️ Paraigua en NO (per complir ¬q)', done: !props.q },
        { label: '3. Munta la festa: posa 🎉 Festa en SÍ (per complir r)', done: Boolean(props.r) }
      ];
    },
    hint: 'Posa 🌧️ Plou: NO, ☂️ Paraigua: NO i 🎉 Festa: SÍ!',
    checkWin(model, evalFormula) {
      if (evalFormula('¬p ∧ ¬q ∧ r', model, 'w1')) {
        return { ok: true, msg: 'Tarda rodona! ☀️🎉 Sol, cap paraigua i festa en marxa: les tres condicions unides per ∧ (I) es compleixen!' };
      }
      if (!evalFormula('¬p', model, 'w1')) return { ok: false, msg: 'Encara plou! Posa 🌧️ Plou en NO perquè es compleixi ¬p.' };
      if (!evalFormula('¬q', model, 'w1')) return { ok: false, msg: 'Si fa sol no cal paraigua! Posa ☂️ Paraigua en NO per complir ¬q.' };
      return { ok: false, msg: 'Falta encendre la festa: posa 🎉 Festa en SÍ!' };
    }
  },
  {
    id: 'm2',
    number: 2,
    title: 'La Promesa del Paraigua (→)',
    subtitle: 'Entendre "Si plou, aleshores agafo el paraigua"',
    icon: '☂️',
    xp: 80,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Aquest exemple és el més famós de la lògica perquè s\'entén en 2 segons: "SI plou (p), ALESHORES agafo el paraigua (q)"!',
    storyHtml: `
      <p> abans de sortir de casa promets: <strong><code>p → q</code></strong> (<em>"Si plou, agafaré el paraigua"</em>).</p>
      <div class="rule-box purple-box">
        <strong>Quan trenques la promesa (<code>p → q</code> és FALS)?</strong><br>
        • 🌧️ Plou i ❌ NO portes paraigua → <strong>Promesa TRENCADA (acabes xop!)</strong>.<br>
        • 🌧️ Plou i ☂️ SÍ que portes paraigua → <strong>Promesa COMPLERTA (✓)</strong>.<br>
        • ☀️ <strong>I si avui NO plou?</strong> Aleshores no has mentit pas! Quan no plou, la promesa <code>p → q</code> sempre es dóna per <strong>CERTA (✓)</strong>!
      </div>
    `,
    goalText: 'Ara mateix tant al Dilluns com al Dimarts plou sense paraigua (promesa trencada ✗)! Arregla\'ls de les dues maneres:',
    formulaFocus: 'p → q',
    targetWorlds: ['w1', 'w2'],
    activeProps: ['p', 'q'],
    allowEditPortals: false,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '📅 Dilluns', x: 225, y: 185, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '📅 Dimarts', x: 495, y: 185, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: []
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. 📅 Dilluns (dia de pluja): deixa 🌧️ Plou en SÍ i agafa el paraigua (☂️ Paraigua = SÍ)', done: evalFormula('p ∧ q', model, 'w1') },
        { label: '2. 📅 Dimarts (dia de sol): posa 🌧️ Plou en NO per comprovar que sense pluja la promesa no es trenca!', done: evalFormula('¬p', model, 'w2') }
      ];
    },
    hint: 'A 📅 Dilluns posa ☂️ Paraigua: SÍ. A 📅 Dimarts posa 🌧️ Plou: NO!',
    checkWin(model, evalFormula) {
      const ok1 = evalFormula('p ∧ (p → q)', model, 'w1');
      const ok2 = evalFormula('¬p ∧ (p → q)', model, 'w2');
      if (ok1 && ok2) {
        return { ok: true, msg: 'Brillant! 👏 Dilluns plou i portes paraigua (promesa complerta), i Dimarts fa sol (promesa intacta). Ja tens tota la base per entrar a la Lògica Modal!' };
      }
      if (!evalFormula('p', model, 'w1')) return { ok: false, msg: 'Si 📅 Dilluns no plou, la promesa tampoc no es trenca (✓)! Però aquí volem el cas de pluja: torna a posar 🌧️ Plou: SÍ i agafa el paraigua (☂️ SÍ).' };
      if (!ok1) return { ok: false, msg: 'Revisa 📅 Dilluns: volem que hi plogui (🌧️ SÍ) i portis el paraigua (☂️ SÍ)!' };
      return { ok: false, msg: 'Revisa 📅 Dimarts: posa-hi sol (🌧️ Plou: NO)!' };
    }
  },
  {
    id: 'm3',
    number: 3,
    title: 'Les Portes del que Pot Passar',
    subtitle: 'Què són els "Mons Possibles"? Situacions alternatives!',
    icon: '🚪',
    xp: 90,
    badgeUnlock: 'first_jump',
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Aquí comença la Lògica Modal! Quan diem "Ara fa sol, però aquesta tarda PODRIA ploure", estem imaginant escenaris possibles!',
    storyHtml: `
      <p>A la vida real no només parlem del que passa ara, sinó del que <strong>pot passar</strong> o del que <strong>passarà segur</strong>.</p>
      <p>Amb només 18 anys, el jove lògic <strong>Saul Kripke</strong> va tenir una idea genial per dibuixar-ho: representar cada situació com una <strong>targeta d'escenari</strong> (ell en va dir <em>"món possible"</em>: <code>w₁</code>, <code>w₂</code>...) i unir-les amb <strong>fletxes</strong>:</p>
      <div class="rule-box cyan-box">
        Una fletxa de <strong>🏠 Ara (w₁) → 🚪 Tarda A (w₂)</strong> vol dir:<br>
        <em>"Des de la nostra situació actual, l'escenari Tarda A és una possibilitat oberta que pot passar!"</em>
      </div>
    `,
    goalText: 'Ara mateix fa sol (☀️ a Ara w₁), però aquesta tarda podria ploure (🌧️ a Tarda A w₂). Connecta la fletxa des d\'Ara cap a Tarda A!',
    formulaFocus: '◇p',
    targetWorlds: ['w1'],
    activeProps: ['p'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 215, y: 190, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 505, y: 190, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: []
    },
    getSteps(model) {
      const hasArrow = model.edges.some(e => e.from === 'w1' && e.to === 'w2');
      const w1Rain = Boolean(model.worlds.find(w => w.id === 'w1')?.props?.p);
      const w2Rain = Boolean(model.worlds.find(w => w.id === 'w2')?.props?.p);
      return [
        { label: '1. Obre el camí d\'Ara cap a Tarda A (toca el botó ràpid "➕ 🏠 → 🚪" de sota o usa 🔗 Camí)', done: hasArrow },
        { label: '2. Mantingues "🌧️ Plou: SÍ" a l\'escenari 🚪 Tarda A', done: w2Rain },
        { label: '3. Mantingues "🌧️ Plou: NO" a 🏠 Ara (ara no plou, però podria ploure!)', done: !w1Rain }
      ];
    },
    hint: 'A la caixa de "🎛️ Comandaments Ràpids" de sota el dibuix, toca el botó amb punts "+ 🏠 → 🚪" per obrir la fletxa d\'Ara cap a Tarda A!',
    checkWin(model, evalFormula) {
      const hasArrow = model.edges.some(e => e.from === 'w1' && e.to === 'w2');
      if (evalFormula('p', model, 'w1')) return { ok: false, msg: 'A 🏠 Ara (w₁) hi has posat pluja! Torna-hi a posar 🌧️ Plou: NO: volem veure que pot ploure després encara que ara no plogui.' };
      if (hasArrow && evalFormula('p', model, 'w2')) {
        return { ok: true, msg: 'Porta oberta! 🚪 Tot i que ARA fa sol (☀️), com que hi ha un camí possible cap a una tarda amb pluja (🌧️), ja és veritat que "És possible que plogui" (◇p)!' };
      }
      return { ok: false, msg: 'Connecta la fletxa que va de 🏠 Ara (w₁) cap a 🚪 Tarda A (w₂) i assegura\'t que a Tarda A hi plogui!' };
    }
  },
  {
    id: 'm4',
    number: 4,
    title: 'El Diamant ◇ ("Pot passar que...")',
    subtitle: 'Operador de Possibilitat: n\'hi ha prou amb UN escenari!',
    icon: '💎',
    xp: 100,
    badgeUnlock: 'diamond_radar',
    image: 'assets/img/modal-gadgets.jpg',
    kripQuote: 'El símbol ◇ (Diamant) vol dir "ÉS POSSIBLE". Només necessita que hi hagi ALMENYS UNA porta oberta on allò passi!',
    storyHtml: `
      <p>Imagina que mires la previsió per a aquesta tarda i hi ha dos escenaris possibles (<strong>Tarda A</strong> i <strong>Tarda B</strong>):</p>
      <div class="rule-box cyan-box">
        <strong>Regla del Diamant (<code>◇p</code>):</strong><br>
        <code>◇p</code> (<em>"És possible que plogui"</em>) és <strong>CERT</strong> des d'<strong>🏠 Ara</strong> si <strong>ALMENYS UNA</strong> fletxa que surt d'Ara arriba a un escenari on plou (🌧️)!
      </div>
      <p>Fixa't com d'intuïtiu és combinar-ho: <strong><code>¬p ∧ ◇p ∧ ◇r</code></strong> vol dir: <em>"Ara mateix NO plou (<code>¬p</code>), però aquesta tarda és possible que plogui (<code>◇p</code>) i també és possible que fem festa (<code>◇r</code>)!"</em></p>
    `,
    goalText: 'Configura la situació perquè des de 🏠 Ara (w₁) sigui veritat que ara NO plou (¬p), però sigui possible la pluja (◇p) i possible la festa (◇r):',
    formulaFocus: '¬p ∧ ◇p ∧ ◇r',
    targetWorlds: ['w1'],
    activeProps: ['p', 'r'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 175, y: 195, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 465, y: 110, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 485, y: 280, skin: 2, props: { p: true, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. A 🏠 Ara (w₁), fes que faci sol: posa 🌧️ Plou en NO (¬p)', done: evalFormula('¬p', model, 'w1') },
        { label: '2. Fes que algun camí des d\'Ara porti a un escenari amb pluja 🌧️ (◇p)', done: evalFormula('◇p', model, 'w1') },
        { label: '3. Fes que algun camí des d\'Ara porti a un escenari amb festa 🎉 (◇r)', done: evalFormula('◇r', model, 'w1') }
      ];
    },
    hint: '1) Posa 🌧️ Plou: NO a 🏠 Ara. 2) Obre la fletxa d\'Ara cap a 🚪 Tarda B (que ja té pluja i festa), o bé activa pluja i festa a Tarda A!',
    checkWin(model, evalFormula) {
      if (evalFormula('¬p ∧ ◇p ∧ ◇r', model, 'w1')) {
        return { ok: true, msg: 'Clavat! 💎 Ara mateix fa sol, però entre els escenaris possibles de la tarda tant pot ploure com podem tenir festa!' };
      }
      if (evalFormula('p', model, 'w1')) return { ok: false, msg: 'A 🏠 Ara encara plou! Posa 🌧️ Plou: NO a Ara.' };
      if (!evalFormula('◇p', model, 'w1')) return { ok: false, msg: 'Cap camí des d\'Ara porta a pluja (falta ◇p)!' };
      return { ok: false, msg: 'Cap camí des d\'Ara porta a festa (falta ◇r)!' };
    }
  },
  {
    id: 'm5',
    number: 5,
    title: 'El Quadrat □ ("Passi el que passi!")',
    subtitle: 'Operador de Necessitat: quan una cosa és 100% segura',
    icon: '🛡️',
    xp: 110,
    badgeUnlock: 'cube_shield',
    image: 'assets/img/modal-gadgets.jpg',
    kripQuote: 'Ja saps què és ◇ ("pot passar"). I com diem "SEGUR AL 100% que passarà, passi el que passi"? Amb el Quadrat □!',
    storyHtml: `
      <p>Compara tots dos símbols amb l'exemple del temps:</p>
      <ul class="story-list">
        <li><strong><code>◇p</code> (Possible):</strong> Plou en <em>algun</em> escenari possible.</li>
        <li><strong><code>□p</code> (Necessari / Segur):</strong> Plou a <strong>TOTS</strong> els escenaris possibles connectats des d'aquí, sense excepció!</li>
      </ul>
      <div class="rule-box gold-box">
        <strong>Nota curiosa (0 camins):</strong> Si una targeta és un "final tancat" d'on no surt cap fletxa, no hi ha cap escenari posterior que contradigui <code>□p</code>, així que en lògica <code>□p</code> es dóna per <strong>CERT</strong> (igual que una promesa quan no plou!).
      </div>
    `,
    goalText: 'Fes que des de 🏠 Ara (w₁) aquesta tarda plogui SEGUR a tots els escenaris (□p), que sigui POSSIBLE que portis paraigua (◇q), però que NO sigui segur que el portis a tots (¬□q):',
    formulaFocus: '□p ∧ ◇q ∧ ¬□q',
    targetWorlds: ['w1'],
    activeProps: ['p', 'q'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 175, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 465, y: 110, skin: 1, props: { p: true, q: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 465, y: 280, skin: 4, props: { p: false, q: true, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. Pluja segura (□p): a TOTS els escenaris on apunten les fletxes d\'Ara ha de ploure (🌧️ SÍ)', done: evalFormula('□p', model, 'w1') },
        { label: '2. Paraigua possible (◇q): en ALMENYS UN escenari de la tarda portes paraigua (☂️ SÍ)', done: evalFormula('◇q', model, 'w1') },
        { label: '3. Despistada possible (¬□q): en un dels escenaris de la tarda et deixes el paraigua (☂️ NO)!', done: evalFormula('¬□q', model, 'w1') }
      ];
    },
    hint: 'A 🚪 Tarda B posa 🌧️ Plou: SÍ (així tant a Tarda A com a Tarda B plourà segur!) i posa ☂️ Paraigua: NO a Tarda B (així a Tarda A portes paraigua i a Tarda B te\'l deixes!).',
    checkWin(model, evalFormula) {
      if (evalFormula('□p ∧ ◇q ∧ ¬□q', model, 'w1')) {
        return { ok: true, msg: 'S\'entén de meravella! 🛡️ Passi el que passi aquesta tarda plourà segur (□p), i pot ser que agafis el paraigua o que te\'l deixis (◇q ∧ ¬□q)!' };
      }
      if (!evalFormula('□p', model, 'w1')) return { ok: false, msg: 'Encara hi ha algun escenari de la tarda on no plou (per això falla □p)!' };
      if (!evalFormula('◇q', model, 'w1')) return { ok: false, msg: 'En cap escenari portes paraigua! Activa ☂️ Paraigua: SÍ en un dels dos.' };
      return { ok: false, msg: 'Ara portes paraigua a TOTS els escenaris (□q és cert)! Deixa\'t el paraigua (☂️ NO) en un d\'ells per complir ¬□q.' };
    }
  },
  {
    id: 'm6',
    number: 6,
    title: 'Sempre Queda Esperança (□◇r)',
    subtitle: 'Equivalències mirall i mirar dos passos endavant',
    icon: '🌈',
    xp: 120,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Dir "És impossible que plogui" (¬◇p) és idèntic a dir "Segur que NO plourà" (□¬p)! I si ajuntem □ i ◇ podem mirar avui i demà!',
    storyHtml: `
      <p>Llegeix la combinació <strong><code>□◇r</code></strong> de manera natural d'esquerra a dreta:</p>
      <div class="rule-box purple-box">
        <strong><code>□◇r</code> des d'🏠 Avui:</strong><br>
        <em>"Passi el que passi aquesta tarda (<strong>□</strong>, tant si anem a Tarda A com a Tarda B), des d'allà encara tindrem una porta oberta per fer la <strong>🎉 Festa demà (◇r)</strong>!"</em>
      </div>
      <p>Mira el mapa: si aquesta tarda passem per <strong>Tarda A</strong>, tenim camí cap a la festa de <strong>Demà</strong>. Però si passem per <strong>Tarda B</strong>, el camí està tallat!</p>
    `,
    goalText: 'Obre el camí que falta perquè, passi el que passi aquesta tarda, demà encara puguem arribar a la 🎉 Festa (□◇r):',
    formulaFocus: '□◇r ∧ ◇⊤',
    targetWorlds: ['w1'],
    activeProps: ['r'],
    allowEditPortals: true,
    allowToggleProps: false,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 145, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 365, y: 105, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 365, y: 285, skin: 2, props: { p: false, q: false, r: false } },
        { id: 'w4', name: '🎉 Demà (w₄)', x: 585, y: 195, skin: 4, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' },
        { from: 'w2', to: 'w4' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. Mantingues oberts els camins des d\'Ara cap a aquesta tarda', done: evalFormula('◇⊤', model, 'w1') },
        { label: '2. Obre el camí des de 🚪 Tarda B (w₃) cap a 🎉 Demà (w₄) per garantir □◇r', done: evalFormula('□◇r', model, 'w1') }
      ];
    },
    hint: 'Als Comandaments Ràpids de sota, toca el botó per obrir la fletxa de 🚪 Tarda B (w₃) cap a 🎉 Demà (w₄)!',
    checkWin(model, evalFormula) {
      if (evalFormula('□◇r ∧ ◇⊤', model, 'w1')) {
        return { ok: true, msg: 'Pla B assegurat! 🌈 Tant si avui toca l\'escenari A com el B, sempre hi ha sortida cap a la festa de demà (□◇r)!' };
      }
      if (!evalFormula('◇⊤', model, 'w1')) return { ok: false, msg: 'No tanquis tots els camins que surten d\'Ara!' };
      return { ok: false, msg: 'Connecta 🚪 Tarda B (w₃) amb 🎉 Demà (w₄) perquè cap camí es quedi sense festa!' };
    }
  },
  {
    id: 'm7',
    number: 7,
    title: 'Les Regles dels Camins (Sistemes K i T)',
    subtitle: 'Compta també la situació actual com un escenari?',
    icon: '⚙️',
    xp: 130,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Pensa-hi: si aquesta tarda plourà SEGUR (□p), vol dir que ARA MATEIX al matí ja plou (p)? No pas! Però i si "els mons possibles" també inclouen el món real actual?',
    storyHtml: `
      <p>Aquí rau la diferència entre els grans <strong>Sistemes de Lògica Modal</strong>:</p>
      <ul class="story-list">
        <li><strong>Sistema T (Amb bucle reflexiu ↺):</strong> Si parlem de <em>veritat</em> (<em>"És impossible que falli en cap univers, inclòs el nostre!"</em>), cada targeta té un <strong>bucle cap a si mateixa</strong>. Aleshores <strong><code>□p → p</code> sempre es compleix</strong>!</li>
        <li><strong>Sistema K (Sense bucle obligatori):</strong> Si les fletxes només miren cap a <em>més tard</em> (com del Matí cap a la Tarda), pot ser que a la Tarda plogui segur (<code>□p</code>), mentre que ara al Matí faci sol (<code>¬p</code>)!</li>
      </ul>
    `,
    goalText: 'Demostra que quan Matí (w₁) només mira cap a Tarda (w₂) —sense mirar-se a si mateix!—, la frase □p → p FALLA (és un contramodel!):',
    formulaFocus: '¬(□p → p) ∧ ◇⊤',
    targetWorlds: ['w1'],
    activeProps: ['p'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🌅 Matí (w₁)', x: 230, y: 205, skin: 3, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🌧️ Tarda (w₂)', x: 495, y: 205, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w1' },
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, evalFormula) {
      const noSelfLoop = !model.edges.some(e => e.from === 'w1' && e.to === 'w1');
      return [
        { label: '1. Al 🌅 Matí (w₁), fes que faci sol: posa 🌧️ Plou en NO', done: evalFormula('¬p', model, 'w1') },
        { label: '2. Treu el bucle "✅ 🌅 ↺" del Matí (perquè només miri cap a la Tarda!)', done: noSelfLoop },
        { label: '3. Deixa la fletxa Matí → Tarda amb 🌧️ Plou: SÍ a la Tarda (així □p és CERT!)', done: evalFormula('□p ∧ ◇⊤', model, 'w1') }
      ];
    },
    hint: '1) Posa 🌧️ Plou: NO a 🌅 Matí. 2) Als Comandaments Ràpids de sota, toca el botó verd "✅ 🌅 ↺" per desactivar el bucle del Matí!',
    checkWin(model, evalFormula) {
      const impVal = evalFormula('□p → p', model, 'w1');
      const hasOut = evalFormula('◇⊤', model, 'w1');
      if (!impVal && hasOut) {
        return { ok: true, msg: ' s\'entén a la perfecció! ⚡ Al Matí fa sol (p és FALS), però a l\'únic escenari on apunta (la Tarda) hi plou (□p és CERT). Acabes de construir un contramodel formal!' };
      }
      if (!hasOut) return { ok: false, msg: 'Mantingues oberta la fletxa que va del Matí a la Tarda!' };
      return { ok: false, msg: 'Posa sol al Matí (🌧️ Plou: NO) i desactiva el bucle "✅ 🌅 ↺" del Matí!' };
    }
  },
  {
    id: 'm8',
    number: 8,
    title: 'Detectius i la Festa Sorpresa!',
    subtitle: 'Lògica del Coneixement ( saber vs sospitar ), Normes i Temps',
    icon: '🕵️',
    xp: 150,
    image: 'assets/img/detectives-portals.jpg',
    kripQuote: 'Última missió! En intel·ligència artificial i misteris, □ vol dir "HO SAP SEGUR" i ◇ vol dir "NO HO POT DESCARTAR"!',
    storyHtml: `
      <p>Canviant què representen les fletxes, <code>□</code> i <code>◇</code> serveixen per a molt més:</p>
      <ul class="story-list">
        <li>🕵️ <strong>Coneixement (Epistèmica):</strong> Les fletxes apunten als escenaris que un detectiu veu compatibles amb les seves pistes. <strong><code>□r</code></strong> = <em>"SAP del cert que hi ha festa"</em>; <strong><code>◇r</code></strong> = <em>"No pot descartar que hi hagi festa"</em>.</li>
        <li>⚖️ <strong>Normes (Deòntica):</strong> <code>□</code> = <em>Obligatori</em> · <code>◇</code> = <em>Permès</em>.</li>
        <li>⏳ <strong>Temps (Temporal):</strong> <code>□</code> = <em>Sempre en el futur</em> · <code>◇</code> = <em>Algun dia</em>.</li>
      </ul>
      <div class="rule-box cyan-box">
        <strong>Per què 🏠 Realitat té un bucle fix 🔒?</strong><br>
        Només es pot <strong>saber</strong> una cosa que és certa! Les pistes de l'Astra són bones, així que la realitat sempre és un dels escenaris que no pot descartar. És la regla <code>□r → r</code> de la missió anterior (Sistema T).
      </div>
    `,
    goalText: 'Els amics preparen una 🎉 Festa sorpresa per a l\'Astra! A la Realitat (w₁) SÍ que hi ha festa (r), però configura les dues hipòtesis que l\'Astra té al cap (w₂ i w₃) perquè NO ho pugui descartar (◇r) però encara no ho sàpiga del cert (¬□r):',
    formulaFocus: 'r ∧ ◇r ∧ ¬□r',
    targetWorlds: ['w1'],
    activeProps: ['r'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Realitat (w₁)', x: 195, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '💭 Hipòtesi A (w₂)', x: 480, y: 115, skin: 2, props: { p: false, q: false, r: true } },
        { id: 'w3', name: '💭 Hipòtesi B (w₃)', x: 480, y: 280, skin: 1, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w1', locked: true },
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. A 🏠 Realitat (w₁), activa la festa sorpresa (🎉 Festa = SÍ)', done: evalFormula('r', model, 'w1') },
        { label: '2. Algun escenari que l\'Astra veu possible té 🎉 Festa = SÍ (◇r: no pot descartar la festa!)', done: evalFormula('◇r', model, 'w1') },
        { label: '3. Hi ha festa, però en una hipòtesi de l\'Astra hi ha 🎉 Festa = NO (¬□r: encara és sorpresa, no ho sap segur!)', done: evalFormula('r ∧ ¬□r', model, 'w1') }
      ];
    },
    hint: '1) Posa 🎉 Festa: SÍ a 🏠 Realitat. 2) Posa 🎉 Festa: NO a 💭 Hipòtesi B (deixant SÍ a Hipòtesi A)!',
    checkWin(model, evalFormula) {
      if (evalFormula('r ∧ ◇r ∧ ¬□r', model, 'w1')) {
        return { ok: true, msg: 'SORPRESA MANTINGUDA I CURS COMPLETAT! 🎓🎉 En realitat hi ha festa (r), l\'Astra no la pot descartar (◇r), però com que encara veu possible que sigui un dia normal, no ho sap del cert (¬□r)!' };
      }
      if (!evalFormula('r', model, 'w1')) return { ok: false, msg: 'Activa 🎉 Festa: SÍ a 🏠 Realitat (w₁)!' };
      return { ok: false, msg: 'Hi ha festa a tots els escenaris que l\'Astra veu possibles, així que ja ho sap segur (□r)! Deixa-li una fletxa cap a una hipòtesi amb 🎉 Festa: NO.' };
    }
  }
];

const BUILDER_CHALLENGES = [
  {
    id: 'c1',
    title: '1. Previsió Variable',
    difficulty: 'Iniciació',
    xp: 60,
    desc: 'Fes que des d\'Ara (w₁) es compleixi ¬p ∧ ◇p ∧ ◇q: ara fa sol (¬p), però aquesta tarda és possible que plogui (◇p) i és possible portar paraigua (◇q)!',
    targetWorld: 'w1',
    formula: '¬p ∧ ◇p ∧ ◇q',
    activeProps: ['p', 'q'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 185, y: 195, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 470, y: 115, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 470, y: 275, skin: 2, props: { p: false, q: false, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'c2',
    title: '2. El Final Sense Sortida',
    difficulty: 'Mitjà',
    xp: 80,
    desc: 'Fes que a w₁ sigui CERT □p i alhora FALS ◇p! Pista: què passa quan des de w₁ NO surt cap fletxa cap a cap altre escenari?',
    targetWorld: 'w1',
    formula: '□p ∧ ¬◇p',
    activeProps: ['p'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Final (w₁)', x: 230, y: 195, skin: 3, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Extra (w₂)', x: 480, y: 195, skin: 4, props: { p: true, q: false, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'c3',
    title: '3. Pluja Segura, Paraigua Dubtós',
    difficulty: 'Mitjà',
    xp: 90,
    desc: 'A w₁ ha de ser cert □p ∧ ◇q ∧ ¬□q: a TOTS els escenaris de la tarda plou, en ALGUN portes paraigua, però NO a tots!',
    targetWorld: 'w1',
    formula: '□p ∧ ◇q ∧ ¬□q',
    activeProps: ['p', 'q'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 175, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A (w₂)', x: 465, y: 110, skin: 1, props: { p: false, q: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B (w₃)', x: 465, y: 280, skin: 2, props: { p: false, q: true, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'c4',
    title: '4. La Diferència entre ◇□r i □◇r',
    difficulty: 'Avançat',
    xp: 120,
    desc: 'Fes que des de w₁ sigui CERT ◇(□r ∧ ◇⊤) (pots triar una ruta que et garanteix la festa!), però FALS □◇r (si tries l\'altra ruta, et quedes sense festa)!',
    targetWorld: 'w1',
    formula: '◇(□r ∧ ◇⊤) ∧ ¬□◇r',
    activeProps: ['r'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara (w₁)', x: 145, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Ruta A (w₂)', x: 365, y: 105, skin: 4, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Ruta B (w₃)', x: 365, y: 285, skin: 2, props: { p: false, q: false, r: false } },
        { id: 'w4', name: '🎉 Demà (w₄)', x: 580, y: 105, skin: 3, props: { p: false, q: false, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' },
        { from: 'w2', to: 'w4' },
        { from: 'w3', to: 'w4' }
      ]
    }
  },
  {
    id: 'c5',
    title: '5. Sense Drecera (Contramodel S4)',
    difficulty: 'Expert',
    xp: 140,
    desc: 'Demostra que sense transitivitat □p → □□p pot fallar! Fes que a w₁ es compleixi □p ∧ ¬□□p!',
    targetWorld: 'w1',
    formula: '□p ∧ ¬□□p',
    activeProps: ['p'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Avui (w₁)', x: 155, y: 235, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Demà (w₂)', x: 365, y: 120, skin: 4, props: { p: true, q: false, r: false } },
        { id: 'w3', name: '🚪 Demà passat (w₃)', x: 575, y: 235, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w2', to: 'w3' },
        { from: 'w1', to: 'w3' }
      ]
    }
  }
];

// La resposta correcta és sempre la primera (correct: 0): les opcions es barregen en començar cada partida.
// Mantén les opcions de llargada semblant, perquè la correcta no es delati.
const QUIZ_ROUND_SIZE = 10;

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
    q: 'Quan es trenca la promesa p → q ("Si plou, agafo el paraigua")?',
    options: [
      'Quan plou i no agafes el paraigua.',
      'Quan no plou i no agafes el paraigua.',
      'Quan plou i sí que agafes el paraigua.',
      'Quan no plou i agafes el paraigua igualment.'
    ],
    correct: 0,
    explain: 'p → q només és falsa quan p és cert i q és fals: plou i surts sense paraigua.'
  },
  {
    id: 'q05',
    q: 'Avui no plou i no portes paraigua. Què val p → q ("Si plou, agafo el paraigua")?',
    options: [
      'CERT: la promesa no s\'ha trencat.',
      'FALS: no has agafat el paraigua.',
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
      'CERT: plou a tots els connectats.',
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
    name: '🌅 Matí de Sol → Tarda de Pluja (Falla □p → p)',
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
    showToast(nextRank.icon, 'NOU RANG ASSOLIT!', nextRank.title);
  }
}

function unlockBadge(badgeId) {
  if (!badgeId || state.badges.includes(badgeId)) return;
  state.badges.push(badgeId);
  saveState();
  const badge = BADGES.find(b => b.id === badgeId);
  if (badge) {
    showToast(badge.icon, 'MEDALLA DESBLOQUEJADA!', badge.name);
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
  toastTimer = setTimeout(() => {
    el.classList.add('hidden');
  }, 4200);
}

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
  if (tabId === 'adventure') refreshMissionView();
  if (tabId === 'lab') refreshLabEvaluation();
  if (tabId === 'arena') refreshBuilderEvaluation();
  window.scrollTo(0, 0);
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('brand-home').addEventListener('click', () => switchTab('home'));
document.getElementById('btn-start-adventure').addEventListener('click', () => {
  switchTab('adventure');
  openMission(0);
});
document.getElementById('btn-open-lab').addEventListener('click', () => switchTab('lab'));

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

// ==================== SECCIÓ 2: AVENTURA (6 MISSIONS) ====================
let currentMissionIdx = 0;
let missionGraph = null;

function evalFormulaStr(formulaStr, model, worldId) {
  const ast = parseFormula(formulaStr);
  return evaluateAST(ast, model, worldId);
}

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
  currentMissionIdx = idx;
  loadMission(idx);
  setMissionView('learn');
  window.scrollTo(0, 0);
}

// Mostra una explicació i, si queda fora de la vista, s'hi desplaça
function showMissionTrace(titleHtml, bodyHtml) {
  const box = document.getElementById('mission-trace-box');
  document.getElementById('mission-trace-title').innerHTML = titleHtml;
  document.getElementById('mission-trace-body').innerHTML = bodyHtml;
  box.classList.remove('is-idle');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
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

  const container = document.getElementById('mission-graph-container');
  missionGraph = new MultiverseGraph(container, {
    onChange: () => {
      refreshMissionTruth();
    },
    onSelectWorld: () => {
      refreshMissionTruth();
    }
  });

  document.querySelectorAll('[data-mtool]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      document.querySelectorAll('[data-mtool]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      missionGraph.setTool(btn.dataset.mtool);
    });
  });

  document.getElementById('btn-mission-scan').addEventListener('click', () => {
    const m = MISSIONS[currentMissionIdx];
    const ast = parseFormula(m.formulaFocus);
    const wId = missionGraph.selectedWorldId || missionGraph.model.worlds[0]?.id;
    const trace = explainAtWorld(ast, missionGraph.model, wId);
    sfx.playScan();
    missionGraph.triggerScanAnimation(trace);
    showMissionTrace(trace.title, trace.html);
  });

  document.getElementById('btn-mission-hint').addEventListener('click', () => {
    const m = MISSIONS[currentMissionIdx];
    sfx.playClick();
    showMissionTrace('💡 Pista d\'en Krip', m.hint);
  });

  document.getElementById('btn-mission-reset').addEventListener('click', () => {
    sfx.playClick();
    loadMission(currentMissionIdx);
  });

  document.getElementById('btn-check-mission').addEventListener('click', () => {
    const m = MISSIONS[currentMissionIdx];
    const res = m.checkWin(missionGraph.model, evalFormulaStr);
    const traceBox = document.getElementById('mission-trace-box');

    // Llancem també l'escaneig visual a w1 per reforçar l'aprenentatge
    const ast = parseFormula(m.formulaFocus);
    const trace = explainAtWorld(ast, missionGraph.model, 'w1');
    missionGraph.triggerScanAnimation(trace);

    if (res.ok) {
      sfx.playSuccess();
      launchConfetti(85);
      traceBox.classList.remove('status-err');
      traceBox.classList.add('status-ok');

      if (!state.completedMissions.includes(m.id)) {
        state.completedMissions.push(m.id);
        saveState();
        awardXP(m.xp);
        if (m.badgeUnlock) unlockBadge(m.badgeUnlock);
        if (state.completedMissions.length === MISSIONS.length) {
          unlockBadge('portal_master');
        }
      }
      renderMissionStepper();
      const nextBtn = document.getElementById('btn-next-mission');
      if (currentMissionIdx < MISSIONS.length - 1) {
        nextBtn.classList.remove('hidden');
      } else {
        nextBtn.classList.add('hidden');
      }
      showMissionTrace('🎉 MISSIÓ SUPERADA!', res.msg);
    } else {
      sfx.playError();
      traceBox.classList.remove('status-ok');
      traceBox.classList.add('status-err');
      showMissionTrace('⚡ Encara no és estable...', res.msg);
    }
  });

  document.getElementById('btn-next-mission').addEventListener('click', () => {
    if (currentMissionIdx < MISSIONS.length - 1) {
      sfx.playClick();
      openMission(currentMissionIdx + 1);
    }
  });

  loadMission(0);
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

  // Centra la missió activa a la barra, que al mòbil no hi cap sencera
  const activePill = bar.querySelector('.step-pill.active');
  if (activePill) bar.scrollLeft = activePill.offsetLeft - bar.offsetLeft - Math.max(0, (bar.clientWidth - activePill.offsetWidth) / 2);
}

function loadMission(idx) {
  const m = MISSIONS[idx];
  renderMissionStepper();

  document.getElementById('mission-img').src = m.image;
  document.getElementById('mission-xp-tag').textContent = `+${m.xp} XP`;
  document.getElementById('mission-icon').textContent = m.icon;
  document.getElementById('mission-title').textContent = `${m.number}. ${m.title}`;
  document.getElementById('mission-subtitle').textContent = m.subtitle;
  document.getElementById('mission-krip-quote').textContent = `«${m.kripQuote}»`;
  document.getElementById('mission-story-html').innerHTML = m.storyHtml;
  document.getElementById('mission-goal-text').textContent = m.goalText;

  try {
    const ast = parseFormula(m.formulaFocus);
    document.getElementById('mission-catalan-strip').innerHTML =
      `<details${window.matchMedia('(max-width: 960px)').matches ? '' : ' open'}><summary>🗣️ <strong>Què vol dir <code>${formatAST(ast)}</code> en català?</strong></summary> «${formulaToCatalan(ast)}»</details>`;
  } catch (_) {
    document.getElementById('mission-catalan-strip').textContent = '';
  }

  // Configura permisos d'eines segons la missió
  const portalBtn = document.getElementById('btn-mtool-portal');
  portalBtn.classList.toggle('hidden', !m.allowEditPortals);

  document.querySelectorAll('[data-mtool]').forEach(b => {
    b.classList.toggle('active', b.dataset.mtool === 'interact');
  });

  missionGraph.setTool('interact');
  missionGraph.setOptions({
    activeProps: m.activeProps,
    allowEditPortals: m.allowEditPortals,
    allowToggleProps: m.allowToggleProps,
    targetWorlds: m.targetWorlds || ['w1']
  });
  missionGraph.selectedWorldId = 'w1';
  missionGraph.setModel(m.initialModel);

  const traceBox = document.getElementById('mission-trace-box');
  traceBox.classList.remove('status-ok', 'status-err');
  traceBox.classList.add('is-idle');
  document.getElementById('mission-trace-title').innerHTML = `Fórmula objectiu: <code>${m.formulaFocus}</code>`;
  document.getElementById('mission-trace-body').innerHTML =
    'Completa els passos marcats a dalt fins que es posin en ✅ i prem <strong>✅ Comprova la Resposta!</strong>';
  document.getElementById('btn-next-mission').classList.add('hidden');

  refreshMissionTruth();
}

function renderQuickControls(containerEl, graphInstance, { allowToggleProps, allowEditPortals, activeProps }) {
  if (!containerEl || !graphInstance) return;
  const worlds = graphInstance.model.worlds;
  let html = '<div class="qc-title">🎛️ Comandaments Ràpids (un sol toc):</div><div class="qc-rows">';

  if (allowToggleProps) {
    html += '<div class="qc-group">';
    worlds.forEach(w => {
      html += `<div class="qc-world-strip"><span class="qc-wname">${w.name}:</span>`;
      activeProps.forEach(pName => {
        const meta = PROP_META[pName];
        const isOn = Boolean(w.props?.[pName]);
        html += `<button class="qc-btn ${isOn ? 'is-on' : 'is-off'}" data-qc-prop="${pName}" data-qc-world="${w.id}">
          ${meta.emoji} ${meta.label.split(' ')[0]}: <strong>${isOn ? 'SÍ' : 'NO'}</strong>
        </button>`;
      });
      html += '</div>';
    });
    html += '</div>';
  }

  if (allowEditPortals && worlds.length >= 1) {
    html += '<div class="qc-group qc-portals-group"><span class="qc-wname">🔗 Camins:</span>';
    for (const a of worlds) {
      for (const b of worlds) {
        if (a.id === b.id && worlds.length > 2 && !graphInstance.model.edges.some(e => e.from === a.id && e.to === b.id)) {
          continue;
        }
        const edge = graphInstance.model.edges.find(e => e.from === a.id && e.to === b.id);
        const exists = Boolean(edge);
        const locked = Boolean(edge?.locked);
        const cleanName = (nm) => nm.replace(/\s*\(w[₀-₉0-9]+\)/, '');
        const shortA = cleanName(a.name);
        const shortB = cleanName(b.name);
        const label = a.id === b.id ? `${shortA} ↺` : `${shortA} → ${shortB}`;
        html += `<button class="qc-portal-btn ${exists ? 'is-on' : 'is-off'}" data-qc-from="${a.id}" data-qc-to="${b.id}"${locked ? ' disabled title="Aquest camí és fix en aquesta missió"' : ''}>
          ${locked ? '🔒' : exists ? '✅' : '➕'} ${label}
        </button>`;
      }
    }
    html += '</div>';
  }

  html += '</div>';
  containerEl.innerHTML = html;

  containerEl.querySelectorAll('[data-qc-prop]').forEach(btn => {
    btn.addEventListener('click', () => {
      const w = graphInstance.model.worlds.find(item => item.id === btn.dataset.qcWorld);
      const p = btn.dataset.qcProp;
      if (!w) return;
      w.props[p] = !w.props[p];
      sfx.playToggle(w.props[p]);
      graphInstance.clearScan();
      graphInstance.options.onChange(graphInstance.model);
    });
  });

  containerEl.querySelectorAll('[data-qc-from]').forEach(btn => {
    btn.addEventListener('click', () => {
      graphInstance.togglePortal(btn.dataset.qcFrom, btn.dataset.qcTo);
    });
  });
}

function refreshMissionTruth() {
  const m = MISSIONS[currentMissionIdx];
  missionGraph.setTruthMap(evaluateAllWorlds(parseFormula(m.formulaFocus), missionGraph.model));

  // Actualitza la llista de passos en viu (✅ / ⬜)
  const checklistEl = document.getElementById('mission-checklist');
  if (checklistEl && typeof m.getSteps === 'function') {
    const steps = m.getSteps(missionGraph.model, evalFormulaStr);
    const allDone = steps.every(s => s.done);
    checklistEl.innerHTML = steps.map(s => `
      <div class="chk-item ${s.done ? 'is-done' : ''}">
        <span class="chk-icon">${s.done ? '✅' : '⬜'}</span>
        <span>${s.label}</span>
      </div>
    `).join('') + (allDone
      ? '<div class="chk-ready-banner">🌟 Ho tens tot complert! Prem <strong>✅ Comprova la Resposta!</strong> a sota!</div>'
      : '');
    document.getElementById('btn-check-mission').classList.toggle('pulse-ready', allDone);
  }

  renderQuickControls(
    document.getElementById('mission-quick-controls'),
    missionGraph,
    {
      allowToggleProps: m.allowToggleProps,
      allowEditPortals: m.allowEditPortals,
      activeProps: m.activeProps
    }
  );
}

function refreshMissionView() {
  renderMissionStepper();
  refreshMissionTruth();
}

// ==================== SECCIÓ 3: LABORATORI DEL MULTIVERS ====================
let labGraph = null;
let currentLabAST = null;

function initLabSection() {
  const container = document.getElementById('lab-graph-container');
  labGraph = new MultiverseGraph(container, {
    height: 420,
    activeProps: ['p', 'q', 'r'],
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
      x: 150 + ((nextNum * 135) % 430),
      y: 110 + ((nextNum * 95) % 210),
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

  try {
    currentLabAST = parseFormula(inputStr);
    errEl.classList.add('hidden');

    document.getElementById('lab-catalan-translation').innerHTML =
      `🗣️ <strong>En català planer:</strong> «${formulaToCatalan(currentLabAST)}»`;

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
    { key: 's5', name: 'Universal (S5)', desc: 'Connecta tots els escenaris amb tots', ok: props.reflexive && props.symmetric && props.transitive && labGraph.model.edges.length === labGraph.model.worlds.length ** 2 }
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
let builderGraph = null;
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

  // 1) Constructor de Mons
  builderGraph = new MultiverseGraph(document.getElementById('builder-graph-container'), {
    onChange: () => refreshBuilderEvaluation(),
    onSelectWorld: () => refreshBuilderEvaluation()
  });

  document.querySelectorAll('[data-btool]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      document.querySelectorAll('[data-btool]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      builderGraph.setTool(btn.dataset.btool);
    });
  });

  document.getElementById('btn-builder-scan').addEventListener('click', () => {
    const ch = BUILDER_CHALLENGES[currentBuilderIdx];
    const ast = parseFormula(ch.formula);
    const trace = explainAtWorld(ast, builderGraph.model, ch.targetWorld);
    sfx.playScan();
    builderGraph.triggerScanAnimation(trace);
    document.getElementById('builder-feedback').innerHTML = `<strong>${trace.title}</strong> — ${trace.html}`;
  });

  document.getElementById('btn-builder-reset').addEventListener('click', () => {
    sfx.playClick();
    loadBuilderChallenge(currentBuilderIdx);
  });

  document.getElementById('btn-builder-verify').addEventListener('click', () => {
    const ch = BUILDER_CHALLENGES[currentBuilderIdx];
    const ast = parseFormula(ch.formula);
    const trace = explainAtWorld(ast, builderGraph.model, ch.targetWorld);
    builderGraph.triggerScanAnimation(trace);
    const fb = document.getElementById('builder-feedback');

    if (trace.result) {
      sfx.playSuccess();
      launchConfetti(80);
      fb.className = 'trace-box compact status-ok';
      fb.innerHTML = `🎉 <strong>Repte superat!</strong> A <strong>${ch.targetWorld}</strong> la fórmula <code>${formatAST(ast)}</code> és CERTA! ${trace.html}`;

      if (!state.completedBuilders.includes(ch.id)) {
        state.completedBuilders.push(ch.id);
        saveState();
        awardXP(ch.xp);
        if (state.completedBuilders.length >= 3) {
          unlockBadge('architect');
        }
      }
      renderBuilderPicker();
    } else {
      sfx.playError();
      fb.className = 'trace-box compact status-err';
      fb.innerHTML = `⚡ <strong>Encara falla a ${ch.targetWorld}:</strong> ${trace.html}`;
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
        <span>${c.title}</span>
      </button>
    `;
  }).join('');

  bar.querySelectorAll('[data-bidx]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentBuilderIdx = Number(btn.dataset.bidx);
      sfx.playClick();
      loadBuilderChallenge(currentBuilderIdx);
    });
  });
}

function loadBuilderChallenge(idx) {
  const ch = BUILDER_CHALLENGES[idx];
  renderBuilderPicker();
  document.getElementById('builder-diff').textContent = `${ch.difficulty} · +${ch.xp} XP`;
  document.getElementById('builder-title').textContent = ch.title;
  document.getElementById('builder-desc').textContent = ch.desc;
  document.getElementById('builder-target-world').textContent = ch.targetWorld;
  document.getElementById('builder-formula').textContent = ch.formula;

  builderGraph.setTool('interact');
  document.querySelectorAll('[data-btool]').forEach(b => {
    b.classList.toggle('active', b.dataset.btool === 'interact');
  });
  builderGraph.setOptions({
    activeProps: ch.activeProps,
    targetWorlds: [ch.targetWorld]
  });
  builderGraph.selectedWorldId = ch.targetWorld;
  builderGraph.setModel(ch.initialModel);

  const fb = document.getElementById('builder-feedback');
  fb.className = 'trace-box compact';
  fb.innerHTML = 'Modifica els interruptors o els portals i prem <strong>🚀 Verifica el Multivers!</strong>';
  refreshBuilderEvaluation();
}

function refreshBuilderEvaluation() {
  if (!builderGraph) return;
  const ch = BUILDER_CHALLENGES[currentBuilderIdx];
  const ast = parseFormula(ch.formula);
  builderGraph.setTruthMap(evaluateAllWorlds(ast, builderGraph.model));
  renderQuickControls(
    document.getElementById('builder-quick-controls'),
    builderGraph,
    {
      allowToggleProps: true,
      allowEditPortals: true,
      activeProps: ch.activeProps
    }
  );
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

  document.getElementById('btn-start-timed-quiz').addEventListener('click', () => startQuiz(true));
  document.getElementById('btn-start-zen-quiz').addEventListener('click', () => startQuiz(false));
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

function startQuiz(timed) {
  sfx.playClick();
  clearInterval(quizState.timerId);
  quizState = {
    timed,
    timeLeft: 60,
    timerId: null,
    deck: shuffle(QUIZ_BANK).slice(0, QUIZ_ROUND_SIZE).map(shuffleOptions),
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
    document.getElementById('quiz-timer').textContent = 'Zen ∞';
    timerBar.style.width = '100%';
  }

  updateQuizHUD();
  renderQuizQuestion();
}

function updateQuizHUD() {
  document.getElementById('quiz-score').textContent = quizState.score;
  const mult = Math.min(4, 1 + Math.floor(quizState.combo / 2));
  document.getElementById('quiz-combo').textContent = `🔥 Combo x${mult} (${quizState.combo})`;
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
    expBox.innerHTML = `<strong>✅ Exacte! (+${gained} pts)</strong> — ${item.explain}`;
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
      why: !zeroP ? 'Fa sol! Com que p és fals, ¬p és CERT!' : 'Està plovent! Com que p és cert, ¬p és FALS.'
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
      name: 'Promesa ("Si plou, agafo el paraigua")',
      val: !zeroP || zeroQ,
      why: zeroP && !zeroQ
        ? 'Promesa TRENCADA! Plou i has sortit sense paraigua (acabes xop)!'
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
