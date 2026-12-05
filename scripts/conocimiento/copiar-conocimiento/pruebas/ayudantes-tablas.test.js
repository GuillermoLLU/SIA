import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exigirVacia, insertar, insertarConIds, leer } from '../ayudantes-tablas.js';
import { baseFalsa, filasDe } from './ayudantes-base.js';

for (const [cuantas, tandas] of [[0, [[0, 999]]], [1, [[0, 999]]], [999, [[0, 999]]], [1000, [[0, 999], [1000, 1999]]], [1001, [[0, 999], [1000, 1999]]], [2300, [[0, 999], [1000, 1999], [2000, 2999]]]]) {
  test(`leer pide por tandas de 1000 hasta agotarlas: ${cuantas} filas`, async () => {
    const base = baseFalsa({ contexts: filasDe(cuantas) });
    assert.equal((await leer(base, 'contexts', 'id, name')).length, cuantas);
    assert.deepEqual(base.pedidas.map(({ desde, hasta }) => [desde, hasta]), tandas);
  });
}

test('leer pide las columnas por orden de id', async () => {
  const base = baseFalsa();
  await leer(base, 'contexts', 'id, name');
  assert.deepEqual([base.pedidas[0].tabla, base.pedidas[0].columnas, base.pedidas[0].orden], ['contexts', 'id, name', ['id']]);
});

test('leer pide por el orden que se le dé', async () => {
  const base = baseFalsa();
  await leer(base, 'access_grants', 'token', ['token', 'project_id']);
  assert.deepEqual(base.pedidas[0].orden, ['token', 'project_id']);
});

test('si una lectura falla dice de qué tabla', async () => {
  await assert.rejects(leer(baseFalsa({}, 'leer contexts'), 'contexts', 'id'), { message: 'leyendo contexts: no deja' });
});

for (const [cuantas, altas] of [[0, []], [1, [1]], [199, [199]], [200, [200]], [201, [200, 1]], [450, [200, 200, 50]]]) {
  test(`insertar va de 200 en 200: ${cuantas} filas`, async () => {
    const base = baseFalsa();
    await insertar(base, 'context_chunks', filasDe(cuantas));
    assert.deepEqual(base.altas.map(([tabla, filas]) => [tabla, filas.length]), altas.map((filas) => ['context_chunks', filas]));
    assert.deepEqual(base.altas.flatMap(([, filas]) => filas), filasDe(cuantas));
  });
}

test('si un alta falla dice en qué tabla y no sigue', async () => {
  const base = baseFalsa({}, 'insertar context_chunks');
  await assert.rejects(insertar(base, 'context_chunks', filasDe(201)), { message: 'insertando en context_chunks: no deja' });
  assert.equal(base.altas.length, 1);
});

test('insertarConIds las da de alta una a una, sin su id, y dice el nuevo de cada una', async () => {
  const base = baseFalsa();
  assert.deepEqual([...await insertarConIds(base, 'projects', [{ id: 7, name: 'SGA' }, { id: 8, name: 'SISU' }])], [[7, 1001], [8, 1002]]);
  assert.deepEqual(base.altas, [['projects', { name: 'SGA' }], ['projects', { name: 'SISU' }]]);
});

test('insertarConIds sin filas no hace nada', async () => {
  const base = baseFalsa();
  assert.equal((await insertarConIds(base, 'projects', [])).size, 0);
  assert.deepEqual(base.altas, []);
});

test('si un alta con id falla dice en qué tabla y no sigue', async () => {
  const base = baseFalsa({}, 'insertar projects');
  await assert.rejects(insertarConIds(base, 'projects', [{ id: 7 }, { id: 8 }]), { message: 'insertando en projects: no deja' });
  assert.equal(base.altas.length, 1);
});

test('una base sin proyectos está vacía', async () => {
  await exigirVacia(baseFalsa({ projects: [] }));
});

test('para saberlo pide solo cuántos hay', async () => {
  const base = baseFalsa({ projects: [] });
  await exigirVacia(base);
  assert.deepEqual(base.contadas, [{ tabla: 'projects', columnas: '*', count: 'exact', head: true }]);
});

for (const cuantos of [1, 2]) {
  test(`una base con ${cuantos} proyectos no está vacía`, async () => {
    await assert.rejects(exigirVacia(baseFalsa({ projects: filasDe(cuantos) })), { message: `el destino ya tiene proyectos (${cuantos}); vacíalo antes de volver a copiar` });
  });
}

test('una base que no responde lo dice', async () => {
  await assert.rejects(exigirVacia(baseFalsa({}, 'contar projects')), { message: 'el destino no responde (¿tablas creadas?): no deja' });
});
