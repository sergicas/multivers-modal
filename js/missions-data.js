// Contingut pedagògic amb situacions quotidianes 100% clares i intuïtives:
// p = 🌧️ Plou | q = ☂️ Portes paraigua | r = 🎉 Fem festa
// I cada "món possible" és una Targeta d'Escenari / Porta del que pot passar!

export const RANKS = [
  { minXP: 0, title: 'Cadet des de Zero', icon: '🌱' },
  { minXP: 120, title: 'Aprenent Lògic', icon: '🚪' },
  { minXP: 280, title: 'Explorador d\'Escenaris', icon: '🧭' },
  { minXP: 480, title: 'Caçador de Contramodels', icon: '⚡' },
  { minXP: 700, title: 'Arquitecte de Kripke', icon: '🏛️' },
  { minXP: 920, title: 'Mestre del Possible', icon: '👑' }
];

export const BADGES = [
  { id: 'zero_hero', icon: '🌱', name: 'Des de Zero!', desc: 'Domina què és una proposició i els connectors NO, I, O.' },
  { id: 'first_jump', icon: '🚪', name: 'Primera Porta', desc: 'Obre el teu primer camí cap a un escenari possible.' },
  { id: 'diamond_radar', icon: '💎', name: 'Ull del Diamant', desc: 'Domina l\'operador de possibilitat ◇ ("pot passar").' },
  { id: 'cube_shield', icon: '🛡️', name: 'Seguretat Total', desc: 'Domina l\'operador de necessitat □ ("passi el que passi").' },
  { id: 'portal_master', icon: '🎓', name: 'Graduat en Lògica Modal', desc: 'Completa totes les 9 missions pas a pas.' },
  { id: 'architect', icon: '🏗️', name: 'Dissenyador d\'Escenaris', desc: 'Supera 3 reptes del Constructor d\'Escenaris.' },
  { id: 'speedster', icon: '⚡', name: 'Reflexos Lògics', desc: 'Aconsegueix 5 encerts seguits al Quiz Arcade.' }
];

export const MISSIONS = [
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
    customTruthMap(model, evalFormula) {
      return {
        w1: evalFormula('p ∧ (p → q)', model, 'w1'),
        w2: evalFormula('¬p ∧ (p → q)', model, 'w2')
      };
    },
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
      const w2Rain = Boolean(model.worlds.find(w => w.id === 'w2')?.props?.p);
      return [
        { label: '1. Obre el camí d\'Ara cap a Tarda A (toca el botó ràpid "➕ 🏠 → 🚪" de sota o usa 🔗 Camí)', done: hasArrow },
        { label: '2. Mantingues "🌧️ Plou: SÍ" a l\'escenari 🚪 Tarda A', done: w2Rain }
      ];
    },
    hint: 'A la caixa de "🎛️ Comandaments Ràpids" de sota el dibuix, toca el botó amb punts "+ 🏠 → 🚪" per obrir la fletxa d\'Ara cap a Tarda A!',
    checkWin(model, evalFormula) {
      if (evalFormula('◇p', model, 'w1')) {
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
    badgeUnlock: 'portal_master',
    image: 'assets/img/detectives-portals.jpg',
    kripQuote: 'Última missió! En intel·ligència artificial i misteris, □ vol dir "HO SAP SEGUR" i ◇ vol dir "SOSPITA QUE ÉS POSSIBLE"!',
    storyHtml: `
      <p>Canviant què representen les fletxes, <code>□</code> i <code>◇</code> serveixen per a molt més:</p>
      <ul class="story-list">
        <li>🕵️ <strong>Coneixement (Epistèmica):</strong> Les fletxes apunten als escenaris que un detectiu veu compatibles amb les seves pistes. <strong><code>□r</code></strong> = <em>"SAP del cert que hi ha festa"</em>; <strong><code>◇r</code></strong> = <em>"Veu possible que hi hagi festa"</em>.</li>
        <li>⚖️ <strong>Normes (Deòntica):</strong> <code>□</code> = <em>Obligatori</em> · <code>◇</code> = <em>Permès</em>.</li>
        <li>⏳ <strong>Temps (Temporal):</strong> <code>□</code> = <em>Sempre en el futur</em> · <code>◇</code> = <em>Algun dia</em>.</li>
      </ul>
    `,
    goalText: 'Els amics preparen una 🎉 Festa sorpresa per a l\'Astra! A la Realitat (w₁) SÍ que hi ha festa (r), però configura les dues hipòtesis que l\'Astra té al cap (w₂ i w₃) perquè ho vegi POSSIBLE (◇r) sense saber-ho encara del cert (¬□r):',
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
        { from: 'w1', to: 'w2' },
        { from: 'w1', to: 'w3' }
      ]
    },
    getSteps(model, evalFormula) {
      return [
        { label: '1. A 🏠 Realitat (w₁), activa la festa sorpresa (🎉 Festa = SÍ)', done: evalFormula('r', model, 'w1') },
        { label: '2. En una hipòtesi de l\'Astra hi ha 🎉 Festa = SÍ (◇r: ella sospita alguna cosa!)', done: evalFormula('◇r', model, 'w1') },
        { label: '3. En l\'altra hipòtesi hi ha 🎉 Festa = NO (¬□r: encara és sorpresa, no ho sap segur!)', done: evalFormula('¬□r', model, 'w1') }
      ];
    },
    hint: '1) Posa 🎉 Festa: SÍ a 🏠 Realitat. 2) Posa 🎉 Festa: NO a 💭 Hipòtesi B (deixant SÍ a Hipòtesi A)!',
    checkWin(model, evalFormula) {
      if (evalFormula('r ∧ ◇r ∧ ¬□r', model, 'w1')) {
        return { ok: true, msg: 'SORPRESA MANTINGUDA I CURS COMPLETAT! 🎓🎉 En realitat hi ha festa (r), l\'Astra s\'olora que potser sí (◇r), però com que encara veu possible que sigui un dia normal, no ho sap del cert (¬□r)!' };
      }
      if (!evalFormula('r', model, 'w1')) return { ok: false, msg: 'Activa 🎉 Festa: SÍ a 🏠 Realitat (w₁)!' };
      if (!evalFormula('◇r', model, 'w1')) return { ok: false, msg: 'Cal que almenys una hipòtesi tingui 🎉 Festa: SÍ!' };
      return { ok: false, msg: 'Si totes dues hipòtesis tenen festa, l\'Astra ja ho sap segur (□r)! Posa 🎉 Festa: NO en una de les dues hipòtesis.' };
    }
  }
];

export const BUILDER_CHALLENGES = [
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

export const QUIZ_BANK = [
  {
    q: '(Des de zero) Si p = "Plou" és FALS i q = "Portes paraigua" és CERT, quin valor té p ∧ q ("plou I portes paraigua")?',
    options: [
      'FALS, perquè el connector ∧ (I) exigeix que totes dues coses passin alhora.',
      'CERT, perquè n\'hi ha prou amb portar el paraigua.',
      'CERT, perquè dues coses s\'anul·len.',
      'No es pot saber.'
    ],
    correct: 0,
    explain: 'Molt bé! El connector ∧ (I) demana que totes dues siguin certes alhora. Com que no plou, p ∧ q és FALS!'
  },
  {
    q: '(Des de zero) Quan es trenca la promesa lògica p → q ("Si plou, agafo el paraigua")?',
    options: [
      'Quan fa sol i no portes paraigua.',
      'NOMÉS quan SÍ que plou (p cert), però NO agafes el paraigua (q fals)!',
      'Sempre que portes paraigua.',
      'Quan fa sol i portes paraigua per si de cas.'
    ],
    correct: 1,
    explain: 'Exacte! La promesa "Si plou, agafo el paraigua" només s\'incompleix quan plou i surts sense paraigua.'
  },
  {
    q: 'Què significa la fórmula ◇p ("És possible que plogui") des de la situació actual w₁?',
    options: [
      'Que en ALMENYS UN escenari possible connectat des de w₁, hi plou.',
      'Que plou segur a tots els escenaris.',
      'Que ara mateix a w₁ ja està plovent segur.',
      'Que no hi ha cap escenari possible.'
    ],
    correct: 0,
    explain: 'Exacte! El Diamant ◇p només necessita almenys una porta possible des d\'aquí on plogui.'
  },
  {
    q: 'Quina frase vol dir exactament el mateix que ◇p ("És possible que plogui")?',
    options: [
      '□¬p ("Segur que no plou")',
      '¬□¬p ("NO és segur que NO plogui")',
      '¬□p ("No és segur que plogui")',
      '□p ∧ p'
    ],
    correct: 1,
    explain: 'Dualitat modal! Dir "És possible que plogui" (◇p) equival exactament a "No és segur que no plogui" (¬□¬p)!'
  },
  {
    q: 'Si d\'un escenari final w₁ NO surt cap fletxa cap a enlloc, què valen □p i ◇p a w₁?',
    options: [
      '□p és FALS i ◇p és CERT',
      'Tots dos són FALSOS',
      '□p és CERT (veritat vàcua) i ◇p és FALS',
      'Tots dos són CERTS'
    ],
    correct: 2,
    explain: 'Sense camins sortints, no hi ha cap escenari on p falli (així que □p és vacuament CERT), però tampoc hi ha cap escenari on passi p (així que ◇p és FALS).'
  },
  {
    q: 'Quina regla de les fletxes garanteix que □p → p ("Si és necessari, ja passa ara mateix") sigui SEMPRE cert?',
    options: [
      'Reflexivitat (cada situació té un bucle cap a si mateixa, perquè la realitat actual també compta!)',
      'Simetria (camins d\'anada i tornada)',
      'Transitivitat (dreceres entre 3 escenaris)',
      'Cap regla, ja és cert sempre'
    ],
    correct: 0,
    explain: 'Si la situació actual s\'inclou entre els escenaris possibles (bucle reflexiu), aleshores si passa a tots (□p), també passa ara mateix (p)!'
  },
  {
    q: 'Com s\'escriu "És IMPOSSIBLE que avui es faci la festa (r)"?',
    options: [
      '◇¬r',
      '¬□r',
      '¬◇r (o equivalentment □¬r: "segur que NO hi ha festa")',
      '□r → ¬r'
    ],
    correct: 2,
    explain: '"Impossible r" és "NO és possible r" (¬◇r), que equival a "En tots els escenaris possibles, NO hi ha festa" (□¬r)!'
  },
  {
    q: 'En lògica de les Normes (Deòntica), on □ vol dir "Obligatori", per què □p → p NO sempre es compleix?',
    options: [
      'Perquè les normes no existeixen.',
      'Perquè que una norma sigui obligatòria no vol dir que a la vida real tothom la compleixi sempre!',
      'Perquè res no està permès.',
      'Sí que es compleix sempre.'
    ],
    correct: 1,
    explain: 'Molt ben pensat! És obligatori no passar el semàfor en vermell, però al món real a vegades algú s\'ho salta! En canvi, sí que val □p → ◇p (si és obligatori, està permès).'
  },
  {
    q: 'Si des d\'Ara hi ha dos escenaris possibles: Tarda A (plou) i Tarda B (fa sol), què valen ◇p i □p des d\'Ara?',
    options: [
      '◇p = CERT (pot ploure), □p = FALS (no és segur al 100%)',
      '◇p = FALS, □p = CERT',
      'Tots dos són CERTS',
      'Tots dos són FALSOS'
    ],
    correct: 0,
    explain: 'Pot ploure gràcies a la Tarda A (◇p = CERT), però no és segur perquè a la Tarda B fa sol (□p = FALS)!'
  },
  {
    q: 'En lògica Temporal (on les fletxes apunten al futur), què vol dir □◇r?',
    options: [
      'Que la festa només va passar una vegada.',
      'Que mai no hi haurà festa.',
      'Passi el que passi en el futur, sempre tornarà a haver-hi algun dia de festa més endavant!',
      'Que el temps s\'atura.'
    ],
    correct: 2,
    explain: 'Exacte! Vagis al moment futur que vagis (□), sempre hi haurà un moment posterior on passarà r (◇r).'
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
