(function () {
  'use strict';

  const { t } = I18n;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const FRETS = 15;
  const STRINGS = 6;
  const INLAYS = [3, 5, 7, 9, 15];
  const DOUBLE_INLAY = 12;

  // Geometria do braço (unidades do viewBox).
  const W = 1100;
  const H = 240;
  const NUT_X = 64;
  const END_X = W - 16;
  const TOP = 34;
  const BOTTOM = H - 34;

  const state = {
    frets: [null, null, null, null, null, null], // 6ª → 1ª corda
    tuning: 'standard',
    flats: false,
  };

  const $ = (id) => document.getElementById(id);
  const svg = $('fretboard');

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch { /* modo privado */ }
  }

  // Posição real das casas (regra dos 12 semitons), normalizada para caber no SVG.
  const fretX = (() => {
    const raw = (n) => 1 - Math.pow(2, -n / 12);
    const total = raw(FRETS);
    return (n) => NUT_X + ((END_X - NUT_X) * raw(n)) / total;
  })();

  // Visão de quem toca: a 6ª corda (mi grave) fica em cima e a 1ª (mi agudo) embaixo.
  const stringY = (stringIdx) => TOP + ((BOTTOM - TOP) * stringIdx) / (STRINGS - 1);

  function el(name, attrs = {}, parent) {
    const node = document.createElementNS(SVG_NS, name);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    if (parent) parent.appendChild(node);
    return node;
  }

  function drawBoard() {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = '';

    el('rect', { x: NUT_X, y: TOP - 14, width: END_X - NUT_X, height: BOTTOM - TOP + 28, rx: 6, class: 'wood' }, svg);

    const midY = (TOP + BOTTOM) / 2;
    for (const n of INLAYS) {
      el('circle', { cx: (fretX(n - 1) + fretX(n)) / 2, cy: midY, r: 8, class: 'inlay' }, svg);
    }
    const cx12 = (fretX(DOUBLE_INLAY - 1) + fretX(DOUBLE_INLAY)) / 2;
    el('circle', { cx: cx12, cy: stringY(1) + (stringY(2) - stringY(1)) / 2, r: 8, class: 'inlay' }, svg);
    el('circle', { cx: cx12, cy: stringY(3) + (stringY(4) - stringY(3)) / 2, r: 8, class: 'inlay' }, svg);

    for (let n = 1; n <= FRETS; n++) {
      el('line', { x1: fretX(n), x2: fretX(n), y1: TOP - 14, y2: BOTTOM + 14, class: 'fret' }, svg);
      const num = el('text', { x: (fretX(n - 1) + fretX(n)) / 2, y: H - 4, class: 'fret-num' }, svg);
      num.textContent = n;
    }
    el('rect', { x: NUT_X - 5, y: TOP - 14, width: 7, height: BOTTOM - TOP + 28, class: 'nut' }, svg);

    for (let s = 0; s < STRINGS; s++) {
      const y = stringY(s);
      el('line', { x1: NUT_X, x2: END_X, y1: y, y2: y, class: 'string', 'stroke-width': 1 + (STRINGS - 1 - s) * 0.45 }, svg);
    }

    // Áreas clicáveis: uma por casa + uma na pestana (solta/abafada).
    const hit = el('g', { class: 'hits' }, svg);
    const half = (BOTTOM - TOP) / (STRINGS - 1) / 2;
    for (let s = 0; s < STRINGS; s++) {
      const y = stringY(s) - half;
      const nut = el('rect', { x: 0, y, width: NUT_X - 4, height: half * 2, class: 'hit', 'data-string': s, 'data-fret': 0 }, hit);
      nut.addEventListener('click', () => toggleOpen(s));
      for (let n = 1; n <= FRETS; n++) {
        const r = el('rect', {
          x: fretX(n - 1), y, width: fretX(n) - fretX(n - 1), height: half * 2,
          class: 'hit', 'data-string': s, 'data-fret': n,
        }, hit);
        r.addEventListener('click', () => toggleFret(s, n));
      }
    }

    el('g', { id: 'markers' }, svg);
  }

  function toggleFret(s, n) {
    state.frets[s] = state.frets[s] === n ? null : n;
    update(true, s);
  }

  function toggleOpen(s) {
    state.frets[s] = state.frets[s] === 0 ? null : 0;
    update(true, s);
  }

  function currentMatches() {
    const tuning = Chords.TUNINGS[state.tuning];
    const notes = Chords.frettedNotes(state.frets, tuning);
    return { notes, matches: Chords.identify(notes.map((n) => n.midi)) };
  }

  function drawMarkers(notes, best) {
    const g = $('markers');
    g.innerHTML = '';
    const tuning = Chords.TUNINGS[state.tuning];
    for (let s = 0; s < STRINGS; s++) {
      const fret = state.frets[s];
      const y = stringY(s);
      const label = el('text', { x: NUT_X / 2 - 8, y: y + 5, class: 'nut-label' }, g);
      if (fret === null) { label.textContent = '×'; label.classList.add('muted'); }
      else if (fret === 0) { label.textContent = '○'; }

      const openName = el('text', { x: NUT_X / 2 + 16, y: y + 4, class: 'open-name' }, g);
      openName.textContent = Chords.noteName(tuning[s], state.flats);

      if (fret === null || fret === 0) continue;
      const cx = (fretX(fret - 1) + fretX(fret)) / 2;
      const isRoot = best && Chords.pc(tuning[s] + fret) === best.root;
      el('circle', { cx, cy: y, r: 13, class: 'dot' + (isRoot ? ' root' : '') }, g);
      const txt = el('text', { x: cx, y: y + 4.5, class: 'dot-label' }, g);
      txt.textContent = Chords.noteName(tuning[s] + fret, state.flats);
    }
  }

  function renderInfo(notes, matches) {
    const nameEl = $('chord-name');
    const altEl = $('alternatives');
    const notesEl = $('notes');
    const best = matches[0];
    altEl.textContent = '';
    nameEl.classList.toggle('dim', !best);

    if (!notes.length) {
      nameEl.textContent = t('empty');
    } else if (best) {
      nameEl.textContent = Chords.chordName(best, state.flats);
      const seen = new Set([nameEl.textContent]);
      const alts = [];
      for (const m of matches.slice(1)) {
        const n = Chords.chordName(m, state.flats);
        if (!seen.has(n)) { seen.add(n); alts.push(n); }
        if (alts.length === 3) break;
      }
      if (alts.length) altEl.textContent = `${t('alternatives')}: ${alts.join(' · ')}`;
      if (best.missing.includes(7)) altEl.textContent = `(${t('missing')} ${t('fifth')}) ${altEl.textContent}`.trim();
    } else {
      const unique = new Set(notes.map((n) => Chords.pc(n.midi)));
      nameEl.textContent = unique.size === 1
        ? `${t('singleNote')}: ${Chords.noteName(notes[0].midi, state.flats)}`
        : t('notRecognized');
    }

    const ordered = [...notes].sort((a, b) => a.midi - b.midi);
    const uniqueNotes = [...new Set(ordered.map((n) => Chords.noteName(n.midi, state.flats)))];
    notesEl.innerHTML = '';
    if (uniqueNotes.length) {
      const root = best ? best.root : Chords.pc(ordered[0].midi);
      const pcsSeen = new Set();
      for (const n of ordered) {
        const p = Chords.pc(n.midi);
        if (pcsSeen.has(p)) continue;
        pcsSeen.add(p);
        const chip = document.createElement('span');
        chip.className = 'chip' + (best && p === best.root ? ' root' : '');
        chip.innerHTML = `<b></b><small></small>`;
        chip.querySelector('b').textContent = Chords.noteName(p, state.flats);
        chip.querySelector('small').textContent = Chords.intervalName(root, p);
        notesEl.appendChild(chip);
      }
    }
  }

  function writeHash() {
    const shape = state.frets.map((f) => (f === null ? 'x' : f)).join('-');
    const hash = `#s=${shape}&t=${state.tuning}${state.flats ? '&b=1' : ''}`;
    history.replaceState(null, '', hash);
  }

  function readHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    const shape = params.get('s');
    if (shape) {
      const parts = shape.split('-');
      if (parts.length === STRINGS) {
        state.frets = parts.map((p) => {
          const n = parseInt(p, 10);
          return Number.isInteger(n) && n >= 0 && n <= FRETS ? n : null;
        });
      }
    }
    const tuning = params.get('t');
    if (tuning && Chords.TUNINGS[tuning]) state.tuning = tuning;
    if (params.get('b') === '1') state.flats = true;
  }

  function update(sound = false, stringIdx = null) {
    const { notes, matches } = currentMatches();
    drawMarkers(notes, matches[0]);
    renderInfo(notes, matches);
    writeHash();
    if (sound && stringIdx !== null && state.frets[stringIdx] !== null) {
      Sound.pluck(Chords.TUNINGS[state.tuning][stringIdx] + state.frets[stringIdx]);
    }
  }

  // ---- Áudio: síntese simples de corda dedilhada (Karplus-Strong) ----
  const Sound = (() => {
    let ctx = null;
    const context = () => {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    };

    function pluck(midi, when = 0) {
      const ac = context();
      if (!ac) return;
      const freq = 440 * Math.pow(2, (midi - 69) / 12);
      const duration = 2.2;
      const sr = ac.sampleRate;
      const buffer = ac.createBuffer(1, Math.floor(sr * duration), sr);
      const data = buffer.getChannelData(0);
      const period = Math.round(sr / freq);
      const ring = new Float32Array(period);
      for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
      let idx = 0;
      for (let i = 0; i < data.length; i++) {
        const next = (idx + 1) % period;
        const v = 0.996 * 0.5 * (ring[idx] + ring[next]);
        data[i] = ring[idx];
        ring[idx] = v;
        idx = next;
      }
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const gain = ac.createGain();
      gain.gain.value = 0.35;
      src.connect(gain).connect(ac.destination);
      src.start(ac.currentTime + when);
    }

    function strum(midis) {
      midis.forEach((m, i) => pluck(m, i * 0.045));
    }

    return { pluck, strum };
  })();

  // ---- Controles ----
  function buildPresets() {
    const box = $('presets');
    box.innerHTML = '';
    for (const [label, frets] of Object.entries(Chords.PRESETS)) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset';
      b.textContent = label;
      b.addEventListener('click', () => {
        state.tuning = 'standard';
        $('tuning').value = 'standard';
        state.frets = [...frets];
        update();
        playChord();
      });
      box.appendChild(b);
    }
  }

  function buildTuningOptions() {
    const sel = $('tuning');
    const current = state.tuning;
    sel.innerHTML = '';
    for (const key of Object.keys(Chords.TUNINGS)) {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = t(`tunings.${key}`);
      sel.appendChild(opt);
    }
    sel.value = current;
  }

  function buildNotationOptions() {
    const sel = $('notation');
    sel.innerHTML = '';
    for (const [value, key] of [['sharp', 'sharps'], ['flat', 'flats']]) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = t(key);
      sel.appendChild(opt);
    }
    sel.value = state.flats ? 'flat' : 'sharp';
  }

  function playChord() {
    const tuning = Chords.TUNINGS[state.tuning];
    Sound.strum(Chords.frettedNotes(state.frets, tuning).map((n) => n.midi));
  }

  function applyLanguage(lang) {
    I18n.setLang(lang);
    storageSet('lang', lang);
    $('language').value = I18n.lang;
    buildTuningOptions();
    buildNotationOptions();
    update();
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    storageSet('theme', theme);
  }

  function init() {
    readHash();
    const storedTheme = storageGet('theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(storedTheme || (prefersDark ? 'dark' : 'light'));

    drawBoard();
    buildPresets();

    $('tuning').addEventListener('change', (e) => { state.tuning = e.target.value; update(); });
    $('notation').addEventListener('change', (e) => { state.flats = e.target.value === 'flat'; update(); });
    $('language').addEventListener('change', (e) => applyLanguage(e.target.value));
    $('theme-toggle').addEventListener('click', () => {
      applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
    });
    $('play').addEventListener('click', playChord);
    $('clear').addEventListener('click', () => { state.frets = Array(STRINGS).fill(null); update(); });
    $('share').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        const btn = $('share');
        btn.textContent = t('copied');
        setTimeout(() => { btn.textContent = t('share'); }, 1500);
      } catch { /* clipboard indisponível */ }
    });

    const browserLang = (navigator.language || 'pt').startsWith('pt') ? 'pt' : 'en';
    applyLanguage(storageGet('lang') || browserLang);
  }

  init();
})();
