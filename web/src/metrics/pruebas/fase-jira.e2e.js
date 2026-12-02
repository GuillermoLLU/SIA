import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { abrirRevision, puertoLibre } from '../../../../server/metrics/pruebas/ayudantes-revision.js';
import { fila } from '../../../../server/metrics/pruebas/ayudantes.js';
import { EMAIL } from '../../../../server/metrics/pruebas/constantes.js';
import { CHROME, E2E, ESPERA_FASE_MS, FASE_CONECTAR, FASE_JIRA, INCIDENCIA } from './constantes.js';

test('al actualizar, «Cancelar» se ofrece mientras se conecta y no en la fase de Jira, con los datos ya guardados', E2E, async (t) => {
  const revision = await abrirRevision({ esperas: [2000], jira: 2000, filas: [fila(INCIDENCIA)] }, await puertoLibre());
  t.after(revision.cerrar);
  const navegador = await chromium.launch(CHROME);
  t.after(() => navegador.close());
  const pagina = await navegador.newPage();
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.message));

  await pagina.goto(revision.url);
  await pagina.click('.login-open');
  await pagina.waitForSelector('form.login-card:not([inert])');
  await pagina.fill('input[name=email]', EMAIL);
  await pagina.fill('input[name=password]', revision.clave);
  await pagina.click('form.login-card button:has-text("Iniciar sesión")');
  await pagina.click('[data-update]');
  await pagina.click('[data-go]');

  await pagina.waitForFunction((fase) => document.querySelector('.mt-load-now b')?.textContent === fase, FASE_CONECTAR, { timeout: ESPERA_FASE_MS });
  assert.equal(await pagina.isVisible('[data-cancel]'), true);
  await pagina.waitForFunction((fase) => document.querySelector('.mt-load-now b')?.textContent === fase, FASE_JIRA, { timeout: ESPERA_FASE_MS });
  assert.equal(await pagina.isHidden('[data-cancel]'), true);
  await pagina.waitForSelector('.mt-loading', { state: 'detached', timeout: ESPERA_FASE_MS });
  assert.deepEqual(errores, []);
});
