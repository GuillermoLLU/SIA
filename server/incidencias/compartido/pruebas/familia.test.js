import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaDe } from '../familia.js';
import { enlacesDe, hijasDe, nodo, padreDe } from '../ayudantes-familia.js';
import { issue } from './ayudantes.js';

const FOTO = [issue('INC1', { related: 'INC2 | INC3', status: 'IN_PROGRESS', center: '100' }), issue('INC2', { center: '200' }), issue('INC3', { status: 'CLOSED', center: '' }), issue('INC4')];
const SIA = [{ parent_id: 'INC1', child_id: 'INC4' }];

test('las enlazadas: las de Remedy por cada «|» sin espacios ni huecos, y detrás las de SIA', () => {
  assert.deepEqual(enlacesDe([issue('INC1', { related: ' INC2 || INC3 ' }), issue('INC5', { related: undefined }), issue('INC6')], [{ parent_id: 'INC7', child_id: 'INC8' }]), [
    { padre: 'INC1', hija: 'INC2', origen: 'remedy' },
    { padre: 'INC1', hija: 'INC3', origen: 'remedy' },
    { padre: 'INC7', hija: 'INC8', origen: 'sia' },
  ]);
});

test('sin issues ni relaciones de SIA, ninguna enlazada', () => assert.deepEqual(enlacesDe([], []), []));

test('la padre: la de la que cuelga, ella misma si tiene hijas, o ninguna', () => {
  const enlaces = [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }];
  assert.deepEqual([padreDe('INC2', enlaces), padreDe('INC1', enlaces), padreDe('INC9', enlaces), padreDe('INC1', [])], ['INC1', 'INC1', null, null]);
});

test('las hijas de una padre, cada una una sola vez y con la primera que la nombra', () => {
  const enlaces = [{ padre: 'INC1', hija: 'INC2', origen: 'remedy' }, { padre: 'INC5', hija: 'INC6', origen: 'sia' }, { padre: 'INC1', hija: 'INC2', origen: 'sia' }, { padre: 'INC1', hija: 'INC3', origen: 'sia' }];
  assert.deepEqual(hijasDe('INC1', enlaces), [{ padre: 'INC1', hija: 'INC2', origen: 'remedy' }, { padre: 'INC1', hija: 'INC3', origen: 'sia' }]);
  assert.deepEqual(hijasDe('INC9', enlaces), []);
});

test('un nodo: con su estado y su centro si está en la foto; si no, solo su código', () => {
  const porId = new Map([['INC1', issue('INC1', { status: 'PENDING', center: '300' })]]);
  assert.deepEqual([nodo('INC1', porId), nodo('INC2', porId)], [{ id: 'INC1', status: 'PENDING', center: '300', inPhoto: true }, { id: 'INC2', status: null, center: null, inPhoto: false }]);
});

test('la familia de la padre: ella y sus hijas de Remedy y de SIA, con su estado, su centro y su origen', () => {
  assert.deepEqual(familiaDe('INC1', FOTO, SIA), {
    parent: { id: 'INC1', status: 'IN_PROGRESS', center: '100', inPhoto: true },
    children: [
      { id: 'INC2', status: 'ASSIGNED', center: '200', inPhoto: true, source: 'remedy' },
      { id: 'INC3', status: 'CLOSED', center: '', inPhoto: true, source: 'remedy' },
      { id: 'INC4', status: 'ASSIGNED', center: '100537', inPhoto: true, source: 'sia' },
    ],
  });
});

test('desde una hija, la misma familia', () => assert.deepEqual(familiaDe('INC4', FOTO, SIA), familiaDe('INC1', FOTO, SIA)));

test('una padre de SIA que ya no está en la foto: solo su código', () => {
  assert.deepEqual(familiaDe('INC4', [issue('INC4')], [{ parent_id: 'INC9', child_id: 'INC4' }]), {
    parent: { id: 'INC9', status: null, center: null, inPhoto: false },
    children: [{ id: 'INC4', status: 'ASSIGNED', center: '100537', inPhoto: true, source: 'sia' }],
  });
});

test('sin relaciones, sin familia', () => {
  assert.deepEqual([familiaDe('INC4', [issue('INC4')], []), familiaDe('INC4', [], [])], [null, null]);
});
