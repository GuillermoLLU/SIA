import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cajaALaVista, conTraspaso } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('La caja del traspaso: al pasar por el icono de una issue traspasada sale a la vista y, al irse, se esconde', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conTraspaso });
  await pagina.waitForSelector(conMarca('traspaso'));
  const antes = await cajaALaVista(pagina);
  await pagina.hover(conMarca('traspaso'));
  const encima = await cajaALaVista(pagina);
  await pagina.hover(conMarca('mis-cifras'));
  assert.deepEqual([antes, encima, await cajaALaVista(pagina), errores], [false, true, false, []]);
});
