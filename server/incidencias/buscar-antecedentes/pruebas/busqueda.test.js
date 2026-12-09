import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DE_RELACIONES, ESTA } from '../../compartido/pruebas/constantes.js';
import { busquedaDeAntecedentes } from '../ayudantes.js';

const de = (id, cambios = {}) => ({ ...DE_RELACIONES, id, text: id, ...cambios });
const RESUELTAS = [
  de('INC1', { status: 'RESOLVED', resolved: '2026-11-20 10:00' }),
  de('INC2', { status: 'CLOSED', resolved: '2026-12-01 10:00', parent: 'INC1' }),
  de('INC3', { status: 'RESOLVED', resolved: '2026-11-25 10:00', center: '100999' }),
  de('INC4', { status: 'CANCELLED', resolved: '2026-11-25 10:00' }),
  de('INC6', { status: 'RESOLVED', resolved: '2026-11-28 10:00', sisu: true }),
];
const NOMBRES = new Map([['100297', 'BR']]);

test('las resueltas y cerradas del mismo origen con los filtros, de la que se resolvió más tarde a la primera', () => {
  const r = busquedaDeAntecedentes(ESTA, RESUELTAS, { center: '100297', module: '', q: '' }, 30, NOMBRES);
  assert.deepEqual(r.candidates.map((c) => c.id), ['INC2', 'INC1'], 'sin la cancelada, la de otro centro ni la de SISU');
  assert.deepEqual([r.filters, r.days, r.periods, r.method], [{ center: '100297', module: '', q: '' }, 30, [7, 30, 90], { center: '100297', module: '', q: '' }]);
  assert.deepEqual([r.candidates[0].status, r.candidates[0].resolved, r.candidates[0].centerName, r.candidates[0].parent], ['CLOSED', '2026-12-01 10:00', 'BR', 'INC1']);
  assert.deepEqual(r.options.center.map((c) => c.code), ['100999', '100297'], 'los centros de las resueltas y el suyo, por nombre (sin nombre, su código)');
  assert.deepEqual(busquedaDeAntecedentes(ESTA, RESUELTAS, { center: '', module: '', q: 'inc3' }, 90, NOMBRES).candidates.map((c) => c.id), ['INC3']);
});
