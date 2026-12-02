import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../compartido/pruebas/ayudantes.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { salirDeCopilot } from '../ayudantes.js';
import { rutaSalirDeCopilot } from '../rutas.js';
import { copilotQueContesta, respuestaMuda } from './ayudantes.js';
import { RESPONDE, SALUDO } from './constantes.js';

test('saluda al servidor ACP, cierra la sesión y lo cierra', async (t) => {
  const copilot = copilotQueContesta(RESPONDE);
  const url = await servirConSesion(t, rutaSalirDeCopilot(copilot.lanzar));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { ok: true } });
  assert.deepEqual(copilot.pedidos, [['initialize', SALUDO], ['logout', {}]]);
  assert.deepEqual([copilot.procesos[0].argumentos, copilot.procesos[0].muertes], [['--acp', '--stdio'], 1]);
});

test('si Copilot no deja, da su motivo', async (t) => {
  const copilot = copilotQueContesta({ ...RESPONDE, logout: { error: { message: 'Method not found' } } });
  const url = await servirConSesion(t, rutaSalirDeCopilot(copilot.lanzar));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { ok: false, error: 'Method not found' } });
  assert.equal(copilot.procesos[0].muertes, 1);
});

test('si no se puede lanzar, da el motivo', async (t) => {
  const url = await servirConSesion(t, rutaSalirDeCopilot(() => { throw new Error('spawn copilot ENOENT'); }));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { ok: false, error: 'Copilot no está instalado en este ordenador.' } });
});

test('dos a la vez salen una sola vez; después, otra', async () => {
  const copilot = copilotQueContesta(RESPONDE);
  const ruta = rutaSalirDeCopilot(copilot.lanzar);
  await Promise.all([ruta({}, respuestaMuda()), ruta({}, respuestaMuda())]);
  assert.equal(copilot.procesos.length, 1);
  await ruta({}, respuestaMuda());
  assert.equal(copilot.procesos.length, 2);
});

for (const [callado, contesta] of [['initialize', {}], ['logout', { initialize: { result: {} } }]]) {
  test(`si ${callado} no contesta en 20 segundos lo dice y lo cierra`, async (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const copilot = copilotQueContesta(contesta);
    const salida = salirDeCopilot(copilot.lanzar);
    await asentar();
    t.mock.timers.tick(20_000);
    assert.deepEqual(await salida, { ok: false, error: 'Cerrar sesión: Copilot no ha respondido a tiempo.' });
    assert.equal(copilot.procesos[0].muertes, 1);
  });
}
