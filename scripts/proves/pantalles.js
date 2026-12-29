// Juga l'app sencera dins del navegador i apunta el que no funciona o no hi cap. Ho executa pantalles.swift.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const out = [];
const seen = { missions: 0, reptes: 0, casos: 0, frases: 0, preguntes: 0 };
// Si l'app ja falla en arrencar, jugar-la només donaria errors que no s'entenen
if (window.__errors.length) return { problems: window.__errors.map(e => `error de l'app en arrencar: ${e}`), seen };
for (const f of ['700 20px Fredoka', '600 20px Nunito', '700 20px "JetBrains Mono"']) {
  if (!(await document.fonts.load(f)).length) out.push(`no es carrega la lletra ${f}`);
}
for (const img of document.images) if (!img.naturalWidth) out.push(`imatge que no es veu: ${img.getAttribute('src')}`);
if (!$('.app-version')?.textContent.trim()) out.push('no es veu la marca de versió');

const over = (tag, root) => {
  const W = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > W + 1) out.push(`${tag}: la pàgina és més ampla que la pantalla (${document.documentElement.scrollWidth})`);
  const R = $(root).getBoundingClientRect();
  for (const e of $$(`${root} button, ${root} .pr-card, ${root} .pr-scene, ${root} .pr-toggle, ${root} select`)) {
    if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
    const r = e.getBoundingClientRect();
    if (!r.width) continue;
    const name = e.textContent.trim().slice(0, 30);
    if (r.right > W + 1 || r.left < -1 || (e.matches('.pr-card') && r.right > R.right + 1)) out.push(`${tag}: surt de la pantalla «${name}»`);
    if (e.scrollWidth > e.clientWidth + 2 && !e.matches('.pr-card, select, [data-act=reset]')) out.push(`${tag}: text tallat «${name}»`);
  }
};

// Respon que no, prem «Ajuda'm», toca el que s'assenyala i, quan torna a preguntar, respon que sí
const play = (tag, root) => {
  const answer = (yes) => $(`${root} [data-answer="${yes}"]`);
  const next = $(`${root} [data-act=next]`);
  over(tag, root);
  answer(true).click();
  if ($(`${root} [data-prop], ${root} [data-from]`)) out.push(`${tag}: accepta que ja és veritat`);
  answer(false).click();
  const day = $(`${root} [data-act=day]`);
  for (let n = 0; next.hidden; n++) {
    over(`${tag} pas`, root);
    if (day && !day.hidden) {
      // Un altre dia: es torna a mirar, i tampoc no es pot dir que ja és veritat
      day.click();
      answer(true).click();
      if ($(`${root} [data-prop]`)) out.push(`${tag}: accepta que ja és veritat el segon dia`);
      answer(false).click();
      continue;
    }
    if (!answer(true).hidden) {
      answer(false).click();
      if (!next.hidden) out.push(`${tag}: s'acaba responent que no`);
      answer(true).click();
      if (day && !day.hidden) continue;
      if (next.hidden) { out.push(`${tag}: no es pot acabar`); return; }
      break;
    }
    $(`${root} [data-act=help]`).click();
    const pointed = $(`${root} .is-pointed`);
    if (!pointed || n > 11) { out.push(`${tag}: no es pot acabar`); return; }
    pointed.click();
  }
  over(`${tag} acabada`, root);
};

// La primera missió: una resposta equivocada no fa avançar i, amb les bones, s'acaba
const playWindow = (tag, root) => {
  const answer = (yes) => $(`${root} [data-answer="${yes}"]`);
  const weather = $(`${root} [data-act=weather]`);
  const next = $(`${root} [data-act=next]`);
  over(tag, root);
  answer(true).click();
  if (!weather.hidden) out.push(`${tag}: amb sol, accepta que plou`);
  answer(false).click();
  over(`${tag} canvi`, root);
  if (weather.hidden) { out.push(`${tag}: no es pot fer ploure`); return; }
  weather.click();
  answer(false).click();
  if (!next.hidden) out.push(`${tag}: amb pluja, accepta que no plou`);
  answer(true).click();
  if (next.hidden) out.push(`${tag}: no es pot acabar`);
  over(`${tag} acabada`, root);
};

for (const scale of ['normal', 'large', 'xlarge']) {
  document.documentElement.setAttribute('data-text-scale', scale);
  $('[data-tab=home]').click();
  over(`${scale} inici`, '#tab-home');

  $('[data-tab=adventure]').click();
  const missions = $$('[data-step]').length;
  for (let i = 0; i < missions; i++) {
    $(`[data-step="${i}"]`).click();
    $('#btn-go-practice').click();
    if ($('#mission-practice-window').hidden) play(`${scale} missió ${i}`, '#mission-practice-board');
    else playWindow(`${scale} missió ${i}`, '#mission-practice-window');
    seen.missions++;
  }

  $('[data-tab=arena]').click();
  $('[data-amode=builder]').click();
  const builders = $$('[data-bidx]').length;
  for (let i = 0; i < builders; i++) {
    $(`[data-bidx="${i}"]`).click();
    play(`${scale} repte ${i + 1}`, '#builder-practice');
    seen.reptes++;
  }

  $('[data-amode=detective]').click();
  const cases = $$('[data-didx]').length;
  for (let i = 0; i < cases; i++) {
    const tag = `${scale} cas ${i + 1}`;
    $(`[data-didx="${i}"]`).click();
    over(tag, '#detective-practice');
    for (const b of $$('#detective-practice [data-verdict]')) if (!b.hidden) b.click();
    over(`${tag} prova`, '#detective-practice');
    for (const id of $$('#detective-practice .is-pickable').map(c => c.dataset.card)) {
      $(`#detective-practice [data-card="${id}"].is-pickable`)?.click();
    }
    if ($('#detective-practice [data-act=next]').hidden) out.push(`${tag}: no es pot acabar`);
    seen.casos++;
  }

  $('[data-amode=quiz]').click();
  for (const start of ['#btn-start-easy-quiz', '#btn-start-timed-quiz']) {
    $(start).click();
    for (let n = 0; $('#quiz-gameover').classList.contains('hidden') && n < 60; n++) {
      over(`${scale} pregunta ${n + 1}`, '#quiz-play');
      $('.quiz-opt-btn').click();
      $('#btn-quiz-next').click();
      seen.preguntes++;
    }
    if ($('#quiz-gameover').classList.contains('hidden')) out.push(`${scale}: les preguntes no s'acaben`);
    $('#btn-back-quiz-lobby').click();
  }

  // Totes les frases que es poden fer amb els dos desplegables del Laboratori
  $('[data-tab=lab]').click();
  const values = (id) => [...$(id).options].filter(o => o.value).map(o => o.value);
  const choose = (id, value) => { $(id).value = value; $(id).dispatchEvent(new Event('change')); };
  for (const mode of values('#pb-mode')) {
    for (const what of values('#pb-what')) {
      choose('#pb-mode', mode);
      choose('#pb-what', what);
      const result = $('#pb-result').textContent;
      if (!/(certa|falsa)/.test(result) || /undefined/.test(result) || $('#pb-mode').value !== mode || $('#pb-what').value !== what) {
        out.push(`${scale} Laboratori: la frase ${mode}+${what} no funciona: ${result}`);
      }
      seen.frases++;
    }
  }
  over(`${scale} Laboratori`, '.phrase-builder-box');

  $('[data-tab=grimoire]').click();
  over(`${scale} Grimori`, '#tab-grimoire');
  $('[data-gmode=experts]').click();
  over(`${scale} Grimori d'experts`, '#tab-grimoire');
  $('[data-gmode=kids]').click();
}

for (const r of performance.getEntriesByType('resource')) if (!r.name.startsWith('file:')) out.push(`es connecta a internet: ${r.name}`);
for (const e of window.__errors) out.push(`error de l'app: ${e}`);
if (Object.values(seen).some(n => !n)) out.push(`hi ha una part que no s'ha pogut jugar: ${JSON.stringify(seen)}`);
return { problems: [...new Set(out)], seen };
