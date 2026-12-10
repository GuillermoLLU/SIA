import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, piezasEnLaMesa } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('La mesa: con la foto cargada, el panel con sus piezas en su sitio', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.waitForSelector(conMarca('la-mesa'));
  assert.deepEqual([await piezasEnLaMesa(pagina), errores], [[true, true, true, true, true], []]);
});

test('La mesa: sin foto, la mesa vacía con el botón de cargar el CSV', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_MIRA });
  await pagina.waitForSelector(conMarca('cargar-csv'));
  assert.deepEqual([await pagina.isVisible(conMarca('la-mesa')), errores], [false, []]);
});
