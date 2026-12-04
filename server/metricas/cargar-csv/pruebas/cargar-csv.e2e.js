import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';
import { csvDe } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

test('carga un CSV de la consulta de Remedy y calcula el informe con él', E2E, async (t) => {
  const { api, pedir, token } = await abrirConMetricas(t);
  const respuesta = await fetch(`${api}/metrics/csv?name=consulta.csv`, { method: 'POST', headers: { 'X-SIA-Auth': token }, body: csvDe(INCIDENCIA) });
  const body = await respuesta.json();
  assert.deepEqual([respuesta.status, body.counts, body.meta.file], [200, { inserted: 1, updated: 0, unchanged: 0, kept: 0 }, 'consulta.csv']);
  assert.equal((await pedir('/metrics', { token })).body.data.meta.file, 'consulta.csv');
});
