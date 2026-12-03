import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { BOTON } from '../constantes.js';
import { conFoto, miradasPedidas } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Mirar los Jira: con doble clic en Refrescar los mira una sola vez y avisa de que la mesa está al día', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  const pedidas = miradasPedidas(pagina);
  await pagina.dblclick(`${BOTON}:not([disabled])`);
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector(`${BOTON}:not([disabled])`);
  assert.deepEqual([pedidas.length, errores], [1, []]);
});
