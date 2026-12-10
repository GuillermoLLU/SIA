import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { barras, cargarEnElBridge, desglose, modoElegido } from './ayudantes-e2e.js';
import { CSV_DE_TIEMPOS } from './constantes-e2e.js';

test('Análisis tiempos: en qué se va el tiempo y, por módulo, lo resuelto; un doble clic en «Abiertas ahora» pasa una vez a lo abierto; por centro, sus centros', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_TIEMPOS), 200);
  await pagina.reload();
  await pagina.click('[data-face="tecnicas"]');
  await pagina.click('[data-tab="tiempos"]');
  await pagina.waitForSelector(conMarca('tiempos-por-mo'));
  assert.ok(await barras(pagina) > 0);
  assert.deepEqual([await modoElegido(pagina), await desglose(pagina, 'mo')], ['past', [['EWMS', '1'], ['PACKING', '1']]]);
  await pagina.dblclick('[data-times-mode="now"]');
  await pagina.waitForSelector(`${conMarca('modo-de-los-tiempos')} [data-times-mode="now"][aria-pressed="true"]`);
  assert.deepEqual(await desglose(pagina, 'mo'), [['EWMS', '1']]);
  await pagina.click('[data-times-by="ce"]');
  await pagina.waitForSelector(conMarca('tiempos-por-ce'));
  assert.deepEqual([await desglose(pagina, 'ce'), errores], [[['ZARA C1', '1']], []]);
});
