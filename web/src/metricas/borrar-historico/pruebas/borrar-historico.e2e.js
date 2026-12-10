import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { borradosDe, cargarEnElBridge } from './ayudantes-e2e.js';
import { CSV_DE_PRUEBA } from './constantes-e2e.js';

test('Eliminar histórico: con datos, confirmar con el interruptor y un doble clic borran todo una sola vez y Métricas se queda sin datos', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_PRUEBA), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-more]');
  await pagina.click('[data-clear]');
  const borrados = borradosDe(pagina);
  await pagina.click(conMarca('interruptor-del-borrado'));
  await pagina.dblclick(conMarca('eliminar-el-historico'));
  await pagina.waitForSelector(conMarca('capa-del-borrado'), { state: 'detached' });
  const { data } = await pedir('/metrics');
  await pagina.click('[data-more]');
  assert.deepEqual([borrados.length, data, await pagina.locator('[data-clear]').count(), await pagina.isVisible(conMarca('ventana-del-borrado')), errores], [1, null, 0, false, []]);
});
