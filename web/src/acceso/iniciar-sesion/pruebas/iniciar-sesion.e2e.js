import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { CREDENCIALES, E2E } from '../../compartido/pruebas/constantes.js';

test('desde la S se entra con email y contraseña; con una contraseña que no vale, se dice el motivo', E2E, async (t) => {
  const { pagina, errores } = await abrirSia(t, { sesion: false });
  await pagina.click('.login-open');
  await pagina.waitForSelector('.login-stage.open');
  await pagina.fill('input[name=email]', CREDENCIALES.email);
  await pagina.fill('input[name=password]', randomUUID());
  await pagina.click('.login-go');
  await pagina.getByText('Email o contraseña incorrectos.').waitFor();
  await pagina.fill('input[name=password]', CREDENCIALES.password);
  await pagina.click('.login-go');
  await pagina.waitForSelector('.lock-gate', { state: 'detached' });
  await pagina.waitForSelector('.top-ini');
  assert.equal(await pagina.evaluate(() => Boolean(localStorage.getItem('sia-auth'))), true);
  assert.equal(await pagina.evaluate(() => localStorage.getItem('sia-auth-email')), CREDENCIALES.email);
  assert.deepEqual(errores, []);
});
