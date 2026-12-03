import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { MOVIMIENTOS, NOTAS } from './constantes.js';

test('el seguimiento de una issue en SIA: sus movimientos y sus notas, por orden', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { plataforma: { movimientos: MOVIMIENTOS, notas: NOTAS } });
  const { status, body } = await pedir('/issues/INC1/timeline', { token });
  assert.deepEqual([status, body.timeline.map(({ type, text }) => [type, text])], [200, [['claimed', undefined], ['transferred', 'Lleva dos llamadas.'], ['note', 'El centro confirma.'], ['released', undefined]]]);
});
