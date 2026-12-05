import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, copiando } from './ayudantes-base.js';
import { CONOCIMIENTO, SIN_OPCIONES } from './constantes.js';

test('copia proyectos, contextos, entradas y trozos, cada uno bajo su padre nuevo', async () => {
  const { destino, dicho } = await copiando(SIN_OPCIONES);
  assert.deepEqual(destino.altas.map(([tabla]) => tabla), ['projects', 'projects', 'contexts', 'contexts', 'context_entries', 'context_entries', 'context_chunks']);
  assert.deepEqual(destino.altas.slice(2, 6).map(([, fila]) => fila.project_id ?? fila.context_id), [1001, 1002, 1003, 1004]);
  assert.deepEqual(destino.altas[6][1].map(({ entry_id: entrada }) => entrada), [1005, 1005, 1006]);
  assert.deepEqual(dicho, ['proyectos: 2', 'contextos: 2', 'entries: 2', 'chunks: 3']);
});

test('lee del origen solo las columnas que copia', async () => {
  const { origen } = await copiando({ ...SIN_OPCIONES, conAcceso: true });
  assert.deepEqual(origen.pedidas.map(({ tabla, columnas, orden }) => [tabla, columnas, orden.join(' ')]), [
    ['projects', 'id, name, description', 'id'],
    ['contexts', 'id, project_id, name, description', 'id'],
    ['context_entries', 'id, context_id, content, source_type, source_agent, created_by, created_at', 'id'],
    ['context_chunks', 'entry_id, chunk_text, chunk_index, embedding', 'id'],
    ['access_groups', 'token, name, created_at', 'token'],
    ['access_grants', 'token, project_id', 'token project_id'],
  ]);
});

test('con acceso copia los grupos y los permisos de los proyectos copiados', async () => {
  const { destino, dicho } = await copiando({ conAcceso: true, solo: ['SISU'] });
  assert.deepEqual(destino.altas.slice(-2), [['access_groups', CONOCIMIENTO.access_groups], ['access_grants', [{ token: 'token-sisu', project_id: 1001 }]]]);
  assert.deepEqual(dicho, ['proyectos: 1', 'contextos: 1', 'entries: 1', 'chunks: 1', 'grupos: 2, permisos: 1']);
});

test('si el destino no está vacío no lee ni copia nada', async () => {
  const origen = baseFalsa(CONOCIMIENTO);
  const destino = baseFalsa({ projects: [{ id: 1 }] });
  await assert.rejects(copiando(SIN_OPCIONES, destino, origen), { message: /ya tiene proyectos/ });
  assert.deepEqual([origen.pedidas, destino.altas], [[], []]);
});

for (const [tabla, altas] of [['projects', 1], ['contexts', 3], ['context_entries', 5], ['context_chunks', 7], ['access_groups', 8], ['access_grants', 9]]) {
  test(`si falla el alta en ${tabla} para ahí`, async () => {
    const destino = baseFalsa({ projects: [] }, `insertar ${tabla}`);
    await assert.rejects(copiando({ ...SIN_OPCIONES, conAcceso: true }, destino), { message: `insertando en ${tabla}: no deja` });
    assert.equal(destino.altas.length, altas);
  });
}
