import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { COGIDAS, FOTO } from './constantes.js';

test('añadir al grupo pasa las marcadas a quien tiene la padre, les deja sus notas y da las relaciones que faltan en Remedy', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: FOTO, plataforma: { cogidas: COGIDAS } });
  const anadidas = await pedir('/issues/INC1/recurrence/add', { token, metodo: 'POST', cuerpo: { children: ['INC3', 'INC4'] } });
  assert.deepEqual([anadidas.status, anadidas.body.parent, anadidas.body.remedy], [200, 'INC2', [{ parent: 'INC2', child: 'INC3' }, { parent: 'INC2', child: 'INC4' }]]);
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion === 'platform_transfer_issue').map(({ argumentos }) => [argumentos.p_issue, argumentos.p_to]), [['INC3', 'luis'], ['INC4', 'luis']]);
});
