import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abreTicket, asuntoN3, destinoDe, esDesarrollo, etiquetaDePrioridad, grupoDe, marcados, minimosDe, prioridadJira, sinNivel } from '../ayudantes-destinos.js';
import { DESTINOS } from '../../compartido/constantes-destinos.js';
import { MINIMOS_DE_DESARROLLO } from '../constantes.js';
import { AS400, CHANGEMGT, COURIER, ERA, MAESTROS, OPERACIONES, RETURNS, SIN_HERRAMIENTA, SISUPAC, TELECO } from './constantes-puras.js';
import { ISSUE } from './constantes.js';

test('la prioridad del Jira por la criticidad: crítica y alta tal cual; lo demás, importante', () => {
  assert.deepEqual(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'BLOCKER', '', undefined].map((prioridad) => prioridadJira(prioridad)), ['CRITICAL', 'HIGH', 'MEDIUM', 'MEDIUM', 'MEDIUM', 'MEDIUM', 'MEDIUM']);
});

test('el nombre de cada prioridad del Jira; la que no existe se queda como viene', () => {
  assert.deepEqual(['BLOCKER', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', '', undefined].map((id) => etiquetaDePrioridad(id)), ['Bloqueo', 'Crítico', 'Muy importante', 'Importante', 'LOW', '', undefined]);
});

test('el destino elegido sale del catálogo; fuera del mapa o sin elegir, ninguno', () => {
  assert.equal(destinoDe({ dest: 'sisupac' }, DESTINOS), SISUPAC);
  assert.equal(destinoDe({ dest: 'operaciones' }, DESTINOS), OPERACIONES);
  assert.equal(destinoDe({ dest: 'other' }, DESTINOS), null);
  assert.equal(destinoDe({ dest: '' }, DESTINOS), null);
  assert.equal(destinoDe({}, DESTINOS), null);
  assert.equal(destinoDe({ dest: 'sisupac' }, []), null);
});

test('desarrollo es el N3 que llega por SIGLO', () => {
  assert.deepEqual([SISUPAC, ERA, CHANGEMGT, TELECO, COURIER, OPERACIONES, {}].map((destino) => esDesarrollo(destino)), [true, true, false, false, false, false, false]);
  assert.equal(esDesarrollo(null), false);
  assert.equal(esDesarrollo(undefined), false);
});

test('abre ticket el destino con herramienta que no va por correo', () => {
  assert.deepEqual([SISUPAC, COURIER, MAESTROS, TELECO, AS400, OPERACIONES, SIN_HERRAMIENTA].map((destino) => abreTicket(destino)), [true, true, true, true, false, false, false]);
  assert.equal(abreTicket(null), false);
  assert.equal(abreTicket(undefined), false);
});

test('el asunto del chat de N3: proyecto, incidencia y centro, o el almacén afectado si no hay centro', () => {
  assert.equal(asuntoN3(ISSUE, SISUPAC), 'N3 - "SISUPAC" - INC1 - 100497');
  assert.equal(asuntoN3({ id: 'INC2', center: '' }, ERA), 'N3 - "ERA" - INC2 - Almacén afectado');
  assert.equal(asuntoN3({ id: 'INC2' }, ERA), 'N3 - "ERA" - INC2 - Almacén afectado');
});

test('lo mínimo solo lo pide desarrollo, en su orden; el chat lleva el asunto para copiarlo', () => {
  assert.deepEqual(minimosDe(ISSUE, SISUPAC), [MINIMOS_DE_DESARROLLO[0], { ...MINIMOS_DE_DESARROLLO[1], subject: 'N3 - "SISUPAC" - INC1 - 100497' }, MINIMOS_DE_DESARROLLO[2]]);
  assert.deepEqual([CHANGEMGT, RETURNS, MAESTROS, OPERACIONES, null].map((destino) => minimosDe(ISSUE, destino)), [[], [], [], [], []]);
});

test('lo mínimo marcado, de la lista separada por comas, sin huecos', () => {
  assert.deepEqual(marcados({ mins: 'form,logs' }), ['form', 'logs']);
  assert.deepEqual(marcados({ mins: 'chat' }), ['chat']);
  assert.deepEqual(marcados({ mins: ',form,,chat,' }), ['form', 'chat']);
  assert.deepEqual(marcados({ mins: '' }), []);
  assert.deepEqual(marcados({}), []);
});

test('cada destino en su grupo: desarrollo, IOP y los demás canales', () => {
  assert.deepEqual(DESTINOS.map((destino) => grupoDe(destino)), [0, 0, 0, 0, 0, 2, 1, 1, 1, 1, 2, 2, 2]);
  assert.equal(grupoDe({}), 2);
  assert.throws(() => grupoDe(null), TypeError);
});

test('el nombre sin su nivel, para los grupos que ya lo dicen', () => {
  assert.deepEqual(DESTINOS.map((destino) => sinNivel(destino.name)), ['SISUPAC · SISU', 'SISUSTOCK · SISU', 'SGAEWMSAP · SGA', 'WOSPAC · SGA', 'ERA', 'CHANGEMGT', 'Courier Support', 'Soporte Returns', 'Stock Solutions', 'Maestros', 'Teleco', 'AS400', 'Operaciones/Implantaciones']);
  assert.equal(sinNivel(' N2 Courier Support '), 'Courier Support');
  assert.deepEqual(['', 'N4 Otro', 'XN3 · N23'].map((nombre) => sinNivel(nombre)), ['', 'N4 Otro', 'XN3 · N23']);
});
