import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaDe } from '../familia.js';
import { enlacesDe, hijasDe, nodo, raizDe } from '../ayudantes-familia.js';
import { leerFamilia } from '../leer-familia.js';
import { issue, plataformaFalsa } from './ayudantes.js';

const FOTO = [issue('INC1', { related: 'INC2 | INC3', status: 'IN_PROGRESS', center: '100' }), issue('INC2', { center: '200' }), issue('INC3', { status: 'CLOSED', center: '' }), issue('INC4'), issue('INC20', { status: 'CLOSED', center: '300' })];
const SIA = [{ parent_id: 'INC1', child_id: 'INC4' }];
const ANTECEDENTES = [{ owner_id: 'INC1', background_id: 'INC20' }, { owner_id: 'INC9', background_id: 'INC21' }];

test('las enlazadas: las de Remedy por cada «|» sin espacios ni huecos, y detrás las de SIA', () => {
  assert.deepEqual(enlacesDe([issue('INC1', { related: ' INC2 || INC3 ' }), issue('INC5', { related: undefined }), issue('INC6')], [{ parent_id: 'INC7', child_id: 'INC8' }]), [
    { padre: 'INC1', hija: 'INC2', origen: 'remedy' },
    { padre: 'INC1', hija: 'INC3', origen: 'remedy' },
    { padre: 'INC7', hija: 'INC8', origen: 'sia' },
  ]);
});

test('una relación de Remedy anulada en SIA ya no enlaza, y la fila que la anula no es una relación', () => {
  const issues = [issue('INC1', { related: 'INC2|INC3' })];
  assert.deepEqual(enlacesDe(issues, [{ parent_id: 'INC1', child_id: 'INC2', cut: true }, { parent_id: 'INC7', child_id: 'INC8', cut: false }, { parent_id: 'INC2', child_id: 'INC3', cut: true }]), [
    { padre: 'INC1', hija: 'INC3', origen: 'remedy' },
    { padre: 'INC7', hija: 'INC8', origen: 'sia' },
  ]);
});

test('sin issues ni relaciones de SIA, ninguna enlazada', () => assert.deepEqual(enlacesDe([], []), []));

test('la raíz de la familia: la padre de la que cuelga o, si no, ella misma', () => {
  const enlaces = [{ padre: 'INC1', hija: 'INC2' }, { padre: 'INC1', hija: 'INC3' }];
  assert.deepEqual([raizDe('INC2', enlaces), raizDe('INC1', enlaces), raizDe('INC9', enlaces), raizDe('INC1', [])], ['INC1', 'INC1', 'INC9', 'INC1']);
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

test('la familia de la padre: ella, sus hijas de Remedy y de SIA y sus antecedentes, cada uno con su estado y su centro', () => {
  assert.deepEqual(familiaDe('INC1', FOTO, SIA, ANTECEDENTES), {
    parent: { id: 'INC1', status: 'IN_PROGRESS', center: '100', inPhoto: true },
    children: [
      { id: 'INC2', status: 'ASSIGNED', center: '200', inPhoto: true, source: 'remedy' },
      { id: 'INC3', status: 'CLOSED', center: '', inPhoto: true, source: 'remedy' },
      { id: 'INC4', status: 'ASSIGNED', center: '100537', inPhoto: true, source: 'sia' },
    ],
    backgrounds: [{ id: 'INC20', status: 'CLOSED', center: '300', inPhoto: true }],
  });
});

test('desde una hija, la misma familia con los mismos antecedentes', () => assert.deepEqual(familiaDe('INC4', FOTO, SIA, ANTECEDENTES), familiaDe('INC1', FOTO, SIA, ANTECEDENTES)));

test('una padre de SIA que ya no está en la foto: solo su código', () => {
  assert.deepEqual(familiaDe('INC4', [issue('INC4')], [{ parent_id: 'INC9', child_id: 'INC4' }], []), {
    parent: { id: 'INC9', status: null, center: null, inPhoto: false },
    children: [{ id: 'INC4', status: 'ASSIGNED', center: '100537', inPhoto: true, source: 'sia' }],
    backgrounds: [],
  });
});

test('sin relaciones pero con antecedentes: ella sola con sus antecedentes', () => {
  assert.deepEqual(familiaDe('INC4', FOTO, [], [{ owner_id: 'INC4', background_id: 'INC20' }]), {
    parent: { id: 'INC4', status: 'ASSIGNED', center: '100537', inPhoto: true },
    children: [],
    backgrounds: [{ id: 'INC20', status: 'CLOSED', center: '300', inPhoto: true }],
  });
});

test('sin relaciones ni antecedentes suyos, sin familia', () => {
  assert.deepEqual([familiaDe('INC4', [issue('INC4')], [], ANTECEDENTES), familiaDe('INC4', [], [], [])], [null, null]);
});

test('leer la familia pide a la base las relaciones y los antecedentes con el JWT de quien llama', async () => {
  const platform = plataformaFalsa({ platform_issue_links: SIA, platform_issue_backgrounds: ANTECEDENTES });
  assert.deepEqual(await leerFamilia(platform, 'jwt', 'INC4', FOTO), familiaDe('INC4', FOTO, SIA, ANTECEDENTES));
  assert.deepEqual(platform.llamadas, [['jwt', 'platform_issue_links', undefined], ['jwt', 'platform_issue_backgrounds', undefined]]);
});
