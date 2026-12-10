import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { abrirElBoton, modo } from './ayudantes-e2e.js';

test('el botón claro/oscuro cambia al otro tema una sola vez aunque se haga doble clic, y se queda al recargar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  await abrirElBoton(pagina);
  const claro = await modo(pagina);
  await pagina.dblclick(conMarca('claro-u-oscuro'));
  const oscuro = await modo(pagina);
  await pagina.reload();
  await pagina.locator(conMarca('abrir-configuracion')).waitFor();
  assert.deepEqual([claro, oscuro, await modo(pagina)], [['light', '#f7f7f7'], ['dark', '#121212'], ['dark', '#121212']]);
  assert.deepEqual(errores, []);
});
