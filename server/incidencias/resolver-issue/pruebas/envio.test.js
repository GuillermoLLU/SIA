import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { comprobarCampos, comprobarEnvio, comprobarMotivo, comprobarNotas, faltanNotas } from '../ayudantes.js';
import { DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { COMPLETO, METODO } from './constantes.js';

test('con todo, se puede enviar', () => assert.equal(comprobarEnvio(issue('INC1', { worklog: METODO }), [], COMPLETO), undefined));

test('lo que falta: las notas y, en críticas, las suyas; su categoría no bloquea', () => {
  assert.deepEqual(faltanNotas(issue('INC1'), {}), ['Situación inicial', 'Recurrencia', 'Antecedentes', 'Análisis', 'Diagnóstico']);
  assert.deepEqual(faltanNotas(issue('INC1', { priority: 'CRITICAL', category: '' }), { initial: {}, recurrence: {}, background: {}, analysis: {}, diagnosis: {} }), ['¿Es mayor incidente?', 'Servicio restablecido']);
});

test('sin las notas no se resuelve; sin la categoría de Remedy, sí', () => {
  assert.throws(() => comprobarNotas(issue('INC1'), { initial: {}, recurrence: {}, background: {}, analysis: {} }), { status: 409, message: 'Para escribir la nota de cierre faltan las notas: Diagnóstico.' });
  assert.equal(comprobarEnvio(issue('INC1', { worklog: METODO, category: '' }), [], COMPLETO), undefined);
  assert.throws(() => comprobarEnvio(issue('INC1', { worklog: undefined }), [], COMPLETO), { status: 409 });
});

test('la categoría de cierre falta la primera, antes que lo que se escribe', () => {
  assert.throws(() => comprobarCampos({ ...COMPLETO, category: '' }, {}), { status: 400, message: 'Falta: Categoría de cierre' });
  assert.throws(() => comprobarCampos({ ...COMPLETO, category: '', note: '' }, {}), { status: 400, message: 'Falta: Categoría de cierre' });
});

for (const [campo, etiqueta] of [['note', 'Nota interna de resolución'], ['what', '¿Qué ha ocurrido?'], ['how', '¿Cómo se ha resuelto?'], ['prevent', '¿Qué se hará para que no se repita?']]) {
  test(`sin «${etiqueta}» no se resuelve`, () => assert.throws(() => comprobarCampos({ ...COMPLETO, [campo]: '   ' }, {}), { status: 400, message: `Falta: ${etiqueta}` }));
}

test('la nota de resolución ya escrita en Remedy vale si no se escribe otra', () => {
  assert.equal(comprobarCampos({ ...COMPLETO, note: '' }, { resolution: { text: 'Se libera el bulto' } }), undefined);
  assert.throws(() => comprobarCampos({ ...COMPLETO, note: '' }, { resolution: { text: '  ' } }), { status: 400, message: 'Falta: Nota interna de resolución' });
});

test('sin lo que se escribe, no se resuelve aunque estén las notas', () => assert.throws(() => comprobarEnvio(issue('INC1', { worklog: METODO }), [], { ...COMPLETO, what: '', how: ' ' }), { status: 400, message: 'Falta: ¿Qué ha ocurrido?' }));

test('con la nota de resolución ya en Remedy, la nota interna puede ir vacía', () => assert.equal(comprobarEnvio(issue('INC1', { worklog: [...METODO, { at: '2026-10-28 11:00', who: 'ANA', text: '[RESOLUCION] Se libera' }] }), [], { ...COMPLETO, note: '' }), undefined));

test('las notas del equipo cuentan para el método y su resolución vale como nota interna', () => {
  const delEquipo = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO', 'RESOLUCION'].map((tag) => ({ ...DEL_EQUIPO, tag }));
  assert.equal(comprobarEnvio(issue('INC1'), delEquipo, { ...COMPLETO, note: '' }), undefined);
  assert.throws(() => comprobarEnvio(issue('INC1'), delEquipo.map((nota) => ({ ...nota, visibility: 'private' })), COMPLETO), { status: 409 });
});

test('NO ANALIZADA pide decir por qué; con el motivo, u otra categoría, no', () => {
  assert.throws(() => comprobarMotivo({ category: 'NO ANALIZADA', unanalyzed: '' }), { status: 400, message: 'Falta: Por qué no se analizó' });
  assert.deepEqual([comprobarMotivo({ category: 'NO ANALIZADA', unanalyzed: 'sin-logs' }), comprobarMotivo({ category: 'BBDD', unanalyzed: '' }), comprobarMotivo({ category: '', unanalyzed: '' })], [undefined, undefined, undefined]);
  assert.throws(() => comprobarEnvio(issue('INC1', { worklog: METODO }), [], { ...COMPLETO, category: 'NO ANALIZADA', unanalyzed: '' }), { status: 400, message: 'Falta: Por qué no se analizó' });
});
