import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('categorizar sin Remedy configurado dice que se configure; la de otra persona, que no es suya', E2E, async (t) => {
  const cuerpo = { title: 'Fallo', product: ['A', '', '', ''], operational: [''] };
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { assignee: 'Ana López' }), issue('INC2', { assignee: 'Luis Pérez' })] });
  assert.deepEqual([await pedir('/issues/INC1/categorization', { token, metodo: 'PUT', cuerpo }), await pedir('/issues/INC2/categorization', { token, metodo: 'PUT', cuerpo })], [
    { status: 409, body: { error: 'La categorización se guarda en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' } },
    { status: 403, body: { error: 'Solo puedes categorizar tus incidencias.' } },
  ]);
});
