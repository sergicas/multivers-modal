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
