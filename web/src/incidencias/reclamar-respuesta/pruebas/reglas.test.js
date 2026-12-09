import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aQuienSeReclama, avisoDeReclamacion, notaDeReclamacion, reclamacionDe } from '../ayudantes-reglas.js';
import { AVISO_AL_PROVEEDOR, DEL_PROVEEDOR } from './constantes.js';

test('a quién se reclama, según el motivo por el que espera; si el motivo no lo dice, al tercero', () => {
  assert.deepEqual([
    'THIRD_PARTY_VENDOR_ACTION_REQD', 'SUPPLIER_DELIVERY', 'CLIENT_ACTION_REQUIRED', 'CUSTOMER_FOLLOW_UP_REQUIRED', 'REQUEST_SSGG', 'LOCAL_SITE_ACTION_REQUIRED', 'OTRO', '', undefined,
  ].map((reason) => aQuienSeReclama({ reason })), ['a Proveedor', 'a Proveedor', 'a Cliente', 'a Cliente', 'a SSGG', 'a Centro', 'al tercero', 'al tercero', 'al tercero']);
});

test('la nota de la reclamación dice a quién y qué se le reclama', () => {
  assert.equal(notaDeReclamacion(DEL_PROVEEDOR, '¿Hay fecha?'), 'Reclamado a Proveedor: ¿Hay fecha?');
  assert.equal(notaDeReclamacion({ reason: 'OTRO' }, 'Respuesta, por favor'), 'Reclamado al tercero: Respuesta, por favor');
});

test('el aviso dice a quién y si se comentó en su Jira; o el aviso del bridge', () => {
  assert.equal(avisoDeReclamacion(DEL_PROVEEDOR, { jira: 'skipped' }), AVISO_AL_PROVEEDOR);
  assert.equal(avisoDeReclamacion({}, { jira: 'commented', key: 'ERA-1' }), 'Reclamación al tercero anotada en Seguimiento y comentada en ERA-1.');
  assert.equal(avisoDeReclamacion({}, { warning: 'Remedy no responde.' }), 'Remedy no responde.');
});

test('lo que se manda al bridge: la nota (a quién y qué) y el mensaje', () => {
  assert.deepEqual(reclamacionDe(DEL_PROVEEDOR, 'Hola'), { note: 'Reclamado a Proveedor: Hola', message: 'Hola' });
});
