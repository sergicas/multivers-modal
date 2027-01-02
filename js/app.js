// Controlador principal de Lògica per a jugar
import {
  PROP_META,
  parseFormula,
  formatAST,
  evaluateAST,
  evaluateAllWorlds,
  explainAtWorld,
  formulaToCatalan,
  breakdownSubformulas,
  checkFrameProperties,
  enforceFrameProperty
} from './logic-engine.js';
import { MultiverseGraph } from './graph-view.js';
import { Practice, WindowPractice, PracticeBoard, DetectivePractice, plainName } from './practice.js';
import {
  RANKS,
  BADGES,
  MISSIONS,
  BUILDER_CHALLENGES,
  DETECTIVE_CHALLENGES,
  EASY_QUIZ_BANK,
  QUIZ_BANK,
  QUIZ_ROUND_SIZE,
  LAB_PRESETS
} from './missions-data.js';
import { sfx, launchConfetti } from './sound.js';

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
