import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaDe } from '../familia.js';
import { enlacesDe, hijasDe, nodo, raizDe } from '../ayudantes-familia.js';
import { issue } from './ayudantes.js';

const FOTO = [issue('INC1', { related: 'INC2 | INC3 | INC4', status: 'IN_PROGRESS', center: '100' }), issue('INC2', { center: '200' }), issue('INC3', { status: 'CLOSED', center: '' }), issue('INC5')];

test('las enlazadas: las de Remedy, por cada «|», sin espacios ni huecos', () => {
  assert.deepEqual(enlacesDe([issue('INC1', { related: ' INC2 || INC3 ' }), issue('INC5', { related: undefined }), issue('INC6')]), [
    { padre: 'INC1', hija: 'INC2' },
    { padre: 'INC1', hija: 'INC3' },
  ]);
});

test('sin issues, ninguna enlazada', () => assert.deepEqual(enlacesDe([]), []));

test('la raíz de la familia: la padre de la que cuelga o, si no, ella misma', () => {
  const enlaces = [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }];
  assert.deepEqual([raizDe('INC2', enlaces), raizDe('INC1', enlaces), raizDe('INC9', enlaces), raizDe('INC1', [])], ['INC1', 'INC1', 'INC9', 'INC1']);
});

test('las hijas de una padre, cada una una sola vez', () => {
  const enlaces = [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC5', hija: 'INC6' }, { padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }];
  assert.deepEqual(hijasDe('INC1', enlaces), [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }]);
  assert.deepEqual(hijasDe('INC9', enlaces), []);
});

test('un nodo: con su estado y su centro si está en la foto; si no, solo su código', () => {
  const porId = new Map([['INC1', issue('INC1', { status: 'PENDING', center: '300' })]]);
  assert.deepEqual([nodo('INC1', porId), nodo('INC2', porId)], [{ id: 'INC1', status: 'PENDING', center: '300', inPhoto: true }, { id: 'INC2', status: null, center: null, inPhoto: false }]);
});

test('la familia de la padre: ella y sus hijas de Remedy, cada una con su estado y su centro', () => {
  assert.deepEqual(familiaDe('INC1', FOTO), {
    parent: { id: 'INC1', status: 'IN_PROGRESS', center: '100', inPhoto: true },
    children: [
      { id: 'INC2', status: 'ASSIGNED', center: '200', inPhoto: true },
      { id: 'INC3', status: 'CLOSED', center: '', inPhoto: true },
      { id: 'INC4', status: null, center: null, inPhoto: false },
    ],
  });
});

test('desde una hija, la misma familia', () => assert.deepEqual(familiaDe('INC3', FOTO), familiaDe('INC1', FOTO)));

test('sin relaciones en Remedy, sin familia', () => {
  assert.deepEqual([familiaDe('INC5', FOTO), familiaDe('INC5', [])], [null, null]);
});
