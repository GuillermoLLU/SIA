import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { conFoto, menuAbierto } from './ayudantes-e2e.js';
import { COGIDA, QUIEN_TRABAJA } from './constantes-e2e.js';

test('Las acciones de la issue: «Otras acciones» se abre con su botón y se cierra con Escape', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRABAJA, entorno: conFoto, cogidas: [COGIDA] });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.click('[data-more]');
  const abierto = await menuAbierto(pagina);
  await pagina.keyboard.press('Escape');
  assert.deepEqual([abierto, await menuAbierto(pagina), errores], ['true', 'false', []]);
});

test('Las acciones de la issue: con doble clic en Escalar se abre una sola ventana', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_TRABAJA, entorno: conFoto, cogidas: [COGIDA] });
  await pagina.click('[data-list="doing"] [data-id="INC1"]');
  await pagina.dblclick('[data-act="escalate"]');
  await pagina.waitForSelector(conMarca('ventana-de-escalar'));
  await pagina.waitForSelector('[data-act="escalate"]:not([disabled])', { state: 'attached' });
  assert.deepEqual([await pagina.locator(conMarca('ventana-de-escalar')).count(), errores], [1, []]);
});
