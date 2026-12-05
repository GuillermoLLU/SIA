import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { csvGrande, respuestaDeCancelar, subidasDe } from './ayudantes-e2e.js';
import { CSV_DE_PRUEBA, FILAS_GRANDES } from './constantes-e2e.js';

test('Cargar CSV: desde los tres puntos de Métricas vacía, un doble clic sube el CSV una sola vez y se abren sus datos', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  const subidas = subidasDe(pagina);
  await pagina.click('[data-more]');
  await pagina.click('[data-open-csv]');
  await pagina.setInputFiles(conMarca('fichero-del-csv'), CSV_DE_PRUEBA);
  await pagina.dblclick(conMarca('cargar-el-csv'));
  await pagina.waitForSelector('[data-face="servicio"]');
  await pagina.waitForSelector(conMarca('capa-de-la-carga'), { state: 'detached' });
  assert.deepEqual([subidas.length, await pagina.isVisible(conMarca('ventana-del-csv')), errores], [1, false, []]);
});

test('Cancelar una carga grande: si el bridge la cancela no entra nada ni se abre; si ya no puede, la carga acaba entera', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t);
  await pagina.click('[data-more]');
  await pagina.click('[data-open-csv]');
  await pagina.setInputFiles(conMarca('fichero-del-csv'), csvGrande(FILAS_GRANDES));
  await pagina.click(conMarca('cargar-el-csv'));
  const cancelacion = respuestaDeCancelar(pagina);
  await pagina.click(conMarca('cancelar-la-carga'));
  const { cancelled } = await cancelacion;
  await pagina.waitForSelector(conMarca('capa-de-la-carga'), { state: 'detached', timeout: 60000 });
  const { data } = await pedir('/metrics');
  assert.deepEqual([data === null, await pagina.isVisible('[data-face="servicio"]'), errores], [cancelled, !cancelled, []]);
});
