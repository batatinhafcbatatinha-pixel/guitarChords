(function (root) {
  'use strict';

  const STRINGS = {
    pt: {
      title: 'Identificador de Acordes',
      subtitle: 'Clique nas casas do braço para montar o acorde. Toque na pestana para alternar corda solta / abafada.',
      notRecognized: 'Acorde não reconhecido',
      empty: 'Selecione as notas no braço',
      singleNote: 'Nota',
      alternatives: 'Também pode ser',
      notes: 'Notas',
      intervals: 'Intervalos',
      play: 'Tocar',
      clear: 'Limpar',
      share: 'Copiar link',
      copied: 'Link copiado!',
      tuning: 'Afinação',
      notation: 'Notação',
      sharps: 'Sustenidos (♯)',
      flats: 'Bemóis (♭)',
      presets: 'Acordes prontos',
      theme: 'Alternar tema',
      language: 'Idioma',
      missing: 'sem',
      fifth: 'quinta',
      tunings: {
        standard: 'Padrão (E A D G B E)',
        dropD: 'Drop D (D A D G B E)',
        halfDown: 'Meio tom abaixo (Eb)',
        dadgad: 'DADGAD',
        openG: 'Open G (D G D G B D)',
      },
      footer: 'Feito com HTML, CSS e JavaScript puro — funciona offline.',
    },
    en: {
      title: 'Guitar Chord Finder',
      subtitle: 'Click frets on the neck to build a chord. Tap the nut to toggle open / muted strings.',
      notRecognized: 'Chord not recognized',
      empty: 'Pick notes on the fretboard',
      singleNote: 'Note',
      alternatives: 'Could also be',
      notes: 'Notes',
      intervals: 'Intervals',
      play: 'Play',
      clear: 'Clear',
      share: 'Copy link',
      copied: 'Link copied!',
      tuning: 'Tuning',
      notation: 'Notation',
      sharps: 'Sharps (♯)',
      flats: 'Flats (♭)',
      presets: 'Common chords',
      theme: 'Toggle theme',
      language: 'Language',
      missing: 'no',
      fifth: 'fifth',
      tunings: {
        standard: 'Standard (E A D G B E)',
        dropD: 'Drop D (D A D G B E)',
        halfDown: 'Half step down (Eb)',
        dadgad: 'DADGAD',
        openG: 'Open G (D G D G B D)',
      },
      footer: 'Built with plain HTML, CSS and JavaScript — works offline.',
    },
  };

  let lang = 'pt';

  function t(key) {
    const parts = key.split('.');
    let value = STRINGS[lang];
    for (const p of parts) value = value && value[p];
    return value === undefined ? key : value;
  }

  function setLang(next) {
    lang = STRINGS[next] ? next : 'pt';
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
      el.setAttribute('aria-label', el.title);
    });
    document.title = t('title');
  }

  root.I18n = { t, setLang, get lang() { return lang; } };
})(window);
