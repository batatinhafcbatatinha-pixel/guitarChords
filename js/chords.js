// Lógica pura de teoria musical: sem DOM, para poder ser testada no Node.
(function (root) {
  'use strict';

  const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

  // Afinações em MIDI, da 6ª corda (mais grave) para a 1ª (mais aguda).
  const TUNINGS = {
    standard: [40, 45, 50, 55, 59, 64], // E A D G B E
    dropD: [38, 45, 50, 55, 59, 64],    // D A D G B E
    halfDown: [39, 44, 49, 54, 58, 63], // Eb Ab Db Gb Bb Eb
    dadgad: [38, 45, 50, 55, 57, 62],   // D A D G A D
    openG: [38, 43, 50, 55, 59, 62],    // D G D G B D
  };

  // Fórmulas dos acordes (intervalos em semitons a partir da tônica).
  // `optional` lista intervalos que podem faltar (a quinta justa costuma ser omitida).
  // `rank` desempata: quanto menor, mais "comum" o acorde.
  const CHORD_TYPES = [
    { id: 'maj', symbol: '', intervals: [0, 4, 7], rank: 0 },
    { id: 'min', symbol: 'm', intervals: [0, 3, 7], rank: 0 },
    { id: '5', symbol: '5', intervals: [0, 7], rank: 1 },
    { id: '7', symbol: '7', intervals: [0, 4, 7, 10], optional: [7], rank: 1 },
    { id: 'm7', symbol: 'm7', intervals: [0, 3, 7, 10], optional: [7], rank: 1 },
    { id: 'maj7', symbol: '7M', intervals: [0, 4, 7, 11], optional: [7], rank: 1 },
    { id: 'sus4', symbol: 'sus4', intervals: [0, 5, 7], rank: 2 },
    { id: 'sus2', symbol: 'sus2', intervals: [0, 2, 7], rank: 2 },
    { id: '6', symbol: '6', intervals: [0, 4, 7, 9], optional: [7], rank: 2 },
    { id: 'm6', symbol: 'm6', intervals: [0, 3, 7, 9], optional: [7], rank: 2 },
    { id: 'dim', symbol: 'dim', intervals: [0, 3, 6], rank: 2 },
    { id: 'aug', symbol: 'aug', intervals: [0, 4, 8], rank: 2 },
    { id: 'add9', symbol: 'add9', intervals: [0, 2, 4, 7], optional: [7], rank: 2 },
    { id: 'madd9', symbol: 'm(add9)', intervals: [0, 2, 3, 7], optional: [7], rank: 2 },
    { id: '7sus4', symbol: '7sus4', intervals: [0, 5, 7, 10], optional: [7], rank: 2 },
    { id: 'm7b5', symbol: 'm7(b5)', intervals: [0, 3, 6, 10], rank: 2 },
    { id: 'dim7', symbol: 'º', intervals: [0, 3, 6, 9], rank: 2 },
    { id: 'mMaj7', symbol: 'm(7M)', intervals: [0, 3, 7, 11], optional: [7], rank: 3 },
    { id: '9', symbol: '9', intervals: [0, 2, 4, 7, 10], optional: [7], rank: 3 },
    { id: 'm9', symbol: 'm9', intervals: [0, 2, 3, 7, 10], optional: [7], rank: 3 },
    { id: 'maj9', symbol: '7M(9)', intervals: [0, 2, 4, 7, 11], optional: [7], rank: 3 },
    { id: '69', symbol: '6/9', intervals: [0, 2, 4, 7, 9], optional: [7], rank: 3 },
    { id: '7b9', symbol: '7(b9)', intervals: [0, 1, 4, 7, 10], optional: [7], rank: 3 },
    { id: '7#9', symbol: '7(#9)', intervals: [0, 3, 4, 7, 10], optional: [7], rank: 3 },
    { id: '11', symbol: '11', intervals: [0, 2, 4, 5, 7, 10], optional: [2, 4, 7], rank: 4 },
    { id: '13', symbol: '13', intervals: [0, 4, 7, 9, 10], optional: [7], rank: 4 },
  ];

  const INTERVAL_NAMES = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', '#5', '6', 'b7', '7'];

  const pc = (midi) => ((midi % 12) + 12) % 12;

  function noteName(pitchClass, useFlats) {
    return (useFlats ? FLAT_NAMES : SHARP_NAMES)[pc(pitchClass)];
  }

  // frets: array de 6 posições (6ª→1ª corda). null = corda abafada, 0 = solta, n = casa.
  function frettedNotes(frets, tuning) {
    const notes = [];
    frets.forEach((fret, i) => {
      if (fret === null || fret === undefined) return;
      notes.push({ string: i, fret, midi: tuning[i] + fret });
    });
    return notes;
  }

  /**
   * Identifica o(s) acorde(s) formado(s) pelas notas tocadas.
   * Retorna uma lista ordenada (melhor primeiro) de
   * { root, bass, type, symbol, missing, score }.
   */
  function identify(midiNotes) {
    if (!midiNotes.length) return [];
    const bass = pc(Math.min(...midiNotes));
    const pcs = [...new Set(midiNotes.map(pc))];
    if (pcs.length < 2) return [];

    const candidates = [];
    for (const rootPc of pcs) {
      const present = new Set(pcs.map((p) => pc(p - rootPc)));
      for (const type of CHORD_TYPES) {
        const formula = new Set(type.intervals);
        const extra = [...present].filter((i) => !formula.has(i));
        if (extra.length) continue;
        const missing = type.intervals.filter((i) => !present.has(i));
        const optional = type.optional || [];
        if (missing.some((i) => !optional.includes(i))) continue;
        // Um acorde precisa de pelo menos 3 notas reais, exceto o power chord.
        if (type.id !== '5' && present.size < 3) continue;

        let score = 100;
        score -= missing.length * 8;
        score -= type.rank * 4;
        if (rootPc === bass) score += 25; // tônica no baixo é a leitura mais natural
        candidates.push({
          root: rootPc,
          bass,
          type: type.id,
          symbol: type.symbol,
          missing,
          score,
        });
      }
    }
    return candidates.sort((a, b) => b.score - a.score);
  }

  function chordName(match, useFlats) {
    if (!match) return null;
    let name = noteName(match.root, useFlats) + match.symbol;
    if (match.bass !== match.root) name += '/' + noteName(match.bass, useFlats);
    return name;
  }

  function intervalName(rootPc, notePc) {
    return INTERVAL_NAMES[pc(notePc - rootPc)];
  }

  // Shapes prontos (6ª→1ª corda) para a barra de atalhos.
  const PRESETS = {
    C: [null, 3, 2, 0, 1, 0],
    D: [null, null, 0, 2, 3, 2],
    E: [0, 2, 2, 1, 0, 0],
    F: [1, 3, 3, 2, 1, 1],
    G: [3, 2, 0, 0, 0, 3],
    A: [null, 0, 2, 2, 2, 0],
    Am: [null, 0, 2, 2, 1, 0],
    Dm: [null, null, 0, 2, 3, 1],
    Em: [0, 2, 2, 0, 0, 0],
    Bm: [null, 2, 4, 4, 3, 2],
    G7: [3, 2, 0, 0, 0, 1],
    'A7M': [null, 0, 2, 1, 2, 0],
  };

  const api = {
    TUNINGS,
    CHORD_TYPES,
    PRESETS,
    SHARP_NAMES,
    FLAT_NAMES,
    pc,
    noteName,
    frettedNotes,
    identify,
    chordName,
    intervalName,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Chords = api;
})(typeof window !== 'undefined' ? window : globalThis);
