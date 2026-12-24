// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Hi ha festa
// Cada "món possible" és una targeta, i cada fletxa porta a una cosa que pot passar.

export const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

export const BADGES = [
  { id: 'zero_hero', icon: '🌱', name: 'Des de Zero!', desc: 'Fas servir bé les paraules NO, I, O.' },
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
// - primer la situació i les paraules; els símbols, després;
// - els noms tècnics, només dins de "Per a curiosos".
const curious = (html) => `<details class="curious-box"><summary>🔎 Per a curiosos</summary><p>${html}</p></details>`;

export const MISSIONS = [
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
      <div class="rule-box cyan-box">
        <strong>Una lletra per anar de pressa</strong><br>
        En lloc d'escriure «Plou», escriurem <code>p</code>.
      </div>
      ${curious('Una frase que pot ser certa o falsa es diu <strong>proposició</strong>.')}
    `,
    goalText: 'Fes que la frase «Plou» sigui certa.',
    plain: 'Plou.',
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
        { label: 'A 🏠 Avui, posa 🌧️ Plou en SÍ', done: pOn }
      ];
    },
    hint: 'Toca el botó «🌧️ Plou: NO». Canviarà a SÍ.',
    checkWin(model, evalFormula) {
      if (evalFormula('p', model, 'w1')) {
        return { ok: true, msg: 'Molt bé! Ara plou 🌧️. Per això la frase «Plou» és certa ✓.' };
      }
      return { ok: false, msg: 'Encara no plou ☀️. Toca «🌧️ Plou: NO» per canviar-ho.' };
    }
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
      <div class="rule-box gold-box">
        <strong>Cada paraula té un dibuix</strong><br>
        NO és <code>¬</code> &nbsp;·&nbsp; I és <code>∧</code> &nbsp;·&nbsp; O és <code>∨</code>
      </div>
      ${curious('També posem lletra al paraigua (<code>q</code>) i a la festa (<code>r</code>). Així, <code>¬p ∧ r</code> es llegeix «No plou i hi ha festa».')}
    `,
    goalText: 'Prepara la festa: que no plogui, que no portis paraigua i que hi hagi festa.',
    plain: 'No plou, i no portes paraigua, i hi ha festa.',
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
        { label: 'Que no plogui: 🌧️ Plou en NO', done: !props.p },
        { label: 'Sense paraigua: ☂️ Paraigua en NO', done: !props.q },
        { label: 'Amb festa: 🎉 Festa en SÍ', done: Boolean(props.r) }
      ];
    },
    hint: 'Has de canviar els tres botons: 🌧️ NO, ☂️ NO i 🎉 SÍ.',
    checkWin(model, evalFormula) {
      if (evalFormula('¬p ∧ ¬q ∧ r', model, 'w1')) {
        return { ok: true, msg: 'Quina festa! 🎉 Volíem tres coses unides amb la paraula I, i passen totes tres.' };
      }
      if (!evalFormula('¬p', model, 'w1')) return { ok: false, msg: 'Encara plou! Posa 🌧️ Plou en NO.' };
      if (!evalFormula('¬q', model, 'w1')) return { ok: false, msg: 'Encara portes el paraigua. Posa ☂️ Paraigua en NO.' };
      return { ok: false, msg: 'Falta la festa! Posa 🎉 Festa en SÍ.' };
    }
  },
  {
    id: 'm2',
    number: 2,
    title: 'La promesa del paraigua',
    subtitle: 'Si plou, agafo el paraigua',
    icon: '☂️',
    xp: 80,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Una promesa es pot complir o es pot trencar. Saps quan es trenca aquesta?',
    storyHtml: `
      <p>Fas una promesa: <strong>«Si plou, agafaré el paraigua»</strong>.</p>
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
      ${curious('«Si plou, agafo el paraigua» s\'escriu <code>p → q</code>. Aquest signe <code>→</code> vol dir «si… aleshores…». No és com les fletxes entre targetes que veuràs a la missió 3.')}
    `,
    goalText: 'Dilluns i dimarts has trencat la promesa. Arregla cada dia d\'una manera diferent.',
    plain: 'Si plou, portes paraigua.',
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
        { label: '📅 Dilluns plou: agafa el paraigua (☂️ SÍ)', done: evalFormula('p ∧ q', model, 'w1') },
        { label: '📅 Dimarts: fes que no plogui (🌧️ NO)', done: evalFormula('¬p', model, 'w2') }
      ];
    },
    hint: 'A 📅 Dilluns, posa ☂️ Paraigua en SÍ. A 📅 Dimarts, posa 🌧️ Plou en NO.',
    checkWin(model, evalFormula) {
      const ok1 = evalFormula('p ∧ (p → q)', model, 'w1');
      const ok2 = evalFormula('¬p ∧ (p → q)', model, 'w2');
      if (ok1 && ok2) {
        return { ok: true, msg: 'Perfecte! 👏 Dilluns plou i portes paraigua. Dimarts no plou. Cap dels dos dies has trencat la promesa.' };
      }
      if (!evalFormula('p', model, 'w1')) return { ok: false, msg: 'Si dilluns no plou, la promesa tampoc no es trenca. Però aquí volem que dilluns plogui: posa 🌧️ SÍ i ☂️ SÍ.' };
      if (!ok1) return { ok: false, msg: 'Dilluns plou i no portes paraigua. Posa ☂️ Paraigua en SÍ.' };
      return { ok: false, msg: 'Dimarts encara plou. Posa 🌧️ Plou en NO.' };
    }
  },
  {
    id: 'm3',
    number: 3,
    title: 'Què pot passar?',
    subtitle: 'La fletxa vol dir «potser»',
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
      <p>Si no hi ha fletxa, aquella targeta no compta.</p>
      ${curious('Cada targeta es diu <strong>món possible</strong>. Aquesta manera de dibuixar-los es coneix pel nom d\'en <strong>Saul Kripke</strong>, que hi va treballar quan era molt jove.')}
    `,
    goalText: 'Ara no plou, però a la tarda pot ploure. Posa la fletxa que falta!',
    plain: 'Pot ploure.',
    formulaFocus: '◇p',
    targetWorlds: ['w1'],
    activeProps: ['p'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 215, y: 190, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda', x: 505, y: 190, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: []
    },
    getSteps(model) {
      const hasArrow = model.edges.some(e => e.from === 'w1' && e.to === 'w2');
      const w1Rain = Boolean(model.worlds.find(w => w.id === 'w1')?.props?.p);
      const w2Rain = Boolean(model.worlds.find(w => w.id === 'w2')?.props?.p);
      return [
        { label: 'Posa la fletxa 🏠 Ara → 🚪 Tarda', done: hasArrow },
        { label: 'A 🚪 Tarda, deixa 🌧️ Plou en SÍ', done: w2Rain },
        { label: 'A 🏠 Ara, deixa 🌧️ Plou en NO', done: !w1Rain }
      ];
    },
    hint: 'Sota el dibuix hi ha els botons de les fletxes. Toca «➕ 🏠 Ara → 🚪 Tarda».',
    checkWin(model, evalFormula) {
      const hasArrow = model.edges.some(e => e.from === 'w1' && e.to === 'w2');
      if (evalFormula('p', model, 'w1')) return { ok: false, msg: 'Has fet ploure a 🏠 Ara. Torna-hi a posar 🌧️ Plou en NO.' };
      if (hasArrow && evalFormula('p', model, 'w2')) {
        return { ok: true, msg: 'Ja ho tens! 🚪 Ara no plou, però una fletxa porta a una tarda amb pluja. Per això és cert que «pot ploure».' };
      }
      if (!hasArrow) return { ok: false, msg: 'Falta la fletxa que va de 🏠 Ara a 🚪 Tarda.' };
      return { ok: false, msg: 'A 🚪 Tarda no plou. Posa-hi 🌧️ Plou en SÍ.' };
    }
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
    goalText: 'Ara no plou. A la tarda pot ploure i també pot haver-hi festa.',
    plain: 'Ara no plou, i pot ploure, i pot haver-hi festa.',
    formulaFocus: '¬p ∧ ◇p ∧ ◇r',
    targetWorlds: ['w1'],
    activeProps: ['p', 'r'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 175, y: 195, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A', x: 465, y: 110, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B', x: 485, y: 280, skin: 2, props: { p: true, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: 'A 🏠 Ara no plou: 🌧️ Plou en NO', done: evalFormula('¬p', model, 'w1') },
        { label: 'Pot ploure: una fletxa d\'Ara va a una targeta amb 🌧️', done: evalFormula('◇p', model, 'w1') },
        { label: 'Pot haver-hi festa: una fletxa d\'Ara va a una targeta amb 🎉', done: evalFormula('◇r', model, 'w1') }
      ];
    },
    hint: 'Primer, posa 🌧️ Plou en NO a 🏠 Ara. Després, mira la 🚪 Tarda B: ja té pluja i festa. Només li falta la fletxa!',
    checkWin(model, evalFormula) {
      if (evalFormula('¬p ∧ ◇p ∧ ◇r', model, 'w1')) {
        return { ok: true, msg: 'Genial! 💎 Ara no plou. Però, si segueixes les fletxes, trobes pluja i trobes festa. Totes dues coses poden passar!' };
      }
      if (evalFormula('p', model, 'w1')) return { ok: false, msg: 'A 🏠 Ara encara plou. Posa 🌧️ Plou en NO.' };
      if (!evalFormula('◇p', model, 'w1')) return { ok: false, msg: 'Cap fletxa d\'Ara porta a una targeta amb pluja 🌧️. En cal una!' };
      return { ok: false, msg: 'Cap fletxa d\'Ara porta a una targeta amb festa 🎉. En cal una!' };
    }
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
        Segueix les fletxes. Si plou a <strong>totes</strong> les targetes, és <strong>segur</strong> que plou.
      </div>
      <p>Si en una sola targeta no plou, ja no és segur.</p>
      <p>Compara'ls:</p>
      <ul class="story-list">
        <li>💎 <code>◇</code> <strong>Pot passar:</strong> n'hi ha prou amb <strong>una</strong> targeta.</li>
        <li>🛡️ <code>□</code> <strong>Segur:</strong> han de ser <strong>totes</strong>.</li>
      </ul>
      ${curious('I si no surt cap fletxa? Aleshores <code>□</code> sempre és cert, perquè no hi ha cap targeta que falli. És com la promesa del paraigua un dia que no plou!')}
    `,
    goalText: 'A la tarda plourà segur. El paraigua, potser el portes i potser no.',
    plain: 'Segur que plou, i pots portar paraigua, però no és segur que en portis.',
    formulaFocus: '□p ∧ ◇q ∧ ¬□q',
    targetWorlds: ['w1'],
    activeProps: ['p', 'q'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 175, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A', x: 465, y: 110, skin: 1, props: { p: true, q: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B', x: 465, y: 280, skin: 4, props: { p: false, q: true, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: 'Segur que plou: 🌧️ SÍ a totes les tardes', done: evalFormula('□p', model, 'w1') },
        { label: 'Pots portar paraigua: ☂️ SÍ en una tarda', done: evalFormula('◇q', model, 'w1') },
        { label: 'Però no és segur: ☂️ NO en una altra tarda', done: evalFormula('¬□q', model, 'w1') }
      ];
    },
    hint: 'Només has de canviar la 🚪 Tarda B: posa 🌧️ Plou en SÍ i ☂️ Paraigua en NO.',
    checkWin(model, evalFormula) {
      if (evalFormula('□p ∧ ◇q ∧ ¬□q', model, 'w1')) {
        return { ok: true, msg: 'Molt bé! 🛡️ Plou a totes les tardes: és segur. El paraigua només el portes en alguna: pot passar, però no és segur.' };
      }
      if (!evalFormula('□p', model, 'w1')) return { ok: false, msg: 'Hi ha una tarda on no plou. Per dir «segur», ha de ploure a totes.' };
      if (!evalFormula('◇q', model, 'w1')) return { ok: false, msg: 'No portes paraigua en cap tarda. Posa ☂️ Paraigua en SÍ en una.' };
      return { ok: false, msg: 'Portes paraigua a totes les tardes: això és «segur»! Posa ☂️ Paraigua en NO en una.' };
    }
  },
  {
    id: 'm6',
    number: 6,
    title: 'Segur que podràs!',
    subtitle: 'El quadrat i el diamant, junts',
    icon: '🌈',
    xp: 120,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Demà hi ha festa! Vull que hi puguis arribar, passi el que passi.',
    storyHtml: `
      <p>Primer ve la tarda. Pot ser la <strong>Tarda A</strong> o la <strong>Tarda B</strong>. No saps quina et tocarà.</p>
      <p>Després ve demà, amb la <strong>🎉 festa</strong>.</p>
      <ul class="story-list">
        <li>Si et toca la Tarda A, hi ha una fletxa cap a la festa ✓</li>
        <li>Si et toca la Tarda B, no n'hi ha cap ✗</li>
      </ul>
      <div class="rule-box purple-box">
        <strong><code>□◇</code> vol dir «segur que podràs».</strong><br>
        <code>□</code> Et toqui la tarda que et toqui…<br>
        <code>◇</code> …tindràs una fletxa cap a la festa.
      </div>
      ${curious('Un truc: «No pot ploure» i «Segur que no plou» volen dir el mateix. Amb símbols: <code>¬◇p</code> i <code>□¬p</code>.')}
    `,
    goalText: 'Fes que puguis arribar a la festa, et toqui la tarda que et toqui.',
    plain: 'Segur que podràs arribar a la festa.',
    formulaShow: '□◇r',
    formulaFocus: '□◇r ∧ ◇⊤',
    targetWorlds: ['w1'],
    activeProps: ['r'],
    allowEditPortals: true,
    allowToggleProps: false,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 145, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A', x: 365, y: 105, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B', x: 365, y: 285, skin: 2, props: { p: false, q: false, r: false } },
        { id: 'w4', name: '🎉 Demà', x: 585, y: 195, skin: 4, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' },
        { from: 'w2', to: 'w4' }
      ]
    },
    getSteps(model, evalFormula) {
      const has = (from, to) => model.edges.some(e => e.from === from && e.to === to);
      return [
        { label: 'Deixa les fletxes d\'Ara cap a la Tarda A i la Tarda B', done: has('w1', 'w2') && has('w1', 'w3') },
        { label: 'Des de cada tarda, una fletxa porta a la 🎉 festa', done: evalFormula('□◇r', model, 'w1') }
      ];
    },
    hint: 'La 🚪 Tarda B no té sortida. Toca «➕ 🚪 Tarda B → 🎉 Demà».',
    checkWin(model, evalFormula) {
      const has = (from, to) => model.edges.some(e => e.from === from && e.to === to);
      if (!has('w1', 'w2') || !has('w1', 'w3')) return { ok: false, msg: 'Has tret una fletxa d\'Ara. Torna-la a posar: poden tocar totes dues tardes!' };
      if (evalFormula('□◇r', model, 'w1')) {
        return { ok: true, msg: 'Ho has aconseguit! 🌈 Et toqui la Tarda A o la Tarda B, pots arribar a la festa. Segur que podràs!' };
      }
      if (model.edges.some(e => e.from === 'w1' && e.to !== 'w2' && e.to !== 'w3')) return { ok: false, msg: 'Has posat una fletxa de més a 🏠 Ara. Només n\'han de sortir dues: cap a la Tarda A i cap a la Tarda B.' };
      return { ok: false, msg: 'Hi ha una tarda sense cap fletxa cap a la 🎉 festa. Busca quina és!' };
    }
  },
  {
    id: 'm7',
    number: 7,
    title: 'Ara també compta?',
    subtitle: 'La fletxa que fa la volta ↺',
    icon: '⚙️',
    xp: 130,
    image: 'assets/img/doors-scenarios.jpg',
    kripQuote: 'Si a la tarda plourà segur, vol dir que al matí ja plou? Pensa-hi bé!',
    storyHtml: `
      <p>Del 🌅 Matí surten dues fletxes. Una va a la Tarda. L'altra fa la volta i torna al Matí: <strong>↺</strong>.</p>
      <div class="rule-box cyan-box">
        <strong>La fletxa ↺ vol dir: «el Matí també compta».</strong>
      </div>
      <p>Recorda que <strong>segur</strong> vol dir a totes les targetes on arriben les fletxes. Per tant:</p>
      <ul class="story-list">
        <li><strong>Amb ↺:</strong> per dir «segur que plou», ha de ploure a la Tarda i també al Matí.</li>
        <li><strong>Sense ↺:</strong> només mirem la Tarda. Al Matí pot fer el temps que vulgui!</li>
      </ul>
      ${curious('La frase «Si és segur que plou, ara plou» s\'escriu <code>□p → p</code>. Si totes les targetes tenen ↺, no falla mai: és la regla del <strong>sistema T</strong>. Si no cal que en tinguin, pot fallar: és el <strong>sistema K</strong>. Un dibuix on una frase falla, com el que faràs ara, es diu <strong>contramodel</strong>.')}
    `,
    goalText: 'Fes que sigui segur que plou, però que al matí no plogui.',
    plain: 'Segur que plou, però ara no plou.',
    formulaShow: '□p ∧ ¬p',
    formulaFocus: '¬(□p → p) ∧ ◇⊤',
    targetWorlds: ['w1'],
    activeProps: ['p'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🌅 Matí', x: 230, y: 205, skin: 3, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🌇 Tarda', x: 495, y: 205, skin: 1, props: { p: true, q: false, r: false } }
      ],
      edges: [
        { from: 'w1', to: 'w1' },
        { from: 'w1', to: 'w2' }
      ]
    },
    getSteps(model, evalFormula) {
      const noSelfLoop = !model.edges.some(e => e.from === 'w1' && e.to === 'w1');
      return [
        { label: 'Al 🌅 Matí no plou: 🌧️ Plou en NO', done: evalFormula('¬p', model, 'w1') },
        { label: 'Treu la fletxa 🌅 Matí ↺', done: noSelfLoop },
        { label: 'Deixa la fletxa cap a la 🌇 Tarda, amb 🌧️ Plou en SÍ', done: evalFormula('□p ∧ ◇⊤', model, 'w1') }
      ];
    },
    hint: 'Posa 🌧️ Plou en NO al 🌅 Matí. Després toca «✅ 🌅 Matí ↺» per treure la fletxa que fa la volta.',
    checkWin(model, evalFormula) {
      if (evalFormula('¬(□p → p) ∧ ◇⊤', model, 'w1')) {
        return { ok: true, msg: 'Molt ben pensat! ⚡ L\'única fletxa va a la Tarda, i allà plou: és segur. Però al Matí no plou. Una cosa pot ser segura per a després i no passar ara!' };
      }
      if (!evalFormula('◇⊤', model, 'w1')) return { ok: false, msg: 'Ja no surt cap fletxa del Matí. Torna a posar la que va a la 🌇 Tarda.' };
      if (evalFormula('p', model, 'w1')) return { ok: false, msg: 'Al 🌅 Matí encara plou. Posa 🌧️ Plou en NO.' };
      if (model.edges.some(e => e.from === 'w1' && e.to === 'w1')) return { ok: false, msg: 'El Matí té la fletxa ↺, i per això també compta. Com que al Matí no plou, no és segur que plou. Treu la ↺!' };
      return { ok: false, msg: 'A la 🌇 Tarda no plou. Posa-hi 🌧️ Plou en SÍ.' };
    }
  },
  {
    id: 'm8',
    number: 8,
    title: 'La festa sorpresa',
    subtitle: 'Saber una cosa o tenir-ne dubtes',
    icon: '🕵️',
    xp: 150,
    image: 'assets/img/detectives-portals.jpg',
    kripQuote: 'Fem una festa sorpresa a la meva amiga Astra. Xst! No ho pot saber!',
    storyHtml: `
      <p>La targeta <strong>🏠 De debò</strong> és el que passa de veritat.</p>
      <p>Les targetes <strong>💭 Idea</strong> són coses que l'Astra creu que poden ser. Les fletxes hi porten.</p>
      <ul class="story-list">
        <li><strong>L'Astra ho sap</strong> si hi ha festa a <strong>totes</strong> les targetes on arriben les fletxes.</li>
        <li><strong>L'Astra dubta</strong> si en unes hi ha festa i en altres no.</li>
      </ul>
      <div class="rule-box cyan-box">
        <strong>Per què 🏠 De debò té una fletxa ↺ amb un cadenat 🔒?</strong><br>
        Perquè el que passa de veritat sempre compta. No la pots treure.
      </div>
      ${curious('El quadrat i el diamant serveixen per a moltes coses. Per al que <strong>saps</strong>: <code>□</code> ho sap, <code>◇</code> creu que pot ser. Per a les <strong>normes</strong>: <code>□</code> és obligatori, <code>◇</code> està permès. Per al <strong>temps</strong>: <code>□</code> és sempre, <code>◇</code> és algun dia.')}
    `,
    goalText: 'Fes que hi hagi festa de debò, però que l\'Astra tingui dubtes.',
    plain: 'Hi ha festa, i l\'Astra creu que n\'hi pot haver, però no ho sap segur.',
    formulaFocus: 'r ∧ ◇r ∧ ¬□r',
    targetWorlds: ['w1'],
    activeProps: ['r'],
    allowEditPortals: true,
    allowToggleProps: true,
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 De debò', x: 195, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '💭 Idea A', x: 480, y: 115, skin: 2, props: { p: false, q: false, r: true } },
        { id: 'w3', name: '💭 Idea B', x: 480, y: 280, skin: 1, props: { p: false, q: false, r: true } }
      ],
      edges: [
        { from: 'w1', to: 'w1', locked: true },
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: 'A 🏠 De debò, posa 🎉 Festa en SÍ', done: evalFormula('r', model, 'w1') },
        { label: 'L\'Astra creu que pot haver-hi festa', done: evalFormula('◇r', model, 'w1') },
        { label: 'Però en dubta: en una 💭 Idea, posa 🎉 Festa en NO', done: evalFormula('r ∧ ¬□r', model, 'w1') }
      ];
    },
    hint: 'A 🏠 De debò, posa 🎉 Festa en SÍ. A 💭 Idea B, posa 🎉 Festa en NO.',
    checkWin(model, evalFormula) {
      if (evalFormula('r ∧ ◇r ∧ ¬□r', model, 'w1')) {
        return { ok: true, msg: 'Sorpresa! 🎓🎉 Hi ha festa, però l\'Astra no ho sap segur: també s\'imagina un dia sense festa. Has acabat totes les missions!' };
      }
      if (!evalFormula('r', model, 'w1')) return { ok: false, msg: 'Encara no hi ha festa de veritat. A 🏠 De debò, posa 🎉 Festa en SÍ.' };
      return { ok: false, msg: 'Totes les fletxes porten a targetes amb festa: l\'Astra ja ho sap! Cal una fletxa cap a una 💭 Idea amb 🎉 Festa en NO.' };
    }
  }
];

export const BUILDER_CHALLENGES = [
  {
    id: 'c1',
    title: '1. Tarda amb dubtes',
    difficulty: 'Iniciació',
    xp: 60,
    desc: 'Ara no plou. A la tarda pot ploure, i pots portar paraigua.',
    targetWorld: 'w1',
    formula: '¬p ∧ ◇p ∧ ◇q',
    activeProps: ['p', 'q'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 185, y: 195, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A', x: 470, y: 115, skin: 1, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Tarda B', x: 470, y: 275, skin: 2, props: { p: false, q: false, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'c2',
    title: '2. Sense sortida',
    difficulty: 'Mitjà',
    xp: 80,
    desc: 'Fes que «segur que plou» sigui cert, però que «pot ploure» sigui fals. Sembla impossible! Pista: què passa si no surt cap fletxa?',
    targetWorld: 'w1',
    formula: '□p ∧ ¬◇p',
    activeProps: ['p'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Final', x: 230, y: 195, skin: 3, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Extra', x: 480, y: 195, skin: 4, props: { p: true, q: false, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }]
    }
  },
  {
    id: 'c3',
    title: '3. Pluja segura, paraigua no',
    difficulty: 'Mitjà',
    xp: 90,
    desc: 'A la tarda plourà segur. Pots portar paraigua, però no és segur que en portis.',
    targetWorld: 'w1',
    formula: '□p ∧ ◇q ∧ ¬□q',
    activeProps: ['p', 'q'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 175, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Tarda A', x: 465, y: 110, skin: 1, props: { p: false, q: true, r: false } },
        { id: 'w3', name: '🚪 Tarda B', x: 465, y: 280, skin: 2, props: { p: false, q: true, r: false } }
      ],
      edges: [{ from: 'w1', to: 'w2' }, { from: 'w1', to: 'w3' }]
    }
  },
  {
    id: 'c4',
    title: '4. Tria bé la ruta',
    difficulty: 'Avançat',
    xp: 120,
    desc: 'Una ruta et porta segur a la festa. Amb l\'altra, no hi pots arribar.',
    targetWorld: 'w1',
    formula: '◇(□r ∧ ◇⊤) ∧ ¬□◇r',
    activeProps: ['r'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Ara', x: 145, y: 195, skin: 0, props: { p: false, q: false, r: false } },
        { id: 'w2', name: '🚪 Ruta A', x: 365, y: 105, skin: 4, props: { p: false, q: false, r: false } },
        { id: 'w3', name: '🚪 Ruta B', x: 365, y: 285, skin: 2, props: { p: false, q: false, r: false } },
        { id: 'w4', name: '🎉 Demà', x: 580, y: 105, skin: 3, props: { p: false, q: false, r: false } }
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
    title: '5. Un pas i dos passos',
    difficulty: 'Expert',
    xp: 140,
    desc: 'A un pas d\'Avui, plou a totes les targetes. Però, si fas dos passos, pots arribar a una on no plou.',
    targetWorld: 'w1',
    formula: '□p ∧ ¬□□p',
    activeProps: ['p'],
    initialModel: {
      worlds: [
        { id: 'w1', name: '🏠 Avui', x: 155, y: 235, skin: 0, props: { p: true, q: false, r: false } },
        { id: 'w2', name: '🚪 Demà', x: 365, y: 120, skin: 4, props: { p: true, q: false, r: false } },
        { id: 'w3', name: '🚪 Demà passat', x: 575, y: 235, skin: 1, props: { p: true, q: false, r: false } }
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
export const QUIZ_ROUND_SIZE = 10;

export const QUIZ_BANK = [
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

export const LAB_PRESETS = [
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
