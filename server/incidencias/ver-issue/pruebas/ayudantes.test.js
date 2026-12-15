import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { delMismoCentro, esNueva, quienLaTiene } from '../ayudantes.js';

test('quién la tiene en SIA, o nadie', () => assert.deepEqual([quienLaTiene([{ issue_id: 'INC2', user_id: 'u', user_name: 'Luis', claimed_at: 'ayer' }], 'INC2'), quienLaTiene([{ issue_id: 'INC2' }], 'INC1')], [{ id: 'u', name: 'Luis', at: 'ayer' }, null]));

test('las del mismo centro, sin ella; sin centro, ninguna', () => assert.deepEqual([delMismoCentro([issue('INC1'), issue('INC2'), issue('INC3', { center: '' })], issue('INC1')).map(({ id }) => id), delMismoCentro([issue('INC1', { center: '' }), issue('INC3', { center: '' })], issue('INC1', { center: '' }))], [['INC2'], []]));

for (const [caso, worklog, notas, familia, nueva] of [
  ['sin notas ni familia', [], [], null, true],
  ['sin worklog en la foto', undefined, [], null, true],
  ['con notas de Remedy que no son del método', [{ text: 'Llamada al centro' }], [], null, true],
  ['con notas de SIA sin etiqueta o con una que no es del método', [], [{ tag: null }, { tag: 'CALLOK' }], null, true],
  ['con una nota del método en Remedy', [{ text: '[ANÁLISIS] Revisado' }], [], null, false],
  ['con una nota del método en SIA', [], [{ tag: 'SITUACION INICIAL' }], null, false],
  ['en una familia', [], [], { parent: { id: 'INC9' }, children: [] }, false],
]) {
  test(`nueva ${caso}: ${nueva ? 'sí' : 'no'}`, () => assert.equal(esNueva(issue('INC1', { worklog }), notas, familia), nueva));
}
