import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bajo, elegidos } from '../ayudantes-filas.js';
import { PROYECTOS } from './constantes.js';

for (const [solo, quedan] of [[[], [1, 2]], [['SISU'], [2]], [['SISU', 'SGA'], [1, 2]], [['SGA', 'SGA'], [1]]]) {
  test(`con ${JSON.stringify(solo)} quedan ${quedan.join(' y ')}`, () => {
    assert.deepEqual(elegidos(PROYECTOS, solo).map(({ id }) => id), quedan);
  });
}

for (const [solo, ajeno] of [[['sga'], 'sga'], [['SGA', 'OTRO'], 'OTRO'], [['UNO', 'OTRO'], 'UNO'], [[''], '']]) {
  test(`con ${JSON.stringify(solo)} dice el que no hay`, () => {
    assert.throws(() => elegidos(PROYECTOS, solo), { message: `no hay ningún proyecto «${ajeno}» en el origen` });
  });
}

test('sin proyectos en el origen no hay nada que copiar', () => {
  assert.throws(() => elegidos([], []), { message: 'no hay proyectos que copiar' });
});

test('bajo: las filas de los padres copiados, con su id nuevo', () => {
  assert.deepEqual(bajo([{ project_id: 1, name: 'a' }, { project_id: 2, name: 'b' }, { project_id: 3, name: 'c' }], 'project_id', new Map([[1, 10], [3, 30]])), [{ project_id: 10, name: 'a' }, { project_id: 30, name: 'c' }]);
});

test('bajo: sin padres copiados no queda ninguna', () => {
  assert.deepEqual(bajo([{ project_id: 1 }], 'project_id', new Map()), []);
});

test('bajo: sin filas no queda ninguna', () => {
  assert.deepEqual(bajo([], 'project_id', new Map([[1, 10]])), []);
});
