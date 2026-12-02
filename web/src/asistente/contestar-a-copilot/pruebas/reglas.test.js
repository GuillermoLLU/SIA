import { test } from 'node:test';
import assert from 'node:assert/strict';
import { respuestaDe, seDescarto } from '../ayudantes-reglas.js';

for (const [resultado, si] of [['[Request interrupted by user]', true], ['The plan was rejected by the user.', true], ['Aprobado.', false], ['"a"="b"', false], ['', false]]) {
  test(`con «${resultado}» ${si ? 'se descartó' : 'no se descartó'}`, () => assert.equal(seDescarto({ resultado }), si));
}

for (const [pregunta, resultado, respuesta] of [
  ['¿Té?', '"¿Té?"="Sí"', 'Sí'],
  ['¿Dices "té"?', '"¿Dices "té"?"="No, "café""', 'No, "café"'],
  ['¿Té?', '"¿Té?"=""', ''],
  ['', '""="x"', 'x'],
  ['😀', '"😀"="😀"', '😀'],
]) {
  test(`de ${resultado} la respuesta es «${respuesta}»`, () => assert.equal(respuestaDe({ pregunta, resultado }), respuesta));
}
