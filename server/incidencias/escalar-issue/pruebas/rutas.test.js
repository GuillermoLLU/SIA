import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaEscalarIssue } from '../rutas.js';
import { ESCALADO, HASTA_EL_ANALISIS } from './constantes.js';

test('se escala, aún sin enviar nada a Remedy, y el borrador deja de hacer falta', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO escalate_drafts (user_id, issue_id, at, fields) VALUES (?, 'INC1', 'ayer', '{}'), ('otra', 'INC1', 'ayer', '{}')").run(ANA.id);
  const url = await servirComo(t, rutaEscalarIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS })]), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/escalate`, 'POST', ESCALADO), { status: 200, body: { ok: true, sent: false } });
  assert.deepEqual(borradores.prepare('SELECT user_id FROM escalate_drafts').all().map(({ user_id }) => user_id), ['otra']);
});

test('sin BBDD de borradores también se escala', async (t) => {
  const url = await servirComo(t, rutaEscalarIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS })]), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores: null }));
  assert.deepEqual(await pedir(`${url}/INC1/escalate`, 'POST', ESCALADO), { status: 200, body: { ok: true, sent: false } });
});

for (const [caso, ruta, issues, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', [], ESCALADO, { status: 404, body: { error: 'No existe.' } }],
  ['la de otra persona, aunque lo enviado no valga', 'INC1', [issue('INC1')], 'null', { status: 403, body: { error: 'Solo puedes escalar tus incidencias.' } }],
  ['una pendiente de un tercero', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'PENDING', worklog: HASTA_EL_ANALISIS })], ESCALADO, { status: 409, body: { error: 'Esta issue ya espera a un tercero o está cerrada.' } }],
  ['un borrador que no vale', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS })], { mode: 'x' }, { status: 400, body: { error: 'El borrador no es válido.' } }],
  ['sin a qué equipo', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: HASTA_EL_ANALISIS })], { reason: 'x' }, { status: 400, body: { error: 'Falta: a qué equipo se escala.' } }],
  ['un cuerpo que no es JSON', 'INC1', [issue('INC1')], '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso}: no se escala`, async (t) => {
    const url = await servirComo(t, rutaEscalarIssue({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_notes: [], platform_issue_claims: [] }), borradores: null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/escalate`, 'POST', cuerpo), respuesta);
  });
}

test('las notas de recurrencia y antecedentes guardadas en SIA cuentan para escalar', async (t) => {
  const url = await servirComo(t, rutaEscalarIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: [HASTA_EL_ANALISIS[0], HASTA_EL_ANALISIS[3]] })]), platform: plataformaFalsa({ platform_issue_notes: [{ tag: 'RECURRENCIA', body: 'Grupo de INC2', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:00:00.000Z' }, { tag: 'ANTECEDENTES', body: 'Sin antecedentes.', visibility: 'internal', author_name: 'Ana López', created_at: '2026-10-28T11:01:00.000Z' }], platform_issue_claims: [] }), borradores: null }));
  assert.deepEqual(await pedir(`${url}/INC1/escalate`, 'POST', ESCALADO), { status: 200, body: { ok: true, sent: false } });
});
