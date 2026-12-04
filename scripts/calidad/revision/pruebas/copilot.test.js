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

test('cada mensaje es una vuelta nueva, con sus propios ids; Detener contesta y acaba; otra respuesta no hace nada', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 6, method: 'session.send', params: { sessionId: 's1', prompt: 'a' } });
  atender(chat, { id: 7, method: 'session.send', params: { sessionId: 's1', prompt: 'b' } });
  const herramientas = mandados.filter((m) => m.params?.event?.type === 'tool.execution_start').map((m) => m.params.event.data.toolCallId);
  mandados.length = 0;
  atender(chat, { id: 8, method: 'session.abort', params: { sessionId: 's1' } });
  atender(chat, { id: 9, result: {} });
  assert.deepEqual([herramientas, tiposDe(mandados)], [['leer-1', 'listar-1', 'falta-1', 'pregunta-1', 'leer-2', 'listar-2', 'falta-2', 'pregunta-2'], ['respuesta 8', 'session.idle']]);
});

test('lee las peticiones en tramas o en líneas, y las manda igual que llegan', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  const escritos = [];
  t.mock.method(process.stdout, 'write', (texto) => escritos.push(texto));
  const una = JSON.stringify({ id: 1, method: 'auth.getStatus' });
  leerTramas(chat)(`Content-Length: ${una.length}\r\n\r\n${una}Content-Length: 31\r\n\r\n{"id":2,"method":"models.list"}`);
  leerLineas(chat)(`${JSON.stringify({ id: 3, method: 'logout' })}\n`);
  enTrama({ id: 1, result: {} });
  enLinea({ id: 2, result: {} });
  assert.deepEqual([mandados.map((m) => m.id), escritos], [[1, 2, 3], ['Content-Length: 36\r\n\r\n{"jsonrpc":"2.0","id":1,"result":{}}', '{"jsonrpc":"2.0","id":2,"result":{}}\n']]);
});

test('un mensaje vacío también tiene su vuelta, con lo dicho vacío; lo que no conoce lo contesta vacío y no hace nada más', (t) => {
  conHomeTemporal(t);
  const { chat, mandados } = chatQueApunta();
  atender(chat, { id: 10, method: 'session.send', params: { sessionId: 's2', prompt: '' } });
  const dicho = mandados[1].params.event.data;
  const vuelta = tiposDe(mandados).length;
  mandados.length = 0;
  atender(chat, { id: 11, method: 'models.list' });
  assert.deepEqual([dicho, vuelta, mandados], [{ content: '' }, 12, [{ id: 11, result: {} }]]);
});
