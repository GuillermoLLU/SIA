import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { contestarAlChat } from '../contestar-al-chat.js';
import { contestar } from './ayudantes.js';
import { PREGUNTA } from './constantes.js';

test('la opción elegida contesta a la pregunta, que se quita', () => {
  const chat = contestar(PREGUNTA, { answers: { '¿Color?': 'Verde' } });
  assert.deepEqual([chat.respuestas, chat.mandado, chat.preguntas.size], [[[70, { answer: 'Verde', wasFreeform: false }]], [{ type: 'ask-off', requestId: 'r1' }], 0]);
});

for (const answers of [{}, { otra: 'Verde' }, { '¿Color?': '' }, { '¿Color?': 7 }, { '¿Color?': ['Verde'] }, null, undefined, 'Verde', 7]) {
  test(`con las respuestas ${JSON.stringify(answers)}, vacía`, () => {
    assert.deepEqual(contestar(PREGUNTA, { answers }).respuestas, [[70, { answer: '', wasFreeform: false }]]);
  });
}

for (const [action, decision] of [['interactive', { approved: true, selectedAction: 'interactive' }], [null, { approved: true }]]) {
  test(`un plan aprobado, con la acción ${action}`, () => {
    const chat = contestar({ plan: true, action }, { allow: true });
    assert.deepEqual([chat.respuestas, chat.piezas], [[[70, decision]], [{ kind: 'result', id: 't1', text: 'Aprobado.', error: false }]]);
  });
}

for (const allow of [false, undefined, null, 'true', 1]) {
  test(`un plan con ${JSON.stringify(allow)}, rechazado`, () => {
    const chat = contestar({ plan: true, action: 'interactive' }, { allow });
    assert.deepEqual([chat.respuestas, chat.piezas[0].text], [[[70, { approved: false }]], 'The plan was rejected by the user.']);
  });
}

test('lo que no se preguntaba no contesta nada', () => {
  const chat = chatFalso();
  contestarAlChat(chat, { requestId: 'otra', allow: true });
  assert.deepEqual([chat.respuestas, chat.mandado], [[], []]);
});
