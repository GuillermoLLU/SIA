import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';
import { SIN_METRICAS } from '../../compartido/pruebas/constantes-e2e.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

test('quien tiene Métricas las ve: sin nada cargado, null; tras actualizar, las calculadas', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t, { filas: [INCIDENCIA] });
  assert.deepEqual(await pedir('/metrics', { token }), { status: 200, body: { data: null } });
  await pedir('/metrics/update', { token, metodo: 'POST' });
  const { status, body } = await pedir('/metrics', { token });
  assert.deepEqual([status, body.data.cols.id, body.data.meta.file], [200, [7], 'Snowflake']);
});

test('lo que no es una ruta de Métricas, o lleva partes de más, 404; sin la vista, 403', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t);
  assert.deepEqual(await pedir('/metrics/otra', { token }), { status: 404, body: { error: 'no encontrado' } });
  assert.deepEqual(await pedir('/metrics/ready/mas', { token }), { status: 404, body: { error: 'no encontrado' } });
  assert.deepEqual(await pedir('/metrics/csv', { token }), { status: 404, body: { error: 'no encontrado' } });
  const otra = await abrirConMetricas(t, { usuario: SIN_METRICAS });
  assert.equal((await otra.pedir('/metrics', { token: otra.token })).status, 403);
});
