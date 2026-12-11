import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir, servir } from '../../../shared/pruebas/ayudantes.js';
import { rutaProbarRemedy } from '../rutas.js';

test('con Remedy, quién entra y dónde', async (t) => {
  const url = await servir(t, rutaProbarRemedy({ check: async () => ({ ok: true, user: 'escritura', url: 'http://127.0.0.1:8008' }) }));
  assert.deepEqual(await pedir(url, 'POST'), { status: 200, body: { ok: true, user: 'escritura', url: 'http://127.0.0.1:8008' } });
});

test('si no entra, su motivo con su estado; sin estado, 503', async (t) => {
  const sinPermiso = await servir(t, rutaProbarRemedy({ check: async () => { throw Object.assign(new Error('Usuario o contraseña de Remedy incorrectos.'), { status: 401 }); } }));
  const caido = await servir(t, rutaProbarRemedy({ check: async () => { throw new Error('No se llega a Remedy.'); } }));
  assert.deepEqual([await pedir(sinPermiso, 'POST'), await pedir(caido, 'POST')], [
    { status: 401, body: { error: 'Usuario o contraseña de Remedy incorrectos.' } },
    { status: 503, body: { error: 'No se llega a Remedy.' } },
  ]);
});
