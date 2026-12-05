import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { repartir } from '../repartir.js';

test('lo da a todos, en orden', () => {
  const vistos = [];
  const chat = chatFalso();
  const mensaje = { method: 'session.event', params: { sessionId: 'S1' } };
  repartir(chat, mensaje, ['uno', 'dos'].map((quien) => (suyo, llegado) => vistos.push([quien, suyo === chat, llegado === mensaje])));
  assert.deepEqual(vistos, [['uno', true, true], ['dos', true, true]]);
});

for (const [caso, atienden, respuestas] of [['nadie', [() => false, () => undefined], [[70, 'SIA no atiende hooks.invoke']]], ['el primero', [() => true, () => false], []], ['el último', [() => false, () => true], []], ['nadie, porque no hay', [], [[70, 'SIA no atiende hooks.invoke']]]]) {
  test(`una petición que atiende ${caso}`, () => {
    const chat = chatFalso();
    repartir(chat, { id: 70, method: 'hooks.invoke', params: {} }, atienden);
    assert.deepEqual(chat.respuestas, respuestas);
  });
}

test('un aviso que nadie atiende no se contesta', () => {
  const chat = chatFalso();
  repartir(chat, { method: 'session.lifecycle', params: {} }, []);
  assert.deepEqual(chat.respuestas, []);
});

for (const [id, respuestas] of [[70, [[70, 'otra sesión']]], [0, [[0, 'otra sesión']]], [undefined, []]]) {
  test(`lo de otra sesión, con el id ${id}, no se reparte`, () => {
    const chat = chatFalso();
    const vistos = [];
    repartir(chat, { id, method: 'x', params: { sessionId: 'S2' } }, [() => vistos.push('visto')]);
    assert.deepEqual([vistos, chat.respuestas], [[], respuestas]);
  });
}
