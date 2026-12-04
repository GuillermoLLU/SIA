import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barrasDe, diaConCerosDe, diaDe, medido } from '../ayudantes-reglas.js';
import { SEMANAS, SIN_NADA } from './constantes.js';

test('las barras de cada semana: su total y qué parte del techo llena cada origen, con la semana más cargada de techo', () => {
  assert.deepEqual(barrasDe(SEMANAS).map(({ week, total, sgaPct, sisuPct }) => [week, total, sgaPct, sisuPct]), [['2026-10-05', 2, 20, 0], ['2026-10-12', 10, 60, 40]]);
});

test('el techo nunca baja de 5, para que una semana floja no llene la gráfica; justo en 5 y por encima, manda la semana', () => {
  assert.deepEqual([barrasDe([{ week: 'w', sga: 1, sisu: 0 }])[0].sgaPct, barrasDe([{ week: 'w', sga: 0, sisu: 5 }])[0].sisuPct, barrasDe([{ week: 'w', sga: 3, sisu: 3 }])[0].sgaPct], [20, 100, 50]);
});

test('sin semanas, ninguna barra; sin nada cogido, todas vacías', () => {
  assert.deepEqual([barrasDe([]), barrasDe(SIN_NADA).map(({ total, sgaPct, sisuPct }) => [total, sgaPct, sisuPct])], [[], [[0, 0, 0], [0, 0, 0]]]);
});

test('cada barra lleva lo que traía la semana', () => {
  assert.deepEqual(barrasDe([{ week: 'w', sga: 1, sisu: 2, extra: 'x' }])[0], { week: 'w', sga: 1, sisu: 2, extra: 'x', total: 3, sgaPct: 20, sisuPct: 40 });
});

test('medido: si alguna semana tiene algo cogido; sin semanas o todas a cero, no', () => {
  assert.deepEqual([medido(SEMANAS), medido([{ week: 'w', sga: 0, sisu: 1 }]), medido(SIN_NADA), medido([])], [true, true, false, false]);
});

test('el día de una semana: sin ceros a la izquierda en la fila y con ellos en su explicación', () => {
  assert.deepEqual([diaDe('2026-10-05'), diaDe('2026-01-12'), diaConCerosDe('2026-10-05'), diaConCerosDe('2026-01-12')], ['5/10', '12/1', '05/10', '12/01']);
});
