import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { comprobarResolver, corta, desde } from '../ayudantes-comprobar.js';
import { NOTAS_DE_TRABAJO, RESOLUCION } from './constantes.js';

test('qué ocurrió sale del último diagnóstico, con o sin tilde; la [RESOLUTION] de Remedy no cuenta', () => {
  const visto = comprobarResolver(issue('INC1', { priority: 'HIGH', worklog: NOTAS_DE_TRABAJO }));
  assert.deepEqual([visto.draft, visto.resolution, visto.notes.map(({ key, note }) => [key, Boolean(note)]), visto.missing, visto.warnings], [
    { what: { value: 'Cola bloqueada por un bulto', from: 'diagnóstico (28/10 11:05, ANA)' }, how: null }, null,
    [['initial', true], ['recurrence', true], ['background', true], ['analysis', true], ['diagnosis', true], ['resolution', false]], [], [],
  ]);
  assert.deepEqual(visto.notes[0], { key: 'initial', label: 'Situación inicial', note: { at: '2026-10-28 10:00', who: 'ANA', text: 'No sale la ola' } });
});

test('con la nota de resolución escrita, no se vuelve a pedir y empieza «Cómo se ha resuelto»', () => {
  const visto = comprobarResolver(issue('INC1', { worklog: [...NOTAS_DE_TRABAJO, RESOLUCION] }));
  assert.deepEqual([visto.resolution, visto.draft.how], [{ at: '2026-10-28 11:40', who: 'LUIS', text: 'Se libera el bulto' }, { value: 'Se libera el bulto', from: 'resolución (28/10 11:40, LUIS)' }]);
});

test('lo que falta en Remedy: las notas (en críticas, también las suyas) y la categoría', () => {
  const visto = comprobarResolver(issue('INC1', { category: '', priority: 'CRITICAL', worklog: NOTAS_DE_TRABAJO.slice(0, 1) }));
  assert.deepEqual([visto.missing, visto.notes.length], [['¿Es mayor incidente?', 'Recurrencia', 'Antecedentes', 'Análisis', 'Diagnóstico', 'Servicio restablecido', 'Categoría'], 8]);
  assert.deepEqual(comprobarResolver(issue('INC1', { category: '', worklog: NOTAS_DE_TRABAJO })).missing, ['Categoría']);
});

test('con ticket de proveedor, recuerda avisarle', () => assert.deepEqual(comprobarResolver(issue('INC1', { vendorTicket: 'SISUPAC-1', worklog: NOTAS_DE_TRABAJO })).warnings, ['Tiene el ticket de proveedor SISUPAC-1: avisa de que se ha resuelto.']));

test('la fecha, corta, como en el resto de SIA', () => assert.deepEqual([corta('2026-10-27 09:12'), corta('2026-01-02 23:05')], ['27/10 09:12', '02/01 23:05']));

test('de dónde sale lo que se propone, o nada', () => assert.deepEqual([desde({ at: '2026-10-27 09:12', who: 'ANA', text: 'x' }, 'Diagnóstico'), desde(undefined, 'Diagnóstico')], [{ value: 'x', from: 'diagnóstico (27/10 09:12, ANA)' }, null]));

test('una nota del método que falta va como nada', () => assert.deepEqual(comprobarResolver(issue('INC1')).notes[0], { key: 'initial', label: 'Situación inicial', note: null }));
