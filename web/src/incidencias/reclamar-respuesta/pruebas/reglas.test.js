import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aQuienSeReclama, avisoDeReclamacion, notaDeReclamacion } from '../ayudantes-reglas.js';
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

test('el aviso dice a quién y que aún no le llega', () => {
  assert.equal(avisoDeReclamacion(DEL_PROVEEDOR), AVISO_AL_PROVEEDOR);
  assert.equal(avisoDeReclamacion({}), 'Reclamación al tercero anotada en Seguimiento. Aún no le llega: irá por SIGLO cuando lo conectemos.');
});
