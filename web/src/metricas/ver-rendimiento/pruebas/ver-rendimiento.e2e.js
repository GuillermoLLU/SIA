import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge } from './ayudantes-e2e.js';
import { CSV_DE_RENDIMIENTO } from './constantes-e2e.js';

const TIEMPOS = conMarca('tiempo-por-incidencia');

test('Rendimiento equipos: en Técnicas, los tiempos de lo sin escalar y lo escalado; con Cmd+clic (Ctrl+clic fuera de macOS), SISU frente a SGA, una barra por sistema', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_RENDIMIENTO), 200);
  await pagina.reload();
  await pagina.click('[data-face="tecnicas"]');
  await pagina.click('[data-tab="rendimiento"]');
  await pagina.waitForSelector(TIEMPOS);
  assert.equal(await pagina.locator(`${TIEMPOS} [data-f="es:0"]`).count(), 1);
  await pagina.click('[data-ring-sys="1"]', { modifiers: ['Meta'] });
  await pagina.waitForFunction((tiempos) => document.querySelectorAll(`${tiempos} [data-f="es:0"]`).length === 2, TIEMPOS);
  assert.deepEqual(errores, []);
});
