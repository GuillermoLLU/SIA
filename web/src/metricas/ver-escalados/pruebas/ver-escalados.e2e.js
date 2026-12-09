import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { cargarEnElBridge } from './ayudantes-e2e.js';
import { CSV_DE_ESCALADOS } from './constantes-e2e.js';

test('Escalados: en Técnicas, llegando desde Backlog abre lo abierto ahora; se cambia a lo del periodo y se agrupa por centro', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  assert.equal(await cargarEnElBridge(pagina, CSV_DE_ESCALADOS), 200);
  await pagina.reload();
  await pagina.click('[data-face="tecnicas"]');
  await pagina.click('[data-tab="escalados"]');
  await pagina.waitForSelector('[data-esc-mode="now"][aria-pressed="true"]');
  await pagina.click('[data-esc-mode="past"]');
  await pagina.waitForSelector('[data-esc-mode="past"][aria-pressed="true"]');
  await pagina.click('[data-esc-by="ce"]');
  await pagina.waitForSelector('[data-esc-by="ce"][aria-pressed="true"]');
  assert.deepEqual(errores, []);
});
