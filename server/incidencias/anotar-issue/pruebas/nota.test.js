import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { notaDeRemedy, notaNueva, pasosParaEmpezar, problemaDeLaNota } from '../ayudantes.js';

const RELACIONES = 'la pestaña Relaciones: usa «Buscar relaciones».';
const ESCALAR = 'SIA al vincularla a un escalado (Actualizar escalado) o al crearlo en Escalar (Nuevo escalado).';

for (const [cuerpo, problema] of [
  [{ body: 'x' }, null],
  [{ body: ` ${'😀'.repeat(4000)} `, visibility: 'public', tag: 'ANALISIS' }, null],
  [{ body: 'x', visibility: 'internal', tag: '' }, null],
  [{ body: 'x', tag: 'SITUACION INICIAL' }, null],
  [{ body: 'x', tag: 'CALLKO' }, null],
  [{ body: 'Sobre la [RESOLUCION] de ayer', tag: 'ACT' }, null],
  [{ body: '😀'.repeat(4001) }, 'La nota necesita texto, hasta 4.000 caracteres.'],
  [{ body: '' }, 'Escribe la nota.'],
  [{ body: '  ' }, 'Escribe la nota.'],
  [{}, 'Escribe la nota.'],
  [{ body: 5 }, 'Escribe la nota.'],
  [{ body: 'x', visibility: 'secreta' }, 'Una nota es privada, interna o pública.'],
  [{ body: 'x', visibility: null }, 'Una nota es privada, interna o pública.'],
  [{ body: 'x', tag: 'analisis' }, 'Esa etiqueta no existe.'],
  [{ body: 'x', tag: 5 }, 'Esa etiqueta no existe.'],
  [{ body: 'x', tag: 'constructor' }, 'Esa etiqueta no existe.'],
  [{ body: 'x', tag: 'RECURRENCIA' }, `La nota de recurrencia la deja ${RELACIONES}`],
  [{ body: 'x', tag: 'ANTECEDENTES' }, `La nota de antecedentes la deja ${RELACIONES}`],
  [{ body: 'x', tag: 'ESCALADO' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: 'x', tag: 'ACTUALIZAR ESCALADO' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: 'x', tag: 'NUEVO ESCALADO' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: 'x', tag: 'RESOLUCION' }, 'La nota de resolución la deja Resolver, al resolverla.'],
  [{ body: '[recurrencia] a mano' }, `La nota de recurrencia la deja ${RELACIONES}`],
  [{ body: '  [ Antecedentes ]a mano', tag: 'ACT' }, `La nota de antecedentes la deja ${RELACIONES}`],
  [{ body: '[ESCALADO] a mano' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: '[actualizar   escalado] a mano' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: '[Nuevo Escalado] a mano' }, `La nota de escalado la deja ${ESCALAR}`],
  [{ body: '[Resolución] a mano' }, 'La nota de resolución la deja Resolver, al resolverla.'],
  [{ body: '[RESOLUCION] a mano' }, 'La nota de resolución la deja Resolver, al resolverla.'],
]) {
  test(`anotar ${JSON.stringify(cuerpo).slice(0, 60)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDeLaNota(cuerpo), problema));
}

const SOLO_CRITICA = 'Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.';

for (const [etiqueta, criticidad, problema] of [
  ['MAJOR INCIDENT', 'CRITICAL', null], ['SERVREST', 'CRITICAL', null],
  ['MAJOR INCIDENT', 'HIGH', SOLO_CRITICA], ['SERVREST', 'LOW', SOLO_CRITICA], ['ANALISIS', 'LOW', null],
]) {
  test(`${etiqueta} en una ${criticidad}: ${problema ? 'no' : 'vale'}`, () => assert.equal(problemaDeLaNota({ body: 'x', tag: etiqueta }, issue('INC1', { priority: criticidad })), problema));
}

test('incidente mayor en una que ya no está en la foto: no se sabe su criticidad, vale', () => assert.equal(problemaDeLaNota({ body: 'x', tag: 'MAJOR INCIDENT' }, null), null));

test('lo que va a la base: el texto limpio, interna si no se dice y sin etiqueta si va vacía', () => assert.deepEqual([notaNueva({ body: ' a ' }), notaNueva({ body: 'b', visibility: 'public', tag: '' }), notaNueva({ body: 'c', visibility: 'private', tag: 'INF' })], [{ p_body: 'a', p_visibility: 'internal', p_tag: null }, { p_body: 'b', p_visibility: 'public', p_tag: null }, { p_body: 'c', p_visibility: 'private', p_tag: 'INF' }]));

test('la nota de trabajo de Remedy: «[ETIQUETA] texto», interna o pública; la privada no sale de SIA', () => assert.deepEqual([
  notaDeRemedy({ p_body: 'Mirado', p_visibility: 'internal', p_tag: 'ANALISIS' }),
  notaDeRemedy({ p_body: 'Hola', p_visibility: 'public', p_tag: null }),
  notaDeRemedy({ p_body: 'Mía', p_visibility: 'private', p_tag: 'INF' }),
], [{ 'Detailed Description': '[ANALISIS] Mirado', 'View Access': 'Internal' }, { 'Detailed Description': 'Hola', 'View Access': 'Public' }, null]));

test('empezar: una Asignada pasa a En curso; sin responsable en Remedy, antes pasa a quien empieza', () => assert.deepEqual(
  [pasosParaEmpezar(issue('INC1', { assignee: 'Luis Pérez' }), 'Ana López'), pasosParaEmpezar(issue('INC1'), 'Ana López')],
  [[{ Status: 'In Progress' }], [{ Assignee: 'Ana López' }, { Status: 'In Progress' }]],
));

test('empezar una que ya está En curso, Pendiente o Resuelta no cambia nada', () => {
  for (const status of ['IN_PROGRESS', 'PENDING', 'RESOLVED']) assert.deepEqual(pasosParaEmpezar(issue('INC1', { status }), 'Ana López'), []);
});
