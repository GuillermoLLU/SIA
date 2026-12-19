import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';

test('quitar una relación de Remedy deja las notas [ACT] en las dos y da la relación que falta quitar allí', E2E, async (t) => {
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues: [issue('INC4', { related: 'INC5' }), issue('INC5')], plataforma: { cogidas: [{ issue_id: 'INC5', user_id: ANA.id, user_name: ANA.name }] } });
  const quitada = await pedir('/issues/INC5/links', { token, metodo: 'DELETE', cuerpo: { child: 'INC5' } });
  assert.deepEqual([quitada.status, quitada.body.remedy, quitada.body.family.parent.id], [200, { parent: 'INC4', child: 'INC5' }, 'INC4']);
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion === 'platform_add_issue_note').map(({ argumentos }) => [argumentos.p_issue, argumentos.p_tag]), [['INC5', 'ACT'], ['INC4', 'ACT']]);
});
