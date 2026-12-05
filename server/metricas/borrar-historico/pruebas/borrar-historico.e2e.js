import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

test('borra el histórico de este ordenador: las métricas vuelven a no tener datos', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t, { filas: [INCIDENCIA] });
  await pedir('/metrics/update', { token, metodo: 'POST' });
  assert.deepEqual(await pedir('/metrics/clear', { token, metodo: 'POST' }), { status: 200, body: { cleared: true } });
  assert.deepEqual(await pedir('/metrics', { token }), { status: 200, body: { data: null } });
});
