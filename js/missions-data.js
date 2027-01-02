// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Hi ha festa
// Cada "món possible" és una targeta, i cada camí porta a una cosa que pot passar.

export const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

export const BADGES = [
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

export const MISSIONS = [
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
export const BUILDER_CHALLENGES = [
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
export const DETECTIVE_CHALLENGES = [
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
export const EASY_QUIZ_BANK = [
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

export const QUIZ_ROUND_SIZE = 10;

// Preguntes amb símbols i noms tècnics, per a experts.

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
