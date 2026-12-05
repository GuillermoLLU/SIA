import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, semanasPintadas } from './ayudantes-e2e.js';
import { QUIEN_MIRA } from './constantes-e2e.js';

test('Mi histórico: en la mesa, una fila por cada semana que mide el bridge', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_MIRA, entorno: conFoto });
  await pagina.waitForSelector(conMarca('mi-historico'));
  const { history } = await pedir('/issues');
  assert.deepEqual([await semanasPintadas(pagina), history.weeks.length > 0, errores], [history.weeks.length, true, []]);
});
