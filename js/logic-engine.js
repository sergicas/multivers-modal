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

// Tradueix qualsevol fórmula modal (AST) a una frase entenedora en català planer per a principiants
export function formulaToCatalan(ast, depth = 0) {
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
export function breakdownSubformulas(ast, model, worldId) {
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

// Explicació per a nens: separa la fórmula en peces i diu, en paraules, si cadascuna es compleix i per què.
// Retorna null si hi ha alguna peça que no sap explicar amb paraules senzilles.
export function explainInWords(ast, model, worldId) {
  const nameOf = (id) => model.worlds.find(w => w.id === id)?.name || id;
  const here = nameOf(worldId);
  const NOT = (sub) => ({ type: 'NOT', sub });

  // Peces que s'han de complir totes: A ∧ B, i també ¬(A → B), que és A ∧ ¬B
  const split = (node) => {
    if (node.type === 'AND') return [...split(node.left), ...split(node.right)];
    if (node.type === 'NOT' && node.sub.type === 'IMP') return [...split(node.sub.left), ...split(NOT(node.sub.right))];
    return [node];
  };

  // Què passa de veritat a una targeta: "plou", "no hi ha festa"...
  const PHRASES = {
    p: ['plou 🌧️', 'no plou ☀️'],
    q: ['portes paraigua ☂️', 'no portes paraigua'],
    r: ['hi ha festa 🎉', 'no hi ha festa']
  };
  const WANTED = {
    p: ['que plogui', 'que no plogui'],
    q: ['que portis paraigua', 'que no portis paraigua'],
    r: ['que hi hagi festa', 'que no hi hagi festa']
  };
  const list = (names) => {
    const bold = names.map(n => `<strong>${n}</strong>`);
    return bold.length < 2 ? bold.join('') : `${bold.slice(0, -1).join(', ')} i ${bold[bold.length - 1]}`;
  };
  const phrase = (node, isTrue) => {
    if (node.type === 'NOT') return phrase(node.sub, !isTrue);
    if (node.type === 'PROP') return PHRASES[node.name][isTrue ? 0 : 1];
    if (node.type === 'DIA' && node.sub.type === 'PROP') {
      return `${isTrue ? 'surt una fletxa' : 'no surt cap fletxa'} cap a una targeta on ${PHRASES[node.sub.name][0]}`;
    }
    if (node.type === 'BOX' && node.sub.type === 'PROP') {
      return isTrue ? `és segur que després ${PHRASES[node.sub.name][0]}` : `no és segur ${WANTED[node.sub.name][0]} després`;
    }
    // □r ∧ ◇⊤: hi ha sortida i totes les sortides porten a la festa
    if (formatAST(node) === '□r ∧ ◇⊤') return isTrue ? 's\'arriba segur a la festa 🎉' : 'no s\'arriba segur a la festa';
    return null;
  };

  const modal = (node, negated) => {
    const targets = getAccessibleWorlds(model, worldId);
    const yes = targets.filter(t => evaluateAST(node.sub, model, t.id)).map(t => t.name);
    const no = targets.filter(t => !evaluateAST(node.sub, model, t.id)).map(t => t.name);
    const good = phrase(node.sub, true);
    const bad = phrase(node.sub, false);
    if (!good) return null;
    // Quan volem que una cosa NO pugui passar o NO sigui segura, i ho és, cal dir-ho clarament
    const unwanted = (what) => (negated ? ` Però volem que <strong>no ${what}</strong>!` : '');
    if (node.type === 'DIA') {
      if (targets.length === 0) return `De <strong>${here}</strong> no surt cap fletxa. Per això res no «pot passar».`;
      return yes.length > 0
        ? `Una fletxa porta a <strong>${yes[0]}</strong>, on ${good}. Amb una n'hi ha prou: <strong>pot passar</strong>.${unwanted('pugui passar')}`
        : `${no.length > 1 ? 'Les fletxes porten' : 'La fletxa porta'} a ${list(no)}, on ${bad}. Per tant, <strong>no pot passar</strong>.`;
    }
    if (targets.length === 0) return `De <strong>${here}</strong> no surt cap fletxa. Cap targeta falla, i per això compta com a <strong>segur</strong>.${unwanted('sigui segur')}`;
    if (node.sub.type === 'DIA') {
      const goal = `cap a una targeta on ${phrase(node.sub.sub, true)}`;
      return no.length === 0
        ? `De ${list(yes)} surt una fletxa ${goal}. <strong>Segur que podràs!</strong>${unwanted('sigui segur')}`
        : `De ${list(no)} no surt cap fletxa ${goal}. Per tant, <strong>no és segur</strong> que puguis.`;
    }
    return no.length === 0
      ? `A totes les targetes on van les fletxes (${list(yes)}) ${good}. Per tant, és <strong>segur</strong>.${unwanted('sigui segur')}`
      : `A ${list(no)} ${bad}. Per tant, <strong>no és segur</strong>.`;
  };

  const parts = [];
  for (const node of split(ast)) {
    const ok = evaluateAST(node, model, worldId);
    let text = null;
    const inner = node.type === 'NOT' ? node.sub : node;
    if (inner.type === 'PROP') {
      text = `A <strong>${here}</strong> ${phrase(inner, evaluateAST(inner, model, worldId))}.`
        + (ok ? '' : ` Volem ${WANTED[inner.name][node === inner ? 0 : 1]}.`);
    } else if (node.type === 'DIA' && node.sub.type === 'TOP') {
      if (ok) continue; // condició tècnica: només cal parlar-ne quan falla
      text = `De <strong>${here}</strong> no surt cap fletxa. En cal alguna!`;
    } else if (inner.type === 'DIA' || inner.type === 'BOX') {
      text = modal(inner, node !== inner);
    } else if (node.type === 'IMP') {
      const ifTrue = evaluateAST(node.left, model, worldId);
      const [a, b] = [phrase(node.left, ifTrue), phrase(node.right, evaluateAST(node.right, model, worldId))];
      if (a && b) {
        text = !ifTrue ? `A <strong>${here}</strong> ${a}. La promesa no s'ha trencat.`
          : ok ? `A <strong>${here}</strong> ${a} i ${b}. Promesa complerta!`
            : `A <strong>${here}</strong> ${a} però ${b}. Promesa trencada!`;
      }
    }
    if (!text) return null;
    parts.push({ ok, text });
  }
  return parts;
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
  if (reflexive && symmetric) systems.push('B');
  if (reflexive && transitive) systems.push('S4');
  if (reflexive && symmetric && transitive) systems.push('S5');

  return { reflexive, serial, symmetric, transitive, euclidean, systems };
}

// Aplica automàticament una llei física de portals al multivers i retorna quants portals s'han afegit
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
  } else if (prop === 's5') {
    for (const a of ids) {
      for (const b of ids) {
        addEdge(a, b);
      }
    }
  }

  return added;
}
