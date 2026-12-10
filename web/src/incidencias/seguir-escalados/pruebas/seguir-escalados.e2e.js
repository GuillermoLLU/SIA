import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { TRASPASAR } from '../constantes.js';
import { conFoto, filasDeSeguimiento } from './ayudantes-e2e.js';
import { COGIDA, QUIEN_SIGUE } from './constantes-e2e.js';

test('Seguir los escalados: en Mías salen las mías y en Equipo, los escalados de todo el equipo', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_SIGUE, entorno: conFoto, cogidas: [COGIDA] });
  await pagina.waitForSelector('[data-list="waiting"] [data-id]');
  const mias = await filasDeSeguimiento(pagina);
  await pagina.click('[data-follow="team"]');
  await pagina.waitForSelector('[data-follow="team"][aria-selected="true"]');
  assert.deepEqual([mias, await filasDeSeguimiento(pagina), errores], [['INC1'], ['INC1', 'INC2'], []]);
});

test('Seguir los escalados: con doble clic en «Traspasar» de una mía se abre una sola ventana de traspaso', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_SIGUE, entorno: conFoto, cogidas: [COGIDA] });
  await pagina.hover('[data-list="waiting"] [data-id="INC1"]');
  await pagina.dblclick(TRASPASAR);
  await pagina.waitForSelector(conMarca('ventana-del-traspaso'));
  await pagina.waitForSelector(`${TRASPASAR}:not([disabled])`, { state: 'attached' });
  assert.deepEqual([await pagina.locator(conMarca('ventana-del-traspaso')).count(), errores], [1, []]);
});
