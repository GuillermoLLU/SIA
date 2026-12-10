import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conChat } from './ayudantes.js';
import { ABIERTA, CERRADA, PLAN } from './constantes.js';

test('con una pregunta que admite texto, es su respuesta', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  const { chat, pasos, decir } = conChat({ preguntas: new Map([['u:R2', CERRADA], ['u:R1', ABIERTA]]) });
  decir('el morado');
  assert.deepEqual([chat.respuestas, pasos, chat.ocupado, [...chat.preguntas.keys()]], [[[70, { answer: 'el morado', wasFreeform: true }]], [], true, ['u:R2']]);
  assert.deepEqual(chat.mandado, [{ type: 'transcript', items: [{ kind: 'user', id: 'ans-u:R1', text: 'el morado', ts: '1970-01-01T00:00:00.000Z' }] }, { type: 'ask-off', requestId: 'u:R1' }]);
});

for (const pregunta of [CERRADA, PLAN]) {
  test(`con ${pregunta.plan ? 'un plan' : 'una pregunta que no admite texto'}, se para y lo escrito espera`, (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { chat, pasos, decir } = conChat({ preguntas: new Map([[pregunta.requestId, pregunta]]) });
    decir('mejor verde');
    decir('y en una frase');
    assert.deepEqual([pasos, chat.pendiente, chat.respuestas], [['parar'], 'mejor verde\ny en una frase', []]);
    t.mock.timers.tick(2499);
    assert.deepEqual(pasos, ['parar']);
    t.mock.timers.tick(1);
    assert.deepEqual(pasos, ['parar', ['pendiente', 'mejor verde\ny en una frase']]);
  });
}
