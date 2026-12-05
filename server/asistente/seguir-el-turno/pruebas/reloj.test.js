import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conTurno } from './ayudantes.js';

test('lo que escribe va por tandas', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { chat, llega } = conTurno();
  llega('assistant.message_delta', { deltaContent: 'Ho' });
  llega('assistant.message_delta', { deltaContent: 'la' });
  t.mock.timers.tick(59);
  assert.deepEqual(chat.mandado, []);
  t.mock.timers.tick(1);
  assert.deepEqual(chat.mandado, [{ type: 'typing', text: 'Hola' }]);
});

test('después de una tanda empieza otra', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const { chat, llega } = conTurno();
  llega('assistant.message_delta', { deltaContent: 'uno' });
  t.mock.timers.tick(60);
  llega('assistant.message_delta', { deltaContent: 'dos' });
  t.mock.timers.tick(60);
  assert.deepEqual(chat.mandado.map(({ text }) => text), ['uno', 'dos']);
});

for (const deltaContent of ['', null, undefined]) {
  test(`un trozo ${JSON.stringify(deltaContent)} no escribe nada`, (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { chat, llega } = conTurno();
    llega('assistant.message_delta', { deltaContent });
    t.mock.timers.tick(60);
    assert.deepEqual(chat.mandado, []);
  });
}

test('«está pensando» sale espaciado', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1000 });
  const { chat, llega } = conTurno();
  llega('assistant.reasoning_delta', { deltaContent: 'x' });
  llega('assistant.reasoning_delta', { deltaContent: 'x' });
  t.mock.timers.tick(399);
  llega('assistant.reasoning_delta', { deltaContent: 'x' });
  assert.equal(chat.mandado.length, 1);
  t.mock.timers.tick(1);
  llega('assistant.reasoning_delta', { deltaContent: 'x' });
  assert.deepEqual(chat.mandado, [{ type: 'thinking' }, { type: 'thinking' }]);
});

for (const [type, resto, data] of [['assistant.message_delta', { agentId: 'sub' }, { deltaContent: 'x' }], ['assistant.reasoning_delta', { agentId: 'sub' }, {}], ['assistant.turn_start', {}, { parentToolCallId: 't' }], ['assistant.usage', {}, { parentToolCallId: 't', model: 'x' }]]) {
  test(`${type} de un subagente no cuenta`, (t) => {
    t.mock.timers.enable({ apis: ['setTimeout'] });
    const { chat, llega } = conTurno();
    llega(type, data, resto);
    t.mock.timers.tick(60);
    assert.deepEqual([chat.mandado, chat.enTurno, chat.cambios], [[], false, []]);
  });
}
