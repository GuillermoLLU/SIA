import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as dormir } from 'node:timers/promises';
import { abrirBridge } from './ayudantes-e2e.js';
import { fila } from './ayudantes.js';
import { E2E, SONDEO_MS } from './constantes.js';

test('cancelar mientras Snowflake aún conecta: se corta al momento y la siguiente actualización trae los datos', E2E, async (t) => {
  const { pedir, url } = await abrirBridge(t, { esperas: [30000], filas: [fila({ INCIDENTNUMBER: 'INC000000000001', REPORTEDDATE: '2026-02-01 10:00:00.000', LASTMODIFIEDDATE: '2026-02-01 12:00:00.000' })] });
  const pagina = await fetch(url);
  assert.match(pagina.headers.get('content-type'), /^text\/html/);
  assert.match(await pagina.text(), /<title>SIA<\/title>/);

  const corriendo = pedir('/metrics/update', { metodo: 'POST' });
  while ((await pedir('/metrics/progress')).body.progress?.phase !== 'connect') await dormir(SONDEO_MS);

  const inicio = Date.now();
  assert.deepEqual(await pedir('/metrics/cancel', { metodo: 'POST' }), { status: 200, body: { cancelled: true } });
  const cancelada = await corriendo;
  assert.ok(Date.now() - inicio < 5000, `la cancelación tardó ${Date.now() - inicio} ms`);
  assert.equal(cancelada.status, 409);
  assert.equal(cancelada.body.error, 'Cancelado: no ha entrado nada nuevo.');

  const otra = await pedir('/metrics/update', { metodo: 'POST' });
  assert.equal(otra.status, 200);
  assert.deepEqual(otra.body.counts, { inserted: 1, updated: 0, unchanged: 0, kept: 0 });
  assert.equal((await pedir('/metrics/progress')).body.progress, null);
});
