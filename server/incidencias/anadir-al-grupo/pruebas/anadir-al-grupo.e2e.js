import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { FOTO } from './constantes.js';

test('añadir al grupo cuelga las marcadas de la padre y la familia sale con ellas desde cualquiera', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: FOTO });
  const anadidas = await pedir('/issues/INC1/recurrence/add', { token, metodo: 'POST', cuerpo: { children: ['INC3', 'INC4'] } });
  const desdeOtra = await pedir('/issues/INC4', { token });
  assert.deepEqual([anadidas.status, anadidas.body.parent, desdeOtra.body.family.parent.id, desdeOtra.body.family.children.map(({ id }) => id)], [200, 'INC2', 'INC2', ['INC1', 'INC3', 'INC4']]);
});
