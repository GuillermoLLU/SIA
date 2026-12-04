import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../ui/pruebas/constantes.js';
import { abiertas, conFoto } from './ayudantes-e2e.js';
import { FILA, QUIEN_REPARTE } from './constantes-e2e.js';

test('Backlog: al desplegar las notas de Remedy de una issue salen en tarjetas, con solo la más reciente abierta', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: conFoto });
  await pagina.click(FILA);
  await pagina.click(conMarca('notas-de-remedy'));
  await pagina.waitForSelector(conMarca('nota-de-remedy'));
  assert.deepEqual([await abiertas(pagina), errores], [[true, false], []]);
});
