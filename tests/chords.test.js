const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/chords.js');

const name = (frets, tuning = 'standard', flats = false) => {
  const notes = C.frettedNotes(frets, C.TUNINGS[tuning]).map((n) => n.midi);
  return C.chordName(C.identify(notes)[0], flats);
};

test('acordes abertos comuns', () => {
  assert.strictEqual(name([null, 3, 2, 0, 1, 0]), 'C');
  assert.strictEqual(name([3, 2, 0, 0, 0, 3]), 'G');
  assert.strictEqual(name([null, null, 0, 2, 3, 2]), 'D');
  assert.strictEqual(name([0, 2, 2, 1, 0, 0]), 'E');
  assert.strictEqual(name([null, 0, 2, 2, 2, 0]), 'A');
  assert.strictEqual(name([null, 0, 2, 2, 1, 0]), 'Am');
  assert.strictEqual(name([null, null, 0, 2, 3, 1]), 'Dm');
  assert.strictEqual(name([0, 2, 2, 0, 0, 0]), 'Em');
});

test('pestanas e tétrades', () => {
  assert.strictEqual(name([1, 3, 3, 2, 1, 1]), 'F');
  assert.strictEqual(name([null, 2, 4, 4, 3, 2]), 'Bm');
  assert.strictEqual(name([3, 2, 0, 0, 0, 1]), 'G7');
  assert.strictEqual(name([null, 0, 2, 1, 2, 0]), 'A7M');
  assert.strictEqual(name([null, null, 0, 2, 1, 2]), 'D7');
  assert.strictEqual(name([null, 0, 2, 0, 1, 0]), 'Am7');
  assert.strictEqual(name([null, 2, 3, 2, 3, null]), 'Bm7(b5)');
});

test('power chord, sus e inversões', () => {
  assert.strictEqual(name([3, 5, 5, null, null, null]), 'G5');
  assert.strictEqual(name([null, null, 0, 2, 3, 3]), 'Dsus4');
  assert.strictEqual(name([null, 0, 2, 2, 0, 0]), 'Asus2');
  assert.strictEqual(name([0, 3, 2, 0, 1, 0]), 'C/E');
  assert.strictEqual(name([2, 0, 0, 2, 3, 2]), 'D/F#');
});

test('bemóis e afinação drop D', () => {
  assert.strictEqual(name([null, 1, 3, 3, 3, 1], 'standard', true), 'Bb');
  assert.strictEqual(name([0, 0, 0, null, null, null], 'dropD'), 'D5');
});

test('nota única ou nada tocado não é acorde', () => {
  assert.deepStrictEqual(C.identify([]), []);
  assert.deepStrictEqual(C.identify([45, 57]), []);
});

test('todos os presets são reconhecidos com o próprio nome', () => {
  for (const [label, frets] of Object.entries(C.PRESETS)) {
    assert.strictEqual(name(frets), label, label);
  }
});
