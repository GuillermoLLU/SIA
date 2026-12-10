import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { ENTRADA } from '../constantes.js';
import { cargasPedidas } from './ayudantes-e2e.js';
import { CONSULTA, QUIEN_CARGA } from './constantes-e2e.js';

test('Cargar la foto: desde la mesa vacía, el CSV de la consulta se carga una vez y la mesa sale con la fecha de la foto', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_CARGA });
  const pedidas = cargasPedidas(pagina);
  await pagina.setInputFiles(`${conMarca('cargar-csv')} ${ENTRADA}`, CONSULTA);
  await pagina.waitForSelector(`${conMarca('fecha-de-la-foto')} ${ENTRADA}:not([disabled])`, { state: 'attached' });
  assert.deepEqual([pedidas.length, errores], [1, []]);
});
