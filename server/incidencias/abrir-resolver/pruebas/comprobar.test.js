import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { comprobarResolver, corta, desde } from '../ayudantes-comprobar.js';
import { DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { NOTAS_DE_TRABAJO, RESOLUCION } from './constantes.js';

test('qué ocurrió sale del último diagnóstico, con o sin tilde; la [RESOLUTION] de Remedy no cuenta', () => {
  const visto = comprobarResolver(issue('INC1', { priority: 'HIGH', worklog: NOTAS_DE_TRABAJO }), []);
  assert.deepEqual([visto.draft, visto.resolution, visto.notes.map(({ key, note }) => [key, Boolean(note)]), visto.missing, visto.warnings], [
    { what: { value: 'Cola bloqueada por un bulto', from: 'diagnóstico (28/10 11:05, ANA)' }, how: null }, null,
    [['initial', true], ['recurrence', true], ['background', true], ['analysis', true], ['diagnosis', true], ['resolution', false]], [], [],
  ]);
  assert.deepEqual(visto.notes[0], { key: 'initial', label: 'Situación inicial', note: { at: '2026-10-28 10:00', who: 'ANA', text: 'No sale la ola' } });
});

test('con la nota de resolución escrita, no se vuelve a pedir y empieza «Cómo se ha resuelto»', () => {
  const visto = comprobarResolver(issue('INC1', { worklog: [...NOTAS_DE_TRABAJO, RESOLUCION] }), []);
  assert.deepEqual([visto.resolution, visto.draft.how], [{ at: '2026-10-28 11:40', who: 'LUIS', text: 'Se libera el bulto' }, { value: 'Se libera el bulto', from: 'resolución (28/10 11:40, LUIS)' }]);
});

test('lo que falta: las notas (en críticas, también las suyas); la categoría de Remedy no bloquea', () => {
  const visto = comprobarResolver(issue('INC1', { category: '', priority: 'CRITICAL', worklog: NOTAS_DE_TRABAJO.slice(0, 1) }), []);
  assert.deepEqual([visto.missing, visto.notes.length], [['¿Es mayor incidente?', 'Recurrencia', 'Antecedentes', 'Análisis', 'Diagnóstico', 'Servicio restablecido'], 8]);
  assert.deepEqual(comprobarResolver(issue('INC1', { category: '', worklog: NOTAS_DE_TRABAJO }), []).missing, []);
});

test('con ticket de proveedor, recuerda avisarle', () => assert.deepEqual(comprobarResolver(issue('INC1', { vendorTicket: 'SISUPAC-1', worklog: NOTAS_DE_TRABAJO }), []).warnings, ['Tiene el ticket de proveedor SISUPAC-1: avisa de que se ha resuelto.']));

test('la fecha, corta, como en el resto de SIA', () => assert.deepEqual([corta('2026-10-27 09:12'), corta('2026-01-02 23:05')], ['27/10 09:12', '02/01 23:05']));

test('de dónde sale lo que se propone, o nada', () => assert.deepEqual([desde({ at: '2026-10-27 09:12', who: 'ANA', text: 'x' }, 'Diagnóstico'), desde(undefined, 'Diagnóstico')], [{ value: 'x', from: 'diagnóstico (27/10 09:12, ANA)' }, null]));

test('una nota del método que falta va como nada', () => assert.deepEqual(comprobarResolver(issue('INC1'), []).notes[0], { key: 'initial', label: 'Situación inicial', note: null }));

test('una nota del equipo cuenta para el método y, si es la última de su etiqueta, es la que se propone', () => {
  const visto = comprobarResolver(issue('INC1', { worklog: NOTAS_DE_TRABAJO.filter(({ text }) => !text.startsWith('[RECURRENCIA]')) }), [DEL_EQUIPO, { ...DEL_EQUIPO, tag: 'RECURRENCIA', body: 'Ninguna abierta' }]);
  assert.deepEqual([visto.missing, visto.draft.what, visto.notes[1].note], [[], { value: 'Se cayó el servicio de colas', from: 'diagnóstico (28/10 11:20, LUIS)' }, { at: '2026-10-28 11:20', who: 'LUIS', text: 'Ninguna abierta' }]);
});

test('si la de Remedy es posterior, se queda la de Remedy; una privada no cuenta', () => {
  const antes = { ...DEL_EQUIPO, created_at: new Date(2026, 9, 28, 11, 4).toISOString() };
  assert.equal(comprobarResolver(issue('INC1', { worklog: NOTAS_DE_TRABAJO }), [antes]).draft.what.from, 'diagnóstico (28/10 11:05, ANA)');
  assert.deepEqual(comprobarResolver(issue('INC1'), [{ ...DEL_EQUIPO, visibility: 'private' }]).missing, ['Situación inicial', 'Recurrencia', 'Antecedentes', 'Análisis', 'Diagnóstico']);
});
