import { test } from 'node:test';
import assert from 'node:assert/strict';
import { baseFalsa, leido } from '../../compartido/pruebas/ayudantes.js';
import { SIN_PROYECTOS } from '../../compartido/constantes.js';
import { crearBuscarConocimiento } from '../buscar-conocimiento.js';
import { vectorizar } from './ayudantes.js';
import { HALLADOS, TROZOS } from './constantes.js';

test('busca en cada proyecto del chat y da lo más parecido primero', async () => {
  const { base, pedidas } = baseFalsa({ hallazgos: TROZOS });
  const { texto, error } = leido(await crearBuscarConocimiento({ base, proyectos: [7, 8], vectorizar }).hacer({ query: 'hola', top_k: 5 }));
  assert.deepEqual([error, JSON.parse(texto)], [false, HALLADOS]);
  assert.deepEqual(pedidas, [7, 8].map((proyecto) => ['POST rpc/match_chunks', '', { query_embedding: '[query hola]', match_threshold: 0.7, match_count: 5, filter_project_id: proyecto }]));
});

for (const [cuantos, quedan] of [[1, 1], [2, 2], [3, 3], [20, 3]]) {
  test(`con ${cuantos} como máximo da ${quedan}`, async () => {
    const { base } = baseFalsa({ hallazgos: TROZOS });
    const { texto } = leido(await crearBuscarConocimiento({ base, proyectos: [7, 8], vectorizar }).hacer({ query: 'hola', top_k: cuantos }));
    assert.deepEqual(JSON.parse(texto), HALLADOS.slice(0, quedan));
  });
}

test('sin nada parecido lo dice', async () => {
  const { base } = baseFalsa();
  assert.deepEqual(leido(await crearBuscarConocimiento({ base, proyectos: [7], vectorizar }).hacer({ query: 'hola', top_k: 5 })), { texto: 'Sin resultados relevantes en la base de conocimiento para esa consulta.', error: false });
});

test('si la base falla da su motivo y no sigue', async () => {
  const { base, pedidas } = baseFalsa({ falla: 'POST rpc/match_chunks' });
  assert.deepEqual(leido(await crearBuscarConocimiento({ base, proyectos: [7, 8], vectorizar }).hacer({ query: 'hola', top_k: 5 })), { texto: 'Error consultando el conocimiento: no deja', error: true });
  assert.equal(pedidas.length, 1);
});

test('sin proyectos no busca', async () => {
  const { base, pedidas } = baseFalsa();
  const { texto } = leido(await crearBuscarConocimiento({ base, proyectos: [], vectorizar }).hacer({ query: 'hola', top_k: 5 }));
  assert.deepEqual([texto, pedidas], [SIN_PROYECTOS, []]);
});
