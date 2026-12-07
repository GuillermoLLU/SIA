import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaMirarLosJira } from '../rutas.js';

test('mira los Jira ahora, espera a verlos y dice cuándo', async (t) => {
  const mirar = t.mock.fn(async () => ({ estados: new Map(), mirado: '2026-11-17T10:30:00.000Z' }));
  const url = await servirComo(t, rutaMirarLosJira(mirar));
  assert.deepEqual([await pedir(url, 'POST'), mirar.mock.callCount()], [{ status: 200, body: { checkedAt: '2026-11-17T10:30:00.000Z' } }, 1]);
});
