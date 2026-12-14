import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { porNacimiento, problemaDeLasFamilias, problemaDelCodigo } from '../ayudantes-reglas.js';

const POR_ID = new Map([['INC1', issue('INC1')], ['INC2', issue('INC2', { status: 'RESOLVED' })], ['INC3', issue('INC3', { status: 'CLOSED' })], ['INC000000000009', issue('INC000000000009')]]);

for (const [otra, problema] of [
  ['INC2', null],
  ['  INC2  ', null],
  ['INC000000000009', null],
  ['', 'Escribe el código de la incidencia.'],
  ['   ', 'Escribe el código de la incidencia.'],
  [undefined, 'Escribe el código de la incidencia.'],
  [7, 'Escribe el código de la incidencia.'],
  ['hola', 'El código es INC seguido de cifras.'],
  ['inc2', 'El código es INC seguido de cifras.'],
  ['INC', 'El código es INC seguido de cifras.'],
  ['INC2 😀', 'El código es INC seguido de cifras.'],
  ['INC-2', 'El código es INC seguido de cifras.'],
  ['INC1', 'Una incidencia no se relaciona consigo misma.'],
  ['INC4', 'Esa incidencia no está en la foto.'],
  [`INC${'9'.repeat(5000)}`, 'Esa incidencia no está en la foto.'],
  ['INC3', 'Una incidencia cerrada no se puede relacionar: Remedy no deja modificarla.'],
]) {
  test(`relacionar INC1 con ${JSON.stringify(otra)?.slice(0, 30)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDelCodigo('INC1', otra, POR_ID), problema));
}

test('la que se trata, cerrada, tampoco se relaciona', () => assert.equal(problemaDelCodigo('INC3', 'INC1', POR_ID), 'Una incidencia cerrada no se puede relacionar: Remedy no deja modificarla.'));

const familia = (padre, cambios = {}) => ({ parent: { id: padre, status: 'ASSIGNED', inPhoto: true, ...cambios }, children: [] });

for (const [caso, mia, suya, problema] of [
  ['dos sueltas', null, null, null],
  ['la mía en una familia con la padre abierta', familia('INC1'), null, null],
  ['la otra en una familia con la padre resuelta', null, familia('INC5', { status: 'RESOLVED' }), null],
  ['las dos en la misma familia', familia('INC1'), familia('INC1'), 'Esa incidencia ya está en la familia.'],
  ['cada una en su familia', familia('INC1'), familia('INC5'), 'Las dos ya tienen familia: no se unen dos familias.'],
  ['la padre fuera de la foto', null, familia('INC5', { status: null, inPhoto: false }), 'La padre no está en la foto: no se puede saber si está cerrada.'],
  ['la padre cerrada', familia('INC5', { status: 'CLOSED' }), null, 'La padre está cerrada: Remedy no deja modificarla.'],
]) {
  test(`familias: ${caso}`, () => assert.equal(problemaDeLasFamilias(mia, suya), problema));
}

test('por nacimiento: primero la que entró antes y, a la misma hora, por su código', () => {
  const antes = issue('INC9', { reported: '2026-10-01 08:00' });
  const despues = issue('INC1', { reported: '2026-10-02 08:00' });
  const gemela = issue('INC2', { reported: '2026-10-02 08:00' });
  assert.deepEqual([gemela, despues, antes].sort(porNacimiento).map(({ id }) => id), ['INC9', 'INC1', 'INC2']);
  assert.deepEqual([porNacimiento(antes, despues) < 0, porNacimiento(despues, antes) > 0, porNacimiento(antes, antes)], [true, true, 0]);
});
