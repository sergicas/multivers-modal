// Motor complet de Lògica Modal (Semàntica de Kripke)
// Analitzador sintàctic (Parser), avaluador de mons possibles, explicador pas a pas i propietats dels marcs

export const PROP_META = {
  p: { symbol: 'p', emoji: '🌧️', offEmoji: '☀️', label: 'Plou', short: '🌧️ p', color: '#bae6fd', border: '#0284c7' },
  q: { symbol: 'q', emoji: '☂️', offEmoji: '', label: 'Paraigua', short: '☂️ q', color: '#fde047', border: '#ca8a04' },
  r: { symbol: 'r', emoji: '🎉', offEmoji: '', label: 'Festa', short: '🎉 r', color: '#fbcfe8', border: '#db2777' }
};

// Tokenitzador tolerant amb teclat i símbols Unicode
export function tokenize(input) {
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
export function parseFormula(input) {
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

export function formatAST(ast, parentPrec = 0) {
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

export function getAccessibleWorlds(model, worldId) {
  const targetIds = model.edges
    .filter(e => e.from === worldId)
    .map(e => e.to);
  const uniqueIds = [...new Set(targetIds)];
  return uniqueIds
    .map(id => model.worlds.find(w => w.id === id))
    .filter(Boolean);
}

export function evaluateAST(ast, model, worldId) {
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

export function evaluateAllWorlds(ast, model) {
  const results = {};
  for (const w of model.worlds) {
    results[w.id] = evaluateAST(ast, model, w.id);
  }
  return results;
}

// Tradueix qualsevol fórmula modal (AST) a una frase en català.
// "que" diu si la frase va darrere d'un «és possible que» o d'una negació: aleshores vol subjuntiu («que plogui»).
export function formulaToCatalan(ast, que = false) {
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

// Desglossa l'avaluació d'una fórmula de les peces més petites fins al total, també dins de □ i ◇
export function breakdownSubformulas(ast, model, worldId) {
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
export function explainAtWorld(ast, model, worldId) {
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
export function checkFrameProperties(model) {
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
  if (euclidean && !(reflexive && symmetric && transitive)) systems.push('K5');
  if (reflexive && symmetric) systems.push('B');
  if (reflexive && transitive) systems.push('S4');
  if (reflexive && symmetric && transitive) systems.push('S5');

  return { reflexive, serial, symmetric, transitive, euclidean, systems };
}

// Aplica automàticament una regla de fletxes al dibuix i retorna quantes fletxes s'han afegit
export function enforceFrameProperty(model, prop) {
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
