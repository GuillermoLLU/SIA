import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';
import { filaDeRemedy } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';

test('actualiza desde Snowflake: guarda lo nuevo, calcula el informe y dice por qué no ha medido Jira', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t, { filas: [filaDeRemedy({ ...INCIDENCIA, VENDORTICKETNUMBER: 'TEC: SGA-1' })] });
  const { status, body } = await pedir('/metrics/update', { token, metodo: 'POST', cuerpo: { from: '2026-02-01', to: '2026-02-28' } });
  assert.deepEqual([status, body.counts, body.meta.rows, body.jira.message], [200, { inserted: 1, updated: 0, unchanged: 0, kept: 0 }, 1, 'Configura Jira en ⚙️ Credenciales → Jira para medir THesc, Tesc y Tesc-r.']);
});

test('sin usuario de Snowflake: 400 con lo que hay que hacer', E2E, async (t) => {
  const { pedir, token } = await abrirConMetricas(t, { snowflake: {} });
  assert.deepEqual(await pedir('/metrics/update', { token, metodo: 'POST' }), { status: 400, body: { error: 'Configura tu usuario de Snowflake en Configuración → Snowflake.' } });
});
