import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E, USUARIO } from '../../compartido/pruebas/constantes.js';

test('con la contraseña puesta por un admin, se elige antes de entrar; si las dos no coinciden, se dice', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { usuario: { ...USUARIO, must_change_password: true } });
  const nueva = randomUUID();
  await pagina.waitForSelector('.login-password');
  await pagina.fill('input[name=password]', nueva);
  await pagina.fill('input[name=repeat]', `${nueva}x`);
  await pagina.click('.login-password .login-go');
  await pagina.getByText('Las dos contraseñas no coinciden.').waitFor();
  await pagina.fill('input[name=repeat]', nueva);
  await pagina.click('.login-password .login-go');
  await pagina.waitForSelector('.lock-gate', { state: 'detached' });
  await pagina.waitForSelector('.top-ini');
  assert.equal((await pedir('/auth/me')).user.must_change_password, false);
  assert.deepEqual(errores, []);
});
