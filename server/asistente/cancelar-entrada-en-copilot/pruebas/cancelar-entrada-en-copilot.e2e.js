import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConCopilot } from '../../compartido/pruebas/ayudantes-e2e.js';
import { EN_MARCHA } from '../../compartido/pruebas/constantes.js';

test('POST /api/providers/copilot/cancel deja la entrada en marcha', E2E, async (t) => {
  const { pedir } = await abrirConCopilot(t);
  await pedir('/login', 'POST');
  assert.deepEqual(await pedir('/cancel', 'POST'), { status: 200, body: { ...EN_MARCHA, running: false, error: 'Cancelado.' } });
});
