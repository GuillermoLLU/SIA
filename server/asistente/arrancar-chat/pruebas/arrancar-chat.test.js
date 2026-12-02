import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { arrancar } from './ayudantes.js';
import { FALLA } from './constantes.js';

test('lanza Copilot en su modo programable, sin ventana y en su carpeta', async () => {
  const { lanzados, chat } = arrancar();
  await chat;
  assert.deepEqual(lanzados, [['copilot', ['--headless', '--no-auto-update', '--log-level', 'error', '--stdio', '--disable-builtin-mcps', '--bash-env', 'on'], { cwd: '/ws', env: { A: '1' }, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true }]]);
});

test('saluda, mira la cuenta, crea la sesión y pone el modelo', async () => {
  const { pedidos, chat } = arrancar();
  const { modelo, modelos } = await chat;
  assert.deepEqual(pedidos.map(([metodo]) => metodo), ['connect', 'auth.getStatus', 'session.create', 'session.permissions.setApproveAll', 'session.model.list', 'session.model.switchTo']);
  assert.deepEqual([pedidos[2][1].workingDirectory, pedidos[3][1], pedidos[4][1], pedidos[5][1]], ['/ws', { sessionId: 'S1', enabled: true }, { sessionId: 'S1' }, { sessionId: 'S1', modelId: 'auto', providerId: 'copilot' }]);
  assert.deepEqual([modelo, modelos.map(({ id }) => id)], ['auto', ['auto', 'sol', 'acme/llama']]);
});

test('el chat lleva sus datos y sus salidas', async () => {
  const mandado = [];
  const { chat } = arrancar({}, { mandar: (mensaje) => mandado.push(mensaje), alCambiar: (cambio) => mandado.push(cambio) });
  const { sessionId, mandar, alCambiar, piezas, preguntas, ocupado } = await chat;
  mandar('uno');
  alCambiar('dos');
  assert.deepEqual([sessionId, mandado, piezas, preguntas.size, ocupado], ['S1', ['uno', 'dos'], [], 0, false]);
});

test('un Copilot que no conoce connect se saluda con ping', async () => {
  const { pedidos, chat } = arrancar({ connect: FALLA });
  await chat;
  assert.deepEqual(pedidos.slice(0, 2).map(([metodo]) => metodo), ['connect', 'ping']);
});

for (const [saludo, avisos] of [[{ protocolVersion: 4 }, [['[sia] Copilot habla el protocolo 4 y SIA el 3; si algo falla, actualiza SIA']]], [{}, []], [{ protocolVersion: 3 }, []]]) {
  test(`con el saludo ${JSON.stringify(saludo)} avisa ${avisos.length} veces`, async (t) => {
    const { mock: aviso } = t.mock.method(console, 'warn', () => {});
    await arrancar({ connect: saludo }).chat;
    assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), avisos);
  });
}

for (const cuenta of [{ isAuthenticated: false }, {}]) {
  test(`con la cuenta ${JSON.stringify(cuenta)} no arranca, y lo cierra`, async () => {
    const { pedidos, proceso, cerrados, chat } = arrancar({ 'auth.getStatus': cuenta });
    await assert.rejects(chat, { message: 'Copilot no tiene sesión iniciada', sinSesion: true });
    assert.deepEqual([pedidos.length, proceso.muertes, proceso.sinEntrada], [2, 1, true]);
    proceso.emit('exit', 0);
    await asentar();
    assert.deepEqual(cerrados, []);
  });
}

test('si no puede crear la sesión no arranca', async () => {
  const { proceso, chat } = arrancar({ 'session.create': FALLA });
  await assert.rejects(chat, { message: 'no puede' });
  assert.equal(proceso.muertes, 1);
});

for (const metodo of ['session.permissions.setApproveAll', 'session.model.switchTo']) {
  test(`si no puede con ${metodo} arranca igual y lo avisa`, async (t) => {
    const { mock: aviso } = t.mock.method(console, 'warn', () => {});
    await arrancar({ [metodo]: FALLA }).chat;
    assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [[`[sia] Copilot no ha hecho ${metodo}: no puede`]]);
  });
}

for (const lista of [FALLA, { list: [] }, {}]) {
  test(`sin modelos de la sesión (${JSON.stringify(lista)}), los de la cuenta`, async () => {
    const { pedidos, chat } = arrancar({ 'session.model.list': lista });
    assert.deepEqual((await chat).modelos.map(({ id }) => id), ['auto', 'sol']);
    assert.deepEqual(pedidos.at(-1), ['session.model.switchTo', { sessionId: 'S1', modelId: 'auto' }]);
  });
}

test('sin ningún modelo arranca sin ponerlo', async () => {
  const { pedidos, chat } = arrancar({ 'session.model.list': FALLA, 'models.list': FALLA });
  const { modelo, modelos } = await chat;
  assert.deepEqual([modelo, modelos, pedidos.at(-1)[0]], [null, [], 'models.list']);
});

test('si no está listo en 45 segundos no arranca, y lo cierra', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { proceso, chat } = arrancar({ 'session.create': null });
  const fin = assert.rejects(chat, { message: 'Copilot no ha respondido a tiempo' });
  await asentar();
  t.mock.timers.tick(45_000);
  await fin;
  assert.equal(proceso.muertes, 1);
});

test('si se va mientras arranca no arranca', async () => {
  const { proceso, chat } = arrancar({ 'session.create': null });
  await asentar();
  proceso.emit('exit', 1);
  await assert.rejects(chat, { message: 'Copilot se ha cerrado' });
});

test('lo que llega va a quien lo atiende', async () => {
  const llegados = [];
  const { llega, chat } = arrancar({}, { atienden: [(suyo, mensaje) => llegados.push([suyo.sessionId, mensaje.method])] });
  await chat;
  llega({ method: 'session.event', params: { sessionId: 'S1', event: {} } });
  assert.deepEqual(llegados, [['S1', 'session.event']]);
});

test('cortarlo mientras arranca cierra el proceso y no arranca', async () => {
  const { proceso, cerrados, chat, cortar } = arrancar({ 'session.create': null });
  await asentar();
  cortar();
  assert.deepEqual([proceso.muertes, proceso.sinEntrada], [1, true]);
  proceso.emit('exit', 0);
  await assert.rejects(chat, { message: 'Copilot se ha cerrado' });
  assert.deepEqual(cerrados, []);
});

test('cortarlo cierra el proceso; al cerrarse lo avisa una vez', async () => {
  const { proceso, cerrados, chat, cortar } = arrancar();
  await chat;
  cortar();
  assert.deepEqual([proceso.muertes, proceso.sinEntrada], [1, true]);
  proceso.emit('exit', 0);
  proceso.emit('exit', 0);
  await asentar();
  assert.deepEqual(cerrados, ['cerrado']);
});

test('un fallo del proceso y lo que diga de problemas van al registro, en una línea', async (t) => {
  const { mock: aviso } = t.mock.method(console, 'warn', () => {});
  const { proceso, chat } = arrancar();
  await chat;
  proceso.stderr.emit('data', 'todo va bien');
  proceso.stderr.emit('data', ' Error: uno\ndos ');
  proceso.stderr.emit('data', 'FATAL');
  proceso.stdin.emit('error', new Error('EPIPE'));
  proceso.emit('error', new Error('roto'));
  assert.deepEqual(aviso.calls.map(({ arguments: dicho }) => dicho), [['[sia] copilot: Error: uno dos'], ['[sia] copilot: FATAL'], ['[sia] chat de Copilot: roto']]);
});
