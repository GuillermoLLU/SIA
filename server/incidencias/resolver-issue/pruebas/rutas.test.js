import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { borradoresEn, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { rutaResolverIssue } from '../rutas.js';
import { COMPLETO, METODO } from './constantes.js';

test('se resuelve, aún sin enviar nada a Remedy: se apunta en la base la categoría confirmada y el borrador deja de hacer falta', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES (?, 'INC1', 'ayer')").run(ANA.id);
  borradores.prepare("INSERT INTO resolve_draft_images (user_id, issue_id, n, name, data) VALUES (?, 'INC1', 1, 'a', CAST('x' AS BLOB))").run(ANA.id);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES ('otra', 'INC1', 'ayer')").run();
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] });
  const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })]), platform, borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), { status: 200, body: { ok: true, sent: false } });
  assert.deepEqual([borradores.prepare('SELECT user_id FROM resolve_drafts').all().map(({ user_id }) => user_id), borradores.prepare('SELECT COUNT(*) AS n FROM resolve_draft_images').get().n], [['otra'], 0]);
  assert.deepEqual(platform.llamadas.at(-1), ['jwt-de-ana', 'platform_close_issue', { p_issue: 'INC1', p_category: 'BUG DEL SISTEMA' }]);
});

test('si la base no apunta la categoría de cierre, no se resuelve y el borrador se queda', async (t) => {
  const borradores = borradoresEn(t);
  borradores.prepare("INSERT INTO resolve_drafts (user_id, issue_id, at) VALUES (?, 'INC1', 'ayer')").run(ANA.id);
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [], platform_close_issue: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) });
  const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })]), platform, borradores }));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), { status: 503, body: { error: 'Sin conexión.' } });
  assert.equal(borradores.prepare('SELECT COUNT(*) AS n FROM resolve_drafts').get().n, 1);
});

test('sin BBDD de borradores también se resuelve', async (t) => {
  const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })]), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores: null }));
  assert.deepEqual(await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), { status: 200, body: { ok: true, sent: false } });
});

for (const [caso, ruta, issues, cuerpo, respuesta] of [
  ['una que no es una issue', 'x', [], COMPLETO, { status: 404, body: { error: 'No existe.' } }],
  ['la de otra persona, aunque lo enviado no valga', 'INC1', [issue('INC1')], null, { status: 403, body: { error: 'Solo puedes resolver tus incidencias.' } }],
  ['una ya cerrada', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', status: 'CLOSED', worklog: METODO })], COMPLETO, { status: 409, body: { error: 'Esta incidencia ya está resuelta o cerrada.' } }],
  ['un borrador que no vale', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { step: 9 }, { status: 400, body: { error: 'El borrador no es válido.' } }],
  ['sin las notas del método', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ' })], COMPLETO, { status: 409, body: { error: 'Para escribir la nota de cierre faltan las notas: Situación inicial, Recurrencia, Antecedentes, Análisis, Diagnóstico.' } }],
  ['sin lo que se hará para que no se repita', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { ...COMPLETO, prevent: ' ' }, { status: 400, body: { error: 'Falta: ¿Qué se hará para que no se repita?' } }],
  ['sin la categoría de cierre', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { ...COMPLETO, category: '' }, { status: 400, body: { error: 'Falta: Categoría de cierre' } }],
  ['con una categoría que no está en la lista', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { ...COMPLETO, category: 'otra' }, { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } }],
  ['con una categoría de petición en una incidencia', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO, service: 'USER_SERVICE_RESTORATION' })], { ...COMPLETO, category: 'USUARIOS' }, { status: 400, body: { error: 'Esa categoría no está en la lista de este ticket.' } }],
  ['NO ANALIZADA sin decir por qué', 'INC1', [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO })], { ...COMPLETO, category: 'NO ANALIZADA' }, { status: 400, body: { error: 'Falta: Por qué no se analizó' } }],
  ['un cuerpo que no es JSON', 'INC1', [issue('INC1')], '{', { status: 400, body: { error: 'Lo enviado no es JSON válido.' } }],
]) {
  test(`${caso} no se resuelve`, async (t) => {
    const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores: null }));
    assert.deepEqual(await pedir(`${url}/${ruta}/resolve`, 'POST', cuerpo === null ? 'null' : cuerpo), respuesta);
  });
}

test('con las notas del método escritas en SIA, se resuelve', async (t) => {
  const platform = plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS', 'DIAGNOSTICO'].map((tag) => ({ ...DEL_EQUIPO, tag })) });
  const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, [issue('INC1', { assignee: 'ANA LOPEZ' })]), platform, borradores: null }));
  assert.deepEqual([await pedir(`${url}/INC1/resolve`, 'POST', COMPLETO), platform.llamadas.map((llamada) => llamada.slice(1)).slice(-2)], [{ status: 200, body: { ok: true, sent: false } }, [['platform_issue_notes', { p_issue: 'INC1' }], ['platform_close_issue', { p_issue: 'INC1', p_category: 'BUG DEL SISTEMA' }]]]);
});

test('una petición se resuelve con una categoría de petición, y NO ANALIZADA, diciendo por qué', async (t) => {
  const issues = [issue('INC1', { assignee: 'ANA LOPEZ', worklog: METODO, service: 'USER_SERVICE_REQUEST' }), issue('INC2', { assignee: 'ANA LOPEZ', worklog: METODO })];
  const url = await servirComo(t, rutaResolverIssue({ foto: fotoCon(t, issues), platform: plataformaFalsa({ platform_issue_claims: [], platform_issue_notes: [] }), borradores: null }));
  assert.deepEqual([await pedir(`${url}/INC1/resolve`, 'POST', { ...COMPLETO, category: 'TAREA PROGRAMADA' }), await pedir(`${url}/INC2/resolve`, 'POST', { ...COMPLETO, category: 'NO ANALIZADA', unanalyzed: 'sin-trazas' })], [{ status: 200, body: { ok: true, sent: false } }, { status: 200, body: { ok: true, sent: false } }]);
});
