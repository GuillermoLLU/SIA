import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoAlCompanero, avisoAlEquipo, conoceElOrigen, equipoDe, faltaParaTraspasar, notaDeTraspaso, origenDe } from '../ayudantes-reglas.js';
import { EQUIPOS } from '../constantes.js';
import { AVISO_EQUIPO, COMPLETO, ISSUE, ISSUE_SISU } from './constantes.js';

test('el origen de una issue: SISU o, si no, SGA', () => {
  assert.deepEqual([origenDe(ISSUE_SISU), origenDe(ISSUE), origenDe({})], ['SISU', 'SGA', 'SGA']);
});

test('quién conoce el origen: el que lo tiene entre sus grupos, sin mayúsculas ni espacios de más; sin lista de grupos, cualquiera', () => {
  assert.equal(conoceElOrigen(['SGA'], ISSUE), true);
  assert.equal(conoceElOrigen([' sga '], ISSUE), true);
  assert.equal(conoceElOrigen(['X', 'sisu'], ISSUE_SISU), true);
  assert.equal(conoceElOrigen(['SISU'], ISSUE), false);
  assert.equal(conoceElOrigen(['SGAX', 'S GA'], ISSUE), false);
  assert.equal(conoceElOrigen([], ISSUE), false);
  assert.equal(conoceElOrigen(undefined, ISSUE), true);
  assert.equal(conoceElOrigen(null, ISSUE_SISU), true);
});

test('los equipos de prueba: ids únicos, cada uno con su nombre y su grupo; se buscan por su id', () => {
  assert.equal(new Set(EQUIPOS.map((equipo) => equipo.id)).size, EQUIPOS.length);
  assert.ok(EQUIPOS.every((equipo) => equipo.name && equipo.group));
  assert.deepEqual(equipoDe('teleco'), { id: 'teleco', name: 'Telecomunicaciones', group: 'Otros equipos' });
  assert.equal(equipoDe('nope'), undefined);
  assert.equal(equipoDe(''), undefined);
});

test('a un compañero: hacen falta él y el motivo, sin contar los espacios; lo elegido de equipo no cuenta', () => {
  assert.equal(faltaParaTraspasar(COMPLETO), undefined);
  assert.equal(faltaParaTraspasar({ ...COMPLETO, team: 'teleco', to: '' }), 'Compañero');
  assert.equal(faltaParaTraspasar({ ...COMPLETO, to: '  ' }), 'Compañero');
  assert.equal(faltaParaTraspasar({ ...COMPLETO, comment: '' }), 'Motivo');
  assert.equal(faltaParaTraspasar({ ...COMPLETO, comment: ' \n\t' }), 'Motivo');
  assert.equal(faltaParaTraspasar({ ...COMPLETO, to: '', comment: '' }), 'Compañero');
});

test('a otro equipo: uno de la lista y el motivo; lo elegido de compañero no cuenta', () => {
  assert.equal(faltaParaTraspasar({ mode: 'team', to: 'u1', team: '', comment: 'x' }), 'Equipo');
  assert.equal(faltaParaTraspasar({ mode: 'team', to: '', team: 'nope', comment: 'x' }), 'Equipo');
  assert.equal(faltaParaTraspasar({ mode: 'team', to: '', team: 'teleco', comment: ' ' }), 'Motivo');
  assert.equal(faltaParaTraspasar({ mode: 'team', to: '', team: 'teleco', comment: 'Red del centro caída.' }), undefined);
});

test('la nota del traspaso a otro equipo y los avisos', () => {
  assert.equal(notaDeTraspaso(equipoDe('teleco'), ' Red del centro caída. '), 'Traspasada a Telecomunicaciones: Red del centro caída.');
  assert.equal(avisoAlCompanero('Ana'), 'Traspasada a Ana.');
  assert.equal(avisoAlEquipo(equipoDe('teleco')), AVISO_EQUIPO);
});
