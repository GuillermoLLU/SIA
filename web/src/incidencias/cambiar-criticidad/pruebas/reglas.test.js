import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDelCambio, loQueFalta } from '../ayudantes-reglas.js';
import { FALTA_EL_MOTIVO, FALTA_OTRA_CRITICIDAD } from '../constantes.js';

test('lo que falta para guardar es otra criticidad de las que hay y después el motivo, sin contar los espacios; con los dos, nada', () => {
  assert.deepEqual([
    loQueFalta({ priority: 'CRITICAL', comment: 'x' }, 'HIGH'),
    loQueFalta({ priority: 'LOW', comment: ' Baja ya. ' }, 'CRITICAL'),
    loQueFalta({ priority: 'MEDIUM', comment: 'x'.repeat(4001) }, ''),
    loQueFalta({ priority: 'HIGH', comment: 'x' }, 'HIGH'),
    loQueFalta({ priority: 'CRITICAL', comment: '' }, 'HIGH'),
    loQueFalta({ priority: 'CRITICAL', comment: ' \n ' }, 'HIGH'),
    loQueFalta({ priority: '', comment: 'x' }, 'HIGH'),
    loQueFalta({ priority: 'RARA', comment: 'x' }, 'HIGH'),
    loQueFalta({ priority: 'toString', comment: 'x' }, 'HIGH'),
    loQueFalta({ priority: 'HIGH', comment: '' }, 'HIGH'),
  ], ['', '', '', FALTA_OTRA_CRITICIDAD, FALTA_EL_MOTIVO, FALTA_EL_MOTIVO, FALTA_OTRA_CRITICIDAD, FALTA_OTRA_CRITICIDAD, FALTA_OTRA_CRITICIDAD, FALTA_OTRA_CRITICIDAD]);
  assert.deepEqual([FALTA_OTRA_CRITICIDAD, FALTA_EL_MOTIVO], ['Falta: elegir otra criticidad.', 'Falta: el motivo.']);
});

test('el aviso dice qué issue y a qué criticidad, y que su cambio está pendiente en Remedy', () => {
  assert.deepEqual([avisoDelCambio('INC7', 'CRITICAL'), avisoDelCambio('INC7', 'LOW')], [
    'Pendiente cambiar la criticidad de INC7 a Crítica en Remedy: aún no está integrado.',
    'Pendiente cambiar la criticidad de INC7 a Baja en Remedy: aún no está integrado.',
  ]);
});
