import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { cambiarModelo } from '../cambiar-modelo.js';
import { MODELOS } from './constantes.js';

test('lo que no es una orden no lo atiende', () => {
  const chat = chatFalso({ modelos: MODELOS });
  assert.equal(cambiarModelo(chat, 'hola'), false);
  assert.deepEqual([chat.mandado, chat.pedidos], [[], []]);
});

test('cambia al modelo con su proveedor, y la vista deja de esperar', () => {
  const chat = chatFalso({ modelos: MODELOS, modelo: 'auto', via: 'GPT Luna' });
  assert.equal(cambiarModelo(chat, '/model sol'), true);
  assert.deepEqual([chat.modelo, chat.via, chat.esfuerzo], ['sol', null, null]);
  assert.deepEqual(chat.pedidos, [['session.model.switchTo', { sessionId: 'S1', modelId: 'sol', providerId: 'copilot' }]]);
  assert.deepEqual([chat.cambios, chat.mandado], [[{ model: 'sol', effort: null, modelVia: null }], [{ type: 'turn', error: false, text: '' }]]);
});

for (const [esfuerzo, queda] of [['high', 'high'], ['low', null]]) {
  test(`el esfuerzo ${esfuerzo} ${queda ? 'se queda si el modelo lo admite' : 'se quita si no'}`, () => {
    const chat = chatFalso({ modelos: MODELOS, modelo: 'sol', esfuerzo });
    cambiarModelo(chat, '/model luna');
    assert.deepEqual([chat.esfuerzo, chat.pedidos[0][1]], [queda, { sessionId: 'S1', modelId: 'luna', ...(queda && { reasoningEffort: queda }) }]);
  });
}

test('si hay dos con el mismo id, el primero', () => {
  const chat = chatFalso({ modelos: [...MODELOS, { id: 'sol', efforts: [], provider: { id: 'otro' } }] });
  cambiarModelo(chat, '/model sol');
  assert.equal(chat.pedidos[0][1].providerId, 'copilot');
});

test('un modelo que no está no cambia nada, y se dice', () => {
  const chat = chatFalso({ modelos: MODELOS, modelo: 'sol', via: 'GPT Sol' });
  assert.equal(cambiarModelo(chat, '/model otro'), true);
  assert.deepEqual([chat.modelo, chat.via, chat.pedidos, chat.cambios], ['sol', 'GPT Sol', [], []]);
  assert.deepEqual(chat.mandado, [{ type: 'notice', title: 'No se ha cambiado', message: 'Ese modelo no está en tu cuenta de Copilot.' }, { type: 'turn', error: false, text: '' }]);
});

test('cambia el esfuerzo', () => {
  const chat = chatFalso({ modelos: MODELOS, modelo: 'sol' });
  cambiarModelo(chat, '/effort high');
  assert.deepEqual([chat.esfuerzo, chat.pedidos, chat.cambios], ['high', [['session.model.setReasoningEffort', { sessionId: 'S1', reasoningEffort: 'high' }]], [{ effort: 'high' }]]);
});

for (const [modelo, esfuerzo] of [['auto', 'high'], ['sol', 'medium'], [null, 'high']]) {
  test(`con el modelo ${modelo}, el esfuerzo ${esfuerzo} no cambia nada, y se dice`, () => {
    const chat = chatFalso({ modelos: MODELOS, modelo });
    cambiarModelo(chat, `/effort ${esfuerzo}`);
    assert.deepEqual([chat.esfuerzo, chat.pedidos, chat.cambios], [null, [], []]);
    assert.deepEqual(chat.mandado[0], { type: 'notice', title: 'No se ha cambiado', message: 'El modelo de este chat no admite ese esfuerzo.' });
  });
}

test('con un turno en marcha, la vista sigue esperando', () => {
  const chat = chatFalso({ modelos: MODELOS, ocupado: true });
  cambiarModelo(chat, '/model sol');
  assert.deepEqual(chat.mandado, []);
});
