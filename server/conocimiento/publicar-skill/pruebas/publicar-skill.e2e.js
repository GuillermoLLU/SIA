import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, HUELLA_SGA, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';
import { MD } from './constantes.js';

test('POST /api/skills/publish publica en un proyecto por su huella y la baja a este equipo', E2E, async (t) => {
  const { pedir, token, salida } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  assert.deepEqual(await pedir('/skills/publish', { token, metodo: 'POST', cuerpo: { id: 'nueva', files: [MD], scope: HUELLA_SGA } }), { status: 200, body: { ok: true, id: 'nueva', files: 1 } });
  const { body } = await pedir('/skills/nueva', { token });
  assert.deepEqual([body.label, body.scope, body.files], ['Nueva', HUELLA_SGA, [MD]]);
  await esperarA(() => /sincronizadas: 3 skills/.test(salida()));
});
