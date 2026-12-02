import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoFalso, abiertosFalsos, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { crearCerrarChat } from '../cerrar-chat.js';

test('cierra el que tiene, aunque se pida otro: fuera de la lista y cortado', () => {
  const [suyo, otro] = [abiertoFalso(), abiertoFalso({ id: 's2' })];
  const { abiertos, listas } = abiertosFalsos(suyo, otro);
  crearCerrarChat(abiertos)(conexionFalsa({ abierto: suyo }), { sessionId: 's2' });
  assert.deepEqual([suyo.corte.signal.aborted, otro.corte.signal.aborted, listas()], [true, false, [['s2']]]);
});

test('sin ninguno suyo, el que se pida', () => {
  const abierto = abiertoFalso({ id: 's2' });
  const { abiertos, listas } = abiertosFalsos(abiertoFalso(), abierto);
  crearCerrarChat(abiertos)(conexionFalsa(), { sessionId: 's2' });
  assert.deepEqual([abierto.corte.signal.aborted, listas()], [true, [['s1']]]);
});

for (const sessionId of ['s9', undefined, 7]) {
  test(`el chat ${JSON.stringify(sessionId)} no está: nada`, () => {
    const { abiertos, listas } = abiertosFalsos(abiertoFalso());
    crearCerrarChat(abiertos)(conexionFalsa(), { sessionId });
    assert.deepEqual([listas(), abiertos.chats.size], [[], 1]);
  });
}
