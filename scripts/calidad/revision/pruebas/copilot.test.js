import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atender, enLinea, enTrama, entrar, leerLineas, leerTramas } from '../ayudantes-copilot.js';
import { chatQueApunta, conHomeTemporal, tiposDe } from './ayudantes.js';

test('sin sesión lo dice; al entrar la tiene; al salir, la pierde y contesta', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 1, method: 'auth.getStatus' });
  entrar();
  atender(chat, { id: 2, method: 'auth.getStatus' });
  atender(chat, { id: 3, method: 'logout' });
  atender(chat, { id: 4, method: 'auth.getStatus' });
  assert.deepEqual(mandados, [{ id: 1, result: { isAuthenticated: false } }, { id: 2, result: { isAuthenticated: true, login: 'revision' } }, { id: 3, result: {} }, { id: 4, result: { isAuthenticated: false } }]);
});

test('un mensaje: contesta, repite lo dicho y hace el guion de su sesión hasta la pregunta; contestada, lo acaba', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 5, method: 'session.send', params: { sessionId: 's1', prompt: 'hola' } });
  const hastaLaPregunta = tiposDe(mandados);
  const pregunta = mandados.at(-1);
  mandados.length = 0;
  atender(chat, { id: 70, result: { answer: 'Sí' } });
  assert.deepEqual([hastaLaPregunta, mandados.at(0).params.event.data.result.content, tiposDe(mandados)], [
    ['respuesta 5', 'user.message', 'tool.execution_start', 'tool.execution_complete', 'assistant.message', 'tool.execution_start', 'tool.execution_complete', 'tool.execution_start', 'tool.execution_complete', 'tool.execution_start', 'user_input.requested', 'userInput.request'],
    'User selected: Sí',
    ['tool.execution_complete', 'assistant.message', 'session.idle'],
  ]);
  assert.deepEqual([pregunta.params.sessionId, new Set(mandados.map((m) => m.params.sessionId))], ['s1', new Set(['s1'])]);
});

test('cada mensaje es una vuelta nueva, con sus propios ids', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 6, method: 'session.send', params: { sessionId: 's1', prompt: 'a' } });
  atender(chat, { id: 7, method: 'session.send', params: { sessionId: 's1', prompt: 'b' } });
  assert.deepEqual(mandados.filter((m) => m.params?.event?.type === 'tool.execution_start').map((m) => m.params.event.data.toolCallId), ['leer-1', 'listar-1', 'falta-1', 'pregunta-1', 'leer-2', 'listar-2', 'falta-2', 'pregunta-2']);
});

test('Detener contesta y acaba la vuelta de su sesión', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 6, method: 'session.send', params: { sessionId: 's1', prompt: 'a' } });
  mandados.length = 0;
  atender(chat, { id: 8, method: 'session.abort', params: { sessionId: 's1' } });
  assert.deepEqual([tiposDe(mandados), mandados[1].params.sessionId], [['respuesta 8', 'session.idle'], 's1']);
});

test('una respuesta que no es la de la pregunta no hace nada', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 9, result: {} });
  assert.deepEqual(mandados, []);
});

test('lee las peticiones en tramas, también varias en un trozo', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  const una = JSON.stringify({ id: 1, method: 'auth.getStatus' });
  leerTramas(chat)(`Content-Length: ${una.length}\r\n\r\n${una}Content-Length: 31\r\n\r\n{"id":2,"method":"models.list"}`);
  assert.deepEqual(mandados.map((m) => m.id), [1, 2]);
});

test('lee las peticiones en líneas', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  leerLineas(chat)(`${JSON.stringify({ id: 3, method: 'logout' })}\n`);
  assert.deepEqual(mandados, [{ id: 3, result: {} }]);
});

test('manda en trama, con su longitud en bytes', (t) => {
  const escritos = [];
  t.mock.method(process.stdout, 'write', (texto) => escritos.push(texto));
  enTrama({ id: 1, result: { dicho: 'ñ' } });
  assert.deepEqual(escritos, ['Content-Length: 48\r\n\r\n{"jsonrpc":"2.0","id":1,"result":{"dicho":"ñ"}}']);
});

test('manda en línea', (t) => {
  const escritos = [];
  t.mock.method(process.stdout, 'write', (texto) => escritos.push(texto));
  enLinea({ id: 2, result: {} });
  assert.deepEqual(escritos, ['{"jsonrpc":"2.0","id":2,"result":{}}\n']);
});

test('un mensaje vacío también tiene su vuelta, con lo dicho vacío', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 10, method: 'session.send', params: { sessionId: 's2', prompt: '' } });
  assert.deepEqual([mandados[1].params.event.data, tiposDe(mandados).length], [{ content: '' }, 12]);
});

test('lo que no conoce lo contesta vacío y no hace nada más', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 11, method: 'models.list' });
  assert.deepEqual(mandados, [{ id: 11, result: {} }]);
});

test('un encargo de traducir: contesta, da la traducción de la revisión en su sesión y acaba, sin vuelta ni pregunta', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 8, method: 'session.send', params: { sessionId: 's2', prompt: 'Traduce:\n<<<\nBonjour\n>>>' } });
  assert.deepEqual([tiposDe(mandados), mandados[1].params.event.data.content, new Set(mandados.slice(1).map((m) => m.params.sessionId)), chat.vueltas], [['respuesta 8', 'assistant.message', 'session.idle'], 'Traducción de la revisión: Bonjour', new Set(['s2']), 0]);
});
