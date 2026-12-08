import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('ver la categorización sin Remedy configurado dice que se configure', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')] });
  assert.deepEqual(await pedir('/issues/INC1/categorization', { token }), { status: 409, body: { error: 'La categorización se elige del catálogo de Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' } });
});
