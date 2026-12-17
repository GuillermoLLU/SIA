import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { conCopilotFalso, traduccionesPedidas } from './ayudantes-e2e.js';

test('la nota de apertura de una incidencia de la foto sale traducida por Copilot, que solo se lanza la primera vez', E2E, async (t) => {
  const { pedir, token, casa } = await abrirConIncidencias(t, { issues: [issue('INC4', { notes: 'Le PDA ne marche pas.' })], entorno: conCopilotFalso });
  const primera = await pedir('/issues/INC4/translation', { token });
  const segunda = await pedir('/issues/INC4/translation', { token });
  assert.deepEqual([primera, segunda, traduccionesPedidas(casa())], [{ status: 200, body: { text: 'Traducido: Le PDA ne marche pas.', translated: true } }, { status: 200, body: { text: 'Traducido: Le PDA ne marche pas.', translated: true } }, ['Le PDA ne marche pas.']]);
});
