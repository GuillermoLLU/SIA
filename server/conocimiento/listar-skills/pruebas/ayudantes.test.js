import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conSuProyecto } from '../ayudantes.js';
import { AJENA, COMUN, GRUPO, HUELLA_AJENA } from './constantes.js';

test('una skill de proyecto lleva la huella de su token y su nombre', () => {
  assert.deepEqual(conSuProyecto([AJENA], [GRUPO]), [{ id: 'ajena', scope: HUELLA_AJENA, scopeName: 'Otro' }]);
});

test('una común, sin proyecto ni nombre', () => {
  assert.deepEqual(conSuProyecto([COMUN], [GRUPO]), [{ id: 'jira', scope: null, scopeName: null }]);
});

test('si su proyecto ya no está, sin nombre', () => {
  assert.deepEqual(conSuProyecto([AJENA], []), [{ id: 'ajena', scope: HUELLA_AJENA, scopeName: null }]);
});

test('un proyecto con el nombre vacío lo lleva vacío', () => {
  assert.equal(conSuProyecto([AJENA], [{ ...GRUPO, name: '' }])[0].scopeName, '');
});

test('sin skills, nada', () => {
  assert.deepEqual(conSuProyecto([], [GRUPO]), []);
});
