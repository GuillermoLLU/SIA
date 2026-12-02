import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cercaDeLaCaja, siguiente } from '../ayudantes-reglas.js';

for (const [antes, paso, alFinal, despues] of [
  [[false, 0], -20, false, [false, 20]],
  [[false, 0], -36, false, [false, 36]],
  [[false, 0], -37, false, [true, 37]],
  [[false, 20], -17, false, [true, 37]],
  [[true, 40], -1, false, [true, 41]],
  [[true, 0], -5, false, [true, 5]],
  [[true, 50], 30, false, [true, 0]],
  [[false, 20], 1, false, [false, 0]],
  [[true, 50], 0, false, [true, 50]],
  [[false, 50], 0, false, [false, 50]],
  [[true, 50], 300, true, [false, 0]],
  [[true, 50], -300, true, [false, 0]],
  [[true, 50], 0, true, [false, 0]],
]) {
  test(`${antes[0] ? 'escondida' : 'a la vista'} con ${antes[1]} subidos, ${paso} ${alFinal ? 'al final' : 'a medias'}: ${despues[0] ? 'escondida' : 'a la vista'} con ${despues[1]}`, () => {
    const { escondida, subido } = siguiente({ escondida: antes[0], subido: antes[1] }, { paso, alFinal });
    assert.deepEqual([escondida, subido], despues);
  });
}

for (const [y, abajo, alto, cerca] of [[700, 800, 100, true], [672, 800, 100, true], [671, 800, 100, false], [0, 800, 100, false], [800, 800, 0, true], [-1, 0, 0, true], [-29, 0, 0, false]]) {
  test(`en ${y}, con la caja de ${alto} pegada a ${abajo}, ${cerca ? 'se está cerca' : 'no se está cerca'}`, () => assert.equal(cercaDeLaCaja({ y, abajo, alto }), cerca));
}
