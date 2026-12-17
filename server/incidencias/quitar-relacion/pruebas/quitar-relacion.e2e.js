import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';

test('quitar una relación hecha en SIA deja a las dos sin familia', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC4'), issue('INC5')], plataforma: { enlaces: [{ parent_id: 'INC4', child_id: 'INC5' }] } });
  const quitada = await pedir('/issues/INC5/links', { token, metodo: 'DELETE', cuerpo: { child: 'INC5' } });
  const desdeLaPadre = await pedir('/issues/INC4', { token });
  assert.deepEqual([quitada, desdeLaPadre.body.family], [{ status: 200, body: { family: null, remedy: false } }, null]);
  assert.deepEqual(llamadas().find(({ funcion }) => funcion === 'platform_unlink_issues').argumentos, { p_issue: 'INC5', p_child: 'INC5' });
});

test('quitar una relación que viene de Remedy la anula en SIA: las dos se quedan sin familia', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC4', { related: 'INC5' }), issue('INC5')] });
  const quitada = await pedir('/issues/INC5/links', { token, metodo: 'DELETE', cuerpo: { child: 'INC5' } });
  const desdeLaPadre = await pedir('/issues/INC4', { token });
  assert.deepEqual([quitada, desdeLaPadre.body.family, llamadas().find(({ funcion }) => funcion === 'platform_cut_remedy_link').argumentos], [{ status: 200, body: { family: null, remedy: true } }, null, { p_issue: 'INC5', p_parent: 'INC4', p_child: 'INC5' }]);
});
