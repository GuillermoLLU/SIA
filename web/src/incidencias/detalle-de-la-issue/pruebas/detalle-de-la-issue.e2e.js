import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto } from './ayudantes-e2e.js';
import { PASOS, QUIEN_MIRA } from './constantes-e2e.js';

test('El detalle de la issue: al abrirla sale en su pestaña, con un paso del historial por cada cambio de estado', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.waitForSelector(`[data-wpanel="detail"]:not([hidden]) ${conMarca('historial')}`);
  assert.deepEqual([await pagina.$eval(conMarca('historial'), (lista) => lista.children.length), errores], [PASOS, []]);
});
