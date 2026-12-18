import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contestadaDe, conversacionDe, cuentaDe, propuestaDe } from '../ayudantes-guion.js';

test('con sesión, la cuenta es la de la revisión; sin ella, sin sesión', () => {
  assert.deepEqual([cuentaDe(true), cuentaDe(false)], [{ isAuthenticated: true, login: 'revision' }, { isAuthenticated: false }]);
});

test('cada mensaje: una herramienta, un texto, dos herramientas (una falla) y la pregunta, con los ids de su vuelta', () => {
  const { eventos, pregunta } = conversacionDe(2);
  assert.deepEqual(eventos.map(([tipo, datos]) => [tipo, datos.toolCallId ?? datos.messageId ?? datos.requestId, datos.success]), [
    ['tool.execution_start', 'leer-2', undefined],
    ['tool.execution_complete', 'leer-2', true],
    ['assistant.message', 'dice-2', undefined],
    ['tool.execution_start', 'listar-2', undefined],
    ['tool.execution_complete', 'listar-2', true],
    ['tool.execution_start', 'falta-2', undefined],
    ['tool.execution_complete', 'falta-2', false],
    ['tool.execution_start', 'pregunta-2', undefined],
    ['user_input.requested', 'pregunta-2', undefined],
  ]);
  assert.deepEqual([eventos[2][1].content, eventos[7][1].arguments, eventos[8][1].requestId, pregunta], ['Miro dos cosas más.', { question: '¿Sigo con la revisión?', choices: ['Sí', 'No'] }, 'pide-2', { id: 70, method: 'userInput.request', params: { requestId: 'pide-2', question: '¿Sigo con la revisión?', choices: ['Sí', 'No'] } }]);
});

test('al contestar, la pregunta se da por contestada con lo elegido, tal cual, y acaba la vuelta', () => {
  assert.deepEqual(contestadaDe(3, 'No <b> 😀'), [
    ['tool.execution_complete', { toolCallId: 'pregunta-3', success: true, result: { content: 'User selected: No <b> 😀' } }],
    ['assistant.message', { messageId: 'acaba-3', content: 'Contestaste «No <b> 😀». No hago nada más: es la revisión.' }],
    ['session.idle', {}],
  ]);
});

test('sin nada elegido (la respuesta vacía, como la manda el bridge), la da por contestada sin respuesta y acaba igual', () => {
  assert.deepEqual(contestadaDe(1, ''), [
    ['tool.execution_complete', { toolCallId: 'pregunta-1', success: true, result: { content: 'User selected: ' } }],
    ['assistant.message', { messageId: 'acaba-1', content: 'Contestaste «». No hago nada más: es la revisión.' }],
    ['session.idle', {}],
  ]);
});

test('en modo de una sola respuesta propone la primera categoría de la lista que le dan, con su porqué; sin lista, ninguna', () => {
  assert.deepEqual([propuestaDe('Elige.\nCategorías:\n- BBDD: la base\n- SERVIDOR: el servidor\n'), propuestaDe('- USUARIOS\n'), propuestaDe('Sin lista'), propuestaDe('')], [
    'BBDD\nPropuesta de prueba de la revisión.\n', 'USUARIOS\nPropuesta de prueba de la revisión.\n', 'NINGUNA\n', 'NINGUNA\n',
  ]);
});
