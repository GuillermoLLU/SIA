import { test } from 'node:test';
import assert from 'node:assert/strict';
import { anotar } from '../anotar.js';
import { contar } from '../contar.js';
import { eventoDe } from '../evento.js';
import { quitarPregunta } from '../quitar-pregunta.js';
import { chatFalso } from './ayudantes-chat.js';
import { DE_MAS } from './constantes.js';

test('contar manda el mensaje', () => {
  const chat = chatFalso();
  contar(chat, { type: 'turn' });
  assert.deepEqual(chat.mandado, [{ type: 'turn' }]);
});

test('contar manda antes el texto que esperaba', () => {
  const chat = chatFalso({ texto: 'Hola' });
  contar(chat, { type: 'turn' });
  assert.deepEqual(chat.mandado, [{ type: 'typing', text: 'Hola' }, { type: 'turn' }]);
});

test('anotar guarda las piezas y las cuenta', () => {
  const chat = chatFalso({ piezas: ['a'] });
  anotar(chat, ['b', 'c']);
  assert.deepEqual([chat.piezas, chat.mandado], [['a', 'b', 'c'], [{ type: 'transcript', items: ['b', 'c'] }]]);
});

test('sin piezas no cuenta nada', () => {
  const chat = chatFalso({ texto: 'Hola' });
  anotar(chat, []);
  assert.deepEqual([chat.piezas, chat.mandado], [[], []]);
});

for (const [cuantas, quedan] of [[3999, 3999], [4000, 4000], [4001, 4000]]) {
  test(`de ${cuantas} piezas se guardan las últimas ${quedan}`, () => {
    const chat = chatFalso({ piezas: [0] });
    anotar(chat, Array.from({ length: cuantas - 1 }, (_, i) => i + 1));
    assert.deepEqual([chat.piezas.length, chat.piezas.at(-1), chat.piezas[0]], [quedan, cuantas - 1, cuantas - quedan]);
  });
}

test('anotar cuenta todas aunque no las guarde todas', () => {
  const chat = chatFalso();
  anotar(chat, DE_MAS);
  assert.equal(chat.mandado[0].items.length, DE_MAS.length);
});

test('quitar una pregunta la olvida y lo cuenta', () => {
  const chat = chatFalso({ preguntas: new Map([['r1', {}], ['r2', {}]]) });
  quitarPregunta(chat, 'r1');
  assert.deepEqual([[...chat.preguntas.keys()], chat.mandado], [['r2'], [{ type: 'ask-off', requestId: 'r1' }]]);
});

for (const [mensaje, evento] of [
  [{ method: 'session.event', params: { event: { type: 'x', data: { a: 1 } } } }, { type: 'x', data: { a: 1 } }],
  [{ method: 'session.event', params: { event: { type: 'x' } } }, { type: 'x', data: {} }],
  [{ method: 'session.event', params: { event: { type: 'x', data: null } } }, { type: 'x', data: {} }],
  [{ method: 'session.event', params: {} }, null],
  [{ method: 'session.lifecycle', params: { event: { type: 'x' } } }, null],
]) {
  test(`el evento de ${JSON.stringify(mensaje)}`, () => assert.deepEqual(eventoDe(mensaje), evento));
}
