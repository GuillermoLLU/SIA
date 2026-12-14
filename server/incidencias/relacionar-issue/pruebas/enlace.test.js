import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { enlaceNuevo } from '../ayudantes-enlace.js';

const FOTO = [
  issue('INC1', { related: 'INC2 | INC3', reported: '2026-09-01 08:00' }),
  issue('INC2'),
  issue('INC3'),
  issue('INC4', { reported: '2026-10-01 08:00' }),
  issue('INC5', { reported: '2026-10-03 08:00' }),
  issue('INC6', { status: 'CLOSED', related: 'INC7' }),
  issue('INC7'),
  issue('INC8', { related: 'INC9' }),
  issue('INC9'),
];

test('dos sueltas: la padre es la que nació primero, la trate quien la trate', () => {
  assert.deepEqual([enlaceNuevo('INC5', 'INC4', FOTO, []), enlaceNuevo('INC4', ' INC5 ', FOTO, [])], [{ padre: 'INC4', hija: 'INC5' }, { padre: 'INC4', hija: 'INC5' }]);
});

test('con una hija: la nueva cuelga de su padre', () => {
  assert.deepEqual([enlaceNuevo('INC4', 'INC2', FOTO, []), enlaceNuevo('INC2', 'INC4', FOTO, [])], [{ padre: 'INC1', hija: 'INC4' }, { padre: 'INC1', hija: 'INC4' }]);
});

test('con una padre: la nueva es su hija, aunque haya nacido antes', () => {
  assert.deepEqual(enlaceNuevo('INC1', 'INC5', [...FOTO.slice(0, 4), issue('INC5', { reported: '2020-01-01 00:00' })], []), { padre: 'INC1', hija: 'INC5' });
});

test('con una de una familia de SIA: también cuelga de su padre', () => {
  assert.deepEqual(enlaceNuevo('INC5', 'INC4', FOTO, [{ parent_id: 'INC1', child_id: 'INC4' }]), { padre: 'INC1', hija: 'INC5' });
});

for (const [caso, id, otra, error] of [
  ['sin código', 'INC4', '  ', 'Escribe el código de la incidencia.'],
  ['ya de la familia', 'INC2', 'INC3', 'Esa incidencia ya está en la familia.'],
  ['dos familias', 'INC2', 'INC9', 'Las dos ya tienen familia: no se unen dos familias.'],
  ['una hija de una padre cerrada', 'INC4', 'INC7', 'La padre está cerrada: Remedy no deja modificarla.'],
  ['una cerrada', 'INC4', 'INC6', 'Una incidencia cerrada no se puede relacionar: Remedy no deja modificarla.'],
]) {
  test(`no se relaciona ${caso}`, () => assert.deepEqual(enlaceNuevo(id, otra, FOTO, []), { error }));
}

test('no se relaciona con una hija cuya padre de SIA ya no está en la foto', () => {
  assert.deepEqual(enlaceNuevo('INC4', 'INC5', FOTO, [{ parent_id: 'INC99', child_id: 'INC5' }]), { error: 'La padre no está en la foto: no se puede saber si está cerrada.' });
});
