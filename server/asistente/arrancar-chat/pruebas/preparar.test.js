import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { preparar } from '../preparar.js';
import { CONTESTA, FALLA } from './constantes.js';
import { conRespuestas } from './ayudantes.js';

test('pide lo suyo en orden, con la sesión del chat', async () => {
  const { chat, pedidos } = conRespuestas(chatFalso(), CONTESTA);
  await preparar(chat, { cwd: '/ws', mcp: null });
  assert.deepEqual(pedidos.map(([metodo, datos]) => [metodo, datos?.sessionId]), [['connect', undefined], ['auth.getStatus', undefined], ['session.create', 'S1'], ['session.permissions.setApproveAll', 'S1'], ['session.model.list', 'S1'], ['session.model.switchTo', 'S1']]);
  assert.deepEqual([pedidos[2][1].workingDirectory, pedidos[3][1].enabled, chat.modelo, chat.modelos.length], ['/ws', true, 'auto', 3]);
});

for (const cuenta of [{ isAuthenticated: false }, {}, null, undefined]) {
  test(`con la cuenta ${JSON.stringify(cuenta)} no hay sesión`, async () => {
    const { chat, pedidos } = conRespuestas(chatFalso(), { ...CONTESTA, 'auth.getStatus': cuenta });
    await assert.rejects(preparar(chat, { cwd: '/ws', mcp: null }), { message: 'Copilot no tiene sesión iniciada', sinSesion: true });
    assert.equal(pedidos.length, 2);
  });
}

for (const [caso, deLaSesion, deLaCuenta, modelos] of [
  ['la sesión los da', CONTESTA['session.model.list'], FALLA, ['auto', 'sol', 'acme/llama']],
  ['la sesión falla', FALLA, CONTESTA['models.list'], ['auto', 'sol']],
  ['la sesión no da ninguno', { list: [] }, CONTESTA['models.list'], ['auto', 'sol']],
  ['la sesión no contesta nada', null, CONTESTA['models.list'], ['auto', 'sol']],
  ['nadie los da', FALLA, FALLA, []],
]) {
  test(`los modelos, si ${caso}`, async () => {
    const { chat, pedidos } = conRespuestas(chatFalso(), { ...CONTESTA, 'session.model.list': deLaSesion, 'models.list': deLaCuenta });
    await preparar(chat, { cwd: '/ws', mcp: null });
    assert.deepEqual([chat.modelos.map(({ id }) => id), chat.modelo, pedidos.some(([metodo]) => metodo === 'session.model.switchTo')], [modelos, modelos[0] ?? null, modelos.length > 0]);
  });
}

for (const saludo of [{ protocolVersion: 3 }, {}, null, undefined]) {
  test(`un saludo ${JSON.stringify(saludo)} sirve`, async () => {
    const { chat, pedidos } = conRespuestas(chatFalso(), { ...CONTESTA, connect: saludo });
    await preparar(chat, { cwd: '/ws', mcp: null });
    assert.equal(pedidos.some(([metodo]) => metodo === 'ping'), false);
  });
}

test('si no conoce connect, con ping', async () => {
  const { chat, pedidos } = conRespuestas(chatFalso(), { ...CONTESTA, connect: FALLA });
  await preparar(chat, { cwd: '/ws', mcp: null });
  assert.deepEqual(pedidos.slice(0, 2).map(([metodo]) => metodo), ['connect', 'ping']);
});

test('si no puede crear la sesión, falla con su motivo', async () => {
  const { chat } = conRespuestas(chatFalso(), { ...CONTESTA, 'session.create': FALLA });
  await assert.rejects(preparar(chat, { cwd: '/ws', mcp: null }), { message: 'no puede' });
});

for (const [metodo, pedidosHasta] of [['connect', 1], ['auth.getStatus', 2], ['session.create', 3], ['session.permissions.setApproveAll', 4], ['session.model.list', 5], ['session.model.switchTo', 6]]) {
  test(`hasta que no contesta a ${metodo} no sigue`, async () => {
    const { promise: contesta, resolve: contestar } = Promise.withResolvers();
    const { chat, pedidos } = conRespuestas(chatFalso(), { ...CONTESTA, [metodo]: contesta });
    const pasos = [];
    const fin = preparar(chat, { cwd: '/ws', mcp: null }).then(() => pasos.push('listo'));
    await asentar();
    assert.deepEqual([pedidos.length, pasos], [pedidosHasta, []]);
    contestar(CONTESTA[metodo]);
    await fin;
    assert.equal(pedidos.length, 6);
  });
}
