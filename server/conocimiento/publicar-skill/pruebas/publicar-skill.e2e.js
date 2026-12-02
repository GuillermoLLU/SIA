import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { MD, TOKEN_SGA, VISIBILIDAD_NO_VALIDA } from './constantes.js';

test('POST /api/skills/publish publica en un proyecto por su huella y la deja en el catálogo y en la paleta; el token del proyecto no vale', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  assert.deepEqual(await pedir('/skills/publish', { token, metodo: 'POST', cuerpo: { id: 'nueva', files: [MD], scope: HUELLA_SGA } }), { status: 200, body: { ok: true, id: 'nueva', files: 1 } });
  const { body } = await pedir('/skills/nueva', { token });
  assert.deepEqual([body.label, body.scope, body.files], ['Nueva', HUELLA_SGA, [MD]]);
  assert.equal((await pedir('/skills/refresh', { token, metodo: 'POST' })).body.skills.some(({ id }) => id === 'nueva'), true);
  assert.deepEqual(await pedir('/skills/publish', { token, metodo: 'POST', cuerpo: { id: 'otra', files: [MD], scope: TOKEN_SGA } }), { status: 400, body: { error: VISIBILIDAD_NO_VALIDA } });
});
