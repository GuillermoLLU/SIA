import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('el catálogo de la paleta trae la ficha de cada skill bajada', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  const { body } = await pedir('/skills/refresh', { token, metodo: 'POST' });
  assert.deepEqual(body.skills.map(({ id, label, description, category }) => [id, label, description, category]).sort(), [['faq', 'FAQ', '', ''], ['jira', 'Jira', '', '']]);
});
