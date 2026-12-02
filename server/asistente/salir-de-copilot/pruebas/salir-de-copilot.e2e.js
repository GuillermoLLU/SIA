import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConCopilot } from '../../compartido/pruebas/ayudantes-e2e.js';

test('POST /api/providers/copilot/logout cierra la sesión de Copilot', E2E, async (t) => {
  const { pedir, hayCuenta } = await abrirConCopilot(t, { login: 'ana' });
  assert.deepEqual(await pedir('/logout', 'POST'), { status: 200, body: { ok: true } });
  assert.equal(hayCuenta(), false);
});
