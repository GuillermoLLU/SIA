import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlaceDe, escalados, esperando, primeroLosResueltos } from '../ayudantes-escalados.js';
import { desdeHace, puedeCoger, siguiente, urlDeJira } from '../ayudantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';

test('esperando a un tercero con un Jira: las pendientes con su clave', () => assert.deepEqual(esperando([issue('INC1', { status: 'PENDING', vendorTicket: 'TEC: SGAEWMSAP-7037 x' }), issue('INC2', { status: 'PENDING', vendorTicket: 'llamado' }), issue('INC3', { status: 'IN_PROGRESS', vendorTicket: 'SISUPAC-1' })]).map(({ issue: { id }, clave }) => [id, clave]), [['INC1', 'SGAEWMSAP-7037']]));

test('el enlace al Jira, con la base de la persona y sin barras de más', () => assert.deepEqual([enlaceDe('https://jira.ejemplo//', 'A-1'), enlaceDe('https://jira.ejemplo', 'A-1'), enlaceDe('', 'A-1')], [{ url: 'https://jira.ejemplo/browse/A-1' }, { url: 'https://jira.ejemplo/browse/A-1' }, {}]));

test('primero los Jira resueltos', () => assert.deepEqual([primeroLosResueltos({ jira: { state: 'resolved' } }), primeroLosResueltos({ jira: { state: 'open' } })], [0, 1]));

test('los escalados del equipo: de todos, con su dueño y si es mío', () => {
  const issues = [issue('INC1', { status: 'PENDING', vendorTicket: 'SISUPAC-1', assignee: 'ANA LOPEZ GARCIA' }), issue('INC2', { status: 'PENDING', vendorTicket: 'SISUPAC-2' }), issue('INC3', { status: 'PENDING', vendorTicket: 'SISUPAC-3', assignee: 'LUIS PEREZ' }), issue('INC4', { status: 'PENDING', vendorTicket: 'SISUPAC-4', assignee: 'ANA LOPEZ' }), issue('INC5', { status: 'PENDING', vendorTicket: 'SISUPAC-5' })];
  const cogidas = [{ issue_id: 'INC2', user_id: LUIS.id, user_name: LUIS.name }, { issue_id: 'INC4', user_id: LUIS.id, user_name: LUIS.name }, { issue_id: 'INC5', user_id: ANA.id, user_name: ANA.name }];
  const mesa = [issues[0], issues[3], issues[4]];
  assert.deepEqual(escalados({ issues, cogidas, estados: new Map(), mesa, yo: ANA, url: '' }).map(({ id, owner, mine, jira }) => [id, owner, mine, jira]), [
    ['INC1', 'ANA LOPEZ GARCIA', true, { key: 'SISUPAC-1', state: 'open' }],
    ['INC2', LUIS.name, false, { key: 'SISUPAC-2', state: 'open' }],
    ['INC3', 'LUIS PEREZ', false, { key: 'SISUPAC-3', state: 'open' }],
    ['INC4', LUIS.name, false, { key: 'SISUPAC-4', state: 'open' }],
    ['INC5', ANA.name, true, { key: 'SISUPAC-5', state: 'open' }],
  ]);
});

test('los escalados: sin dueño, vacío; con su estado y su enlace; primero los resueltos y luego lo más parado', () => {
  const issues = [issue('INC1', { status: 'PENDING', vendorTicket: 'SISUPAC-1', modified: '2026-11-12 09:00' }), issue('INC2', { status: 'PENDING', vendorTicket: 'SISUPAC-2', modified: '2026-11-01 09:00' }), issue('INC3', { status: 'PENDING', vendorTicket: 'SISUPAC-3', modified: '2026-11-15 09:00' })];
  const estados = new Map([['SISUPAC-3', { state: 'resolved', at: '2026-11-17 08:00' }], ['SISUPAC-2', { state: 'discarded' }]]);
  const lista = escalados({ issues, cogidas: [], estados, mesa: [], yo: ANA, url: 'https://jira.ejemplo' });
  assert.deepEqual(lista.map(({ id, owner, jira }) => [id, owner, jira.state, jira.url]), [['INC3', '', 'resolved', 'https://jira.ejemplo/browse/SISUPAC-3'], ['INC2', '', 'discarded', 'https://jira.ejemplo/browse/SISUPAC-2'], ['INC1', '', 'open', 'https://jira.ejemplo/browse/SISUPAC-1']]);
  assert.deepEqual([lista[0].jira.at, lista[0].notes, lista[0].text], ['2026-11-17 08:00', undefined, 'PDA sin red']);
});

test('desde hace doce semanas', () => assert.equal(desdeHace(new Date('2026-10-06T12:00:00Z')), '2026-07-14T12:00:00.000Z'));

test('la siguiente: la primera libre, en breve; sin libres, ninguna', () => assert.deepEqual([siguiente([issue('INC1'), issue('INC2')], ['INC2', 'INC1']).id, siguiente([issue('INC1')], []), siguiente([issue('INC1')], ['INC1']).notes], ['INC2', null, undefined]));

for (const [enCurso, pendientes, puede] of [[0, 0, true], [4, 3, true], [5, 0, false], [6, 0, false]]) {
  test(`con ${enCurso} en curso y ${pendientes} esperando ${puede ? 'puede' : 'no puede'} coger otra`, () => assert.equal(puedeCoger([...Array.from({ length: enCurso }, (_, k) => issue(`C${k}`, { status: k % 2 ? 'ASSIGNED' : 'IN_PROGRESS' })), ...Array.from({ length: pendientes }, (_, k) => issue(`P${k}`, { status: k % 2 ? 'PENDING' : 'RESOLVED' }))]), puede));
}

test('la base de Jira de la persona, la del Jira falso con el Sandbox encendido, o nada', () => assert.deepEqual([urlDeJira({ jira: { baseUrl: ' https://jira ' } }), urlDeJira({ jira: { baseUrl: 'https://jira' }, sandbox: { on: true } }), urlDeJira({ jira: {} }), urlDeJira({})], ['https://jira', 'http://127.0.0.1:8009', '', '']));
