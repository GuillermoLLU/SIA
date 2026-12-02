import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conChat } from './ayudantes.js';
import { ABIERTA, CERRADA, PLAN } from './constantes.js';

test('lo envía', () => {
  const { pasos, decir } = conChat();
  decir('hola');
  assert.deepEqual(pasos, [['enviar', 'hola']]);
});

test('un cambio de modelo no se envía', () => {
  const { chat, pasos, decir } = conChat({ preguntas: new Map([['u:R1', ABIERTA]]) }, true);
  decir('/model auto');
  assert.deepEqual([pasos, chat.respuestas], [[], []]);
});

test('con varias preguntas que admiten texto, contesta a la primera', () => {
  const { chat, pasos, decir } = conChat({ preguntas: new Map([['u:R2', CERRADA], ['u:R1', ABIERTA], ['u:R3', { ...ABIERTA, requestId: 'u:R3' }]]) });
  decir('el morado');
  const { kind, id, text } = chat.piezas[0];
  assert.deepEqual([chat.respuestas, pasos, chat.ocupado, [...chat.preguntas.keys()], [kind, id, text]], [[[70, { answer: 'el morado', wasFreeform: true }]], [], true, ['u:R2', 'u:R3'], ['user', 'ans-u:R1', 'el morado']]);
});

for (const pregunta of [CERRADA, PLAN]) {
  test(`con ${pregunta.plan ? 'un plan' : 'una pregunta cerrada'}, se para y lo escrito espera, junto`, () => {
    const { chat, pasos, decir } = conChat({ preguntas: new Map([[pregunta.requestId, pregunta]]) });
    decir('mejor verde');
    decir('y en una frase');
    clearTimeout(chat.plazo);
    assert.deepEqual([pasos, chat.pendiente, chat.plazo === null], [['parar'], 'mejor verde\ny en una frase', false]);
  });
}
