import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cajas, cargarEnElBridge, tablasDelMes } from './ayudantes-e2e.js';
import { CSV_DE_IA } from './constantes-e2e.js';

test('Uso de la IA: en Servicio, las cajas de arriba con lo que tiene IA y cómo sale, y la tabla mes a mes', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_IA), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="ia"]');
  await pagina.waitForSelector(conMarca('cajas-de-la-ia'));
  const texto = await cajas(pagina);
  assert.match(texto, /Con IA, de lo recibido\s+50,0 %\s+Incidencias con IA\s+2/);
  assert.match(texto, /Cómo sale, de las 2 con IA\s+0 % OK/);
  assert.deepEqual([await tablasDelMes(pagina), errores], [1, []]);
});
