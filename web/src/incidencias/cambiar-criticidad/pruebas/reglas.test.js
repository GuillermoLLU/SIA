import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDelCambio, listoParaGuardar } from '../ayudantes-reglas.js';

test('se puede guardar con otra criticidad de las que hay y con el motivo, sin contar los espacios', () => {
  assert.deepEqual([
    listoParaGuardar({ priority: 'CRITICAL', comment: 'x' }, 'HIGH'),
    listoParaGuardar({ priority: 'LOW', comment: ' Baja ya. ' }, 'CRITICAL'),
    listoParaGuardar({ priority: 'MEDIUM', comment: 'x'.repeat(4001) }, ''),
    listoParaGuardar({ priority: 'HIGH', comment: 'x' }, 'HIGH'),
    listoParaGuardar({ priority: 'CRITICAL', comment: '' }, 'HIGH'),
    listoParaGuardar({ priority: 'CRITICAL', comment: ' \n ' }, 'HIGH'),
    listoParaGuardar({ priority: '', comment: 'x' }, 'HIGH'),
    listoParaGuardar({ priority: 'RARA', comment: 'x' }, 'HIGH'),
    listoParaGuardar({ priority: 'toString', comment: 'x' }, 'HIGH'),
  ], [true, true, true, false, false, false, false, false, false]);
});

test('el aviso dice qué issue y a qué criticidad, y que su cambio está pendiente en Remedy', () => {
  assert.deepEqual([avisoDelCambio('INC7', 'CRITICAL'), avisoDelCambio('INC7', 'LOW')], [
    'Pendiente cambiar la criticidad de INC7 a Crítica en Remedy: aún no está integrado.',
    'Pendiente cambiar la criticidad de INC7 a Baja en Remedy: aún no está integrado.',
  ]);
});
