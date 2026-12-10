import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';
import { snowflakeFalso } from './ayudantes.js';
import { servirCon } from './ayudantes.js';

test('sin cuerpo: actualiza desde Snowflake y devuelve meta, cuentas y lo de Jira', async (t) => {
  const { status, body } = await pedir(await servirCon(t, snowflakeFalso([INCIDENCIA])), 'POST');
  assert.deepEqual([status, body.counts, body.meta.rows, body.jira], [200, { inserted: 1, updated: 0, unchanged: 0, kept: 0 }, 1, { at: null, tickets: 0, message: '' }]);
});

test('con { from, to } y la base vacía: la primera carga de ese periodo', async (t) => {
  const snowflake = snowflakeFalso([INCIDENCIA]);
  assert.equal((await pedir(await servirCon(t, snowflake), 'POST', { from: '2026-03-01', to: '2026-03-31' })).status, 200);
  assert.deepEqual(snowflake.pedidas, [['2026-03-01 00:00:00.000', '2026-04-01 00:00:00.000']]);
});

test('un periodo que no vale: 400 con el motivo', async (t) => {
  assert.deepEqual(await pedir(await servirCon(t, snowflakeFalso()), 'POST', { from: '2026-03-31', to: '2026-03-01' }), { status: 400, body: { error: 'Periodo no válido: desde y hasta, con fecha AAAA-MM-DD, y desde no posterior a hasta.' } });
});

test('un cuerpo que no es JSON: 400', async (t) => {
  assert.deepEqual(await pedir(await servirCon(t, snowflakeFalso()), 'POST', '{roto'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('Snowflake sin configurar, 400; sin respuesta, 503 con su explicación', async (t) => {
  const fallo = (estado, mensaje) => snowflakeFalso([Object.assign(new Error(mensaje), { status: estado })]);
  assert.deepEqual(await pedir(await servirCon(t, fallo(400, 'Configura tu usuario')), 'POST'), { status: 400, body: { error: 'Configura tu usuario' } });
  assert.deepEqual(await pedir(await servirCon(t, fallo(503, 'No se llega a Snowflake')), 'POST'), { status: 503, body: { error: 'No se llega a Snowflake' } });
});
