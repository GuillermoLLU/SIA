import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, comoNotasDeSia, enRemedyFalso, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA } from '../../compartido/pruebas/constantes.js';
import { rutaResolverIssue } from '../rutas.js';
import { COMPLETO, METODO } from './constantes.js';

// sin Remedy (con el CSV): lo hecho se queda en SIA
const piezas = (t, issues, borradores = null, notas = []) => {
  const foto = fotoCon(t, issues);
  return { foto, platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: notas }), borradores, enRemedy: enRemedyFalso(foto, null).enRemedy, visto: { estados: new Map() }, ahora: () => new Date('2026-10-28T12:00:00') };
};
const RESUELTA = { status: 200, body: { ok: true, sent: true, note: true, resolved: false } };

test('se resuelve con sus notas y el borrador deja de hacer falta', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES (?, 'INC1', 'ayer')").run(ANA.id);
  borradores.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, data) VALUES (?, 'INC1', 1, 'a', CAST('x' AS BLOB))").run(ANA.id);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES ('otra', 'INC1', 'ayer')").run();
  const url = await servirComo(t, rutaResolverIssue(piezas(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], borradores)));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), RESUELTA);
  assert.deepEqual([borradores.prepare('SELECT user_id FROM resolve_drafts').all().map(({ user_id }) => user_id), borradores.prepare('SELECT COUNT(*) AS n FROM resolve_draft_images').get().n], [['otra'], 0]);
});

test('sin BBDD de borradores también se resuelve', async (t) => {
  const url = await servirComo(t, rutaResolverIssue(piezas(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })])));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), RESUELTA);
});

for (const [caso, ruta, issues, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', [], COMPLETO, { status: 404, body: { error: 'No existe.' } }],
  ['la de otra persona, aunque lo enviado no valga', 'INC1', [issue('INC1')], null, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['una ya cerrada', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'CLOSED', worklog: METODO })], COMPLETO, { status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }],
  ['un borrador que no vale', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { step: 9 }, { status: 400, body: { error: 'El borrador no es válido.' } }],
  ['sin las notas del método', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], COMPLETO, { status: 409, body: { error: 'Para escribir la nota de cierre faltan en Remedy: Situación inicial, Recurrencia, Antecedentes, Análisis, Diagnóstico.' } }],
  ['sin lo que se hará para que no se repita', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { ...COMPLETO, prevent: ' ' }, { status: 400, body: { error: 'Falta: ¿Qué se hará para que no se repita?' } }],
  ['un cuerpo que no es JSON', 'INC1', [issue('INC1')], '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso} no se resuelve`, async (t) => {
    const url = await servirComo(t, rutaResolverIssue(piezas(t, issues)));
    assert.deepEqual(await pedir(`${url}/${ruta}/resolve`, 'POST', cuerpo === null ? 'null' : cuerpo), respuesta);
  });
}

test('con las notas del método escritas en SIA, también se resuelve', async (t) => {
  const url = await servirComo(t, rutaResolverIssue(piezas(t, [issue('INC1', { assignee: 'ANA LOPEZ' })], null, comoNotasDeSia(METODO))));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), RESUELTA);
});
