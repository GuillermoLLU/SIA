import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { COMPLETO, METODO } from './constantes.js';

test('confirmar Resolver con todo escrito: sin Remedy, se resuelve con sus notas en SIA', E2E, async (t) => {
  const issues = [issue('INC1', { worklog: METODO })];
  const { pedir, token, llamadas } = await abrirConIncidencias(t, { issues, plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: { ...COMPLETO, message: 'Hola, ya está.' } }), { status: 200, body: { ok: true, sent: true, note: true, resolved: false } });
  assert.deepEqual(llamadas().filter(({ funcion }) => funcion === 'platform_add_issue_note').map(({ argumentos }) => [argumentos.p_tag, argumentos.p_visibility, argumentos.p_body]), [['RESOLUCION', 'internal', 'Se relanza'], [null, 'public', 'Hola, ya está.']]);
});
