import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('sin Remedy no se relaciona ni se deja nota', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2')], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/recurrence', { token, metodo: 'POST', cuerpo: { to: ['INC2'] } }), {
    status: 409, body: { error: 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' },
  });
  assert.equal(llamadas().some(({ funcion }) => funcion === 'platform_add_issue_note'), false);
});
