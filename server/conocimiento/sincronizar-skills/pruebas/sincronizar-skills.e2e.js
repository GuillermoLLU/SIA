import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { BASE_CON_SKILLS, QUIEN_PRUEBA_SKILLS } from '../../compartido/pruebas/constantes.js';

test('al entrar, las skills de la base que ve quien entra se bajan a este equipo', E2E, async (t) => {
  const { salida } = await abrirBridge(t, QUIEN_PRUEBA_SKILLS, { base: BASE_CON_SKILLS });
  await esperarA(() => salida().includes('skills de «Base SIA» sincronizadas: 2 skills'));
  assert.doesNotMatch(salida(), /falló/);
});
