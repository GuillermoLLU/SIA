import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoAlCompanero, avisoAlEquipo, equipoDe, faltaParaTraspasar, notaDeTraspaso } from '../ayudantes-reglas.js';
import { EQUIPOS } from '../constantes.js';
import { AVISO_EQUIPO, COMPLETO } from './constantes.js';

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
