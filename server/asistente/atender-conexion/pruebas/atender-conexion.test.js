import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as asentar } from 'node:timers/promises';
import { abiertoFalso, socketFalso } from '../../compartido/pruebas/ayudantes-socket.js';
import { conConexion } from './ayudantes.js';

test('saluda al conectar', () => assert.deepEqual(conConexion().pasos, [['saludar']]));

test('con el candado echado cierra y no atiende nada', () => {
  const { pasos, ws, llega } = conConexion({ bloqueado: true });
  llega('{"type":"start"}');
  assert.deepEqual([pasos, ws.cierres], [[], [[4423, 'bloqueado']]]);
});

test('lo del socket lo atiende quien toca, con la conexión', () => {
  const { pasos, llega } = conConexion();
  llega('{"type":"start","prompt":"hola"}');
  assert.deepEqual(pasos.slice(1), [['start', true, { type: 'start', prompt: 'hola' }]]);
});

for (const [caso, listo, llegan] of [['listo', Promise.resolve('chat'), [['say', 'chat', { type: 'say', text: 'hola' }]]], ['que no arranca', Promise.resolve(null), []]]) {
  test(`lo del chat va al enganchado, ${caso}`, async () => {
    const { pasos, enganchado, llega } = conConexion();
    enganchado(abiertoFalso({ listo }));
    llega('{"type":"say","text":"hola"}');
    await asentar();
    assert.deepEqual(pasos.slice(1), llegan);
  });
}

test('lo escrito mientras arranca llega al estar listo, en orden', async () => {
  const { promise, resolve } = Promise.withResolvers();
  const { pasos, enganchado, llega } = conConexion();
  enganchado(abiertoFalso({ listo: promise }));
  llega('{"type":"say","text":"uno"}');
  llega('{"type":"say","text":"dos"}');
  await asentar();
  assert.equal(pasos.length, 1);
  resolve('chat');
  await asentar();
  assert.deepEqual(pasos.slice(1).map(([, , { text }]) => text), ['uno', 'dos']);
});

test('lo del chat, sin ninguno enganchado, no va a ninguna parte', async () => {
  const { pasos, llega } = conConexion();
  llega('{"type":"say","text":"hola"}');
  await asentar();
  assert.equal(pasos.length, 1);
});

for (const raro of ['null', '7', '[]', '{', '', '{"type":7}', '{"type":"otro"}', '{"type":"constructor"}']) {
  test(`«${raro}» se ignora`, async () => {
    const { pasos, ws, enganchado, llega } = conConexion();
    enganchado(abiertoFalso({ listo: Promise.resolve('chat') }));
    llega(raro);
    await asentar();
    assert.deepEqual([pasos.length, ws.mandado], [1, []]);
  });
}

test('un fallo al atenderlo se dice en ese socket, en una línea', async () => {
  const { ws, llega } = conConexion({ alSocket: async () => { throw new Error('ENOSPC:\nno queda espacio'); } });
  llega('{"type":"start"}');
  await asentar();
  assert.deepEqual(ws.mandado, [{ type: 'error', message: 'No se pudo abrir el chat: ENOSPC: no queda espacio' }]);
});

for (const suceso of ['close', 'error']) {
  test(`al irse (${suceso}) suelta su chat, que sigue vivo`, () => {
    const abierto = abiertoFalso();
    const { listas, ws, enganchado } = conConexion({ chats: [abierto] });
    enganchado(abierto);
    abierto.ws = ws;
    ws.emit(suceso, new Error('x'));
    assert.deepEqual([abierto.ws, listas()], [null, [['s1']]]);
  });
}

test('si otro ya lo había tomado, no lo suelta', () => {
  const abierto = abiertoFalso();
  const { listas, ws, enganchado } = conConexion({ chats: [abierto] });
  enganchado(abierto);
  const otro = socketFalso();
  abierto.ws = otro;
  ws.emit('close');
  assert.deepEqual([abierto.ws === otro, listas()], [true, []]);
});

test('al irse sin chat no pasa nada', () => {
  const { listas, ws } = conConexion();
  ws.emit('close');
  assert.deepEqual(listas(), []);
});
