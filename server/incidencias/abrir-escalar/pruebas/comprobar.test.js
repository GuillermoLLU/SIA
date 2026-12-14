import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { comprobarEscalar } from '../ayudantes.js';
import { DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { HASTA_EL_ANALISIS } from './constantes.js';

test('las notas que pide: las del método hasta el análisis, con el análisis y los antecedentes', () => {
  const visto = comprobarEscalar(issue('INC1', { worklog: HASTA_EL_ANALISIS }), []);
  assert.deepEqual([visto.notes.map(({ key, note }) => [key, Boolean(note)]), visto.missing, visto.analysis, visto.background.text], [[['initial', true], ['recurrence', true], ['background', true], ['analysis', true]], [], { at: '2026-10-28 10:30', who: 'ANA', text: 'Timeouts de 8 a 12 s en el túnel RFID' }, 'Sin antecedentes ni Jira abierto']);
});

test('sin notas, faltan todas y no hay análisis ni antecedentes', () => assert.deepEqual(comprobarEscalar(issue('INC1'), []), { notes: [{ key: 'initial', label: 'Situación inicial', note: null }, { key: 'recurrence', label: 'Recurrencia', note: null }, { key: 'background', label: 'Antecedentes', note: null }, { key: 'analysis', label: 'Análisis', note: null }], missing: ['Situación inicial', 'Recurrencia', 'Antecedentes', 'Análisis'], analysis: null, background: null }));

test('en una crítica, también la evaluación de mayor incidente, tras la inicial', () => {
  const visto = comprobarEscalar(issue('INC1', { priority: 'CRITICAL', worklog: HASTA_EL_ANALISIS }), []);
  assert.deepEqual([visto.missing, visto.notes[1].key], [['¿Es mayor incidente?'], 'major']);
});

test('las notas del equipo cuentan y, si son las últimas de su etiqueta, son el análisis y los antecedentes que se proponen; las privadas no', () => {
  const delEquipo = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS'].map((tag) => ({ ...DEL_EQUIPO, tag }));
  const visto = comprobarEscalar(issue('INC1', { worklog: HASTA_EL_ANALISIS }), delEquipo);
  assert.deepEqual([visto.missing, visto.analysis, visto.background.who], [[], { at: '2026-10-28 11:20', who: 'LUIS', text: 'Se cayó el servicio de colas' }, 'LUIS']);
  assert.deepEqual(comprobarEscalar(issue('INC1'), delEquipo.map((nota) => ({ ...nota, visibility: 'private' }))).missing, ['Situación inicial', 'Recurrencia', 'Antecedentes', 'Análisis']);
});
