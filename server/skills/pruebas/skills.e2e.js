import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../shared/pruebas/constantes.js';
import { BASE_CON_SKILLS, EN_LA_PALETA, QUIEN_LLEVA_SKILLS } from './constantes.js';

test('las skills de la base se bajan a este equipo y salen en la paleta: las comunes y las de los proyectos propios', E2E, async (t) => {
  const { pedir, token } = await abrirBridge(t, QUIEN_LLEVA_SKILLS, { base: BASE_CON_SKILLS });
  assert.deepEqual(await pedir('/skills/refresh', { token, metodo: 'POST' }), { status: 200, body: { ok: true, skills: EN_LA_PALETA } });
});
