import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comprobarTicket, conN3, marcarN3, vincular } from '../escalados.js';
import { issue, jiraFalso, lecturaFalsa, plataformaFalsa } from './ayudantes.js';
import { NOTA_NUEVA } from './constantes.js';

const VIVO = { key: 'ERA-1', status: 'En curso', done: false, resolved: '' };
const QUIEN = { accessToken: 'jwt' };
// lo que escribe en Remedy, apuntado; fallos: { cambiar, anotar } (un Error) o cambiar: false (sin Remedy)
const enRemedyFalso = ({ cambiar = true, anotar = true } = {}) => {
  const hechas = [];
  const hacer = (que, respuesta) => async (id, valores) => {
    if (respuesta instanceof Error) throw respuesta;
    hechas.push([que, id, valores]);
    return respuesta;
  };
  return { hechas, cambiar: hacer('cambiar', cambiar), anotar: hacer('anotar', anotar) };
};
const piezas = ({ jira = jiraFalso({ tickets: { 'ERA-1': VIVO } }), enRemedy = enRemedyFalso(), comenta = true } = {}) => ({
  platform: plataformaFalsa({ platform_add_issue_note: NOTA_NUEVA }), enRemedy, jira, jiraComenta: () => comenta,
});

test('comprobarTicket: un Jira vivo pasa; sin Jira, que no existe o en estado final, 409', async () => {
  await comprobarTicket({ jira: jiraFalso({ tickets: { 'ERA-1': VIVO } }) }, { key: 'ERA-1', jira: true });
  const rechazo = (jira, clave, texto) => assert.rejects(comprobarTicket({ jira }, { key: clave, jira: true }), (e) => e.status === 409 && texto.test(e.message));
  await rechazo(jiraFalso({ listo: false }), 'ERA-1', /comprobar en Jira que el escalado sigue vivo/);
  await rechazo(jiraFalso(), 'ERA-9', /^ERA-9 no existe en Jira \(o no se puede ver\): no se vincula\.$/);
  await rechazo(jiraFalso({ tickets: { 'ERA-1': { ...VIVO, done: true, status: 'Cerrado' } } }), 'ERA-1', /^ERA-1 está en un estado final \(Cerrado\)/);
});

test('comprobarTicket: una incidencia de Remedy, que exista y no esté acabada', async () => {
  const lectura = lecturaFalsa({ incidencias: [issue('INC000000000001'), issue('INC000000000002', { status: 'CLOSED' })] });
  await comprobarTicket({ lectura }, { key: 'INC000000000001', jira: false });
  await assert.rejects(comprobarTicket({ lectura }, { key: 'INC000000000002', jira: false }), (e) => e.status === 409 && /estado final \(Cerrada\)/.test(e.message));
  await assert.rejects(comprobarTicket({ lectura }, { key: 'INC000000000009', jira: false }), (e) => e.status === 409 && e.message === 'INC000000000009 no existe en Remedy: no se vincula.');
});

test('vincular: en Remedy el número y Pendiente, la nota [ACTUALIZAR ESCALADO], la carta al centro y el comentario en Jira', async () => {
  const p = piezas();
  const i = issue('INC1', { notes: 'Buenos días, la PDA no va', vendorTicket: 'antes' });
  assert.deepEqual(await vincular(p, QUIEN, i, { key: 'ERA-1', jira: true }, { nota: 'Nota', comentario: 'Comentario' }),
    { ok: true, key: 'ERA-1', vendor: 'ERA-1; antes', jira: 'commented', notified: true });
  assert.deepEqual(p.enRemedy.hechas[0], ['cambiar', 'INC1', { 'Vendor Ticket Number': 'ERA-1; antes', Status: 'Pending', Status_Reason: 'Third Party Vendor Action Reqd' }]);
  assert.deepEqual(p.platform.llamadas.map(([, , a]) => [a.p_tag, a.p_visibility]), [['ACTUALIZAR ESCALADO', 'internal'], [null, 'public']]);
  assert.equal(p.platform.llamadas[0][2].p_body, 'Nota');
  assert.match(p.platform.llamadas[1][2].p_body, /^Hola,\n\nLa incidencia INC1 es el mismo problema .*\(referencia ERA-1\)/);
  assert.deepEqual(p.jira.hechas, [['comentar', 'ERA-1', 'Comentario']]);
});

test('vincular: una Resuelta, sin carta; una incidencia de Remedy o sin comentar en Jira, no se comenta', async () => {
  const p = piezas({ comenta: false });
  const r = await vincular(p, QUIEN, issue('INC1', { status: 'RESOLVED' }), { key: 'ERA-1', jira: true }, { nota: 'N', comentario: 'C' });
  assert.deepEqual([r.jira, r.notified, p.platform.llamadas.length, p.jira.hechas], ['skipped', false, 1, []]);
  const q = piezas();
  assert.equal((await vincular(q, QUIEN, issue('INC1'), { key: 'INC000000000001', jira: false }, { nota: 'N', comentario: 'C' })).jira, 'skipped');
  const sinJira = piezas({ jira: jiraFalso({ listo: false }) });
  assert.equal((await vincular(sinJira, QUIEN, issue('INC1'), { key: 'ERA-1', jira: true }, { nota: 'N', comentario: 'C' })).jira, 'skipped');
});

test('vincular: sin Remedy, 409 sin notas; si fallan las notas o el comentario, se dice y sigue', async () => {
  const sin = piezas({ enRemedy: enRemedyFalso({ cambiar: false }) });
  await assert.rejects(vincular(sin, QUIEN, issue('INC1'), { key: 'ERA-1', jira: true }, { nota: 'N', comentario: 'C' }), (e) => e.status === 409 && /Vincular escribe en Remedy/.test(e.message));
  assert.equal(sin.platform.llamadas.length, 0);
  const p = piezas({ enRemedy: enRemedyFalso({ anotar: new Error('caído') }), jira: jiraFalso({ tickets: { 'ERA-1': VIVO }, fallaAlComentar: new Error('no') }) });
  const r = await vincular(p, QUIEN, issue('INC1', { notes: 'hola, la PDA' }), { key: 'ERA-1', jira: true }, { nota: 'N', comentario: 'C' });
  assert.deepEqual([r.jira, r.warning], ['skipped', 'Nota guardada en SIA, pero no en Remedy: caído Nota guardada en SIA, pero no en Remedy: caído Vinculada en Remedy, pero no se pudo comentar en ERA-1: no']);
});

test('marcarN3: a un N3, ITD y bug del sistema; en una petición, solo la etiqueta (sin categorizar); otro nivel, nada', async () => {
  const enRemedy = enRemedyFalso();
  assert.deepEqual(await marcarN3({ enRemedy }, issue('INC1', { tags: 'PRIO' }), 'N3'), { categorized: true });
  assert.deepEqual(enRemedy.hechas[0], ['cambiar', 'INC1', { TAGS: 'PRIO;ITD', 'Categorization Tier 3': 'BUG DEL SISTEMA', 'Product Name': 'GESTION' }]);
  assert.deepEqual(await marcarN3({ enRemedy }, issue('INC1', { tags: '', serviceType: 'User Service Request' }), 'N3'), { categorized: false });
  assert.deepEqual(enRemedy.hechas[1][2], { TAGS: 'ITD' });
  assert.deepEqual(await marcarN3({ enRemedy }, issue('INC1'), 'N2'), { categorized: false });
  assert.equal(enRemedy.hechas.length, 2);
  assert.deepEqual(await marcarN3({ enRemedy: enRemedyFalso({ cambiar: false }) }, issue('INC1'), 'N3'), { categorized: false }, 'sin Remedy');
  assert.deepEqual(await marcarN3({ enRemedy: enRemedyFalso({ cambiar: new Error('no') }) }, issue('INC1'), 'N3'), { categorized: false, warning: 'No se pudo marcar como escalada a un N3 en Remedy: no' });
});

test('conN3: lo hecho con lo de N3 y los avisos de los dos', () => {
  assert.deepEqual(conN3({ ok: true }, { categorized: false }), { ok: true });
  assert.deepEqual(conN3({ ok: true, warning: 'a' }, { categorized: true, warning: 'b' }), { ok: true, categorized: true, warning: 'a b' });
  assert.deepEqual(conN3({ ok: true }, { categorized: false, warning: 'b' }), { ok: true, warning: 'b' });
});
