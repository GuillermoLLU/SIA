import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lanzar } from './ayudantes.js';
import { CONOCIMIENTO, E2E } from './constantes.js';

test('copia el conocimiento entero, con los ids del destino y sin el acceso', E2E, (t) => {
  const { status, stdout, stderr, tablas } = lanzar(t, { origen: CONOCIMIENTO });
  assert.deepEqual([status, stderr, stdout], [0, '', 'proyectos: 2\ncontextos: 2\nentries: 2\nchunks: 3\n✓ conocimiento copiado\n']);
  const [sga, sisu] = tablas.projects;
  const [general, deSisu] = tablas.contexts;
  const [una, otra] = tablas.context_entries;
  assert.deepEqual(tablas.projects, [{ id: sga.id, name: 'SGA', description: 'El almacén' }, { id: sisu.id, name: 'SISU', description: null }]);
  assert.deepEqual([general.project_id, deSisu.project_id, una.context_id, otra.context_id], [sga.id, sisu.id, general.id, deSisu.id]);
  assert.deepEqual([una.content, una.created_at, otra.source_type], ['Entrada de SGA ñ', '2026-01-01T00:00:00Z', 'file']);
  assert.deepEqual(tablas.context_chunks.map(({ entry_id: de, chunk_index: i, embedding }) => [de, i, embedding]), [[una.id, 0, '[1,2]'], [una.id, 1, '[3,4]'], [otra.id, 0, '[5,6]']]);
  assert.deepEqual([tablas.access_groups, tablas.access_grants], [undefined, undefined]);
});

test('con --with-access y --only copia solo ese proyecto y su acceso', E2E, (t) => {
  const { status, stdout, tablas } = lanzar(t, { argumentos: ['--with-access', '--only=SISU'], origen: CONOCIMIENTO });
  assert.deepEqual([status, stdout], [0, 'proyectos: 1\ncontextos: 1\nentries: 1\nchunks: 1\ngrupos: 2, permisos: 1\n✓ conocimiento copiado\n']);
  assert.deepEqual(tablas.access_grants.map(({ token, project_id: proyecto }) => [token, proyecto]), [['token-sisu', tablas.projects[0].id]]);
});

test('si el destino ya tiene proyectos no copia nada', E2E, (t) => {
  const { status, stdout, stderr, tablas } = lanzar(t, { origen: CONOCIMIENTO, destino: { projects: [{ id: 1, name: 'Otro' }] } });
  assert.deepEqual([status, stdout, stderr], [1, '', '✗ el destino ya tiene proyectos (1); vacíalo antes de volver a copiar\n']);
  assert.deepEqual(tablas, { projects: [{ id: 1, name: 'Otro' }] });
});

test('si el origen rechaza la clave lo dice y no copia nada', E2E, (t) => {
  const { status, stderr, tablas } = lanzar(t, { origen: CONOCIMIENTO, claveDelOrigen: 'otra' });
  assert.deepEqual([status, stderr, tablas], [1, '✗ leyendo projects: Invalid API key\n', {}]);
});
