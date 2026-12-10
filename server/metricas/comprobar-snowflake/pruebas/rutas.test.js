import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaComprobarSnowflake } from '../rutas.js';

test('dentro de la VPN del cliente: ok', async (t) => {
  assert.deepEqual(await pedir(await servirRuta(t, rutaComprobarSnowflake(async () => true)), 'GET'), { status: 200, body: { ok: true } });
});

test('fuera de la VPN: 503 con su code, para que la web lo explique', async (t) => {
  assert.deepEqual(await pedir(await servirRuta(t, rutaComprobarSnowflake(async () => false)), 'GET'), { status: 503, body: { error: 'Sin conexión a la VPN del cliente: Snowflake solo responde dentro de su red. Conéctate a la VPN y vuelve a actualizar.', code: 'vpn' } });
});
