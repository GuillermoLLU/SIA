import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atender } from '../ayudantes-atender.js';
import { chatFalso, vistaFalsa } from './ayudantes.js';

for (const [mensaje, llega] of [
  [{ type: 'transcript', items: [] }, ['recibir', { type: 'transcript', items: [] }]],
  [{ type: 'typing', text: 'a' }, ['escribir', 'a']],
  [{ type: 'ask', requestId: 'r1' }, ['preguntar', { type: 'ask', requestId: 'r1' }]],
  [{ type: 'ask-off', requestId: 'r1' }, ['dejarDePreguntar', 'r1']],
  [{ type: 'meta', model: 'auto' }, ['ponerModelo', { type: 'meta', model: 'auto' }]],
]) {
  test(`${mensaje.type} llega a la conversación`, () => {
    const { llegado, vista } = vistaFalsa();
    atender({ ...chatFalso(), vista }, { data: JSON.stringify(mensaje) });
    assert.deepEqual(llegado, [llega]);
  });

  test(`${mensaje.type} sin conversación no llega a nadie`, () => {
    const { llegado, al, dialogos } = chatFalso();
    atender({ al, dialogos, vista: null }, { data: JSON.stringify(mensaje) });
    assert.deepEqual(llegado, []);
  });
}

for (const [type, metodo] of [['thinking', 'pensar'], ['turn', 'acabarTurno']]) {
  test(`${type} llega a la conversación`, () => {
    const { llegado, vista } = vistaFalsa();
    atender({ ...chatFalso(), vista }, { data: JSON.stringify({ type }) });
    assert.deepEqual(llegado.map(([uno]) => uno), [metodo]);
  });
}

for (const [type, metodo] of [['hello', 'saludar'], ['starting', 'arrancar'], ['started', 'empezar'], ['exit', 'terminar'], ['gone', 'faltar'], ['error', 'fallar'], ['auth-check', 'comprobar']]) {
  test(`${type} llega al chat`, () => {
    const { llegado, al, dialogos } = chatFalso();
    atender({ al, dialogos, vista: vistaFalsa().vista }, { data: JSON.stringify({ type, sessionId: 's1' }) });
    assert.deepEqual(llegado, [[metodo, { type, sessionId: 's1' }]]);
  });
}

test('un aviso se dice, escapado', () => {
  const { llegado, al, dialogos } = chatFalso();
  atender({ al, dialogos, vista: null }, { data: JSON.stringify({ type: 'notice', title: 'No', message: '<b>' }) });
  assert.deepEqual(llegado, [['avisar', 'No', '&lt;b&gt;']]);
});

for (const data of ['', 'no es JSON', '{"type":"otro"}', '{}', 'null']) {
  test(`${JSON.stringify(data)} no llega a nadie`, () => {
    const { llegado, al, dialogos } = chatFalso();
    atender({ al, dialogos, vista: vistaFalsa().vista }, { data });
    assert.deepEqual(llegado, []);
  });
}

test('lo que el chat no atiende se deja pasar', () => assert.doesNotThrow(() => atender({ ...chatFalso(), al: {}, vista: null }, { data: '{"type":"starting"}' })));
