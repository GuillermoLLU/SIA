import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claveDe } from '../ayudantes-notas.js';
import { notasDelMetodo, ultimaDeCada } from '../notas-del-metodo.js';

test('las del método, por orden; en una crítica, la de mayor incidente justo tras la inicial', () => {
  assert.deepEqual(notasDelMetodo(false).map(({ key }) => key), ['initial', 'recurrence', 'background', 'analysis']);
  assert.deepEqual(notasDelMetodo(true, ['diagnosis', 'restored']).map(({ key, label }) => [key, label]), [['initial', 'Situación inicial'], ['major', '¿Es mayor incidente?'], ['recurrence', 'Recurrencia'], ['background', 'Antecedentes'], ['analysis', 'Análisis'], ['diagnosis', 'Diagnóstico'], ['restored', 'Servicio restablecido']]);
  assert.deepEqual(notasDelMetodo(false, ['resolution']).at(-1), { key: 'resolution', label: 'Resolución', tag: /^RESOLUCI.?N$/ });
});

for (const [texto, clave] of [
  ['[SITUACION INICIAL] x', 'initial'], ['[SITUACIÓN INICIAL] x', 'initial'], ['[SITUACI?N INICIAL] x', 'initial'], ['  [ recurrencia ]x', 'recurrence'],
  ['[ANTECEDENTES]', 'background'], ['[ANÁLISIS] y', 'analysis'], ['[analisis]', 'analysis'], ['[DIAGNÓSTICO]', 'diagnosis'], ['[RESOLUCION]', 'resolution'],
  ['[MAJOR INCIDENT]', 'major'], ['[SERVREST]', 'restored'], ['[CALLOK] llamada', null], ['ANALISIS sin corchetes', null], ['[] vacía', null],
  ['texto [ANALISIS]', null], ['[ANALISIS DE MAS]', null], ['[XANALISIS]', null],
]) {
  test(`«${texto}» es la nota ${clave}`, () => assert.equal(claveDe(texto), clave));
}

test('la última de cada etiqueta, sin la etiqueta', () => assert.deepEqual(ultimaDeCada([
  { at: '2026-10-22 20:23', who: 'ANA', text: '[ANALISIS] La primera' },
  { at: '2026-10-22 20:24', who: 'LUIS', text: 'Una suelta' },
  { at: '2026-10-22 20:25', who: 'ANA', text: '[ANÁLISIS]   La buena  ' },
  { at: '2026-10-22 20:26', who: 'ANA', text: '[DIAGNOSTICO]Causa' },
]), { analysis: { at: '2026-10-22 20:25', who: 'ANA', text: 'La buena' }, diagnosis: { at: '2026-10-22 20:26', who: 'ANA', text: 'Causa' } }));

test('sin notas de trabajo, ninguna', () => assert.deepEqual([ultimaDeCada(), ultimaDeCada([])], [{}, {}]));

for (const etiqueta of ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO', 'RESOLUCION', 'MAJOR INCIDENT', 'SERVREST']) {
  test(`[${etiqueta}] con algo delante o detrás no es del método`, () => assert.deepEqual([claveDe(`[X${etiqueta}]`), claveDe(`[${etiqueta}X]`)], [null, null]));
}
