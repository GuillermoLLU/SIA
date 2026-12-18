import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { abrirConIncidencias } from '../../compartido/pruebas/ayudantes-e2e.js';
import { ANA, DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { COMPLETO, METODO } from './constantes.js';

test('confirmar Resolver con todo escrito y la categoría de cierre: se da por resuelta, aún sin enviar nada a Remedy, y la base apunta la categoría confirmada, que trae la issue; sin la categoría, no', E2E, async (t) => {
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { worklog: METODO })], plataforma: { cogidas: [{ issue_id: 'INC1', user_id: ANA.id }] } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: { ...COMPLETO, category: '' } }), { status: 400, body: { error: 'Falta: Categoría de cierre' } });
  assert.equal((await pedir('/issues/INC1', { token })).body.issue.closing, null);
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: COMPLETO }), { status: 200, body: { ok: true, sent: false } });
  assert.equal((await pedir('/issues/INC1', { token })).body.issue.closing.category, COMPLETO.category);
});

test('con las notas del método escritas en SIA se resuelve; si son privadas, no', E2E, async (t) => {
  const notas = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((tag) => ({ ...DEL_EQUIPO, issue_id: 'INC1', tag }));
  const privadas = notas.map((nota) => ({ ...nota, issue_id: 'INC2', visibility: 'private' }));
  const cogidas = ['INC1', 'INC2'].map((issue_id) => ({ issue_id, user_id: ANA.id }));
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1'), issue('INC2')], plataforma: { cogidas, notas: [...notas, ...privadas] } });
  assert.deepEqual(await pedir('/issues/INC1/resolve', { token, metodo: 'POST', cuerpo: COMPLETO }), { status: 200, body: { ok: true, sent: false } });
  assert.equal((await pedir('/issues/INC2/resolve', { token, metodo: 'POST', cuerpo: COMPLETO })).status, 409);
});

test('NO ANALIZADA solo se resuelve diciendo por qué; una petición, solo con una categoría de petición', E2E, async (t) => {
  const cogidas = ['INC1', 'INC2'].map((issue_id) => ({ issue_id, user_id: ANA.id }));
  const { pedir, token } = await abrirConIncidencias(t, { issues: [issue('INC1', { worklog: METODO }), issue('INC2', { worklog: METODO, service: 'USER_SERVICE_REQUEST' })], plataforma: { cogidas } });
  const resolver = (id, cuerpo) => pedir(`/issues/${id}/resolve`, { token, metodo: 'POST', cuerpo: { ...COMPLETO, ...cuerpo } });
  assert.deepEqual(await resolver('INC1', { category: 'NO ANALIZADA' }), { status: 400, body: { error: 'Falta: Por qué no se analizó' } });
  assert.deepEqual(await resolver('INC2', { category: 'BBDD' }), { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } });
  assert.deepEqual([await resolver('INC1', { category: 'NO ANALIZADA', unanalyzed: 'sin-logs' }), await resolver('INC2', { category: 'USUARIOS' })], [{ status: 200, body: { ok: true, sent: false } }, { status: 200, body: { ok: true, sent: false } }]);
});
