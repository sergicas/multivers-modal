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
