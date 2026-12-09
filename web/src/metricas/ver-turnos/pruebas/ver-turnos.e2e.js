import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge } from './ayudantes-e2e.js';
import { CSV_DE_TURNOS } from './constantes-e2e.js';

test('Turnos: en Servicio, los turnos de 24 h; con SISU, sus turnos; con Cmd+clic (Ctrl+clic fuera de macOS), SISU frente a SGA', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_TURNOS), 200);
  await pagina.reload();
  await pagina.click('[data-face="servicio"]');
  await pagina.click('[data-tab="turnos"]');
  await pagina.waitForSelector('[data-only="we:1"]');
  await pagina.click('[data-ring-sys="0"]');
  await pagina.waitForSelector('[data-ring-sys="0"][aria-pressed="true"]');
  assert.equal(await pagina.locator('[data-only="we:1"]').count(), 0);
  await pagina.click('[data-ring-sys="1"]', { modifiers: ['Meta'] });
  await pagina.waitForSelector(conMarca('nota-de-sisu-frente-a-sga'));
  assert.deepEqual(errores, []);
});
