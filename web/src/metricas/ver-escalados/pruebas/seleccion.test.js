import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seleccionDeEscalados } from '../ayudantes-seleccion.js';
import { herramientas } from './ayudantes.js';
import { DEL_PERIODO, NINGUNA, TODAS } from './constantes.js';

test('lo que se mira del periodo: cuenta lo escalado y resuelto, las Sin Jira, los malos escalados del periodo, la lista por apertura y el MTTR de todo el periodo', () => {
  const t = herramientas(), s = seleccionDeEscalados(t, DEL_PERIODO);
  assert.deepEqual([s.modo.ahora, s.comparativa.picked, s.comparativa.options.map((x) => x.k), s.sinJira, TODAS.filter(s.cuenta), TODAS.filter(s.esMala), s.lista, s.malas, s.base, t.ui.jiraShown],
    [false, [], [1, 3], [2], [0, 2, 4, 6, 9], [2, 4, 5, 8, 9], [0, 2, 4, 6], [2, 4, 5], { mttr: 1075, n: 8 }, []]);
});

test('lo abierto ahora, con proyectos elegidos: solo los que siguen, y lo que cuenta y los malos escalados, de ellos', () => {
  const t = herramientas({}, { escNow: true, jiraPick: [1, 9] }), s = seleccionDeEscalados(t, DEL_PERIODO);
  assert.deepEqual([s.modo.ahora, s.comparativa.picked, s.comparativa.options.map((x) => x.k), s.sinJira, TODAS.filter(s.cuenta), TODAS.filter(s.esMala), s.lista, s.malas, t.ui.jiraShown],
    [true, [1], [2, 1, 3], [5], [3], [], [3], [], [1]]);
});

test('la lista y los malos escalados van por orden de apertura, aunque lleguen desordenados', () => {
  const s = seleccionDeEscalados(herramientas({}, { escNow: true }), DEL_PERIODO);
  assert.deepEqual([s.lista, s.malas], [[3, 1, 5, 8], [5, 8]]);
});

test('filtrado por las Sin Jira, solo cuentan ellas; en Servicio, siempre del periodo; sin filas, nada y sin MTTR', () => {
  const sinJira = seleccionDeEscalados(herramientas({}, { escNoJira: true }), DEL_PERIODO), servicio = seleccionDeEscalados(herramientas({}, { escNow: true, periodOnly: true }), DEL_PERIODO), nada = seleccionDeEscalados(herramientas({ todas: NINGUNA }), NINGUNA);
  assert.deepEqual([TODAS.filter(sinJira.cuenta), sinJira.lista, sinJira.malas, servicio.modo.ahora, servicio.lista, nada.lista, nada.malas, nada.sinJira, nada.base],
    [[2, 9], [2], [2], false, [0, 2, 4, 6], [], [], [], { mttr: null, n: 0 }]);
});
