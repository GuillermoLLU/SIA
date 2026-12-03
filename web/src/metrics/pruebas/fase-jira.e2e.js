import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { abrirRevision } from './ayudantes-e2e.js';
import { AVISO_JIRA, BOTON, CHROME, E2E, ESPERA_FASE_MS, FASE_CONECTAR, FASE_JIRA } from './constantes.js';

test('«Cancelar» se ofrece al conectar y en la fase de Jira; cancelar en Jira abre el informe con los tickets que había; el botón es «Actualizar métricas»', E2E, async (t) => {
  const revision = await abrirRevision(t);
  const navegador = await chromium.launch(CHROME);
  t.after(() => navegador.close());
  const pagina = await navegador.newPage();
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.message));

  await pagina.goto(revision.url);
  await pagina.click('.login-open');
  await pagina.waitForSelector('form.login-card:not([inert])');
  await pagina.fill('input[name=email]', revision.email);
  await pagina.fill('input[name=password]', revision.clave);
  await pagina.click('form.login-card button:has-text("Iniciar sesión")');
  await pagina.click('[data-update]');
  await pagina.click('[data-go]');

  await pagina.waitForFunction((fase) => document.querySelector('.mt-load-now b')?.textContent === fase, FASE_CONECTAR, { timeout: ESPERA_FASE_MS });
  assert.equal(await pagina.isVisible('[data-cancel]'), true);
  await pagina.waitForFunction((fase) => document.querySelector('.mt-load-now b')?.textContent === fase, FASE_JIRA, { timeout: ESPERA_FASE_MS });
  assert.equal(await pagina.isVisible('[data-cancel]'), true);
  await pagina.click('[data-cancel]');
  await pagina.waitForSelector('.mt-loading', { state: 'detached', timeout: ESPERA_FASE_MS });
  assert.match(await pagina.textContent('#toast'), new RegExp(AVISO_JIRA));
  await pagina.click('[data-face=servicio]');
  assert.equal(await pagina.textContent('[data-update]'), BOTON);
  assert.deepEqual(errores, []);
});
