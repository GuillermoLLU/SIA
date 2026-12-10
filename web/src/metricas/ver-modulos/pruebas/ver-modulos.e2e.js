import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { ayudaDelPeriodo, cargarEnElBridge, modoElegido, selectores, volverALasVistas } from './ayudantes-e2e.js';
import { CSV_DE_MODULOS } from './constantes-e2e.js';

test('Módulos y focos: en Técnicas, del periodo y con el selector; un doble clic en «Abiertas ahora» pasa una vez a lo abierto; en Servicio, sin el selector', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_MODULOS), 200);
  await pagina.reload();
  await pagina.click('[data-face="tecnicas"]');
  await pagina.click('[data-tab="modulos"]');
  await pagina.waitForSelector(conMarca('sin-duenos'));
  assert.deepEqual([await modoElegido(pagina), await ayudaDelPeriodo(pagina)], ['past', 'Lo recibido en las fechas de arriba: 01/02/2026 – 02/02/2026.']);
  await pagina.dblclick('[data-mod-mode="now"]');
  await pagina.waitForSelector(`${conMarca('modo-de-modulos')} [data-mod-mode="now"][aria-pressed="true"]`);
  assert.equal(await selectores(pagina), 1);
  await volverALasVistas(pagina);
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="modulos"]');
  await pagina.waitForSelector(conMarca('sin-duenos'));
  assert.deepEqual([await selectores(pagina), errores], [0, []]);
});
