import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConCopilot } from '../../compartido/pruebas/ayudantes-e2e.js';
import { EN_MARCHA } from '../../compartido/pruebas/constantes.js';
import { ESPERA } from './constantes.js';

test('POST /api/providers/copilot/login da el código y la dirección', E2E, async (t) => {
  const { pedir } = await abrirConCopilot(t);
  assert.deepEqual(await pedir('/login', 'POST'), { status: 200, body: EN_MARCHA });
});

test('al cerrar SIA se cierra la entrada a medias', E2E, async (t) => {
  const { pedir, cerrar, entradaViva, entradaSuelta } = await abrirConCopilot(t);
  await pedir('/login', 'POST');
  cerrar();
  await t.waitFor(() => assert.equal(entradaViva(), false), ESPERA);
  assert.equal(entradaSuelta(), false);
});
