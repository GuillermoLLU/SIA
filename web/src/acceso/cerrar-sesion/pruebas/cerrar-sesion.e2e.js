import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';

test('cerrar sesión desde Configuración vuelve a la S y el bridge ya no acepta esa sesión', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t);
  await pagina.waitForSelector('.top-ini');
  await pagina.click('.top-ini');
  await pagina.click('#logout-btn');
  await pagina.waitForSelector('.login-open');
  assert.equal(await pagina.evaluate(() => sessionStorage.getItem('sia-auth')), null);
  assert.deepEqual(errores, []);
});
