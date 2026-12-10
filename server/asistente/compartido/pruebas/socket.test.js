import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAbiertos } from '../abiertos.js';
import { enganchar } from '../enganchar.js';
import { mandar } from '../mandar.js';
import { abiertoFalso, abiertosFalsos, conexionFalsa, socketFalso } from './ayudantes-socket.js';

test('manda por un socket abierto', () => {
  const ws = socketFalso();
  mandar(ws, { type: 'x', texto: 'ñ😀' });
  assert.deepEqual(ws.mandado, [{ type: 'x', texto: 'ñ😀' }]);
});

for (const readyState of [0, 2, 3]) {
  test(`por un socket en el estado ${readyState} no manda`, () => {
    const ws = socketFalso(readyState);
    mandar(ws, {});
    assert.deepEqual(ws.mandado, []);
  });
}

for (const ws of [null, undefined]) {
  test(`sin socket (${ws}) no falla`, () => assert.doesNotThrow(() => mandar(ws, {})));
}

test('la lista dice de cada chat lo suyo y si alguien lo tiene', () => {
  const { abiertos } = abiertosFalsos(abiertoFalso({ ws: socketFalso() }), abiertoFalso({ id: 's2', meta: { knowledge: 'auto', issue: 'INC1' } }));
  assert.deepEqual(abiertos.lista(), [{ id: 's1', knowledge: 'auto', attached: true }, { id: 's2', knowledge: 'auto', issue: 'INC1', attached: false }]);
});

test('sin chats, la lista está vacía', () => assert.deepEqual(crearAbiertos(() => []).lista(), []));

test('la lista se cuenta a todos los que están conectados', () => {
  const clientes = [socketFalso(), socketFalso(3), socketFalso()];
  const abiertos = crearAbiertos(() => clientes);
  abiertos.contarLista();
  assert.deepEqual(clientes.map(({ mandado }) => mandado), [[{ type: 'sessions', sessions: [] }], [], [{ type: 'sessions', sessions: [] }]]);
});

for (const [caso, ws] of [['nadie', null], ['otro socket', socketFalso()]]) {
  test(`engancharse a un chat que tiene ${caso}`, () => {
    const abierto = abiertoFalso({ ws });
    const { abiertos, listas } = abiertosFalsos(abierto);
    const conexion = conexionFalsa();
    enganchar(abiertos, conexion, abierto);
    assert.deepEqual([abierto.ws === conexion.ws, conexion.abierto === abierto, listas(), ws?.cierres ?? []], [true, true, [['s1']], ws ? [[4409, 'handoff']] : []]);
  });
}

test('engancharse al que ya se tiene no lo cierra', () => {
  const conexion = conexionFalsa();
  const abierto = abiertoFalso({ ws: conexion.ws });
  enganchar(abiertosFalsos(abierto).abiertos, conexion, abierto);
  assert.deepEqual(conexion.ws.cierres, []);
});
