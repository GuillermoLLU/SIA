import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('sin Remedy no se relacionan los antecedentes', E2E, async (t) => {
  const notas = [{ issue_id: 'INC1', tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-10-03T10:00:00Z', edited_at: null }];
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }], notas } });
  assert.deepEqual(await pedir('/issues/INC1/background', { token, metodo: 'POST', cuerpo: { to: ['INC2'], days: 90 } }), {
    status: 409, body: { error: 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' },
  });
});
