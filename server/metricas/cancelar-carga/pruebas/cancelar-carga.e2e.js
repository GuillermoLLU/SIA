import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';

test('sin nada en marcha, no hay nada que cancelar', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t);
  assert.deepEqual(await pedir('/metrics/cancel', { token, metodo: 'POST' }), { status: 200, body: { cancelled: false } });
});
