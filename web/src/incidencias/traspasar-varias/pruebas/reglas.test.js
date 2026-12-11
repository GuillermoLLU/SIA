import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDelTraspaso, equipoDe, faltaParaTraspasar, hechoAOtroEquipo, hechoAUnCompanero, notaDeTraspaso, sobraMotivo, traspasables } from '../ayudantes-reglas.js';
import { EQUIPOS } from '../constantes.js';
import { ASIGNADA_SISU, DESK, EN_CURSO_SGA, ESCALADA_SGA, ESCALADA_SISU, PREFIJO_TELECO, RESUELTA, SIN_COGER } from './constantes.js';

test('se traspasan las cogidas en SIA en curso o asignadas y las que esperan a un tercero; ni las resueltas ni las que no son tuyas', () => {
  assert.deepEqual([traspasables(DESK), traspasables([]), traspasables([RESUELTA, SIN_COGER])], [
    { enCurso: [EN_CURSO_SGA, ASIGNADA_SISU], escaladas: [ESCALADA_SGA, ESCALADA_SISU] },
    { enCurso: [], escaladas: [] },
    { enCurso: [], escaladas: [] },
  ]);
});

test('los equipos se buscan por su id; uno que no está, ninguno', () => {
  assert.deepEqual([equipoDe('teleco'), equipoDe(''), equipoDe('nadie'), equipoDe(undefined)], [EQUIPOS[4], undefined, undefined, undefined]);
});

test('a un compañero: hacen falta él y el motivo, sin contar los espacios; lo elegido de equipo no cuenta', () => {
  assert.deepEqual([
    faltaParaTraspasar({ mode: 'person', to: '', team: 'teleco', comment: 'x' }),
    faltaParaTraspasar({ mode: 'person', to: '  ', team: '', comment: 'x' }),
    faltaParaTraspasar({ mode: 'person', to: 'u1', team: '', comment: ' \n ' }),
    faltaParaTraspasar({ mode: 'person', to: 'u1', team: '', comment: '' }),
    faltaParaTraspasar({ mode: 'person', to: 'u1', team: '', comment: 'x' }),
  ], ['Compañero', 'Compañero', 'Motivo', 'Motivo', undefined]);
});

test('a otro equipo: uno de la lista y el motivo; lo elegido de compañero no cuenta', () => {
  assert.deepEqual([
    faltaParaTraspasar({ mode: 'team', to: 'u1', team: '', comment: 'x' }),
    faltaParaTraspasar({ mode: 'team', to: '', team: 'nadie', comment: 'x' }),
    faltaParaTraspasar({ mode: 'team', to: '', team: 'teleco', comment: '  ' }),
    faltaParaTraspasar({ mode: 'team', to: '', team: 'teleco', comment: 'x' }),
  ], ['Equipo', 'Equipo', 'Motivo', undefined]);
});

test('la nota del traspaso a otro equipo lleva el equipo y el motivo sin espacios alrededor', () => {
  assert.equal(notaDeTraspaso(EQUIPOS[4], '  Red caída. '), `${PREFIJO_TELECO}Red caída.`);
});

test('el motivo a un compañero admite hasta 4000 caracteres, contados como letras (un emoji es uno), sin los espacios de alrededor', () => {
  assert.deepEqual([
    sobraMotivo({ mode: 'person', comment: 'x' }),
    sobraMotivo({ mode: 'person', comment: 'x'.repeat(4000) }),
    sobraMotivo({ mode: 'person', comment: ` ${'x'.repeat(4000)} ` }),
    sobraMotivo({ mode: 'person', comment: 'x'.repeat(4001) }),
    sobraMotivo({ mode: 'person', comment: '😀'.repeat(4000) }),
    sobraMotivo({ mode: 'person', comment: '😀'.repeat(4001) }),
  ], [false, false, false, true, false, true]);
});

test('a otro equipo cuenta la nota entera, con el equipo delante', () => {
  const cabe = 4000 - PREFIJO_TELECO.length;
  assert.deepEqual([
    sobraMotivo({ mode: 'team', team: 'teleco', comment: 'x'.repeat(cabe) }),
    sobraMotivo({ mode: 'team', team: 'teleco', comment: 'x'.repeat(cabe + 1) }),
  ], [false, true]);
});

test('lo hecho a un compañero: una o varias, en SIA', () => {
  assert.deepEqual([hechoAUnCompanero(1, 'Ana'), hechoAUnCompanero(3, 'Ana'), hechoAUnCompanero(0, 'Ana')], ['Traspasada 1 issue a Ana en SIA.', 'Traspasadas 3 issues a Ana en SIA.', 'Traspasadas 0 issues a Ana en SIA.']);
});

test('lo hecho a otro equipo: una o varias, anotado en Seguimiento', () => {
  assert.deepEqual([hechoAOtroEquipo(1, 'Maestros'), hechoAOtroEquipo(2, 'Maestros')], ['Traspaso de 1 issue a Maestros anotado en Seguimiento.', 'Traspaso de 2 issues a Maestros anotado en Seguimiento.']);
});

test('el aviso: lo hecho con cuántas se traspasaron, y que el traspaso en Remedy queda pendiente', () => {
  const hecho = (n) => `Hechas ${n}.`;
  assert.deepEqual([avisoDelTraspaso([{ id: 'INC1' }], hecho), avisoDelTraspaso([{ id: 'INC1' }, { id: 'INC2' }, { id: 'INC3' }], hecho)], [
    { error: false, texto: 'Hechas 1. Pendiente el traspaso en Remedy: aún no está integrado.' },
    { error: false, texto: 'Hechas 3. Pendiente el traspaso en Remedy: aún no está integrado.' },
  ]);
});

test('si alguna no se traspasa, el aviso es un fallo con cuántas sí y el motivo de cada una que no; sin ninguna hecha, no hay nada pendiente en Remedy', () => {
  const hecho = (n) => `Hechas ${n}.`;
  assert.deepEqual([
    avisoDelTraspaso([{ id: 'INC1' }, { id: 'INC2', error: 'No es tuya.' }, { id: 'INC3' }], hecho),
    avisoDelTraspaso([{ id: 'INC1', error: 'Caída.' }, { id: 'INC2', error: 'No es tuya.' }], hecho),
  ], [
    { error: true, texto: 'Traspasadas 2 de 3. No se traspasaron INC2: No es tuya. Pendiente el traspaso en Remedy: aún no está integrado.' },
    { error: true, texto: 'Traspasadas 0 de 2. No se traspasaron INC1: Caída.; INC2: No es tuya.' },
  ]);
});
