import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ficherosVisibles, idsVisibles, rutaSegura } from '../ayudantes-visibles.js';
import { IDS_EN_EL_LIMITE, IDS_QUE_NO_VALEN, RUTAS_INSEGURAS, RUTAS_SEGURAS } from './constantes.js';

test('se ven las comunes y las de sus proyectos', () => {
  assert.deepEqual([...idsVisibles([{ id: 'comun', scope: null }, { id: 'vacia', scope: '' }, { id: 'propia', scope: 'prj-1' }, { id: 'ajena', scope: 'prj-2' }], ['prj-1', 'prj-3'])], ['comun', 'vacia', 'propia']);
});

test('sin proyectos, solo las comunes', () => {
  assert.deepEqual([...idsVisibles([{ id: 'comun', scope: null }, { id: 'ajena', scope: 'prj-2' }], [])], ['comun']);
});

test('sin publicadas, ninguna', () => {
  assert.deepEqual([...idsVisibles([], ['prj-1'])], []);
});

for (const id of IDS_EN_EL_LIMITE) {
  test(`un id en el límite se ve: ${id}`, () => {
    assert.deepEqual([...idsVisibles([{ id, scope: null }], [])], [id]);
  });
}

for (const id of IDS_QUE_NO_VALEN) {
  test(`un id que no vale no se ve: ${JSON.stringify(id)}`, () => {
    assert.deepEqual([...idsVisibles([{ id, scope: null }], [])], []);
  });
}

for (const [ruta, segura] of RUTAS_SEGURAS) {
  test(`una ruta dentro de la skill, con barras de Unix: ${ruta}`, () => {
    assert.equal(rutaSegura(ruta), segura);
  });
}

for (const ruta of RUTAS_INSEGURAS) {
  test(`una ruta vacía o que sale de la skill no vale: ${JSON.stringify(ruta)}`, () => {
    assert.equal(rutaSegura(ruta), null);
  });
}

test('los ficheros de las visibles con ruta segura, cada uno con su destino', () => {
  const guardados = [{ skill_id: 'faq', path: 'a\\b.md', content: 'uno' }, { skill_id: 'faq', path: '../x', content: 'fuera' }, { skill_id: 'ajena', path: 'SKILL.md', content: 'ajena' }, { skill_id: 'faq', path: 'c.md', content: '' }];
  assert.deepEqual(ficherosVisibles(guardados, new Set(['faq'])), [{ destino: 'faq/a/b.md', contenido: 'uno' }, { destino: 'faq/c.md', contenido: '' }]);
});

test('sin ficheros o sin visibles, ninguno', () => {
  assert.deepEqual([ficherosVisibles([], new Set(['faq'])), ficherosVisibles([{ skill_id: 'faq', path: 'a.md', content: 'x' }], new Set())], [[], []]);
});
