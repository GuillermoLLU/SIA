import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faltaElCodigo, peticionDe } from '../ayudantes-reglas.js';
import { AVISO, FALTA_EL_CODIGO } from '../constantes.js';

for (const [texto, falta] of [['INC1', false], [' INC1 ', false], ['😀', false], ['', true], ['   ', true], [' \n\t ', true]]) {
  test(`${JSON.stringify(texto)}: ${falta ? 'falta' : 'no falta'} el código`, () => assert.equal(faltaElCodigo(texto), falta));
}

test('la petición lleva el código sin espacios a los lados, y lo de dentro tal cual', () => {
  assert.deepEqual([peticionDe('  INC1 \n'), peticionDe('INC 1'), peticionDe(`INC${'9'.repeat(5000)}`).with.length], [{ with: 'INC1' }, { with: 'INC 1' }, 5003]);
  assert.deepEqual([FALTA_EL_CODIGO, AVISO], ['Falta: el código de la incidencia.', 'Incidencias relacionadas.']);
});
