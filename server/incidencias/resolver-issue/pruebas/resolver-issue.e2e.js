import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { COMPLETO, DEL_EQUIPO, METODO } from './constantes.js';

test('confirmar Resolver con todo escrito y la categoría de cierre: se da por resuelta, aún sin enviar nada a Remedy; sin la categoría, no', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { worklog: METODO })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: { ...COMPLETO, category: '' } }), { status: 400, body: { error: 'Falta: Categoría de cierre' } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: COMPLETO }), { status: 200, body: { ok: true, sent: false } });
});

test('con las notas del método escritas en SIA se resuelve; si son privadas, no', E2E, async (t) => {
  const notas = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((tag) => ({ ...DEL_EQUIPO, issue_id: 'INC1', tag }));
  const privadas = notas.map((nota) => ({ ...nota, issue_id: 'INC2', visibility: 'private' }));
  const cogidas = ['INC1', 'INC2'].map((issue_id) => ({ issue_id, user_id: ANA.id }));
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2')], plataforma: { cogidas, notas: [...notas, ...privadas] } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: COMPLETO }), { status: 200, body: { ok: true, sent: false } });
  assert.equal((await pedir('/issues/INC2/resolve', { token, metodo: 'POST', cuerpo: COMPLETO })).status, 409);
});
