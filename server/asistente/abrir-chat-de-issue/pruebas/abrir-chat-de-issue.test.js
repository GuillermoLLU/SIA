import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abiertoFalso, conexionFalsa } from '../../compartido/pruebas/ayudantes-socket.js';
import { elDe, idDe } from '../ayudantes.js';
import fs from 'node:fs';
import { contexto, presentar } from '../ayudantes-issue.js';
import { conIssue } from './ayudantes.js';
import { FOTO_FIJA, ISSUE_COMPLETA } from './constantes.js';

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
  assert.deepEqual(pasos, [['permiso', 'issues'], ['lanzar', { conocimiento: 'auto', proyectos: [1], issue: 'INC1', primero: presentar(JSON.parse(fs.readFileSync(FOTO_FIJA, 'utf8')).issues[0]) }]]);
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

test('Copilot recibe los datos de la issue y lo que dice el centro', () => assert.equal(contexto(ISSUE_COMPLETA), [
  'Vamos a trabajar juntos la incidencia INC7 de Remedy. Estos son sus datos:',
  '',
  '- Título: PDA sin imagen',
  '- Centro: 100537',
  '- Criticidad: alta (priorizada por negocio)',
  '- Origen: SISU',
  '- Estado: PENDING (Proveedor)',
  '- Categoría: A › B',
  '- Reportada: 2026-10-01 10:00',
  '- Ticket de proveedor: SISUPAC-1',
  '- Enlazadas: INC8',
  '',
  'Lo que dice el centro:',
  '"""',
  'El SKU no carga',
  '"""',
  '',
  'Usa el conocimiento del equipo cuando haga falta. De momento no hagas nada más:',
  'responde solo con un resumen de una línea y pregunta en qué te ayudo con INC7.',
].join('\n')));

for (const [caso, cambio, linea] of [
  ['sin centro', { center: '' }, '- Centro: sin código'],
  ['crítica', { priority: 'CRITICAL', prio: false }, '- Criticidad: crítica'],
  ['media', { priority: 'MEDIUM', prio: false }, '- Criticidad: media'],
  ['baja', { priority: 'LOW', prio: false }, '- Criticidad: baja'],
  ['de criticidad desconocida', { priority: 'RARA', prio: false }, '- Criticidad: RARA'],
  ['sin criticidad', { priority: '', prio: false }, '- Criticidad: —'],
  ['de SGA', { sisu: false }, '- Origen: SGA'],
  ['sin motivo', { reason: '' }, '- Estado: PENDING'],
  ['sin categoría', { category: '' }, '- Categoría: —'],
]) {
  test(`una issue ${caso}: «${linea}»`, () => assert.equal(contexto({ ...ISSUE_COMPLETA, ...cambio }).split('\n').includes(linea), true));
}

test('sin ticket de proveedor ni enlazadas, no los nombra', () => assert.deepEqual(contexto({ ...ISSUE_COMPLETA, vendorTicket: '', related: '' }).split('\n').slice(7, 11), ['- Categoría: A › B', '- Reportada: 2026-10-01 10:00', '', 'Lo que dice el centro:']));

test('sin descripción, lo dice', () => assert.equal(contexto({ ...ISSUE_COMPLETA, notes: '' }).split('\n').includes('Sin descripción.'), true));

for (const [largo, queda] of [[6000, 6000], [6001, 6000]]) {
  test(`una descripción de ${largo} se queda en ${queda}`, () => assert.equal(contexto({ ...ISSUE_COMPLETA, notes: 'x'.repeat(largo) }).split('\n').find((linea) => linea.startsWith('x')).length, queda));
}

test('en la conversación se ve una línea con la issue y su título', () => assert.equal(presentar(ISSUE_COMPLETA).visible, 'Vamos a trabajar la incidencia INC7: PDA sin imagen'));

test('la busca en la foto de las issues por su id; con un id que no es de una issue, ni la busca', async () => {
  const { buscadas, abrir } = conIssue();
  for (const issue of ['INC9', 'x;drop', 7]) await abrir(conexionFalsa(), { issue });
  assert.deepEqual(buscadas, ['INC9']);
});
