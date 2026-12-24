# DOSSIER D'AUDITORIA COMPLETA — MULTIVERS MODAL (Lògica Modal des de Zero)

- **URL de l'app interactiva en viu:** https://sergicas.github.io/multivers-modal/
- **Repositori GitHub:** https://github.com/sergicas/multivers-modal
- **Públic i objectiu:** Aplicació educativa gamificada en català adreçada a un públic jove per aprendre lògica modal des de zero absolut, amb versió web i versió nativa iOS (iPhone WKWebView).

## Punts suggerits per a l'auditoria
1. **Rigor formal i semàntic (`js/logic-engine.js`)**: Correctesa del tokenitzador, parser recursiu descendent (precedència i associativitat de `→`), avaluació en models de Kripke (`□`, `◇`, veritat vàcua), verificació i clausura de propietats dels marcs (Reflexiva T, Serial D, Simètrica B, Transitiva S4, Universal S5), traductor a català planer i desglossament de subfórmules.
2. **Disseny pedagògic i progressió des de zero (`js/missions-data.js`)**: Coherència de la metàfora quotidiana (`p` = Plou, `q` = Portes paraigua, `r` = Fem festa; targetes d'escenaris i camins possibles), claredat de les 9 missions (M0–M8), reptes del constructor i banc de preguntes del quiz.
3. **UX/UI, accessibilitat i adaptació mòbil/iPhone (`index.html`, `js/graph-view.js`, `css/styles.css`, `App.swift`)**: Llegibilitat del tema clar, càmera dinàmica SVG al mòbil, comandaments ràpids tàctils, llista de passos en viu (`⬜ → ✅`), selector de mida de lletra (`Aa`) i persistència `localStorage`.
4. **Qualitat del codi, casos límit o possibles bugs i recomanacions de millora prioritzades.**

---

## CODI FONT COMPLET DE L'APLICACIÓ


### Fitxer: `index.html`
```html
<!DOCTYPE html>
<html lang="ca">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#f4f7ff" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <title>Multivers Modal — L'Aventura dels Mons Possibles</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Nunito:wght@500;600;700;800&family=JetBrains+Mono:wght@600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="css/styles.css" />
</head>
<body>
  <!-- Fons espacial animat -->
  <div class="cosmic-bg" aria-hidden="true">
    <div class="nebula nebula-1"></div>
    <div class="nebula nebula-2"></div>
    <div class="nebula nebula-3"></div>
  </div>

  <!-- Barra superior de navegació i progrés -->
  <header class="topbar">
    <div class="brand" id="brand-home" role="button" tabindex="0">
      <div class="brand-portal-icon">🌀</div>
      <div>
        <span class="brand-title">Multivers Modal</span>
        <span class="brand-sub">Acadèmia de Mons Possibles</span>
      </div>
    </div>

    <nav class="nav-tabs" aria-label="Seccions principals">
      <button class="nav-btn active" data-tab="home"><span class="nav-ico" aria-hidden="true">🏠</span> <span class="nav-lbl">Base</span></button>
      <button class="nav-btn" data-tab="adventure"><span class="nav-ico" aria-hidden="true">🗺️</span> <span class="nav-lbl">Aventura</span></button>
      <button class="nav-btn" data-tab="lab"><span class="nav-ico" aria-hidden="true">🧪</span> <span class="nav-lbl">Laboratori</span></button>
      <button class="nav-btn" data-tab="arena"><span class="nav-ico" aria-hidden="true">🎮</span> <span class="nav-lbl">Reptes</span></button>
      <button class="nav-btn" data-tab="grimoire"><span class="nav-ico" aria-hidden="true">📖</span> <span class="nav-lbl">Grimori</span></button>
    </nav>

    <div class="player-hud">
      <div class="rank-pill" id="hud-rank" title="El teu rang d'explorador">
        <span id="hud-rank-icon">🌱</span>
        <span id="hud-rank-title">Cadet des de Zero</span>
      </div>
      <div class="xp-pill" title="Energia Quàntica (XP)">
        <span>⚡</span>
        <span id="hud-xp">0</span>
        <span class="xp-unit">XP</span>
      </div>
      <button class="icon-btn text-size-btn" id="btn-text-size" title="Canvia la mida de la lletra">Aa</button>
      <button class="icon-btn" id="btn-sound" title="Activa o silencia els efectes de so">🔊</button>
    </div>
  </header>

  <main class="app-main">
    <!-- ==================== SECCIÓ 1: BASE (HOME) ==================== -->
    <section id="tab-home" class="tab-panel active">
      <div class="hero-card">
        <div class="hero-content">
          <div class="hero-tag">🌱 No cal que sàpigues res abans</div>
          <h1>Què <span class="gradient-text">pot passar</span>? I què passarà <span class="gradient-text">segur</span>?</h1>
          <p class="hero-lead">
            Un joc per aprendre a pensar amb coses de cada dia: <strong>la pluja 🌧️, el paraigua ☂️ i una festa 🎉</strong>. D'això se'n diu <strong>lògica modal</strong>.
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" id="btn-start-adventure">🌱 Comença la Missió 0</button>
            <button class="btn btn-secondary btn-lg" id="btn-open-lab">🧪 Obre el Laboratori</button>
          </div>

          <div class="krip-welcome-strip">
            <img src="assets/img/krip-mascot.jpg" alt="Krip, el gat guia" class="krip-avatar-sm" />
            <div class="krip-bubble-mini">
              <strong>Krip diu:</strong> «Hola! Jo t'acompanyaré. La Missió 0 és molt curta. Hi anem?»
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="hero-banner-frame">
            <img src="assets/img/doors-scenarios.jpg" alt="Portes cap a diferents escenaris possibles" class="hero-img" />
            <div class="floating-chip chip-dia">◇ Pot passar</div>
            <div class="floating-chip chip-box">□ Segur</div>
          </div>
        </div>
      </div>

      <!-- Mapa ràpid de les 9 missions -->
      <div class="section-header-row">
        <h2>🗺️ Les missions</h2>
        <span class="progress-counter" id="home-missions-progress">0 / 9 completades</span>
      </div>
      <div class="missions-grid" id="home-missions-grid"></div>

      <!-- Vitrina de medalles desbloquejables -->
      <div class="section-header-row">
        <h2>🏅 Les teves medalles</h2>
        <span class="progress-counter" id="home-badges-progress">0 / 7 aconseguides</span>
      </div>
      <div class="badges-grid" id="home-badges-grid"></div>
    </section>

    <!-- ==================== SECCIÓ 2: AVENTURA (MISSIONS) ==================== -->
    <section id="tab-adventure" class="tab-panel">
      <div class="mission-selector-bar" id="mission-stepper"></div>

      <!-- Commutador Aprèn / Practica (només quan la missió és d'una sola columna) -->
      <div class="mission-view-switch" role="group" aria-label="Parts de la missió">
        <button class="mv-btn active" data-mview="learn" aria-pressed="true">📖 Aprèn</button>
        <button class="mv-btn" data-mview="practice" aria-pressed="false">🎯 Practica</button>
      </div>

      <div class="adventure-layout" id="adventure-layout" data-view="learn">
        <!-- Columna esquerra: Història, Krip i teoria visual -->
        <div class="card story-card">
          <div class="story-banner-wrap">
            <img id="mission-img" src="assets/img/doors-scenarios.jpg" alt="Il·lustració de la missió" class="story-banner-img" />
            <span class="mission-xp-tag" id="mission-xp-tag">+80 XP</span>
          </div>

          <div class="mission-heading">
            <span class="mission-icon-lg" id="mission-icon">🪐</span>
            <div>
              <h2 id="mission-title">Títol de la Missió</h2>
              <p class="mission-sub" id="mission-subtitle">Subtítol</p>
            </div>
          </div>

          <div class="krip-dialog">
            <img src="assets/img/krip-mascot.jpg" alt="Krip" class="krip-avatar" />
            <div class="speech-bubble" id="mission-krip-quote"></div>
          </div>

          <div class="story-body" id="mission-story-html"></div>

          <div class="mission-learn-cta">
            <button class="btn btn-primary btn-lg" id="btn-go-practice">🎯 Ara, a practicar!</button>
          </div>
        </div>

        <!-- Columna dreta: Tauler interactiu del repte -->
        <div class="card workspace-card" id="mission-workspace">
          <div class="goal-banner">
            <div class="goal-label">🎯 QUÈ HAS DE FER?</div>
            <p id="mission-goal-text"></p>
            <div class="live-checklist" id="mission-checklist"></div>
            <div class="plain-catalan-strip" id="mission-catalan-strip"></div>
          </div>

          <div class="toolbar-row mission-toolbar">
            <div class="tool-group" id="mission-tools">
              <button class="tool-btn active" data-mtool="interact" title="Toca SÍ o NO per canviar una targeta"><span class="tool-ico">👆</span> <span>Toca</span></button>
              <button class="tool-btn" data-mtool="portal" id="btn-mtool-portal" title="Posa o treu una fletxa entre dues targetes"><span class="tool-ico">➡️</span> <span>Fletxa</span></button>
            </div>
            <div class="tool-group">
              <button class="tool-btn accent-scan" id="btn-mission-scan" title="T'explica què es compleix i què no"><span class="tool-ico">⚡</span> <span>Explica'm<span class="wide-only"> per què</span></span></button>
              <button class="tool-btn" id="btn-mission-hint"><span class="tool-ico">💡</span> <span>Pista</span></button>
              <button class="tool-btn" id="btn-mission-reset"><span class="tool-ico">↺</span> <span>Reinicia</span></button>
            </div>
          </div>

          <div class="graph-stage" id="mission-graph-container"></div>

          <!-- Comandaments ràpids d'un sol toc (ideal per a mòbil i principiants!) -->
          <div class="quick-controls-panel" id="mission-quick-controls"></div>

          <div class="legend-strip">
            <span><strong>Recorda:</strong></span>
            <span>🌧️ <code>p</code> = Plou</span>
            <span>☂️ <code>q</code> = Paraigua</span>
            <span>🎉 <code>r</code> = Festa</span>
            <span class="legend-tip">🟢 ✓ = Ja està · 🔴 ✗ = Encara no</span>
          </div>

          <div class="trace-box is-idle" id="mission-trace-box" aria-live="polite">
            <div class="trace-title" id="mission-trace-title">👀 Aquí veuràs el resultat</div>
            <div class="trace-body" id="mission-trace-body">Fes els passos i toca <strong>Comprova</strong>.</div>
          </div>

          <div class="mission-footer-actions">
            <button class="btn btn-success btn-lg" id="btn-check-mission">✅ Comprova</button>
            <button class="btn btn-primary btn-lg hidden" id="btn-next-mission">Missió següent →</button>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECCIÓ 3: LABORATORI DEL MULTIVERS ==================== -->
    <section id="tab-lab" class="tab-panel">
      <div class="lab-layout">
        <!-- Panell principal del graf -->
        <div class="card lab-main-card">
          <div class="formula-bar-wrap">
            <div class="formula-input-group">
              <span class="formula-prefix">🔍 Fórmula:</span>
              <input
                type="text"
                id="lab-formula-input"
                class="formula-input"
                value="◇p ∧ ¬□p"
                placeholder="Ex: □(p → ◇q)"
                aria-label="Fórmula de lògica modal"
              />
              <button class="btn btn-scan" id="btn-lab-scan">⚡ Llança el Raig Lògic!</button>
            </div>
            <div class="symbol-keypad" id="lab-keypad" aria-label="Teclat de símbols modals">
              <button class="sym-btn sym-modal" data-insert="□" title="Necessitat (Quadrat)">□</button>
              <button class="sym-btn sym-modal" data-insert="◇" title="Possibilitat (Diamant)">◇</button>
              <button class="sym-btn" data-insert="¬" title="Negació (NO)">¬</button>
              <button class="sym-btn" data-insert=" ∧ " title="Conjunció (I)">∧</button>
              <button class="sym-btn" data-insert=" ∨ " title="Disjunció (O)">∨</button>
              <button class="sym-btn" data-insert=" → " title="Implicació (Si... aleshores)">→</button>
              <button class="sym-btn" data-insert=" ↔ " title="Equivalència">↔</button>
              <button class="sym-btn" data-insert="(">(</button>
              <button class="sym-btn" data-insert=")">)</button>
              <button class="sym-btn sym-prop" data-insert="p">🌧️ p</button>
              <button class="sym-btn sym-prop" data-insert="q">☂️ q</button>
              <button class="sym-btn sym-prop" data-insert="r">🎉 r</button>
            </div>
            <div id="lab-formula-error" class="formula-error hidden"></div>
            <div id="lab-catalan-translation" class="plain-catalan-strip"></div>
          </div>

          <div class="toolbar-row">
            <div class="tool-group">
              <button class="tool-btn active" data-ltool="interact">👆 Mou / Edita</button>
              <button class="tool-btn" data-ltool="portal">🔗 Connecta Camí</button>
              <button class="tool-btn" data-ltool="delete">🗑️ Esborra</button>
              <button class="tool-btn accent-add" id="btn-lab-add-world">+ Nou Escenari</button>
            </div>
            <div class="tool-group">
              <select id="lab-preset-select" class="preset-select" aria-label="Models predefinits">
                <option value="">✨ Carrega un Exemple...</option>
              </select>
            </div>
          </div>

          <div class="graph-stage lab-stage" id="lab-graph-container"></div>

          <div class="trace-box" id="lab-trace-box">
            <div class="trace-title" id="lab-trace-title">Analitzador d'Escenaris</div>
            <div class="trace-body" id="lab-trace-body">Selecciona qualsevol targeta d'escenari per veure per què la fórmula hi és certa o falsa!</div>
            <div class="subformula-steps" id="lab-subformula-steps"></div>
          </div>
        </div>

        <!-- Panell lateral: Lleis físiques dels portals i Sistemes Modals -->
        <div class="card lab-side-card">
          <h3>⚙️ Lleis Físiques dels Portals</h3>
          <p class="side-help">Comprova quines propietats compleix el teu multivers o prem <strong>Activa</strong> per obrir els portals que falten automàticament!</p>

          <div class="frame-props-list" id="lab-frame-props"></div>

          <div class="systems-detected-box">
            <div class="sys-label">🌌 Sistemes Modals Actius:</div>
            <div class="systems-chips" id="lab-systems-chips"></div>
          </div>

          <div class="quick-formulas-box">
            <h4>🧪 Fórmules Famoses per Provar</h4>
            <div class="quick-formula-list">
              <button class="qf-btn" data-formula="◇p ↔ ¬□¬p"><code>◇p ↔ ¬□¬p</code> <span>Dualitat modal</span></button>
              <button class="qf-btn" data-formula="□(p → q) → (□p → □q)"><code>□(p→q) → (□p→□q)</code> <span>Axioma K (sempre cert!)</span></button>
              <button class="qf-btn" data-formula="□p → p"><code>□p → p</code> <span>Axioma T (Reflexiu)</span></button>
              <button class="qf-btn" data-formula="□p → ◇p"><code>□p → ◇p</code> <span>Axioma D (Serial)</span></button>
              <button class="qf-btn" data-formula="p → □◇p"><code>p → □◇p</code> <span>Axioma B (Simètric)</span></button>
              <button class="qf-btn" data-formula="□p → □□p"><code>□p → □□p</code> <span>Axioma 4 (Transitiu)</span></button>
              <button class="qf-btn" data-formula="◇p → □◇p"><code>◇p → □◇p</code> <span>Axioma 5 (Euclidià)</span></button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECCIÓ 4: ARENA DE REPTES ==================== -->
    <section id="tab-arena" class="tab-panel">
      <div class="arena-mode-switcher">
        <button class="arena-tab-btn active" data-amode="builder">🏗️ Construeix</button>
        <button class="arena-tab-btn" data-amode="quiz">⚡ Preguntes</button>
      </div>

      <!-- Sub-mode A: Constructor de Mons -->
      <div id="arena-builder" class="arena-subpanel active">
        <div class="builder-picker" id="builder-level-Bar"></div>

        <div class="card builder-card">
          <div class="builder-header">
            <div>
              <span class="diff-chip" id="builder-diff">Fàcil</span>
              <h2 id="builder-title">Repte</h2>
              <p id="builder-desc"></p>
            </div>
            <div class="target-formula-display">
              <span>Amb símbols, a <strong id="builder-target-world">🏠 Ara</strong>:</span>
              <code id="builder-formula">◇p</code>
            </div>
          </div>

          <div class="toolbar-row">
            <div class="tool-group">
              <button class="tool-btn active" data-btool="interact">👆 Toca</button>
              <button class="tool-btn" data-btool="portal">➡️ Fletxa</button>
            </div>
            <div class="tool-group">
              <button class="tool-btn accent-scan" id="btn-builder-scan">⚡ Explica'm</button>
              <button class="tool-btn" id="btn-builder-reset">↺ Reinicia</button>
            </div>
          </div>

          <div class="graph-stage" id="builder-graph-container"></div>
          <div class="quick-controls-panel" id="builder-quick-controls"></div>

          <div class="builder-feedback-row">
            <div class="trace-box compact" id="builder-feedback">
              Canvia les targetes o les fletxes i toca <strong>🚀 Comprova</strong>.
            </div>
            <button class="btn btn-success btn-lg" id="btn-builder-verify">🚀 Comprova</button>
          </div>
        </div>
      </div>

      <!-- Sub-mode B: Quiz Quàntic Arcade -->
      <div id="arena-quiz" class="arena-subpanel">
        <div class="card quiz-card">
          <!-- Pantalla inicial del Quiz -->
          <div id="quiz-lobby" class="quiz-lobby">
            <img src="assets/img/krip-mascot.jpg" alt="Krip" class="krip-avatar-lg" />
            <h2>⚡ Contra-Rellotge Quàntic!</h2>
            <p> posa a prova els teus reflexos modals! Encadena respostes correctes per multiplicar els punts d'energia amb el combo 🔥.</p>
            <div class="highscore-banner">🏆 Millor puntuació: <strong id="quiz-best-score">0</strong> pts</div>
            <div class="hero-actions centered">
              <button class="btn btn-primary btn-lg" id="btn-start-timed-quiz">⏱️ Mode Arcade (60s)</button>
              <button class="btn btn-secondary btn-lg" id="btn-start-zen-quiz">🧘 Mode Zen (Sense rellotge)</button>
            </div>
          </div>

          <!-- Pantalla activa del Quiz -->
          <div id="quiz-play" class="quiz-play hidden">
            <div class="quiz-hud">
              <div class="quiz-stat">⏱️ <span id="quiz-timer">60s</span></div>
              <div class="quiz-stat combo-stat" id="quiz-combo">🔥 Combo x1</div>
              <div class="quiz-stat">⭐ Punts: <strong id="quiz-score">0</strong></div>
              <button class="tool-btn" id="btn-quit-quiz">✕ Surt</button>
            </div>
            <div class="timer-bar-track"><div class="timer-bar-fill" id="quiz-timer-bar"></div></div>

            <div class="quiz-question-box">
              <span class="q-counter" id="quiz-q-counter">Pregunta 1</span>
              <h3 id="quiz-question-text"></h3>
            </div>

            <div class="quiz-options-grid" id="quiz-options"></div>

            <div id="quiz-explain-box" class="quiz-explain hidden"></div>
            <button id="btn-quiz-next" class="btn btn-primary btn-lg hidden">Següent Pregunta →</button>
          </div>

          <!-- Pantalla de resultats -->
          <div id="quiz-gameover" class="quiz-lobby hidden">
            <div class="trophy-anim">🏆</div>
            <h2 id="quiz-end-title">Temps esgotat!</h2>
            <p class="final-score-line">Puntuació final: <strong id="quiz-final-score">0</strong> pts · Encerts: <strong id="quiz-final-hits">0</strong></p>
            <div class="hero-actions centered">
              <button class="btn btn-primary btn-lg" id="btn-replay-quiz">🔄 Torna a Jugar</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ==================== SECCIÓ 5: GRIMORI MODAL (GUIA VISUAL) ==================== -->
    <section id="tab-grimoire" class="tab-panel">
      <div class="grimoire-hero card">
        <img src="assets/img/modal-gadgets.jpg" alt="Artefactes de possibilitat i necessitat" class="grimoire-banner-img" />
        <div>
          <h2>📖 El Grimori del Multivers (Guia des de Zero)</h2>
          <p>Comença provant els interruptors bàsics si ets nou en lògica, i consulta totes les equivalències, sistemes de portals i sabors de la lògica modal!</p>
        </div>
      </div>

      <!-- Mini-Simulador interactiu "Lògica des de Zero" -->
      <div class="card zero-sim-card">
        <div class="zero-sim-header">
          <div>
            <span class="hero-tag">🌱 Simulador Interactiu · Nivell 0</span>
            <h3>🎛️ Provador d'Interruptors Quotidians (Pluja i Paraigua!)</h3>
            <p>Toca els dos botons per canviar si <strong>🌧️ plou (p)</strong> i si <strong>☂️ portes paraigua (q)</strong>, i mira com es comporta cada símbol lògic!</p>
          </div>
          <div class="zero-switches">
            <button class="zero-switch-btn on" id="zsw-p">🌧️ p (Plou): <strong>CERT (✓)</strong></button>
            <button class="zero-switch-btn off" id="zsw-q">☂️ q (Paraigua): <strong>FALS (✗)</strong></button>
          </div>
        </div>
        <div class="zero-results-grid" id="zero-results-grid"></div>
      </div>

      <div class="grimoire-grid">
        <div class="card grim-card">
          <h3>💎 vs 🛡️ Els Dos Superpoders</h3>
          <div class="op-compare">
            <div class="op-tile cyan">
              <div class="op-big">◇p</div>
              <strong>Possibilitat ("Diamant")</strong>
              <p>Cert a <code>w</code> si <strong>almenys un</strong> món accessible des de <code>w</code> té <code>p</code>.</p>
            </div>
            <div class="op-tile gold">
              <div class="op-big">□p</div>
              <strong>Necessitat ("Quadrat")</strong>
              <p>Cert a <code>w</code> si <strong>tots</strong> els mons accessibles des de <code>w</code> tenen <code>p</code>.</p>
            </div>
          </div>
        </div>

        <div class="card grim-card">
          <h3>🪞 Encanteris Mirall (Dualitat)</h3>
          <ul class="duality-list">
            <li><code>◇p  ↔  ¬□¬p</code> <span>Possible = No és necessari que NO</span></li>
            <li><code>□p  ↔  ¬◇¬p</code> <span>Necessari = No és possible que NO</span></li>
            <li><code>¬◇p ↔  □¬p</code> <span>Impossible = Necessàriament NO</span></li>
            <li><code>¬□p ↔  ◇¬p</code> <span>No necessari = Possiblement NO</span></li>
          </ul>
        </div>

        <div class="card grim-card span-2">
          <h3>⚙️ Mapa dels Sistemes de Kripke</h3>
          <div class="table-wrap">
            <table class="grim-table">
              <thead>
                <tr>
                  <th>Sistema</th>
                  <th>Axioma Clau</th>
                  <th>Llei Física dels Portals (Relació R)</th>
                  <th>Intuïció</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>K</strong></td>
                  <td><code>□(p→q) → (□p→□q)</code></td>
                  <td>Cap restricció (qualsevol graf!)</td>
                  <td>El multivers salvatge base de Saul Kripke.</td>
                </tr>
                <tr>
                  <td><strong>D</strong></td>
                  <td><code>□p → ◇p</code></td>
                  <td><strong>Serial:</strong> de cada món surt ≥1 portal</td>
                  <td>Ideal per a ètica i normes: allò obligatori és permès.</td>
                </tr>
                <tr>
                  <td><strong>T</strong></td>
                  <td><code>□p → p</code></td>
                  <td><strong>Reflexiva:</strong> cada món té bucle a si mateix</td>
                  <td>Si és necessari o sabut, ha de ser veritat al món real!</td>
                </tr>
                <tr>
                  <td><strong>B</strong></td>
                  <td><code>p → □◇p</code></td>
                  <td>Reflexiva + <strong>Simètrica</strong> (anada i tornada)</td>
                  <td>Portals bumerang bidireccionals.</td>
                </tr>
                <tr>
                  <td><strong>S4</strong></td>
                  <td><code>□p → □□p</code></td>
                  <td>Reflexiva + <strong>Transitiva</strong> (dreceres)</td>
                  <td>Si saps una cosa, saps que la saps!</td>
                </tr>
                <tr>
                  <td><strong>S5</strong></td>
                  <td><code>◇p → □◇p</code></td>
                  <td><strong>Equivalència</strong> (tots amb tots en cada clúster)</td>
                  <td>Allò possible ja és necessàriament possible arreu.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card grim-card span-2 flavors-card">
          <img src="assets/img/detectives-portals.jpg" alt="Detectius de l'espai i portals temporals" class="flavors-img" />
          <div>
            <h3>🎭 Els 4 Sabors de la Lògica Modal</h3>
            <div class="flavors-mini-grid">
              <div class="flavor-item">
                <strong>🌌 Alètica (Veritat i Física)</strong>
                <p><code>□p</code>: Necessari · <code>◇p</code>: Possible. S'usa en filosofia i metafísica dels mons possibles.</p>
              </div>
              <div class="flavor-item">
                <strong>🕵️ Epistèmica (IA i Detectius)</strong>
                <p><code>Kₐp</code>: L'agent <em>a</em> sap <code>p</code> · <code>Mₐp</code>: Veu compatible <code>p</code>. Clau en jocs de deducció i multiagents!</p>
              </div>
              <div class="flavor-item">
                <strong>⚖️ Deòntica (Lleis i Videojocs)</strong>
                <p><code>Op</code>: Obligatori · <code>Pp</code>: Permès · <code>Fp</code>: Prohibit (<code>□¬p</code>). Modela regles i contractes digitals.</p>
              </div>
              <div class="flavor-item">
                <strong>⏳ Temporal (Programari i Temps)</strong>
                <p><code>Gp</code>: Sempre en el futur · <code>Fp</code>: Algun dia. S'usa a la NASA i xips per verificar que un sistema mai no es penja!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Notificació emergent (Toast) per medalles i pujades de nivell -->
  <div id="achievement-toast" class="achievement-toast hidden" role="status" aria-live="polite">
    <div class="toast-icon" id="toast-icon">🏅</div>
    <div>
      <div class="toast-label" id="toast-label">MEDALLA DESBLOQUEJADA!</div>
      <div class="toast-title" id="toast-title">Primer Salt</div>
    </div>
  </div>

  <script src="js/bundle.js"></script>
</body>
</html>

```


### Fitxer: `js/logic-engine.js`
```javascript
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

```


### Fitxer: `js/missions-data.js`
```javascript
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

```


### Fitxer: `js/graph-view.js`
```javascript
// Visor interactiu de Targetes d'Escenaris Possibles (Semàntica de Kripke clara i visual)
import { PROP_META } from './logic-engine.js';
import { sfx } from './sound.js';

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

export class MultiverseGraph {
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
        tText.textContent = '🎯 Mirem aquí';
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

```


### Fitxer: `js/app.js`
```javascript
// Controlador principal de Multivers Modal
import {
  PROP_META,
  parseFormula,
  formatAST,
  evaluateAST,
  evaluateAllWorlds,
  explainInWords,
  explainAtWorld,
  formulaToCatalan,
  breakdownSubformulas,
  checkFrameProperties,
  enforceFrameProperty
} from './logic-engine.js';
import { MultiverseGraph } from './graph-view.js';
import {
  RANKS,
  BADGES,
  MISSIONS,
  BUILDER_CHALLENGES,
  QUIZ_BANK,
  QUIZ_ROUND_SIZE,
  LAB_PRESETS
} from './missions-data.js';
import { sfx, launchConfetti } from './sound.js';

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
    const wId = m.targetWorlds[0];
    const trace = explainAtWorld(ast, missionGraph.model, wId);
    sfx.playScan();
    missionGraph.triggerScanAnimation(trace);
    // Als nens els ho expliquem peça per peça, amb paraules i sense fórmules
    showMissionTrace('⚡ Mirem-ho a poc a poc', whyHtml(ast, missionGraph.model, m.targetWorlds));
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
      showMissionTrace('🤏 Encara falta una cosa', res.msg);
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

// Explica peça per peça, amb paraules, per què es compleix o no; si no pot, fa servir l'explicació amb símbols
function whyHtml(ast, model, worldIds) {
  const parts = worldIds.map(id => explainInWords(ast, model, id));
  if (!parts.every(Boolean)) return worldIds.map(id => explainAtWorld(ast, model, id).html).join('<br>');
  return `<ul class="why-list">${parts.flat().map(part => `
    <li><span role="img" aria-label="${part.ok ? 'Es compleix' : 'No es compleix'}">${part.ok ? '✅' : '❌'}</span><span>${part.text}</span></li>`).join('')}</ul>`;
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
      `<details><summary>✏️ <strong>Com s'escriu amb símbols?</strong></summary> <code>${m.formulaShow || formatAST(ast)}</code> es llegeix «${m.plain}»</details>`;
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
  document.getElementById('mission-trace-title').innerHTML = `👀 Aquí veuràs el resultat`;
  document.getElementById('mission-trace-body').innerHTML =
    'Fes els passos fins que tots tinguin un ✅. Després, toca <strong>Comprova</strong>.';
  document.getElementById('btn-next-mission').classList.add('hidden');

  refreshMissionTruth();
}

function renderQuickControls(containerEl, graphInstance, { allowToggleProps, allowEditPortals, activeProps }) {
  if (!containerEl || !graphInstance) return;
  const worlds = graphInstance.model.worlds;
  let html = '<div class="qc-title">👇 Toca per canviar les coses:</div><div class="qc-rows">';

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
    html += '<div class="qc-group qc-portals-group"><span class="qc-wname">➡️ Fletxes:</span>';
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
        html += `<button class="qc-portal-btn ${exists ? 'is-on' : 'is-off'}" data-qc-from="${a.id}" data-qc-to="${b.id}"${locked ? ' disabled title="Aquesta fletxa no es pot treure"' : ''}>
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
      ? '<div class="chk-ready-banner">🌟 Ja ho tens tot! Toca <strong>Comprova</strong>.</div>'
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
    document.getElementById('builder-feedback').innerHTML =
      `<strong>⚡ Mirem-ho a poc a poc</strong> ${whyHtml(ast, builderGraph.model, [ch.targetWorld])}`;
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
      fb.innerHTML = `🎉 <strong>Repte superat!</strong> ${whyHtml(ast, builderGraph.model, [ch.targetWorld])}`;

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
      fb.innerHTML = `🤏 <strong>Encara falta una cosa</strong> ${whyHtml(ast, builderGraph.model, [ch.targetWorld])}`;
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
  document.getElementById('builder-target-world').textContent =
    ch.initialModel.worlds.find(w => w.id === ch.targetWorld).name;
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
  fb.innerHTML = 'Canvia les targetes o les fletxes i toca <strong>🚀 Comprova</strong>.';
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

```


### Fitxer: `js/sound.js`
```javascript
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

export const sfx = new SoundFX();

// Sistema de confeti i espurnes còsmiques en Canvas
export function launchConfetti(intensity = 70) {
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

```


### Fitxer: `css/styles.css`
```css
/* ==========================================================================
   Multivers Modal — Tema Clar, Lluminós, Juvenil i Didàctic (Pastel & Crisp)
   ========================================================================== */

:root {
  --bg-deep: #f4f7ff;
  --bg-card: rgba(255, 255, 255, 0.93);
  --bg-card-solid: #ffffff;
  --bg-elevated: #eef2ff;
  --border-glow: rgba(99, 102, 241, 0.22);
  --cyan: #0891b2;
  --cyan-bright: #06b6d4;
  --magenta: #db2777;
  --gold: #d97706;
  --gold-soft: #fef3c7;
  --purple: #6366f1;
  --green: #059669;
  --coral: #e11d48;
  --text-main: #1e1b4b;
  --text-muted: #525888;
  --font-display: 'Fredoka', system-ui, -apple-system, sans-serif;
  --font-body: 'Nunito', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  --radius-lg: 22px;
  --radius-md: 14px;
  --shadow-card: 0 10px 30px rgba(79, 70, 229, 0.09);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  max-width: 100%;
  overflow-x: hidden;
  -webkit-text-size-adjust: 100%;
  font-size: 16.5px;
}

html[data-text-scale="large"] {
  font-size: 19px;
}

html[data-text-scale="xlarge"] {
  font-size: 21.5px;
}

body {
  background-color: var(--bg-deep);
  color: var(--text-main);
  font-family: var(--font-body);
  min-height: 100vh;
  max-width: 100%;
  overflow-x: hidden;
  line-height: 1.6;
}

h1, h2, h3, h4 {
  font-family: var(--font-display);
  letter-spacing: 0.2px;
  color: var(--text-main);
}

code {
  font-family: var(--font-mono);
  background: #eef2ff;
  color: #4338ca;
  border: 1px solid rgba(99, 102, 241, 0.24);
  padding: 2px 7px;
  border-radius: 7px;
  font-size: 0.93em;
}

.hidden {
  display: none !important;
}

/* Canvas de partícules de confeti */
#fx-canvas {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9999;
}

/* Fons cel pastel lluminós amb núvols d'energia suaus */
.cosmic-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  background: linear-gradient(135deg, #eef6ff 0%, #f8f5ff 48%, #ecfdf5 100%);
}

.nebula {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.55;
  animation: driftNebula 18s ease-in-out infinite alternate;
}

.nebula-1 {
  width: 480px;
  height: 480px;
  background: #c7d2fe;
  top: -120px;
  left: -100px;
}

.nebula-2 {
  width: 440px;
  height: 440px;
  background: #fbcfe8;
  bottom: -140px;
  right: -80px;
  animation-delay: -6s;
}

.nebula-3 {
  width: 360px;
  height: 360px;
  background: #a5f3fc;
  top: 38%;
  left: 42%;
  opacity: 0.5;
  animation-delay: -11s;
}

@keyframes driftNebula {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(45px, 35px) scale(1.14); }
}

/* ==================== TOPBAR ==================== */
.topbar {
  position: sticky;
  top: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: calc(10px + env(safe-area-inset-top, 0px)) calc(20px + env(safe-area-inset-right, 0px)) 10px calc(20px + env(safe-area-inset-left, 0px));
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border-glow);
  box-shadow: 0 4px 18px rgba(99, 102, 241, 0.06);
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  cursor: pointer;
  user-select: none;
}

.brand-portal-icon {
  font-size: 1.9rem;
  animation: spinPortal 9s linear infinite;
}

@keyframes spinPortal {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.brand-title {
  display: block;
  font-family: var(--font-display);
  font-size: 1.32rem;
  font-weight: 700;
  background: linear-gradient(90deg, #4f46e5, #0891b2, #db2777);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-sub {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: -3px;
}

.nav-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.nav-btn {
  background: transparent;
  color: var(--text-muted);
  border: 1px solid transparent;
  padding: 8px 15px;
  border-radius: 999px;
  font-family: var(--font-display);
  font-size: 0.96rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  color: var(--purple);
  background: #eef2ff;
}

.nav-btn.active {
  color: #ffffff;
  background: linear-gradient(135deg, #6366f1, #06b6d4);
  box-shadow: 0 6px 16px rgba(99, 102, 241, 0.3);
}

.player-hud {
  display: flex;
  align-items: center;
  gap: 10px;
}

.rank-pill, .xp-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 13px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.86rem;
  background: #eef2ff;
  color: var(--text-main);
  border: 1px solid rgba(99, 102, 241, 0.25);
}

.xp-pill {
  background: #fffbeb;
  color: #b45309;
  border-color: #fcd34d;
}

.icon-btn {
  background: #eef2ff;
  border: 1px solid var(--border-glow);
  color: var(--text-main);
  width: 38px;
  height: 38px;
  border-radius: 50%;
  font-size: 1.05rem;
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}

.icon-btn:hover {
  transform: scale(1.1);
  background: #e0e7ff;
}

.text-size-btn {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.92rem;
  width: auto;
  min-width: 38px;
  padding: 0 10px;
  border-radius: 999px;
}

/* ==================== CONTENIDOR PRINCIPAL ==================== */
.app-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 20px calc(18px + env(safe-area-inset-right, 0px)) calc(64px + env(safe-area-inset-bottom, 0px)) calc(18px + env(safe-area-inset-left, 0px));
}

.tab-panel {
  display: none;
  animation: fadeSlideUp 0.32s ease;
}

.tab-panel.active {
  display: block;
}

@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.card {
  background: var(--bg-card);
  backdrop-filter: blur(12px);
  border: 1.5px solid var(--border-glow);
  border-radius: var(--radius-lg);
  padding: 22px;
  box-shadow: var(--shadow-card);
}

/* Botons generals */
.btn {
  border: none;
  border-radius: 999px;
  font-family: var(--font-display);
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn:hover {
  transform: translateY(-2px) scale(1.02);
}

.btn:active {
  transform: translateY(0) scale(0.98);
}

.btn-lg {
  padding: 12px 24px;
  font-size: 1.03rem;
}

.btn-primary {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(99, 102, 241, 0.28);
}

.btn-secondary {
  background: #ecfeff;
  color: #0e7490;
  border: 1.8px solid #06b6d4;
}

.btn-success {
  background: linear-gradient(135deg, #10b981, #059669);
  color: #ffffff;
  box-shadow: 0 8px 20px rgba(16, 185, 129, 0.28);
}

.btn-scan {
  background: linear-gradient(135deg, #06b6d4, #4f46e5);
  color: #ffffff;
  padding: 10px 18px;
  font-size: 0.95rem;
  box-shadow: 0 5px 15px rgba(6, 182, 212, 0.28);
}

/* ==================== BASE / HERO ==================== */
.hero-card {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 28px;
  align-items: center;
  background: linear-gradient(145deg, #ffffff 0%, #f0f7ff 52%, #fdf2f8 100%);
  border: 1.5px solid rgba(99, 102, 241, 0.25);
  border-radius: 26px;
  padding: 30px;
  box-shadow: var(--shadow-card);
  margin-bottom: 30px;
}

.hero-tag {
  display: inline-block;
  padding: 5px 13px;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
  font-weight: 800;
  font-size: 0.84rem;
  margin-bottom: 12px;
}

.hero-content h1 {
  font-size: 2.35rem;
  line-height: 1.16;
  margin-bottom: 14px;
}

.gradient-text {
  background: linear-gradient(90deg, #4f46e5, #0891b2, #db2777);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.hero-lead {
  color: var(--text-muted);
  font-size: 1.06rem;
  margin-bottom: 20px;
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.hero-actions.centered {
  justify-content: center;
  margin-top: 18px;
}

.krip-welcome-strip {
  display: flex;
  align-items: center;
  gap: 14px;
  background: #f5f3ff;
  border: 1.5px solid #ddd6fe;
  padding: 11px 15px;
  border-radius: 16px;
}

.krip-avatar-sm {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  border: 2.5px solid #06b6d4;
  flex-shrink: 0;
  animation: floatMascot 3.4s ease-in-out infinite;
}

.krip-bubble-mini {
  font-size: 0.9rem;
  color: var(--text-main);
}

.hero-banner-frame {
  position: relative;
  border-radius: 20px;
  overflow: hidden;
  border: 3px solid #ffffff;
  box-shadow: 0 12px 30px rgba(79, 70, 229, 0.18);
}

.hero-img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.hero-banner-frame:hover .hero-img {
  transform: scale(1.04);
}

.floating-chip {
  position: absolute;
  padding: 6px 13px;
  border-radius: 999px;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 0.88rem;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.18);
  animation: floatMascot 3s ease-in-out infinite;
}

.chip-dia {
  top: 12px;
  left: 12px;
  background: rgba(236, 254, 255, 0.95);
  color: #0e7490;
  border: 1.5px solid #06b6d4;
}

.chip-box {
  bottom: 12px;
  right: 12px;
  background: rgba(255, 251, 235, 0.95);
  color: #b45309;
  border: 1.5px solid #f59e0b;
  animation-delay: -1.5s;
}

@keyframes floatMascot {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-6px); }
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 24px 0 14px;
}

.progress-counter {
  font-weight: 800;
  color: #0e7490;
  background: #cffafe;
  padding: 4px 13px;
  border-radius: 999px;
  font-size: 0.88rem;
}

.missions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.mission-tile {
  text-align: left;
  background: #ffffff;
  border: 1.5px solid var(--border-glow);
  border-radius: 18px;
  padding: 18px;
  color: var(--text-main);
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(79, 70, 229, 0.06);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.mission-tile:hover {
  transform: translateY(-4px);
  border-color: #6366f1;
  box-shadow: 0 12px 24px rgba(99, 102, 241, 0.14);
}

.mission-tile.is-done {
  border-color: #34d399;
  background: linear-gradient(160deg, #ecfdf5 0%, #ffffff 70%);
}

.mt-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  font-weight: 800;
  color: var(--gold);
  margin-bottom: 8px;
}

.mt-icon {
  font-size: 2.1rem;
  margin-bottom: 6px;
}

.mission-tile h3 {
  font-size: 1.12rem;
  margin-bottom: 4px;
}

.mission-tile p {
  font-size: 0.87rem;
  color: var(--text-muted);
}

.badges-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.badge-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 16px;
  background: #ffffff;
  border: 1.5px solid var(--border-glow);
  box-shadow: 0 4px 14px rgba(79, 70, 229, 0.05);
}

.badge-card.locked {
  opacity: 0.65;
  background: #f8fafc;
}

.badge-card.unlocked {
  border-color: #f59e0b;
  background: linear-gradient(135deg, #fffbeb 0%, #ffffff 75%);
}

.badge-icon {
  font-size: 2rem;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: #eef2ff;
  border-radius: 14px;
  flex-shrink: 0;
}

.badge-card h4 {
  font-size: 1rem;
}

.badge-card p {
  font-size: 0.82rem;
  color: var(--text-muted);
}

/* ==================== SECCIÓ AVENTURA ==================== */
.mission-selector-bar, .builder-picker {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 12px;
  margin-bottom: 14px;
}

.step-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
  padding: 8px 15px;
  border-radius: 999px;
  background: #ffffff;
  border: 1.5px solid var(--border-glow);
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 0.88rem;
  cursor: pointer;
  transition: all 0.18s ease;
}

.step-pill:hover {
  color: var(--purple);
  border-color: var(--purple);
}

.step-pill.active {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 14px rgba(99, 102, 241, 0.28);
}

.step-pill.done:not(.active) {
  border-color: #34d399;
  background: #ecfdf5;
  color: #047857;
}

.adventure-layout {
  display: grid;
  grid-template-columns: 0.92fr 1.18fr;
  gap: 20px;
  align-items: start;
}

.story-banner-wrap {
  position: relative;
  border-radius: 15px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  max-height: 225px;
  margin-bottom: 14px;
  border: 2px solid #eef2ff;
}

.story-banner-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mission-xp-tag {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(255, 255, 255, 0.94);
  color: #b45309;
  border: 1.5px solid #f59e0b;
  padding: 3px 11px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 0.82rem;
}

.mission-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.mission-icon-lg {
  font-size: 2.3rem;
}

.mission-sub {
  color: var(--cyan);
  font-size: 0.9rem;
  font-weight: 800;
}

.krip-dialog {
  display: flex;
  gap: 13px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.krip-avatar {
  width: 66px;
  height: 66px;
  border-radius: 50%;
  object-fit: cover;
  border: 2.5px solid #06b6d4;
  box-shadow: 0 6px 16px rgba(6, 182, 212, 0.25);
  flex-shrink: 0;
  animation: floatMascot 3.2s ease-in-out infinite;
}

.speech-bubble {
  background: #f0f9ff;
  border: 1.5px solid #7dd3fc;
  padding: 11px 14px;
  border-radius: 16px;
  border-top-left-radius: 4px;
  font-size: 0.92rem;
  color: var(--text-main);
  font-style: italic;
}

.story-body p {
  margin-bottom: 10px;
  font-size: 0.96rem;
}

.story-list {
  margin: 8px 0 12px 20px;
  font-size: 0.93rem;
}

.story-list li {
  margin-bottom: 5px;
}

.rule-box {
  padding: 12px 14px;
  border-radius: 13px;
  margin: 10px 0;
  font-size: 0.93rem;
}

/* Noms tècnics i símbols, plegats perquè no destorbin qui comença */
.curious-box {
  margin: 14px 0 4px;
  padding: 0 14px;
  border: 1px dashed #c7d2fe;
  border-radius: 13px;
  font-size: 0.9rem;
}

.curious-box summary {
  min-height: 44px;
  display: flex;
  align-items: center;
  font-weight: 700;
  color: var(--text-muted);
  cursor: pointer;
}

.why-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.why-list li {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.cyan-box {
  background: #ecfeff;
  border-left: 4px solid #06b6d4;
}

.gold-box {
  background: #fffbeb;
  border-left: 4px solid #f59e0b;
}

.purple-box {
  background: #f5f3ff;
  border-left: 4px solid #8b5cf6;
}

.pill-inline {
  background: #fef3c7;
  padding: 1px 8px;
  border-radius: 999px;
  font-weight: 800;
  color: #b45309;
}

.goal-banner {
  background: linear-gradient(135deg, #fffbeb, #fdf2f8);
  border: 1.5px solid #fcd34d;
  padding: 12px 16px;
  border-radius: 14px;
  margin-bottom: 14px;
}

.goal-label {
  font-size: 0.78rem;
  font-weight: 900;
  letter-spacing: 0.8px;
  color: #b45309;
  margin-bottom: 4px;
}

/* Llista interactiva de passos en viu (✅ / ⬜) */
.live-checklist {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chk-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 11px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.85);
  border: 1.5px solid #cbd5e1;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-main);
  transition: all 0.2s ease;
}

.chk-item.is-done {
  background: #ecfdf5;
  border-color: #34d399;
  color: #065f46;
}

.chk-ready-banner {
  margin-top: 4px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #dcfce7;
  border: 1.5px solid #16a34a;
  color: #14532d;
  font-size: 0.88rem;
  animation: fadeSlideUp 0.25s ease;
}

.pulse-ready {
  animation: pulseBtnReady 1.4s ease-in-out infinite;
}

@keyframes pulseBtnReady {
  0%, 100% { transform: scale(1); box-shadow: 0 8px 20px rgba(16, 185, 129, 0.28); }
  50% { transform: scale(1.03); box-shadow: 0 10px 28px rgba(16, 185, 129, 0.55); }
}

/* Banderola d'ajuda dins del visor de planetes */
.graph-helper-banner {
  padding: 7px 13px;
  font-size: 0.83rem;
  text-align: center;
  border-top: 1px solid #c7d2fe;
  background: rgba(255, 255, 255, 0.88);
  color: var(--text-main);
}

.graph-helper-banner.mode-portal,
.graph-helper-banner.mode-portal-step2 {
  background: #fef3c7;
  color: #92400e;
  border-top-color: #fcd34d;
}

.graph-helper-banner.mode-portal-step2 {
  background: #dcfce7;
  color: #14532d;
  border-top-color: #86efac;
}

/* Tauler de Comandaments Ràpids d'un sol toc sota el mapa */
.quick-controls-panel {
  margin-top: 10px;
  padding: 11px 13px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
}

.qc-title {
  font-size: 0.78rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--purple);
  margin-bottom: 8px;
}

.qc-rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.qc-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.qc-world-strip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  background: #ffffff;
  padding: 4px 8px;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}

.qc-wname {
  font-weight: 800;
  font-size: 0.84rem;
  color: var(--text-main);
  margin-right: 2px;
}

.qc-btn, .qc-portal-btn {
  padding: 5px 10px;
  border-radius: 8px;
  font-family: var(--font-body);
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.qc-btn.is-on {
  background: #fef08a;
  border: 1.5px solid #eab308;
  color: #1e1b4b;
}

.qc-btn.is-off {
  background: #f1f5f9;
  border: 1.5px solid #cbd5e1;
  color: #64748b;
}

.qc-portal-btn.is-on {
  background: #dcfce7;
  border: 1.5px solid #16a34a;
  color: #14532d;
}

.qc-portal-btn.is-off {
  background: #ffffff;
  border: 1.5px dashed #94a3b8;
  color: #475569;
}

.qc-btn:hover, .qc-portal-btn:hover {
  transform: translateY(-1px);
  border-color: var(--purple);
}

/* ==================== GRAF SVG I EINES (FONS CLAR!) ==================== */
.toolbar-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 10px;
}

.tool-group {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.tool-btn {
  background: #f1f5f9;
  color: var(--text-main);
  border: 1.5px solid #cbd5e1;
  padding: 7px 13px;
  border-radius: 11px;
  font-family: var(--font-body);
  font-weight: 800;
  font-size: 0.86rem;
  cursor: pointer;
  transition: all 0.16s ease;
}

.tool-btn:hover {
  border-color: var(--purple);
  background: #eef2ff;
}

.tool-btn.active {
  background: var(--purple);
  color: #ffffff;
  border-color: var(--purple);
}

.tool-btn.accent-scan {
  background: #fffbeb;
  border-color: #f59e0b;
  color: #b45309;
}

.tool-btn.accent-add {
  background: #ecfdf5;
  border-color: #10b981;
  color: #047857;
}

.graph-stage {
  background: radial-gradient(circle at 50% 45%, #ffffff 0%, #eef5ff 62%, #e0e7ff 100%);
  border: 2px solid #c7d2fe;
  border-radius: 18px;
  overflow: hidden;
  position: relative;
  box-shadow: inset 0 2px 12px rgba(99, 102, 241, 0.08);
}

.multiverse-svg {
  display: block;
  width: 100%;
  height: auto;
  user-select: none;
  touch-action: none;
}

.portal-flow-line {
  animation: portalFlow 1.1s linear infinite;
}

@keyframes portalFlow {
  to { stroke-dashoffset: -28; }
}

.twinkle-star {
  animation: starTwinkle 2.6s ease-in-out infinite alternate;
}

@keyframes starTwinkle {
  from { opacity: 0.2; }
  to { opacity: 0.75; }
}

.world-title-text {
  paint-order: stroke fill;
  stroke: rgba(20, 24, 58, 0.72);
  stroke-width: 3.2px;
  stroke-linejoin: round;
}

.world-node {
  cursor: grab;
  transition: filter 0.2s ease;
}

.world-node:active {
  cursor: grabbing;
}

.world-node:hover .planet-sphere {
  filter: brightness(1.08);
}

.selection-halo {
  animation: pulseHalo 1.8s ease-in-out infinite;
}

@keyframes pulseHalo {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.95; }
}

.prop-pill.clickable {
  cursor: pointer;
}

.prop-pill.clickable:hover rect {
  filter: brightness(0.96);
}

.portal-hit {
  cursor: pointer;
}

.laser-orb {
  filter: drop-shadow(0 0 6px currentColor);
}

.legend-strip {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 0.83rem;
  color: var(--text-muted);
  margin: 9px 0 12px;
}

.legend-tip {
  margin-left: auto;
  color: var(--purple);
  font-weight: 700;
}

.trace-box {
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  border-radius: 14px;
  padding: 13px 16px;
  margin-bottom: 14px;
}

.trace-box.status-ok {
  border-color: #10b981;
  background: #ecfdf5;
}

.trace-box.status-err {
  border-color: #f43f5e;
  background: #fff1f2;
}

.trace-title {
  font-family: var(--font-display);
  font-size: 1rem;
  margin-bottom: 4px;
}

.trace-body {
  font-size: 0.92rem;
  color: #334155;
}

.trace-badge {
  display: inline-block;
  padding: 2px 9px;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 800;
}

.trace-true {
  background: #d1fae5;
  color: #047857;
}

.trace-false {
  background: #ffe4e6;
  color: #be123c;
}

.mission-footer-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  flex-wrap: wrap;
}

/* ==================== LABORATORI ==================== */
.lab-layout {
  display: grid;
  grid-template-columns: 1.38fr 0.72fr;
  gap: 20px;
  align-items: start;
}

.formula-bar-wrap {
  margin-bottom: 14px;
}

.formula-input-group {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 9px;
  flex-wrap: wrap;
}

.formula-prefix {
  font-family: var(--font-display);
  font-weight: 600;
  color: var(--purple);
}

.formula-input {
  flex: 1;
  min-width: 210px;
  background: #ffffff;
  color: var(--text-main);
  border: 2px solid #a5b4fc;
  border-radius: 12px;
  padding: 10px 14px;
  font-family: var(--font-mono);
  font-size: 1.08rem;
}

.formula-input:focus {
  outline: none;
  border-color: var(--purple);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.18);
}

.symbol-keypad {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.sym-btn {
  background: #f8fafc;
  color: var(--text-main);
  border: 1.5px solid #cbd5e1;
  padding: 6px 12px;
  border-radius: 9px;
  font-family: var(--font-mono);
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
}

.sym-btn:hover {
  transform: translateY(-2px);
  border-color: var(--purple);
  background: #eef2ff;
}

.sym-btn.sym-modal {
  background: #ecfeff;
  color: #0e7490;
  border-color: #67e8f9;
}

.sym-btn.sym-prop {
  font-family: var(--font-body);
  background: #fffbeb;
  color: #b45309;
  border-color: #fde68a;
}

.formula-error {
  margin-top: 8px;
  color: var(--coral);
  font-size: 0.88rem;
  font-weight: 700;
}

/* Traductor a català planer i desglossament pas a pas */
.plain-catalan-strip {
  margin-top: 9px;
  padding: 9px 13px;
  border-radius: 11px;
  background: #ecfeff;
  border: 1.5px dashed #06b6d4;
  font-size: 0.89rem;
  color: #0f172a;
}

.subformula-steps {
  margin-top: 11px;
  padding-top: 10px;
  border-top: 1px solid #cbd5e1;
}

.substeps-heading {
  font-size: 0.83rem;
  color: var(--purple);
  font-weight: 700;
  margin-bottom: 7px;
}

.substeps-row {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.substep-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 10px;
  font-size: 0.8rem;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
}

.substep-chip.st-true {
  background: #f0fdf4;
  border-color: #6ee7b7;
}

.substep-chip.st-true strong {
  color: #047857;
}

.substep-chip.st-false {
  background: #fff1f2;
  border-color: #fda4af;
}

.substep-chip.st-false strong {
  color: #be123c;
}

.st-num {
  color: var(--purple);
  font-weight: 800;
}

.st-why {
  color: var(--text-muted);
  font-size: 0.76rem;
}

.preset-select {
  background: #ffffff;
  color: var(--text-main);
  border: 1.5px solid #06b6d4;
  border-radius: 10px;
  padding: 7px 12px;
  font-family: var(--font-body);
  font-weight: 800;
  cursor: pointer;
}

.side-help {
  font-size: 0.86rem;
  color: var(--text-muted);
  margin: 6px 0 14px;
}

.frame-props-list {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 16px;
}

.frame-prop-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
}

.frame-prop-item.is-ok {
  background: #f0fdf4;
  border-color: #86efac;
}

.fp-title {
  font-weight: 800;
  font-size: 0.9rem;
}

.fp-desc {
  font-size: 0.77rem;
  color: var(--text-muted);
}

.fp-active-tag {
  font-size: 0.76rem;
  color: #047857;
  font-weight: 800;
}

.btn-enforce {
  background: var(--purple);
  color: #ffffff;
  border: none;
  padding: 5px 11px;
  border-radius: 8px;
  font-weight: 800;
  font-size: 0.78rem;
  cursor: pointer;
}

.btn-enforce:hover {
  background: var(--magenta);
}

.systems-detected-box {
  background: #ecfeff;
  border: 1.5px solid #a5f3fc;
  border-radius: 13px;
  padding: 11px 13px;
  margin-bottom: 16px;
}

.sys-label {
  font-size: 0.82rem;
  font-weight: 800;
  color: #0e7490;
  margin-bottom: 7px;
}

.systems-chips {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.sys-chip {
  background: linear-gradient(135deg, #06b6d4, #6366f1);
  color: #ffffff;
  font-family: var(--font-display);
  font-weight: 700;
  padding: 3px 11px;
  border-radius: 999px;
  font-size: 0.86rem;
}

.quick-formulas-box h4 {
  margin-bottom: 8px;
  font-size: 0.96rem;
}

.quick-formula-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.qf-btn {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: var(--text-main);
  padding: 7px 10px;
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  font-size: 0.8rem;
}

.qf-btn:hover {
  border-color: #f59e0b;
  background: #fffbeb;
}

.qf-btn span {
  color: var(--text-muted);
  font-size: 0.76rem;
}

/* ==================== ARENA DE REPTES ==================== */
.arena-mode-switcher {
  display: flex;
  gap: 10px;
  margin-bottom: 18px;
}

.arena-tab-btn {
  padding: 10px 22px;
  border-radius: 999px;
  border: 1.5px solid var(--border-glow);
  background: #ffffff;
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 1rem;
  cursor: pointer;
}

.arena-tab-btn.active {
  background: linear-gradient(135deg, #f59e0b, #ec4899);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 5px 16px rgba(245, 158, 11, 0.28);
}

.arena-subpanel {
  display: none;
}

.arena-subpanel.active {
  display: block;
}

.builder-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 18px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.diff-chip {
  display: inline-block;
  background: #fce7f3;
  color: #be185d;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.target-formula-display {
  background: #fffbeb;
  border: 2px solid #f59e0b;
  padding: 10px 16px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.target-formula-display code {
  font-size: 1.25rem;
  margin-top: 4px;
}

.builder-feedback-row {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.trace-box.compact {
  flex: 1;
  margin-bottom: 0;
}

/* Quiz Quàntic */
.quiz-card {
  max-width: 780px;
  margin: 0 auto;
}

.quiz-lobby {
  text-align: center;
  padding: 20px 10px;
}

.krip-avatar-lg {
  width: 112px;
  height: 112px;
  border-radius: 50%;
  border: 3px solid #f59e0b;
  object-fit: cover;
  margin-bottom: 12px;
  box-shadow: 0 8px 22px rgba(245, 158, 11, 0.22);
  animation: floatMascot 3s ease-in-out infinite;
}

.highscore-banner {
  display: inline-block;
  margin-top: 14px;
  padding: 7px 18px;
  border-radius: 999px;
  background: #fef3c7;
  color: #b45309;
  font-weight: 700;
}

.quiz-hud {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  flex-wrap: wrap;
  gap: 8px;
}

.quiz-stat {
  font-family: var(--font-display);
  font-size: 1.05rem;
}

.combo-stat {
  color: #d97706;
}

.timer-bar-track {
  height: 8px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 20px;
}

.timer-bar-fill {
  height: 100%;
  width: 100%;
  background: linear-gradient(90deg, #06b6d4, #6366f1, #ec4899);
  transition: width 0.35s linear;
}

.q-counter {
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--purple);
  text-transform: uppercase;
}

.quiz-question-box h3 {
  font-size: 1.32rem;
  margin: 6px 0 18px;
}

.quiz-options-grid {
  display: grid;
  gap: 10px;
  margin-bottom: 16px;
}

.quiz-opt-btn {
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  padding: 13px 16px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1.5px solid #cbd5e1;
  color: var(--text-main);
  font-family: var(--font-body);
  font-size: 0.98rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;
}

.quiz-opt-btn:hover:not(:disabled) {
  border-color: var(--purple);
  background: #eef2ff;
  transform: translateX(4px);
}

.opt-letter {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: #e0e7ff;
  color: #4338ca;
  display: grid;
  place-items: center;
  font-family: var(--font-display);
  flex-shrink: 0;
}

.quiz-opt-btn.correct {
  background: #ecfdf5;
  border-color: #10b981;
}

.quiz-opt-btn.wrong {
  background: #fff1f2;
  border-color: #f43f5e;
}

.quiz-explain {
  padding: 13px 16px;
  border-radius: 13px;
  margin-bottom: 14px;
  font-size: 0.94rem;
}

.quiz-explain.ok {
  background: #ecfdf5;
  border: 1.5px solid #10b981;
}

.quiz-explain.err {
  background: #fff1f2;
  border: 1.5px solid #f43f5e;
}

.trophy-anim {
  font-size: 4rem;
  animation: floatMascot 2.2s ease-in-out infinite;
}

.final-score-line {
  font-size: 1.15rem;
  margin-top: 8px;
}

/* ==================== GRIMORI MODAL & SIMULADOR ==================== */
.grimoire-hero {
  display: flex;
  align-items: center;
  gap: 22px;
  margin-bottom: 20px;
}

.grimoire-banner-img {
  width: 220px;
  height: 125px;
  object-fit: cover;
  border-radius: 14px;
  border: 2px solid #a5f3fc;
  flex-shrink: 0;
}

.zero-sim-card {
  margin-bottom: 20px;
  border-color: #67e8f9;
  background: linear-gradient(145deg, #ffffff, #f0fdff);
}

.zero-sim-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.zero-switches {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.zero-switch-btn {
  padding: 11px 18px;
  border-radius: 14px;
  font-family: var(--font-body);
  font-size: 0.96rem;
  cursor: pointer;
  transition: all 0.16s ease;
}

.zero-switch-btn.on {
  background: #dcfce7;
  border: 2px solid #16a34a;
  color: #14532d;
  box-shadow: 0 4px 12px rgba(22, 163, 74, 0.15);
}

.zero-switch-btn.off {
  background: #ffe4e6;
  border: 2px solid #f43f5e;
  color: #881337;
}

.zero-results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(215px, 1fr));
  gap: 12px;
}

.zero-res-tile {
  padding: 13px;
  border-radius: 14px;
  background: #ffffff;
  border: 1.5px solid #cbd5e1;
}

.zero-res-tile.z-true {
  background: #f0fdf4;
  border-color: #6ee7b7;
}

.zero-res-tile.z-false {
  background: #fff1f2;
  border-color: #fda4af;
}

.zr-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.zr-top code {
  font-size: 1.1rem;
}

.zr-name {
  font-family: var(--font-display);
  font-weight: 600;
  margin-bottom: 4px;
}

.zero-res-tile p {
  font-size: 0.83rem;
  color: var(--text-muted);
}

.grimoire-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
}

.grim-card.span-2 {
  grid-column: span 2;
}

.grim-card h3 {
  margin-bottom: 12px;
}

.op-compare {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.op-tile {
  padding: 14px;
  border-radius: 14px;
}

.op-tile.cyan {
  background: #ecfeff;
  border: 1.5px solid #67e8f9;
}

.op-tile.gold {
  background: #fffbeb;
  border: 1.5px solid #fde68a;
}

.op-big {
  font-family: var(--font-mono);
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 4px;
}

.duality-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.duality-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  gap: 10px;
  flex-wrap: wrap;
}

.duality-list span {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.table-wrap {
  overflow-x: auto;
}

.grim-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.grim-table th, .grim-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

.grim-table th {
  color: var(--purple);
  font-family: var(--font-display);
}

.flavors-card {
  display: grid;
  grid-template-columns: 270px 1fr;
  gap: 20px;
  align-items: center;
}

.flavors-img {
  width: 100%;
  height: 215px;
  object-fit: cover;
  border-radius: 16px;
  border: 2px solid #fbcfe8;
}

.flavors-mini-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.flavor-item {
  background: #f8fafc;
  padding: 12px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
}

.flavor-item p {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-top: 4px;
}

/* ==================== TOAST DE MEDALLES ==================== */
.achievement-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 14px;
  background: #ffffff;
  color: var(--text-main);
  border: 2.5px solid #f59e0b;
  border-radius: 18px;
  padding: 14px 20px;
  box-shadow: 0 14px 36px rgba(79, 70, 229, 0.22);
  animation: popToast 0.35s cubic-bezier(0.18, 0.89, 0.32, 1.28);
}

@keyframes popToast {
  from { transform: translateY(40px) scale(0.85); opacity: 0; }
  to { transform: translateY(0) scale(1); opacity: 1; }
}

.toast-icon {
  font-size: 2.2rem;
}

.toast-label {
  font-size: 0.72rem;
  font-weight: 900;
  letter-spacing: 0.9px;
  color: #d97706;
}

.toast-title {
  font-family: var(--font-display);
  font-size: 1.15rem;
}

/* Commutador Aprèn / Practica: només visible en una sola columna */
.mission-view-switch,
.mission-learn-cta {
  display: none;
}

.mv-btn {
  flex: 1;
  min-height: 44px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-display);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}

.mv-btn.active {
  background: #ffffff;
  color: #4338ca;
  box-shadow: 0 2px 8px rgba(79, 70, 229, 0.18);
}

.plain-catalan-strip summary {
  cursor: pointer;
}

/* ==================== RESPONSIVE (iPhone & Galaxy Z Fold Plegat / Desplegat) ==================== */
@media (max-width: 960px) {
  .hero-card,
  .adventure-layout,
  .lab-layout,
  .flavors-card,
  .grimoire-grid {
    grid-template-columns: 1fr;
  }

  .grim-card.span-2 {
    grid-column: span 1;
  }

  /* Missió en dues pantalles: història i exercici */
  .mission-view-switch {
    display: flex;
    gap: 4px;
    padding: 4px;
    margin-bottom: 12px;
    border-radius: 999px;
    background: #e0e7ff;
  }

  .mission-learn-cta {
    display: flex;
    justify-content: center;
    margin-top: 16px;
  }

  .adventure-layout[data-view="learn"] .workspace-card,
  .adventure-layout[data-view="practice"] .story-card {
    display: none;
  }

  .flavors-mini-grid,
  .op-compare {
    grid-template-columns: 1fr;
  }

  .grimoire-hero {
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 680px) {
  html {
    font-size: 18.5px;
  }

  html[data-text-scale="large"] {
    font-size: 21px;
  }

  html[data-text-scale="xlarge"] {
    font-size: 23.5px;
  }

  .topbar {
    padding-left: calc(12px + env(safe-area-inset-left, 0px));
    padding-right: calc(12px + env(safe-area-inset-right, 0px));
    gap: 8px;
  }

  .brand-title {
    font-size: 1.2rem;
  }

  .brand-sub {
    display: none;
  }

  .nav-tabs {
    order: 3;
    width: 100%;
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding-bottom: 4px;
    gap: 7px;
  }

  .nav-tabs::-webkit-scrollbar {
    display: none;
  }

  .nav-btn {
    white-space: nowrap;
    padding: 9px 15px;
    font-size: 0.98rem;
    flex-shrink: 0;
  }

  .rank-pill #hud-rank-title {
    display: none;
  }

  .rank-pill, .xp-pill {
    padding: 6px 11px;
    font-size: 0.92rem;
  }

  .icon-btn {
    width: 38px;
    height: 38px;
    font-size: 1.05rem;
  }

  .icon-btn:hover {
  transform: scale(1.1);
  background: #e0e7ff;
}

.text-size-btn {
    width: auto;
    padding: 0 11px;
    font-size: 0.95rem;
  }

  .app-main {
    padding-top: 12px;
    padding-left: calc(8px + env(safe-area-inset-left, 0px));
    padding-right: calc(8px + env(safe-area-inset-right, 0px));
  }

  .hero-card {
    padding: 18px 16px;
    gap: 16px;
    border-radius: 20px;
  }

  .hero-content h1 {
    font-size: 1.72rem;
    line-height: 1.2;
  }

  .hero-lead,
  .story-body p,
  .story-list,
  .rule-box,
  .speech-bubble,
  #mission-goal-text,
  #builder-desc,
  .trace-body,
  .quiz-opt-btn,
  .quiz-explain {
    font-size: 1.02rem;
    line-height: 1.58;
  }

  .chk-item,
  .plain-catalan-strip,
  .krip-bubble-mini,
  .mission-tile p,
  .badge-card p,
  .flavor-item p,
  .zero-res-tile p {
    font-size: 0.96rem;
    line-height: 1.5;
  }

  .step-pill,
  .tool-btn,
  .qc-btn,
  .qc-portal-btn,
  .qc-wname,
  .sym-btn,
  .substep-chip,
  .graph-helper-banner,
  .legend-strip {
    font-size: 0.94rem;
  }

  .qc-btn, .qc-portal-btn {
    padding: 8px 13px;
  }

  .tool-btn {
    padding: 9px 14px;
  }

  .sym-btn {
    padding: 9px 14px;
    font-size: 1.05rem;
  }

  .btn-lg {
    width: 100%;
    padding: 14px 20px;
    font-size: 1.08rem;
  }

  .card {
    padding: 14px;
    border-radius: 18px;
  }

  .graph-stage {
    margin-left: -4px;
    margin-right: -4px;
    border-radius: 15px;
  }

  .multiverse-svg {
    min-height: 270px;
  }

  .grimoire-banner-img {
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
  }

  .flavors-img {
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 10;
  }

  .mission-footer-actions .btn-lg,
  .builder-feedback-row .btn-lg {
    width: 100%;
  }

  .achievement-toast {
    left: 14px;
    right: 14px;
    bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  }

  /* ---- Navegació inferior i botó d'acció fixos ---- */
  :root {
    --nav-h: 60px;
    --action-h: 72px;
    --safe-b: env(safe-area-inset-bottom, 0px);
  }

  /* Un filtre o una transformació en un avantpassat faria que «fixed» no es fixés a la pantalla */
  .topbar,
  #tab-adventure .card {
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }

  .topbar {
    position: static;
    flex-wrap: nowrap;
  }

  .tab-panel {
    animation-name: fadeOnly;
  }

  .brand {
    gap: 6px;
    min-width: 0;
  }

  .brand-title {
    font-size: 18px;
    line-height: 1.15;
  }

  .player-hud {
    gap: 6px;
    flex-shrink: 0;
  }

  .rank-pill, .xp-pill {
    font-size: 14px;
    padding: 6px 9px;
  }

  .icon-btn, .text-size-btn {
    width: auto;
    min-width: 44px;
    height: 44px;
    font-size: 16px;
  }

  .nav-tabs {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 100;
    gap: 0;
    overflow: visible;
    padding: 4px calc(4px + env(safe-area-inset-right, 0px)) calc(4px + var(--safe-b)) calc(4px + env(safe-area-inset-left, 0px));
    background: #ffffff;
    border-top: 1px solid var(--border-glow);
    box-shadow: 0 -4px 18px rgba(99, 102, 241, 0.1);
  }

  .nav-btn,
  .nav-btn.active {
    flex: 1 1 0;
    min-width: 0;
    height: calc(var(--nav-h) - 8px);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    padding: 0;
    border-radius: 12px;
    font-size: 12px;
    line-height: 1.2;
    box-shadow: none;
  }

  .nav-btn.active {
    background: #e0e7ff;
    color: #3730a3;
  }

  .nav-ico {
    font-size: 21px;
  }

  html[data-text-scale="large"] .nav-btn { font-size: 13px; }
  html[data-text-scale="xlarge"] .nav-btn { font-size: 14px; }

  .app-main {
    padding-bottom: calc(var(--nav-h) + var(--safe-b) + 24px);
  }

  #tab-adventure {
    padding-bottom: var(--action-h);
  }

  .mission-learn-cta,
  .mission-footer-actions {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(var(--nav-h) + var(--safe-b));
    z-index: 90;
    height: var(--action-h);
    margin: 0;
    padding: 8px 12px;
    flex-wrap: nowrap;
    align-items: center;
    background: linear-gradient(rgba(244, 247, 255, 0), #f4f7ff 28%);
    pointer-events: none;
  }

  .mission-learn-cta .btn-lg,
  .mission-footer-actions .btn-lg {
    pointer-events: auto;
    min-height: 52px;
    padding: 8px 16px;
  }

  /* Un cop superada, l'acció principal és passar a la següent */
  .mission-footer-actions:has(#btn-next-mission:not(.hidden)) #btn-check-mission {
    display: none;
  }

  /* Ordre a l'exercici: objectiu, eines, dibuix, explicació, passos, comandaments i llegenda */
  .adventure-layout[data-view="practice"] .workspace-card {
    display: flex;
    flex-direction: column;
  }

  .workspace-card .goal-banner {
    display: contents;
  }

  .workspace-card .goal-label {
    display: none;
  }

  #mission-goal-text {
    padding: 10px 12px;
    margin-bottom: 10px;
    border-radius: 14px;
    background: linear-gradient(135deg, #fffbeb, #fdf2f8);
    border: 1.5px solid #fcd34d;
    font-size: 0.96rem;
    line-height: 1.45;
  }

  #mission-trace-box { order: 1; }
  #mission-checklist { order: 2; }
  #mission-quick-controls { order: 3; }
  #mission-catalan-strip { order: 4; }
  .workspace-card .legend-strip { order: 5; }

  .workspace-card .graph-helper-banner {
    padding: 6px 10px;
    font-size: 0.8rem;
    line-height: 1.4;
  }

  #mission-trace-box {
    margin: 10px 0 0;
    scroll-margin-bottom: calc(var(--nav-h) + var(--action-h) + var(--safe-b) + 8px);
  }

  #mission-trace-box.is-idle {
    display: none;
  }

  .mission-toolbar,
  .mission-toolbar .tool-group {
    flex-wrap: nowrap;
    gap: 5px;
  }

  .mission-toolbar .tool-group {
    display: contents;
  }

  .mission-toolbar .tool-btn {
    flex: 1 1 0;
    min-width: 0;
    min-height: 50px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 4px 0;
    font-size: 12px;
    line-height: 1.25;
  }

  .mission-toolbar .tool-btn.hidden {
    display: none;
  }

  .mission-toolbar .tool-ico {
    font-size: 17px;
  }

  .wide-only {
    display: none;
  }

  .mission-selector-bar {
    padding-bottom: 6px;
    margin-bottom: 8px;
    scrollbar-width: none;
  }

  .mission-selector-bar::-webkit-scrollbar {
    display: none;
  }

  .achievement-toast {
    top: calc(12px + env(safe-area-inset-top, 0px));
    bottom: auto;
  }
}

/* iPhone estret: a la capçalera no hi cap tot amb la lletra gran */
@media (max-width: 400px) {
  .rank-pill {
    display: none;
  }
}

/* Mòbil en horitzontal: el dibuix ha de cabre sencer a la pantalla */
@media (min-width: 681px) and (max-width: 960px) and (max-height: 500px) {
  .multiverse-svg {
    width: 527px;
    max-width: 100%;
    margin: 0 auto;
  }
}

@keyframes fadeOnly {
  from { opacity: 0; }
  to { opacity: 1; }
}

```


### Fitxer: `mobile/ios/MultiversModal/App.swift`
```swift
import SwiftUI
import WebKit

@main
struct MultiversModalApp: App {
    var body: some Scene {
        WindowGroup {
            ZStack {
                Color(red: 244.0 / 255.0, green: 247.0 / 255.0, blue: 1.0)
                    .ignoresSafeArea()
                MultiversWebView()
            }
            .preferredColorScheme(.light)
        }
    }
}

struct MultiversWebView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []

        let webView = WKWebView(frame: CGRect(x: 0, y: 0, width: 430, height: 932), configuration: config)
        let bg = UIColor(red: 244.0 / 255.0, green: 247.0 / 255.0, blue: 1.0, alpha: 1.0)
        webView.isOpaque = false
        webView.backgroundColor = bg
        webView.scrollView.backgroundColor = bg
        webView.scrollView.bounces = true
        webView.scrollView.showsHorizontalScrollIndicator = false

        if let wwwURL = Bundle.main.url(forResource: "www", withExtension: nil) {
            let indexURL = wwwURL.appendingPathComponent("index.html")
            webView.loadFileURL(indexURL, allowingReadAccessTo: wwwURL)
        }
        return webView
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

```
