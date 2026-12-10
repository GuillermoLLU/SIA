import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { socketFalso } from '../../compartido/pruebas/ayudantes-socket.js';
import { conLanzar } from './ayudantes.js';
import { BASE, COPILOT } from './constantes.js';

test('arranca Copilot en la carpeta del modo, con los proyectos elegidos, su entorno y su id', async () => {
  const { lanzados, basesVistas, lanzar } = conLanzar();
  lanzar();
  await asentar();
  assert.deepEqual(basesVistas, [BASE]);
  const { argumentos, cwd, env, mcp, sessionId } = lanzados[0];
  assert.deepEqual([argumentos, cwd, env, mcp, sessionId], [['--bash-env', 'on'], '/ws/p-1/demand', { A: '1' }, { proyectos: [2], base: 'p-1' }, 'U-1']);
});

test('sin base, también', async () => {
  const { lanzados, lanzar } = conLanzar({ base: () => null, proyectosVisibles: async () => [] });
  lanzar();
  await asentar();
  assert.deepEqual([lanzados[0].cwd, lanzados[0].mcp], ['/ws/undefined/demand', { proyectos: [], base: undefined }]);
});

test('mientras arranca ya está en la lista, y quien lo pide sabe cuál es', async () => {
  const { abiertos, listas, conexion, lanzar } = conLanzar();
  lanzar({ issue: 'INC1' });
  await asentar();
  assert.deepEqual([listas(), abiertos.lista(), conexion.abierto.id, conexion.ws.mandado], [[['s1']], [{ id: 's1', knowledge: 'demand', starting: true, issue: 'INC1', attached: true }], 's1', [{ type: 'starting', sessionId: 's1' }]]);
});

test('listo, se le manda lo primero y quien lo tiene se pone al día', async () => {
  const { abiertos, listas, pasos, conexion, lanzar } = conLanzar({ chat: Promise.resolve(COPILOT) });
  assert.equal(await lanzar({ primero: { texto: 'datos', visible: 'INC1' } }), COPILOT);
  assert.deepEqual([pasos, conexion.ws.mandado.at(-1)], [[['enviar', COPILOT, 'datos', 'INC1'], ['al día', 's1']], { type: 'started', sessionId: 's1' }]);
  assert.equal(abiertos.chats.get('s1').chat, COPILOT);
  assert.deepEqual(listas(), [['s1'], ['s1']]);
  assert.deepEqual(abiertos.lista(), [{ id: 's1', knowledge: 'demand', starting: false, model: 'auto', effort: 'low', modelVia: 'Luna', models: [{ id: 'auto' }], attached: true }]);
});

test('sin nada que mandar, no se manda', async () => {
  const { pasos, lanzar } = conLanzar({ chat: Promise.resolve(COPILOT) });
  await lanzar({ primero: null });
  assert.deepEqual(pasos, [['al día', 's1']]);
});

test('si nadie lo tiene al estar listo, no se pone al día a nadie', async () => {
  const { promise, resolve } = Promise.withResolvers();
  const { abiertos, pasos, lanzar } = conLanzar({ chat: promise });
  const fin = lanzar();
  await asentar();
  abiertos.chats.get('s1').ws = null;
  resolve(COPILOT);
  await fin;
  assert.deepEqual(pasos, [['enviar', COPILOT, 'hola', undefined]]);
});

test('cada uno con su id', async () => {
  const { abiertos, lanzar } = conLanzar();
  lanzar();
  lanzar();
  await asentar();
  assert.deepEqual([...abiertos.chats.keys()], ['s1', 's2']);
});

test('si no arranca, sale de la lista y se dice', async () => {
  const { abiertos, listas, conexion, lanzar } = conLanzar({ chat: Promise.reject(new Error('se ha cerrado')) });
  assert.equal(await lanzar(), undefined);
  assert.deepEqual([abiertos.chats.size, listas(), conexion.ws.mandado.at(-1).message.startsWith('Copilot no arrancó: se ha cerrado.')], [0, [['s1'], []], true]);
});

test('si se cancela mientras arranca, quien lo tiene vuelve a empezar', async () => {
  const { promise, reject } = Promise.withResolvers();
  const { abiertos, conexion, lanzados, lanzar } = conLanzar({ chat: promise });
  const fin = lanzar();
  await asentar();
  abiertos.chats.get('s1').corte.abort();
  assert.equal(lanzados[0].senal.aborted, true);
  reject(new Error('Copilot se ha cerrado'));
  await fin;
  assert.deepEqual(conexion.ws.mandado.at(-1), { type: 'gone' });
});

test('sin Copilot instalado no se lanza', async () => {
  const { lanzados, conexion, lanzar } = conLanzar({ instalado: () => false });
  assert.equal(await lanzar(), undefined);
  assert.deepEqual([lanzados, conexion.ws.mandado], [[], [{ type: 'error', message: 'Copilot no está instalado en este equipo.' }]]);
});

test('si quien lo pide se va antes, no se lanza', async () => {
  const { lanzados, conexion, lanzar } = conLanzar();
  conexion.ws = socketFalso(3);
  assert.equal(await lanzar(), null);
  assert.deepEqual(lanzados, []);
});

test('lo que diga va a quien lo tenga en ese momento', async () => {
  const { abiertos, conexion, lanzados, lanzar } = conLanzar();
  lanzar();
  await asentar();
  lanzados[0].mandar({ type: 'uno' });
  const otro = socketFalso();
  abiertos.chats.get('s1').ws = otro;
  lanzados[0].mandar({ type: 'dos' });
  assert.deepEqual([conexion.ws.mandado.at(-1), otro.mandado], [{ type: 'uno' }, [{ type: 'dos' }]]);
});

test('un cambio de modelo se cuenta a quien lo tiene y en la lista', async () => {
  const { listas, abiertos, conexion, lanzados, lanzar } = conLanzar();
  lanzar();
  await asentar();
  lanzados[0].alCambiar({ model: 'sol', effort: 'high' });
  assert.deepEqual([conexion.ws.mandado.at(-1), abiertos.lista()[0].model, listas().length], [{ type: 'meta', model: 'sol', effort: 'high' }, 'sol', 2]);
});

for (const [caso, ws] of [['con quien lo tiene', socketFalso()], ['sin nadie', null]]) {
  test(`al cerrarse, ${caso}, sale de la lista`, async () => {
    const { abiertos, listas, lanzados, lanzar } = conLanzar();
    lanzar();
    await asentar();
    abiertos.chats.get('s1').ws = ws;
    lanzados[0].alCerrar();
    assert.deepEqual([listas().at(-1), ws?.mandado ?? [], ws?.cierres ?? []], [[], ws ? [{ type: 'exit' }] : [], ws ? [[]] : []]);
  });
}

test('abrirse y cerrarse queda en el registro', async () => {
  const { lanzados, registro, lanzar } = conLanzar({ chat: Promise.resolve(COPILOT) });
  await lanzar();
  lanzados[0].alCerrar();
  assert.deepEqual(registro, ['[sia] chat abierto (id s1, conocimiento demand, pid 7)', '[sia] chat cerrado (id s1)']);
});
