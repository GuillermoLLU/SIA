import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoFalso, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { elDe, idDe } from '../ayudantes.js';
import { conIssue } from './ayudantes.js';

for (const [escrito, id] of [['INC1', 'INC1'], ['INC0123456789', 'INC0123456789'], ['INC', null], ['inc1', null], ['INC1a', null], [' INC1', null], ['INC1\n', null], ['', null], [1, null], [['INC1'], null], [null, null], [undefined, null]]) {
  test(`el id de ${JSON.stringify(escrito)} es ${id}`, () => assert.equal(idDe(escrito), id));
}

test('el chat de una issue es el que la lleva, el primero', () => {
  const chats = new Map([['s1', { id: 's1', meta: {} }], ['s2', { id: 's2', meta: { issue: 'INC1' } }], ['s3', { id: 's3', meta: { issue: 'INC1' } }]]);
  assert.deepEqual([elDe(chats, 'INC1').id, elDe(chats, 'INC2'), elDe(new Map(), 'INC1')], ['s2', undefined, undefined]);
});

test('sin chat suyo, lo lanza con sus datos', async () => {
  const { pasos, quienes, abrir } = conIssue();
  const conexion = conexionFalsa();
  assert.equal(await abrir(conexion, { issue: 'INC1', knowledge: 'auto', projects: [1], prompt: 'da igual' }), 'chat');
  assert.deepEqual(pasos, [['permiso', 'issues'], ['lanzar', { conocimiento: 'auto', proyectos: [1], issue: 'INC1', primero: { texto: 'datos de PDA', visible: 'PDA' } }]]);
  assert.deepEqual(quienes.map((suyo, i) => suyo === [conexion.req, conexion][i]), [true, true]);
});

for (const [caso, chat, mandado, pasos] of [['ya listo', { piezas: [] }, [{ type: 'started', sessionId: 's4' }], [['permiso', 'issues'], ['al día', 's4']]], ['que aún arranca', null, [], [['permiso', 'issues']]]]) {
  test(`con uno suyo ${caso}, lo retoma`, async () => {
    const abierto = abiertoFalso({ id: 's4', chat, meta: { issue: 'INC1' } });
    const { pasos: dados, listas, abrir } = conIssue({ chats: [abiertoFalso(), abierto] });
    const conexion = conexionFalsa();
    assert.equal(await abrir(conexion, { issue: 'INC1' }), abierto);
    assert.deepEqual([dados, conexion.ws.mandado, conexion.abierto === abierto, abierto.ws === conexion.ws, listas().length], [pasos, mandado, true, true, 1]);
  });
}

for (const issue of ['INC9', 'x;drop', 7, ['INC1']]) {
  test(`la issue ${JSON.stringify(issue)} no está`, async () => {
    const { pasos, abrir } = conIssue();
    const conexion = conexionFalsa();
    assert.equal(await abrir(conexion, { issue }), undefined);
    assert.deepEqual([pasos, conexion.ws.mandado], [[['permiso', 'issues']], [{ type: 'error', message: 'Esa incidencia ya no está en la foto.' }]]);
  });
}

test('sin la vista Issues no se abre', async () => {
  const { pasos, abrir } = conIssue({ permitido: false });
  const conexion = conexionFalsa();
  assert.equal(await abrir(conexion, { issue: 'INC1' }), undefined);
  assert.deepEqual([pasos, conexion.ws.mandado], [[['permiso', 'issues']], [{ type: 'error', message: 'Sin la vista Issues no se abre el chat de una issue.' }]]);
});
