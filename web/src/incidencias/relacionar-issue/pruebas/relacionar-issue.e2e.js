import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, nodosDe, relacionesEnviadas } from './ayudantes-e2e.js';
import { COGIDAS, LA_OTRA, QUIEN_RELACIONA } from './constantes-e2e.js';

test('Relacionar la issue tuya con otra: vacía dice que falta; con doble clic relaciona una sola vez, avisa y el grafo cuelga la tuya de la más antigua', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_RELACIONA, entorno: conFoto, cogidas: COGIDAS });
  await pagina.click('[data-list="doing"] [data-id="INC5"]');
  await pagina.click('[data-wtab="related"]');
  await pagina.waitForSelector(`[data-wpanel="related"]:not([hidden]) ${conMarca('sin-familia')}`);
  await pagina.click(conMarca('relacionar'));
  await pagina.waitForSelector(`${conMarca('error-de-relacionar')}:not([hidden])`);
  await pagina.fill(conMarca('codigo-a-relacionar'), LA_OTRA);
  assert.equal(await pagina.isHidden(conMarca('error-de-relacionar')), true);
  const enviadas = relacionesEnviadas(pagina);
  await pagina.dblclick(conMarca('relacionar'));
  await pagina.waitForSelector(`${conMarca('aviso')}:not([hidden])`);
  await pagina.waitForSelector(`${conMarca('arbol')} [data-nodo="INC5"]`);
  assert.deepEqual([enviadas, await nodosDe(pagina), errores], [[{ with: LA_OTRA }], [['INC4', 'padre', false], ['INC5', 'hija', true]], []]);
});
