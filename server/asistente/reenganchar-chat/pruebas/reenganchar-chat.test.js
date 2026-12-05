import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoFalso, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { conReenganchar } from './ayudantes.js';

for (const [caso, chat, alDia] of [['listo', { piezas: [] }, ['s1']], ['que aún arranca', null, []]]) {
  test(`se engancha a un chat ${caso}`, async () => {
    const abierto = abiertoFalso({ chat });
    const { puestos, reenganchar } = conReenganchar([abierto]);
    const conexion = conexionFalsa();
    await reenganchar(conexion, { sessionId: 's1' });
    assert.deepEqual([abierto.ws === conexion.ws, conexion.abierto === abierto, puestos, conexion.ws.mandado], [true, true, alDia, []]);
  });
}

for (const sessionId of ['s9', undefined, 7, '__proto__']) {
  test(`el chat ${JSON.stringify(sessionId)} ya no está`, async () => {
    const conexion = conexionFalsa();
    await conReenganchar([abiertoFalso()]).reenganchar(conexion, { sessionId });
    assert.deepEqual([conexion.ws.mandado, conexion.abierto], [[{ type: 'gone' }], null]);
  });
}

for (const [meta, vista] of [[{}, 'chat'], [{ issue: 'INC1' }, 'issues']]) {
  test(`sin la vista ${vista} no se engancha`, async () => {
    const abierto = abiertoFalso({ meta });
    const { vistas, peticiones, reenganchar } = conReenganchar([abierto], () => false);
    const conexion = conexionFalsa();
    await reenganchar(conexion, { sessionId: 's1' });
    assert.equal(peticiones[0], conexion.req);
    assert.deepEqual([vistas, conexion.ws.mandado, abierto.ws], [[vista], [{ type: 'error', message: 'No tienes acceso a este chat.' }], null]);
  });
}

test('si el socket se cierra mientras se mira el permiso, no le quita el chat a nadie', async () => {
  const abierto = abiertoFalso();
  const conexion = conexionFalsa();
  await conReenganchar([abierto], () => { conexion.ws.readyState = 3; return true; }).reenganchar(conexion, { sessionId: 's1' });
  assert.deepEqual([abierto.ws, conexion.abierto], [null, null]);
});

test('si el chat termina mientras se mira el permiso, no se engancha', async () => {
  const abierto = abiertoFalso();
  const { abiertos, reenganchar } = conReenganchar([abierto], () => { abiertos.chats.clear(); return true; });
  const conexion = conexionFalsa();
  await reenganchar(conexion, { sessionId: 's1' });
  assert.deepEqual([abierto.ws, conexion.abierto], [null, null]);
});
