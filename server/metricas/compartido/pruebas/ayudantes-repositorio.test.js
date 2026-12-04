import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cambiosDeAuditoria } from '../ayudantes-auditoria.js';
import { comprobarColumnas } from '../ayudantes-columnas.js';
import { decidir } from '../ayudantes-decidir.js';
import { COLUMNAS_OBLIGATORIAS } from '../constantes.js';
import { filaGuardada } from './ayudantes-calculo.js';

test('una incidencia nueva se da de alta', () => {
  assert.equal(decidir(undefined, filaGuardada()), 'insert');
});

test('el CSV más reciente actualiza; el más antiguo no toca lo guardado', () => {
  assert.equal(decidir(filaGuardada(), filaGuardada({ STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-03-02 09:00:00' })), 'update');
  assert.equal(decidir(filaGuardada(), filaGuardada({ STATUS: 'CLOSED', LASTMODIFIEDDATE: '2026-02-28 09:00:00' })), 'keep');
});

test('misma fecha: se compara todo el contenido', () => {
  assert.equal(decidir(filaGuardada(), filaGuardada()), 'same');
  assert.equal(decidir(filaGuardada(), filaGuardada({ STATUS: 'CLOSED' })), 'update');
  assert.equal(decidir(filaGuardada({ NUEVA: null }), filaGuardada({ NUEVA: '' })), 'same');
});

test('sin fecha de modificación es la más antigua', () => {
  assert.equal(decidir(filaGuardada({ LASTMODIFIEDDATE: '' }), filaGuardada()), 'update');
  assert.equal(decidir(filaGuardada(), filaGuardada({ LASTMODIFIEDDATE: '' })), 'keep');
});

test('AUDIT_DETAIL: fecha, quién, campo, antes y después', () => {
  const text = '2026-03-01 10:00:00.000 - ana - Status: ASSIGNED → IN_PROGRESS | 2026-03-01 11:00:00.000 - luis - Nota sin cambio de campo';
  assert.deepEqual(cambiosDeAuditoria(text), [
    { at: '2026-03-01 10:00:00.000', who: 'ana', field: 'Status', before: 'ASSIGNED', after: 'IN_PROGRESS' },
    { at: '2026-03-01 11:00:00.000', who: 'luis', field: '', before: '', after: 'Nota sin cambio de campo' },
  ]);
  assert.deepEqual(cambiosDeAuditoria(''), []);
});

test('la primera fila dice si son los datos de la consulta: si falta una columna, 400 con cuáles', () => {
  assert.throws(() => comprobarColumnas({ A: '1' }), (e) => e.status === 400 && e.message === `La consulta de incidencias no trae ${COLUMNAS_OBLIGATORIAS.join(', ')}.`);
  assert.doesNotThrow(() => comprobarColumnas(Object.fromEntries(COLUMNAS_OBLIGATORIAS.map((c) => [c, '']))));
});

test('AUDIT_DETAIL: si los dos puntos van tras la flecha, no es un campo', () => {
  assert.deepEqual(cambiosDeAuditoria('2026-03-01 10:00:00.000 - ana - Algo → nuevo: valor'), [{ at: '2026-03-01 10:00:00.000', who: 'ana', field: '', before: '', after: 'Algo → nuevo: valor' }]);
});

test('AUDIT_DETAIL: un cambio sin nombre de campo delante de los dos puntos', () => {
  assert.deepEqual(cambiosDeAuditoria('2026-03-01 10:00:00.000 - ana - : viejo → nuevo'), [{ at: '2026-03-01 10:00:00.000', who: 'ana', field: '', before: 'viejo', after: 'nuevo' }]);
});
