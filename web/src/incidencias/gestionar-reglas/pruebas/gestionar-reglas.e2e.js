import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../../ui/pruebas/ayudantes-e2e.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { E2E, REGLA_DE_SERIE } from '../../../ui/pruebas/constantes.js';
import { abrirPriorizacion, contar, reglasDe } from './ayudantes-e2e.js';
import { DE_REPARTO, ERROR_DEL_NOMBRE, NOMBRE_DE_60, NOMBRE_LARGO, QUIEN_REPARTE, SIN_CRITERIOS } from './constantes.js';

test('en Configuración → Priorización se crea una regla: de 61 caracteres o sin criterios se rechaza con su motivo y sin cortar lo escrito; de 60 y de 1 se crea, con doble clic una sola vez', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE });
  await abrirPriorizacion(pagina);
  await pagina.click('[data-new]');
  await pagina.fill('[data-name]', NOMBRE_LARGO);
  await pagina.click('[data-free] [data-chip="age"]');
  await pagina.click('[data-save]');
  await pagina.locator(conMarca('motivo'), { hasText: ERROR_DEL_NOMBRE }).waitFor();
  assert.equal(await pagina.inputValue('[data-name]'), NOMBRE_LARGO);
  await pagina.fill('[data-name]', NOMBRE_DE_60);
  await pagina.click('[data-save]');
  await pagina.locator(`${conMarca('regla')}.on`, { hasText: NOMBRE_DE_60 }).waitFor();
  await pagina.click('[data-new]');
  await pagina.fill('[data-name]', 'U');
  await pagina.click('[data-save]');
  await pagina.locator(conMarca('motivo'), { hasText: SIN_CRITERIOS }).waitFor();
  await pagina.click('[data-free] [data-chip="prio"]');
  const altas = contar(pagina, 'POST');
  await pagina.dblclick('[data-save]');
  await pagina.locator(`${conMarca('regla')}.on`, { hasText: /^U1 criterio$/ }).waitFor();
  assert.deepEqual(await reglasDe(pedir), [[REGLA_DE_SERIE.name, REGLA_DE_SERIE.criteria], [NOMBRE_DE_60, ['age']], ['U', ['prio']]]);
  assert.equal(altas.length, 1);
  assert.deepEqual(errores, []);
});

test('una regla se reordena arrastrando y se guarda; se borra tras confirmarlo, una vez aunque se pulse dos', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, preparar: (pedirAntes) => pedirAntes('/backlog/rules', { method: 'POST', body: { name: 'Urgencias', criteria: ['age', 'prio'] } }) });
  await abrirPriorizacion(pagina);
  await pagina.locator(conMarca('regla'), { hasText: 'Urgencias' }).click();
  await pagina.dragAndDrop('[data-free] [data-chip="recent"]', '[data-chosen] [data-chip="age"]', { targetPosition: { x: 20, y: 4 } });
  await pagina.locator('[data-chosen] [data-chip]').first().filter({ hasText: 'Mes en curso' }).waitFor();
  await pagina.click('[data-save]');
  await pagina.waitForSelector('[data-discard]:disabled');
  assert.deepEqual((await reglasDe(pedir))[1], ['Urgencias', ['recent', 'age', 'prio']]);
  const bajas = contar(pagina, 'DELETE');
  await pagina.dblclick('[data-delete]');
  await pagina.click(conMarca('aceptar'));
  await pagina.locator(conMarca('regla'), { hasText: 'Urgencias' }).waitFor({ state: 'detached' });
  assert.deepEqual(await reglasDe(pedir), [[REGLA_DE_SERIE.name, REGLA_DE_SERIE.criteria]]);
  assert.equal(bajas.length, 1);
  assert.equal(await pagina.locator(conMarca('dialogo')).isHidden(), true);
  assert.deepEqual(errores, []);
});

test('una regla de reparto de serie se ve sin editarla: ni nombre, ni criterios que mover, ni guardar, ni borrar', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { usuario: QUIEN_REPARTE, entorno: () => ({ SIA_E2E_REGLAS: JSON.stringify([DE_REPARTO]) }) });
  await abrirPriorizacion(pagina);
  await pagina.click(`${conMarca('regla')}[data-rule="${DE_REPARTO.id}"]`);
  await pagina.waitForSelector(conMarca('regla-de-reparto'));
  assert.deepEqual(await Promise.all(['[data-name]', '[data-save]', '[data-delete]', '[data-discard]', '.pr-chip.act'].map((selector) => pagina.locator(selector).count())), [0, 0, 0, 0, 0]);
  assert.equal(await pagina.locator(`${conMarca('orden-del-reparto')} li`).count(), 2);
  assert.deepEqual(errores, []);
});
