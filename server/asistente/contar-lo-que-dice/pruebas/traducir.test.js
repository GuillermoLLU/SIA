import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traducir } from '../traducir.js';
import { alDevolver, alUsar, deUnaVez, evento, memoria, preguntado } from './ayudantes.js';
import { CUANDO } from './constantes.js';

test('lo que escribe la persona', () => {
  assert.deepEqual(deUnaVez('user.message', { content: '  hola ' }), [{ kind: 'user', id: 'e1', text: 'hola', ts: CUANDO }]);
});

test('lo que escribe la persona, dicho que es suyo', () => assert.equal(deUnaVez('user.message', { content: 'hola', source: 'user' }).length, 1));

for (const datos of [{ content: 'hola', source: 'system' }, { content: '' }, { content: '  ' }, { content: null }, {}]) {
  test(`el mensaje ${JSON.stringify(datos)} no es de la persona`, () => assert.deepEqual(deUnaVez('user.message', datos), []));
}

test('lo que responde, tal cual', () => {
  assert.deepEqual(deUnaVez('assistant.message', { messageId: 'm1', content: ' Hecho. ' }), [{ kind: 'text', id: 'm1', text: ' Hecho. ', ts: CUANDO }]);
});

for (const [content, text] of [[7, '7'], [0, '0']]) {
  test(`un contenido ${content} es «${text}»`, () => assert.deepEqual([deUnaVez('user.message', { content })[0].text, deUnaVez('assistant.message', { content })[0].text], [text, text]));
}

for (const messageId of ['', undefined]) {
  test(`con el id ${JSON.stringify(messageId)}, el del evento`, () => assert.equal(deUnaVez('assistant.message', { messageId, content: 'x' })[0].id, 'e1'));
}

for (const timestamp of ['', undefined]) {
  test(`con la hora ${JSON.stringify(timestamp)}, sin ella`, () => assert.equal(deUnaVez('assistant.message', { content: 'x' }, { timestamp })[0].ts, null));
}

test('sin su id, con el del evento, y sin hora', () => {
  assert.deepEqual(deUnaVez('assistant.message', { content: 'Hecho.' }, { timestamp: undefined }), [{ kind: 'text', id: 'e1', text: 'Hecho.', ts: null }]);
});

for (const content of ['', '  ', null, undefined]) {
  test(`una respuesta ${JSON.stringify(content)} no cuenta`, () => assert.deepEqual(deUnaVez('assistant.message', { content }), []));
}

for (const [datos, resto] of [[{ parentToolCallId: 't9' }, {}], [{}, { agentId: 'sub1' }]]) {
  test(`lo de un subagente (${JSON.stringify({ ...datos, ...resto })}) no cuenta`, () => assert.deepEqual(deUnaVez('assistant.message', { content: 'x', ...datos }, resto), []));
}

test('con el subagente vacío cuenta', () => assert.equal(deUnaVez('assistant.message', { content: 'x', parentToolCallId: '' }, { agentId: '' }).length, 1));

for (const [type, data] of [['assistant.message_delta', { deltaContent: 'x' }], ['otro', {}], [undefined, {}]]) {
  test(`el evento ${type} no es una pieza`, () => assert.deepEqual(deUnaVez(type, data), []));
}

test('sin evento no hay piezas', () => assert.deepEqual(traducir(memoria(), null), []));

test('una herramienta, con su fila', () => {
  assert.deepEqual(alUsar({ toolName: 'bash', arguments: { command: 'echo hola' } }), { kind: 'tool', id: 'c1', name: 'Bash', summary: 'Ejecutó echo hola', detail: 'echo hola', ts: CUANDO });
});

for (const [largo, detalle] of [[600, 'x'.repeat(600)], [601, `${'x'.repeat(600)}…`]]) {
  test(`un detalle de ${largo} signos`, () => assert.equal(alUsar({ toolName: 'bash', arguments: { command: 'x'.repeat(largo) } }).detail, detalle));
}

for (const [datos, text, error] of [
  [{ success: true, result: { content: 'hola\n<shellId: 12 completed with exit code 0>\n' } }, 'hola', false],
  [{ success: true, result: { content: '<shellId: 0 completed with exit code 130>' } }, '', false],
  [{ success: true, result: { content: 'a\n\n<shellId: 0 completed with exit code 1>' } }, 'a\n', false],
  [{ success: true, result: { content: '<shellId:  completed with exit code 0>' } }, '<shellId:  completed with exit code 0>', false],
  [{ success: true, result: { content: '<shellId: 1 completed with exit code >' } }, '<shellId: 1 completed with exit code >', false],
  [{ success: true, result: { content: '<shellId: 0 completed with exit code 1> y sigue' } }, '<shellId: 0 completed with exit code 1> y sigue', false],
  [{ result: { content: 'x'.repeat(1500) } }, 'x'.repeat(1500), false],
  [{ result: { content: 'x'.repeat(1501) } }, `${'x'.repeat(1500)}…`, false],
  [{ result: { content: 0 } }, '0', false],
  [{ result: { content: 7 } }, '7', false],
  [{ success: false, error: { message: 7 } }, '7', true],
  [{ result: {} }, '', false],
  [{}, '', false],
  [{ success: false, error: { message: 'no existe' } }, 'no existe', true],
  [{ success: false, error: { message: '' } }, 'No se pudo.', true],
  [{ success: false }, 'No se pudo.', true],
]) {
  test(`lo que devuelve ${JSON.stringify(datos).slice(0, 70)}`, () => assert.deepEqual(alDevolver(datos), [{ kind: 'result', id: 'c1', text, error }]));
}

test('su intención es ruido: ni fila ni resultado', () => {
  const suya = memoria();
  assert.deepEqual(traducir(suya, evento('tool.execution_start', { toolCallId: 'i1', toolName: 'report_intent' })), []);
  assert.deepEqual(traducir(suya, evento('tool.execution_complete', { toolCallId: 'i1', success: true })), []);
});

test('su pregunta es una tarjeta con sus opciones', () => {
  assert.deepEqual(preguntado(['Rojo', 7], {}).empieza, [{ kind: 'tool', id: 'q1', name: 'AskUserQuestion', summary: 'Te pregunta', detail: '', ask: [{ question: '¿Color?', header: '', multi: false, options: [{ label: 'Rojo', description: '' }, { label: '7', description: '' }] }], ts: CUANDO }]);
});

for (const [content, respuesta] of [['User selected: Verde', 'Verde'], ['user responded with: el morado', 'el morado'], ['User answered: ', ''], ['User input: x', 'x'], ['Verde', 'Verde'], [' Verde ', 'Verde'], [7, '7'], [0, '0'], ['User selected: a: b', 'a: b'], ['User selecte: x', 'User selecte: x'], ['User responde: x', 'User responde: x'], ['User answere: x', 'User answere: x'], ['User inpu: x', 'User inpu: x'], ['Yo: User selected: x', 'Yo: User selected: x'], [undefined, '']]) {
  test(`contestada con ${JSON.stringify(content)}`, () => {
    assert.deepEqual(preguntado(['Rojo'], { success: true, result: { content } }).acaba, [{ kind: 'result', id: 'q1', text: `"¿Color?"="${respuesta}"`, error: false }]);
  });
}

test('contestada sin resultado', () => assert.equal(preguntado(['Rojo'], {}).acaba[0].text, '"¿Color?"=""'));

test('descartada', () => {
  assert.deepEqual(preguntado(['Rojo'], { success: false, error: { message: 'cancelled' } }).acaba, [{ kind: 'result', id: 'q1', text: '[Request interrupted by user]', error: false }]);
});

for (const choices of [[], undefined, null, 'Rojo']) {
  test(`sin opciones (${JSON.stringify(choices)}), su texto, y su resultado no cuenta`, () => {
    const { empieza, acaba } = preguntado(choices, { success: true, result: { content: 'User responded: Ana' } });
    assert.deepEqual([empieza, acaba], [[{ kind: 'text', id: 'q1', text: '¿Color?', ts: CUANDO }], []]);
  });
}

for (const [question, text] of [[7, '7'], [0, '0']]) {
  test(`la pregunta ${question} es «${text}»`, () => assert.equal(deUnaVez('tool.execution_start', { toolCallId: 'q1', toolName: 'ask_user', arguments: { question } })[0].text, text));
}

for (const argumentos of [{ choices: ['Rojo'] }, { question: '', choices: ['Rojo'] }, {}, null, undefined]) {
  test(`una pregunta vacía (${JSON.stringify(argumentos)}) no cuenta, ni su resultado`, () => {
    const suya = memoria();
    assert.deepEqual(traducir(suya, evento('tool.execution_start', { toolCallId: 'q1', toolName: 'ask_user', arguments: argumentos })), []);
    assert.deepEqual(traducir(suya, evento('tool.execution_complete', { toolCallId: 'q1' })), []);
  });
}
