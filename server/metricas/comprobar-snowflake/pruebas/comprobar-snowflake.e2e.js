import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConMetricas } from '../../compartido/pruebas/ayudantes-e2e.js';

test('dentro de la VPN del cliente se puede actualizar; fuera, 503 con su code', E2E, async (t) => {
  const dentro = await abrirConMetricas(t);
  assert.deepEqual(await dentro.pedir('/metrics/ready', { token: dentro.token }), { status: 200, body: { ok: true } });
  const fuera = await abrirConMetricas(t, { vpn: 'fuera' });
  const { status, body } = await fuera.pedir('/metrics/ready', { token: fuera.token });
  assert.deepEqual([status, body.code], [503, 'vpn']);
});
