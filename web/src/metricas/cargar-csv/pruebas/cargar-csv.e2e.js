import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { subidasDe } from './ayudantes-e2e.js';
import { CSV_DE_PRUEBA } from './constantes-e2e.js';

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
