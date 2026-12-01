import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirSia } from '../../compartido/pruebas/ayudantes-e2e.js';
import { E2E } from '../../compartido/pruebas/constantes.js';
import { echado } from './ayudantes-e2e.js';

test('con el PIN correcto la puerta se va y SIA sigue: aquí, al inicio de sesión', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { sesion: false, preparar: echado });
  await pagina.waitForSelector('#lock-gate #lock-key:focus');
  await pagina.keyboard.type('1234');
  await pagina.waitForSelector('#lock-gate', { state: 'detached' });
  await pagina.waitForSelector('.login-card');
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: false, len: 4 });
  assert.deepEqual(errores, []);
});

test('con otro PIN la puerta se sacude y sigue tapando', E2E, async (t) => {
  const { pagina, pedir, errores } = await abrirSia(t, { sesion: false, preparar: echado });
  await pagina.waitForSelector('#lock-gate #lock-key:focus');
  await pagina.keyboard.type('0000');
  await pagina.waitForSelector('#lock-pin.bad');
  assert.equal(await pagina.locator('#lock-gate').count(), 1);
  assert.deepEqual(await pedir('/lock'), { hasKey: true, locked: true, len: 4 });
  assert.deepEqual(errores, []);
});
