import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alternar, cuentas, deCuandoEs, estaFiltrando, filtrar } from '../ayudantes-reglas.js';
import { SIN_FILTRO } from '../constantes.js';
import { filtro, ids } from './ayudantes-puras.js';
import { AHORA, ISSUES } from './constantes.js';

test('sin filtro, todas, numeradas por su puesto en la cola; sin issues, ninguna', () => {
  assert.deepEqual([filtrar(ISSUES).map((i) => [i.id, i.rank]), filtrar([]), estaFiltrando(SIN_FILTRO)], [[['INC1', 1], ['INC2', 2], ['INC3', 3]], [], false]);
});

test('filtrar no cambia el puesto; dentro de un grupo se suman y entre grupos se cruzan', () => {
  assert.deepEqual([
    filtrar(ISSUES, filtro({ severity: ['LOW'] })).map((i) => [i.id, i.rank]),
    ids(filtrar(ISSUES, filtro({ severity: ['CRITICAL', 'HIGH'] }))),
    ids(filtrar(ISSUES, filtro({ origin: ['sga'] }))),
    ids(filtrar(ISSUES, filtro({ origin: ['sisu'] }))),
    ids(filtrar(ISSUES, filtro({ origin: ['sga'], severity: ['HIGH'] }))),
    ids(filtrar(ISSUES, filtro({ origin: ['sga'], prio: true }))),
    ids(filtrar(ISSUES, filtro({ prio: true }))),
    filtrar(ISSUES, filtro({ origin: ['sisu', 'sga'] })).length,
  ], [[['INC3', 3]], ['INC1', 'INC2'], ['INC2', 'INC3'], ['INC1'], ['INC2'], [], ['INC1'], 3]);
});

test('el texto busca por código, centro o resumen, sin acentos ni mayúsculas ni espacios a los lados, y se cruza con las tarjetas', () => {
  assert.deepEqual([
    ids(filtrar(ISSUES, filtro({ q: ' inc2 ' }))),
    ids(filtrar(ISSUES, filtro({ q: ' 000123 ' }))),
    ids(filtrar(ISSUES, filtro({ q: 'ETIQUÉTAS' }))),
    ids(filtrar(ISSUES, filtro({ q: 'etiquetas', severity: ['LOW'] }))),
    ids(filtrar(ISSUES, filtro({ q: 'nada así' }))),
    estaFiltrando(filtro({ q: ' ' })),
    estaFiltrando(filtro({ q: 'a' })),
  ], [['INC2'], ['INC1'], ['INC1'], [], [], false, true]);
});

test('pulsar una tarjeta la marca; otra vez, la quita; otra del mismo grupo se suma; Priorizadas va y viene', () => {
  const critica = alternar(SIN_FILTRO, 'severity', 'CRITICAL');
  assert.deepEqual([
    critica.severity, alternar(critica, 'severity', 'HIGH').severity, alternar(critica, 'severity', 'CRITICAL').severity,
    alternar(SIN_FILTRO, 'origin', 'sisu').origin, alternar(critica, 'prio').prio, alternar(alternar(critica, 'prio'), 'prio').prio,
    estaFiltrando(critica), estaFiltrando(filtro({ origin: ['sga'] })), estaFiltrando(filtro({ prio: true })),
  ], [['CRITICAL'], ['CRITICAL', 'HIGH'], [], ['sisu'], true, false, true, true, true]);
});

test('cada tarjeta dice cuántas son lo suyo, con lo marcado en los otros grupos', () => {
  const sga = cuentas(ISSUES, filtro({ origin: ['sga'], severity: ['LOW'] }));
  assert.deepEqual([cuentas(ISSUES, SIN_FILTRO), [sga.sisu, sga.sga, sga.prio, sga.severity.HIGH], cuentas([], SIN_FILTRO).total], [
    { total: 3, sisu: 1, sga: 2, prio: 1, severity: { CRITICAL: 1, HIGH: 1, MEDIUM: 0, LOW: 1 } }, [0, 1, 0, 1], 0,
  ]);
});

test('de cuándo es la foto: su día y su hora, y si no es de hoy', () => {
  assert.deepEqual([deCuandoEs('2026-10-29T08:05:00', AHORA), deCuandoEs('2026-10-28T23:59:00', AHORA)], [{ date: '29/10 08:05', stale: false }, { date: '28/10 23:59', stale: true }]);
});
