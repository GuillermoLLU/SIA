import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cogidasPedidas, conFoto } from './ayudantes-e2e.js';
import { QUIEN_COGE } from './constantes-e2e.js';

test('Coger la siguiente: con doble clic la pide una sola vez y abre la que le ha tocado', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_COGE, entorno: conFoto });
  const pedidas = cogidasPedidas(pagina);
  await pagina.dblclick('[data-take]:not([disabled])');
  await pagina.waitForSelector('[data-wtab="notes"]');
  assert.deepEqual([pedidas.length, errores], [1, []]);
});
