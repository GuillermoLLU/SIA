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
  const { chat, pasos, ordenes, decir } = conChat({ preguntas: new Map([['u:R1', ABIERTA]]) }, true);
  decir('/model auto');
  assert.deepEqual(ordenes, [[true, '/model auto']]);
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

for (const [escrito, enviado] of [['  hola \n', 'hola'], ['x'.repeat(200_000), 'x'.repeat(200_000)], [` ${'x'.repeat(200_000)} `, 'x'.repeat(200_000)]]) {
  test(`«${escrito.slice(0, 10)}» (${escrito.length}) se envía sin lo que le sobra`, () => {
    const { pasos, decir } = conChat();
    decir(escrito);
    assert.deepEqual(pasos, [['enviar', enviado]]);
  });
}

for (const escrito of ['', '   ', null, undefined, 7, ['hola']]) {
  test(`${JSON.stringify(escrito)} no dice nada`, () => {
    const { chat, pasos, decir } = conChat();
    decir(escrito);
    assert.deepEqual([pasos, chat.mandado], [[], []]);
  });
}

test('un mensaje de más se rechaza con su motivo', () => {
  const { chat, pasos, decir } = conChat();
  decir('x'.repeat(200_001));
  assert.deepEqual([pasos, chat.mandado], [[], [{ type: 'notice', title: 'No se ha enviado', message: 'El mensaje es demasiado largo: como mucho, 200.000 caracteres.' }]]);
});
