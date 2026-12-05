import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConCopilot } from '../../compartido/pruebas/ayudantes-e2e.js';

test('GET /api/providers/copilot da la cuenta y lo gastado', E2E, async (t) => {
  const { pedir } = await abrirConCopilot(t, { login: 'ana' });
  assert.deepEqual(await pedir('', 'GET'), { status: 200, body: { ok: true, loggedIn: true, login: 'ana', via: null, usage: { usedPercent: 15, used: 30, total: 200, resetsAt: null } } });
});

test('sin sesión de Copilot lo dice', E2E, async (t) => {
  const { pedir } = await abrirConCopilot(t);
  assert.deepEqual(await pedir('', 'GET'), { status: 200, body: { ok: true, loggedIn: false, login: null, via: null, usage: null } });
});
