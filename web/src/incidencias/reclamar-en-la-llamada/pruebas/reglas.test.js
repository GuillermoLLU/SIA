import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aQuienSeReclama, avisoDeLaReclamacion, loQueFalta } from '../ayudantes-reglas.js';
import { FALTA_LO_QUE_SE_RECLAMA } from '../constantes.js';

test('a quién se reclama: al tercero del motivo; si el motivo no es de un tercero, no se conoce o no hay, al tercero', () => {
  assert.deepEqual([
    aQuienSeReclama({ reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }),
    aQuienSeReclama({ reason: 'CUSTOMER_FOLLOW_UP_REQUIRED' }),
    aQuienSeReclama({ reason: 'REQUEST_SSGG' }),
    aQuienSeReclama({ reason: 'LOCAL_SITE_ACTION_REQUIRED' }),
    aQuienSeReclama({ reason: 'BAD_ASSIGNMENT' }),
    aQuienSeReclama({ reason: 'RARO' }),
    aQuienSeReclama({ reason: '' }),
    aQuienSeReclama({}),
  ], ['a Proveedor', 'a Cliente', 'a SSGG', 'a Centro', 'al tercero', 'al tercero', 'al tercero', 'al tercero']);
});

test('lo que falta para reclamar es qué se reclama, sin contar los espacios; con algo escrito, nada', () => {
  assert.deepEqual([loQueFalta('Fecha de solución'), loQueFalta(' x '), loQueFalta('x'.repeat(4001)), loQueFalta(''), loQueFalta(' \n\t ')], ['', '', '', FALTA_LO_QUE_SE_RECLAMA, FALTA_LO_QUE_SE_RECLAMA]);
  assert.equal(FALTA_LO_QUE_SE_RECLAMA, 'Falta: qué le reclamas.');
});

test('el aviso dice a quién y de qué issue es la reclamación, y que el Jira y la nota en Remedy están pendientes de integrar', () => {
  assert.deepEqual([
    avisoDeLaReclamacion({ id: 'INC1', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD' }),
    avisoDeLaReclamacion({ id: 'INC2' }),
    avisoDeLaReclamacion({ id: 'INC3', reason: '' }),
    avisoDeLaReclamacion({ id: 'INC4', reason: 'RARO' }),
  ], [
    'Pendiente la reclamación a Proveedor de INC1: actualizar el Jira y dejar la nota en Remedy aún no está integrado.',
    'Pendiente la reclamación al tercero de INC2: actualizar el Jira y dejar la nota en Remedy aún no está integrado.',
    'Pendiente la reclamación al tercero de INC3: actualizar el Jira y dejar la nota en Remedy aún no está integrado.',
    'Pendiente la reclamación al tercero de INC4: actualizar el Jira y dejar la nota en Remedy aún no está integrado.',
  ]);
});
