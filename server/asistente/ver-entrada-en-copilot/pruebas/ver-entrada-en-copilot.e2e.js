import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConCopilot, esperarA } from '../../compartido/pruebas/ayudantes-e2e.js';
import { EN_MARCHA } from '../../compartido/pruebas/constantes.js';

test('GET /api/providers/copilot/login dice cómo va, y al autorizar, que ha entrado', E2E, async (t) => {
  const { pedir, autorizar } = await abrirConCopilot(t);
  await pedir('/login', 'POST');
  assert.deepEqual(await pedir('/login', 'GET'), { status: 200, body: EN_MARCHA });
  autorizar();
  await esperarA(async () => !(await pedir('/login', 'GET')).body.running);
  assert.deepEqual((await pedir('/login', 'GET')).body, { ...EN_MARCHA, running: false, ok: true });
});
