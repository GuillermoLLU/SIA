import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../compartido/pruebas/ayudantes.js';
import { crearCuentaDeCopilot } from '../cuenta-de-copilot.js';
import { copilotQueContesta } from './ayudantes.js';
import { ANA, CUPOS, SIN_SESION } from './constantes.js';

test('pregunta la cuenta y el cupo al Copilot que lanza, y lo cierra', async () => {
  const copilot = copilotQueContesta({ connect: { result: {} }, 'auth.getStatus': { result: ANA }, 'account.getQuota': { result: CUPOS } });
  const { loggedIn, login, usage } = await crearCuentaDeCopilot(copilot.lanzar)();
  assert.deepEqual([loggedIn, login, usage.usedPercent, copilot.pedidos], [true, 'ana', 15, ['connect', 'auth.getStatus', 'account.getQuota']]);
  assert.deepEqual([copilot.procesos[0].argumentos, copilot.procesos[0].muertes], [['--headless', '--no-auto-update', '--log-level', 'error', '--stdio', '--disable-builtin-mcps'], 1]);
});

test('un Copilot que no conoce connect se saluda con ping', async () => {
  const copilot = copilotQueContesta({ connect: { error: { message: 'no' } }, ping: { result: {} }, 'auth.getStatus': { result: { isAuthenticated: false } } });
  assert.deepEqual(await crearCuentaDeCopilot(copilot.lanzar)(), SIN_SESION);
  assert.deepEqual(copilot.pedidos, ['connect', 'ping', 'auth.getStatus']);
});

test('sin el cupo da la cuenta igual', async () => {
  const copilot = copilotQueContesta({ connect: { result: {} }, 'auth.getStatus': { result: ANA }, 'account.getQuota': { error: { message: 'no' } } });
  const { loggedIn, usage } = await crearCuentaDeCopilot(copilot.lanzar)();
  assert.deepEqual([loggedIn, usage], [true, null]);
});

test('si falla dice el motivo y lo cierra', async () => {
  const copilot = copilotQueContesta({ connect: { result: {} }, 'auth.getStatus': { error: { message: 'no deja' } } });
  assert.deepEqual(await crearCuentaDeCopilot(copilot.lanzar)(), { ok: false, loggedIn: false, error: 'no deja' });
  assert.equal(copilot.procesos[0].muertes, 1);
});

test('si no se puede ni lanzar dice el motivo', async () => {
  assert.deepEqual(await crearCuentaDeCopilot(() => { throw new Error('spawn copilot ENOENT'); })(), { ok: false, loggedIn: false, error: 'Copilot no está instalado en este ordenador.' });
});

test('dos a la vez preguntan una sola vez; después, otra', async () => {
  const copilot = copilotQueContesta({ connect: { result: {} }, 'auth.getStatus': { result: { isAuthenticated: false } } });
  const cuenta = crearCuentaDeCopilot(copilot.lanzar);
  await Promise.all([cuenta(), cuenta()]);
  assert.equal(copilot.procesos.length, 1);
  await cuenta();
  assert.equal(copilot.procesos.length, 2);
});

for (const [callado, contesta] of [['connect', {}], ['auth.getStatus', { connect: { result: {} } }]]) {
  test(`si ${callado} no contesta en 20 segundos lo dice y lo cierra`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const copilot = copilotQueContesta(contesta);
    const cuenta = crearCuentaDeCopilot(copilot.lanzar)();
    await asentar();
    t.mock.timers.tick(20_000);
    assert.deepEqual(await cuenta, { ok: false, loggedIn: false, error: 'La cuenta: Copilot no ha respondido a tiempo.' });
    assert.equal(copilot.procesos[0].muertes, 1);
  });
}

test('si el cupo no contesta en 20 segundos da la cuenta sin él', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const copilot = copilotQueContesta({ connect: { result: {} }, 'auth.getStatus': { result: ANA } });
  const cuenta = crearCuentaDeCopilot(copilot.lanzar)();
  await asentar();
  t.mock.timers.tick(20_000);
  const { loggedIn, usage } = await cuenta;
  assert.deepEqual([loggedIn, usage], [true, null]);
});
