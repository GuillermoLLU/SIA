import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { CATEGORIAS, MOTIVOS, NOTAS_DE_TRABAJO, PRODUCTO } from './constantes.js';

test('al abrir Resolver de una issue mía se ve qué hay en Remedy, qué falta (sin su categoría de Remedy), las categorías de cierre y que aún no hay borrador', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { worklog: NOTAS_DE_TRABAJO, category: '', product: PRODUCTO })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  const { status, body } = await pedir('/issues/INC1/resolve', { token });
  assert.deepEqual([status, body.check.missing, body.check.draft.what.value, body.categories, body.reasons, body.product, body.draft], [200, [], 'Cola bloqueada por un bulto', CATEGORIAS, MOTIVOS, PRODUCTO, null]);
});

test('las notas del método escritas en SIA cuentan al abrir Resolver, y el último diagnóstico es el que se propone', E2E, async (t) => {
  const notas = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((tag) => ({ ...DEL_EQUIPO, issue_id: 'INC1', tag }));
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }], notas } });
  const { status, body } = await pedir('/issues/INC1/resolve', { token });
  assert.deepEqual([status, body.check.missing, body.check.draft.what], [200, [], { value: 'Se cayó el servicio de colas', from: 'diagnóstico (28/10 11:20, LUIS)' }]);
});
