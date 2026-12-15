import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { QUIEN_RECIBE } from '../../compartido/pruebas/constantes.js';

test('vincular una issue a un grupo la deja como hija de la padre y la familia se ve desde la padre', E2E, async (t) => {
  const issues = [issue('INC1', { module: 'EWMS' }), issue('INC2', { module: 'EWMS', related: 'INC3' }), issue('INC3', { module: 'EWMS' })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues });
  const vinculada = await pedir('/issues/INC1/recurrence/join', { token, metodo: 'POST', cuerpo: { parent: 'INC2' } });
  const desdeLaPadre = await pedir('/issues/INC2', { token });
  assert.deepEqual([vinculada.status, vinculada.body.holder, desdeLaPadre.body.family.children.map(({ id, source }) => [id, source])], [200, QUIEN_RECIBE, [['INC3', 'remedy'], ['INC1', 'sia']]]);
  assert.equal(llamadas().find(({ funcion }) => funcion === 'platform_join_recurrence').argumentos.p_background, 'Sin antecedentes.');
});
