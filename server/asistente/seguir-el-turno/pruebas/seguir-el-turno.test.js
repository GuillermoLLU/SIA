import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chatFalso } from '../../compartido/pruebas/ayudantes-chat.js';
import { crearSeguirElTurno } from '../seguir-el-turno.js';
import { conTurno } from './ayudantes.js';

test('al empezar el turno, está en marcha', () => {
  const { chat, llega } = conTurno();
  llega('assistant.turn_start', {});
  assert.equal(chat.enTurno, true);
});

for (const [datos, via] of [[{ model: 'luna', modelDisplayName: 'GPT Luna' }, 'GPT Luna'], [{ model: 'luna' }, 'luna'], [{ model: 'luna', modelDisplayName: '' }, 'luna']]) {
  test(`contesta con ${JSON.stringify(datos)}`, () => {
    const { chat, llega } = conTurno();
    llega('assistant.usage', datos);
    llega('assistant.usage', datos);
    assert.deepEqual([chat.via, chat.cambios], [via, [{ modelVia: via }]]);
  });
}

test('sin decir con qué modelo contesta no cambia nada', () => {
  const { chat, llega } = conTurno({ via: 'luna' });
  llega('assistant.usage', {});
  assert.deepEqual([chat.via, chat.cambios], ['luna', []]);
});

for (const [reasoningEffort, esfuerzo] of [['high', 'high'], ['', null], [null, 'low'], [undefined, 'low']]) {
  test(`cambia de modelo con el esfuerzo ${JSON.stringify(reasoningEffort)}`, () => {
    const { chat, llega } = conTurno({ modelo: 'auto', esfuerzo: 'low' });
    llega('session.model_change', { newModel: 'sol', reasoningEffort });
    assert.deepEqual([chat.modelo, chat.esfuerzo, chat.cambios], ['sol', esfuerzo, [{ model: 'sol' }]]);
  });
}

test('si ya iba con ese modelo no lo avisa', () => {
  const { chat, llega } = conTurno({ modelo: 'sol' });
  llega('session.model_change', { newModel: 'sol', reasoningEffort: 'high' });
  assert.deepEqual([chat.esfuerzo, chat.cambios], ['high', []]);
});

test('un cambio de modelo vacío no cambia nada', () => {
  const { chat, llega } = conTurno({ modelo: 'sol', esfuerzo: 'low' });
  llega('session.model_change', { newModel: '', reasoningEffort: 'high' });
  assert.deepEqual([chat.modelo, chat.esfuerzo, chat.cambios], ['sol', 'low', []]);
});

test('al quedar parado, el turno acaba bien', () => {
  const { chat, acabados, llega } = conTurno({ enTurno: true });
  llega('session.idle', {});
  assert.deepEqual([chat.enTurno, acabados], [false, [[true, { error: false, text: '' }]]]);
});

for (const [message, text] of [['Sin cupo', 'Sin cupo'], ['', 'Copilot no pudo terminar.'], [undefined, 'Copilot no pudo terminar.'], [7, '7']]) {
  test(`un error ${JSON.stringify(message)} acaba el turno con «${text}»; el parado de detrás sobra`, () => {
    const { chat, acabados, llega } = conTurno({ enTurno: true });
    llega('session.error', { message });
    assert.deepEqual([chat.enTurno, chat.fallido], [false, true]);
    llega('session.idle', {});
    assert.deepEqual([chat.fallido, acabados], [false, [[true, { error: true, text }]]]);
  });
}

test('el parado de un turno posterior al fallido sí cuenta', () => {
  const { acabados, llega } = conTurno();
  llega('session.error', { message: 'x' });
  llega('session.idle', {});
  llega('session.idle', {});
  assert.equal(acabados.length, 2);
});

for (const [resto, data] of [[{ agentId: 'sub' }, {}], [{}, { parentToolCallId: 't' }]]) {
  test(`lo de un subagente (${JSON.stringify({ ...resto, ...data })}) no cuenta`, () => {
    const { chat, llega } = conTurno();
    llega('assistant.turn_start', data, resto);
    llega('assistant.usage', { ...data, model: 'x' }, resto);
    assert.deepEqual([chat.enTurno, chat.cambios], [false, []]);
  });
}

for (const [type, resto] of [['session.idle', { agentId: 'sub' }], ['session.idle', {}]]) {
  test(`${type} cuenta venga de quien venga (${JSON.stringify(resto)})`, () => {
    const { acabados, llega } = conTurno();
    llega(type, { parentToolCallId: 't' }, resto);
    assert.equal(acabados.length, 1);
  });
}

test('otro evento, o lo que no lo es, no cuenta', () => {
  const { chat, acabados, llega } = conTurno();
  llega('model.telemetry', {});
  llega(undefined, {});
  crearSeguirElTurno(() => {})(chatFalso(), { method: 'userInput.request', id: 1, params: {} });
  assert.deepEqual([chat.mandado, acabados], [[], []]);
});
